#!/usr/bin/env bash
# 从干净的 main 发布新版本。失败标签的处理见 docs/deployment.md §3.4。
set -euo pipefail

stop() {
    echo "$1" >&2
    exit 1
}

version=${VERSION:-}
number='(0|[1-9][0-9]*)'
[[ $version =~ ^$number\.$number\.$number$ ]] || stop '用法：make cli-publish VERSION=1.0.0'
[[ $(git branch --show-current) == main ]] || stop '请切换到 main'
status=$(git status --porcelain)
[[ -z $status ]] || stop '请先提交或移走工作区改动'

manifest=cli/Cargo.toml
current=$(awk -F '"' '/^version = "/ { print $2 }' "$manifest")
awk -v old="$current" -v new="$version" 'BEGIN {
    if (split(old, a, /[.]/) != 3) exit 1
    split(new, b, /[.]/)
    for (i = 1; i <= 3; i++)
        if (a[i] != b[i]) exit !(b[i]+0 > a[i]+0)
    exit 0
}' || stop "目标版本不能低于 $current"

tag=cli/v$version
ref=refs/tags/$tag
if git show-ref --verify --quiet "$ref"; then stop "本地已存在 $tag"; fi
remote=$(git ls-remote origin refs/heads/main "$ref")
[[ $remote != *"$ref"* ]] || stop "远端已存在 $tag"
[[ $remote == "$(git rev-parse HEAD)"$'\t'refs/heads/main ]] || stop '请先同步 origin/main'
expected=$(awk -F '"' '/^cargo-dist-version = / { print $2 }' Cargo.toml)
[[ $(dist --version) == *" $expected" ]] || stop "请安装 dist $expected"

if [[ $version != "$current" ]]; then
    command -v gh >/dev/null || stop '请先安装 GitHub CLI'
    branch=release/cli-v$version
    # 保留依赖版本和注释。
    updated=$(sed "s/^version = \"[^\"]*\"$/version = \"$version\"/" "$manifest")
    printf '%s\n' "$updated" > "$manifest"
    cargo check
fi
make check-cli
dist plan --tag="$tag"

git diff --cached --exit-code
if [[ $version != "$current" ]]; then
    git diff --exit-code -- . ":(exclude)$manifest" ':(exclude)Cargo.lock'
    git switch -c "$branch"
    git commit -m "chore(cli): 发布 $version" -- "$manifest" Cargo.lock
    git push -u origin "$branch"
    gh pr create --base main --head "$branch" --fill
    echo "PR 合并后切回 main，执行 git pull --ff-only origin main，再运行 make cli-publish VERSION=$version"
else
    git diff --exit-code
    git tag "$tag"
    git push origin "$ref"
fi
