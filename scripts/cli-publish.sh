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
    exit 1
}' || stop "目标版本必须高于 $current"

tag=cli/v$version
ref=refs/tags/$tag
if git show-ref --verify --quiet "$ref"; then stop "本地已存在 $tag"; fi
remote=$(git ls-remote origin refs/heads/main "$ref")
[[ $remote != *"$ref"* ]] || stop "远端已存在 $tag"
[[ $remote == "$(git rev-parse HEAD)"$'\t'refs/heads/main ]] || stop '请先同步 origin/main'
expected=$(awk -F '"' '/^cargo-dist-version = / { print $2 }' Cargo.toml)
[[ $(dist --version) == *" $expected" ]] || stop "请安装 dist $expected"

# 只替换独立的包版本行，保留注释和依赖版本。
updated=$(sed "s/^version = \"[^\"]*\"$/version = \"$version\"/" "$manifest")
printf '%s\n' "$updated" > "$manifest"
cargo check
make check-cli
dist plan --tag="$tag"

git diff --exit-code -- . ":(exclude)$manifest" ':(exclude)Cargo.lock'
git diff --cached --exit-code
git commit -m "chore(cli): 发布 $version" -- "$manifest" Cargo.lock
git tag "$tag"
git push --atomic origin main "$ref"
