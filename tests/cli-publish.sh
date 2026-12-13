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
chmod +x "$tmp/cargo" "$tmp/dist"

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
    git add .
    git commit -qm initial
    git init -q --bare -b main "$dir/origin"
    git remote add origin "$dir/origin"
    git push -qu origin main
    version=1.0.0
    case "$1" in
        invalid) version="$2" ;;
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

    if [[ "$1" = success ]]; then
        make cli-publish VERSION="$version"
        [[ $(git -C "$dir/origin" rev-parse main) = "$(git rev-parse HEAD)" ]]
        [[ $(git -C "$dir/origin" rev-parse "$tag^{commit}") = "$(git rev-parse HEAD)" ]]
        [[ $(git diff --name-only HEAD~ HEAD) = $'Cargo.lock\ncli/Cargo.toml' ]]
        [[ -z $(git status --porcelain) ]]
        for file in cli/Cargo.toml Cargo.lock; do
            grep -A1 '^name = "preflight"$' "$file" | grep -Fxq 'version = "1.0.0"'
        done
        printf '%s\n' 'cargo check' 'cargo fmt' 'cargo clippy' 'cargo build' 'cargo test' \
            "dist plan --tag=$tag" | diff - "$log"
    else
        if make cli-publish VERSION="$version" > "$dir/output" 2>&1; then
            cat "$dir/output"
            exit 1
        fi
        [[ $(git ls-remote origin) = "$before" ]]
        case "$1" in
            test|plan) grep -q "$1" "$log" ;;
            reject-tag) grep -q 'hook declined' "$dir/output" ;;
            *) [[ ! -s "$log" ]] ;;
        esac
    fi
)

scenario success
for version in '' v1.0.0 1.0 01.0.0 1.0.0-rc 0.3.0 0.2.9; do scenario invalid "$version"; done
for name in dirty branch local-tag remote-tag test plan reject-tag; do scenario "$name"; done
