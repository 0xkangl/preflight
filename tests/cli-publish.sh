#!/usr/bin/env bash
# docs/deployment.md §3.1：仅在临时仓库执行，限制 Git 只能访问本地路径。
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null GIT_ALLOW_PROTOCOL=file
export PATH="$tmp:$PATH" log="$tmp/commands"
tag=cli/v1.0.0

cat > "$tmp/cargo" <<'MOCK'
#!/bin/sh
set -eu
echo "cargo $1" >> "$log"
[ "$1" != "${fail:-}" ] || exit 1
if [ "$1" = check ]; then
    grep -Fxq 'version = "1.0.0"' cli/Cargo.toml
    sed '/^name = "preflight"$/ {
        n
        s/^version = .*/version = "1.0.0"/
    }' Cargo.lock > Cargo.lock.new
    mv Cargo.lock.new Cargo.lock
fi
MOCK
cat > "$tmp/dist" <<'MOCK'
#!/bin/sh
if [ "$1" = --version ]; then echo 'dist 0.32.0'; exit 0; fi
echo "dist $*" >> "$log"
[ "${fail:-}" != plan ]
MOCK
cat > "$tmp/gh" <<'MOCK'
#!/bin/sh
echo "$*" >> "$log.gh"
MOCK
chmod +x "$tmp/cargo" "$tmp/dist" "$tmp/gh"
release=release/cli-v1.0.0

assert_checks() {
    printf '%s\n' 'cargo fmt' 'cargo clippy' 'cargo build' 'cargo test' \
        "dist plan --tag=$tag" | diff - <(sed '/^cargo check$/d' "$log")
}

# 固定起始版本，保证项目后续发版不会改变测试条件。
mkdir -p "$tmp/seed/cli" "$tmp/seed/scripts"
cd "$tmp/seed"
cp "$root/Makefile" "$root/Cargo.toml" .
if [[ -f "$root/scripts/cli-publish.sh" ]]; then cp "$root/scripts/cli-publish.sh" scripts/; fi
for file in cli/Cargo.toml Cargo.lock; do
    sed '/^name = "preflight"$/ {
        n
        s/^version = .*/version = "0.3.0"/
    }' "$root/$file" > "$file"
done

scenario() (
    echo "cli-publish $1"
    dir=$(mktemp -d "$tmp/case.XXXXXX")
    cp -R "$tmp/seed" "$dir/repo"
    cd "$dir/repo"
    git init -q -b main
    git config user.name Test
    git config user.email test@example.invalid
    if [[ "$1" = reject-tag ]]; then
        for file in cli/Cargo.toml Cargo.lock; do
            sed '/^name = "preflight"$/ {
                n
                s/^version = .*/version = "1.0.0"/
            }' "$file" > updated
            mv updated "$file"
        done
    fi
    git add .
    git commit -qm initial
    git init -q --bare -b main "$dir/origin"
    git remote add origin "$dir/origin"
    git push -qu origin main
    version=1.0.0
    case "$1" in
        invalid) version="$2" ;;
        ahead) git commit -qm ahead --allow-empty ;;
        dirty) touch untracked ;;
        branch) git switch -qc feature ;;
        local-tag) git tag "$tag" ;;
        remote-tag) git -C "$dir/origin" tag "$tag" ;;
        test|plan) export fail="$1" ;;
        reject-tag)
            printf '%s\n' '#!/bin/sh' '[ "$1" != refs/tags/cli/v1.0.0 ]' > "$dir/origin/hooks/update"
            chmod +x "$dir/origin/hooks/update" ;;
    esac
    before=$(git ls-remote origin)
    : > "$log"

    : > "$log.gh"
    if [[ "$1" = success ]]; then
        original=$(git rev-parse main)
        make cli-publish VERSION="$version"
        grep -Fxq "cargo check" "$log"
        assert_checks
        [[ $(git -C "$dir/origin" rev-parse main) = "$original" ]] || exit 1
        [[ $(git rev-parse main) = "$original" ]] || exit 1
        [[ -z $(git ls-remote --tags origin) && -z $(git tag) ]] || exit 1
        [[ $(git -C "$dir/origin" rev-parse "$release") = "$(git rev-parse "$release")" ]] || exit 1
        [[ $(git diff --name-only main "$release") = $'Cargo.lock\ncli/Cargo.toml' ]] || exit 1
        [[ -z $(git status --porcelain) ]] || exit 1
        for file in cli/Cargo.toml Cargo.lock; do
            git show "$release:$file" | grep -A1 '^name = "preflight"$' | grep -Fx 'version = "1.0.0"'
        done
        grep '^pr create ' "$log.gh" | grep -F -- '--base main' | grep -F -- "--head $release"

        # 模拟 GitHub 合并 PR，标签必须指向合并提交。
        git switch -q main
        git merge -q --no-ff --no-edit "$release"
        git push -q origin main
        merged=$(git rev-parse HEAD)
        : > "$log"
        : > "$log.gh"
        make cli-publish VERSION="$version"
        assert_checks
        [[ ! -s "$log.gh" ]] || exit 1
        [[ $(git -C "$dir/origin" rev-parse main) = "$merged" ]] || exit 1
        [[ $(git -C "$dir/origin" rev-parse "$tag^{commit}") = "$merged" ]] || exit 1
        [[ $(git rev-parse HEAD) = "$merged" && -z $(git status --porcelain) ]] || exit 1
    else
        if make cli-publish VERSION="$version" > "$dir/output" 2>&1; then
            cat "$dir/output"
            exit 1
        fi
        [[ $(git ls-remote origin) = "$before" ]] || exit 1
        [[ ! -s "$log.gh" ]] || exit 1
        case "$1" in
            test|plan) grep -q "$1" "$log" ;;
            reject-tag) grep -q 'hook declined' "$dir/output" ;;
            *) [[ ! -s "$log" ]] || exit 1 ;;
        esac
    fi
)

scenario success
for version in '' v1.0.0 1.0 01.0.0 1.0.0-rc 0.2.9; do scenario invalid "$version"; done
for name in ahead dirty branch local-tag remote-tag test plan reject-tag; do scenario "$name"; done
