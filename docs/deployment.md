# 部署手册

- 状态：**约定文档**——按什么顺序把两个产物送出去，以及出事了怎么退回来
- 适用：Preflight Web（Cloudflare Worker + 静态资源）与 Preflight CLI（GitHub Release）

> 本文回答**「怎么操作」**。「有哪些配置项、值从哪来」在 **[configuration.md](./configuration.md)**——同一套步骤不重复写两份，两边互相链接。

---

## 0. 两条发布链，互不相干

| | Preflight Web | Preflight CLI |
|---|---|---|
| 触发 | push `main` 且命中 `web.yml` 的 paths | 推 tag `cli/v*` |
| workflow | `.github/workflows/web.yml` | `.github/workflows/release.yml`（**dist 生成**） |
| 去哪 | Cloudflare Workers | 本仓库的 GitHub Release |
| 版本号 | 无——永远只有「当前部署」 | `cli/Cargo.toml` 的 `version` |
| 回滚 | `wrangler rollback` | 发新的补丁版本 |

**红线：本仓库只有 CLI 发 GitHub Release。** 安装命令里的 `releases/latest` 依赖这条——Web 哪天也发 Release，那个 URL 立刻被串掉。

第三条 workflow `cli.yml` 只是质量门（fmt / clippy / test），不部署任何东西。三者触发条件零交集，见 [configuration.md §3.3](./configuration.md)。

---

## 1. 首次部署前的一次性准备

这些是**人工操作**，做完一次就不用再碰。逐项打勾：

**Cloudflare**
- [ ] Cloudflare 账号下已有 Workers 权限的 API Token
- [ ] `wrangler secret put PROXYCHECK_API_KEY`
- [ ] `wrangler secret put TURNSTILE_SECRET_KEY`

**GitHub**（只需要主仓库这一个，没有 tap 仓库——见 §5）
- [ ] `changyetech/preflight` 是 **public**——installer 脚本与二进制都是本仓库的 Release 资产，转私有会让安装通道一起 401
- [ ] 仓库 Secret `CLOUDFLARE_API_TOKEN` 已设（`web.yml` 用）
- [ ] 仓库 Secret `CLOUDFLARE_ACCOUNT_ID` 已设——不给的话 token 一旦关联多个账号，CI 里的 `wrangler deploy` 直接报错退出
- [ ] 仓库 **Variable** `VITE_TURNSTILE_SITE_KEY` 已设（`web.yml` build 步骤注入；公开值，进前端 bundle。**不要**设在 Worker 运行时变量——前端读不到，且会被 deploy 清掉。见 [configuration.md §3.2](./configuration.md)）

`release.yml` **不需要配任何 secret**，用 GitHub 自动注入的 `GITHUB_TOKEN` 就够。

值从哪来见 [configuration.md §1.2 / §3.2](./configuration.md)。

---

## 2. 部署 Web

### 2.1 日常：合进 main 就自动上

`web.yml` 在 push `main` 且改动命中 paths 时跑：`pnpm install` → `lint` → `build` → `vitest run` → `wrangler deploy`。

测试**必须排在 build 之后**——`tests/i18n-routing.test.ts` 靠 `env.ASSETS` 读 `dist/client` 里的真实产物。

`concurrency: web` 且 `cancel-in-progress: false`：连续两次 push 会排队串行执行，不会互相取消到一半留下半个部署。

### 2.2 手工部署

```bash
pnpm deploy    # = pnpm build && wrangler deploy -c dist/preflight/wrangler.json
```

**不要**直接对根 `wrangler.jsonc` 执行 `wrangler deploy`——那会绕过 Vite 产物、改用 wrangler 自己的打包。根配置是**输入**，真正部署用的是 `@cloudflare/vite-plugin` 生成的 `dist/preflight/wrangler.json`。

上线前想先看一眼真实产物在 workerd 里的样子：

```bash
make preview    # 默认 :4173
```

### 2.3 部署后验证

```bash
curl -s https://<域名>/api/geo | head -c 200          # 200 + JSON 信封
curl -sI https://<域名>/zh-hans/ | head -3            # 200
curl -sI https://<域名>/no-such-page | head -3        # 必须是真 404，不是 200
```

最后一条是硬要求：语言由路径决定，未知路径必须真 404，**软 404 是明确的红线**（不做 SPA 回退）。

### 2.4 回滚

```bash
wrangler deployments list                  # 找到上一个好版本的 ID
wrangler rollback <deployment-id>
```

回滚只换 Worker 代码与静态资源，**不动** Secret，也不动 Durable Object 里已有的数据（`QuotaCounter` 只存「日期 + 当日计数」两个标量，回滚后当天配额计数原样保留）。

---

## 3. 发布 CLI

### 3.1 推荐命令

仓库要求通过 PR 更新 main。需要 Git、Make、Bash、已登录的 GitHub CLI（`gh`）、Rust（含 rustfmt、clippy）和与根 Cargo.toml 一致的 [dist 0.32.0](https://github.com/axodotdev/cargo-dist/releases/tag/v0.32.0)。在仓库根目录核对 `origin`，确保有创建 PR、推送分支与标签的权限。

**第一步，提交版本 PR**。将示例版本换成高于当前 CLI 版本的三段数字，不加 v。

```bash
git remote -v
git switch main
git pull --ff-only origin main
make cli-publish VERSION=1.0.0
```

命令更新 `cli/Cargo.toml` 的包版本，通过 `cargo check` 同步根 `Cargo.lock`。检查通过后，在 `release/cli-v1.0.0` 分支只提交这两个文件，推送分支并创建 PR。此时还没有打标签。

**第二步，PR 检查通过并合并后发布**。核对合并后的 main 包含预期变更，使用同一版本再次执行。

```bash
git switch main
git pull --ff-only origin main
make cli-publish VERSION=1.0.0
```

当目标版本等于当前包版本时，命令会在检查通过后直接为 main 的当前提交创建并推送 `cli/v1.0.0`，触发正式发布。

两个阶段均要求工作区干净、main 与 origin/main 一致、版本合法且没有降级、本地和远端均无同名标签。两次都会运行 `make check-cli` 和 `dist plan`。检查失败不会推送，重试前检查并还原本次生成的版本改动。如果分支已经推送但创建 PR 失败，在该分支用 `gh pr create --base main --fill` 继续。

### 3.2 手动预检与发布

从同步的 main 执行 `git switch -c release/cli-v1.0.0` 创建发布分支，修改 `cli/Cargo.toml` 的 `[package].version` 为 `1.0.0`。逐条执行，任何一步失败都应停止。

```bash
cargo check
make check-cli
dist plan --tag=cli/v1.0.0
git diff -- cli/Cargo.toml Cargo.lock
```

确认版本一致，并列出 macOS（arm64、x86_64）、Linux（arm64、x86_64）、Windows（x86_64）和 `preflight-installer.sh`、`preflight-installer.ps1`。当前未启用 Homebrew。

```bash
git add cli/Cargo.toml Cargo.lock
git commit -m "chore(cli): 发布 1.0.0"
git push -u origin HEAD
gh pr create --base main --fill
# 待 PR 检查通过并合并后
git switch main
git pull --ff-only origin main
make check-cli
dist plan --tag=cli/v1.0.0
git tag cli/v1.0.0
git push origin refs/tags/cli/v1.0.0
```

### 3.3 发版后验证

在 [Actions](https://github.com/0xkangl/preflight/actions) 核对同一提交的 cli 和 Release 均成功。打开 [最新 Release](https://github.com/0xkangl/preflight/releases/latest)，确认标签、五个平台压缩包、校验和、两个安装脚本及 `dist-manifest.json`。在测试环境安装并验证版本。

```bash
curl --proto '=https' --tlsv1.2 -LsSf \
  https://github.com/changyetech/preflight/releases/latest/download/preflight-installer.sh | sh

preflight --version          # 版本号与 tag 一致
preflight --json | head      # 跑得起来
```

`releases/latest` 这个 URL 依赖「本仓库只有 CLI 发 Release」那条约束——顺带验证一次它确实指向刚发的版本。

### 3.4 出错了怎么办

- **没有触发**。用 `git ls-remote origin refs/tags/cli/v1.0.0` 核对远端标签及提交。若推送被拒，先查明原因，确认远端状态和本地提交后重试推送。
- **plan 报 `This workspace doesn't have anything for dist to Release!`**。用 `git show cli/v1.0.0:cli/Cargo.toml` 检查标签指向的包版本。重跑旧任务仍会使用旧提交。
- **同名标签已存在**。先核实 [Releases](https://github.com/0xkangl/preflight/releases) 和运行记录。仅在确认从未发布、旧标签指向已知失败提交且获准替换时，才执行下面的恢复操作。若已发布，修复后发更高的补丁版本。

例如，错误标签指向 0.3.0，准备按 §3.2 通过 PR 升级到 1.0.0。先记录并核对旧标签的完整对象 ID，合并 PR、同步 main 并完成检查后，用以下操作代替普通打标和推送。远端标签若已变化，推送会被拒绝，需重新核查。

```bash
git ls-remote origin refs/tags/cli/v1.0.0
git rev-parse refs/tags/cli/v1.0.0
# 核对两个 ID 相同，且确为失败的轻量标签
old=$(git rev-parse refs/tags/cli/v1.0.0)
git tag -f cli/v1.0.0 HEAD
git push --force-with-lease="refs/tags/cli/v1.0.0:$old" origin refs/tags/cli/v1.0.0
```

**CLI 没有回滚**。发出去的 Release 用户可能已经装了，正确做法是**发一个新的补丁版本**。真要撤，才考虑把那个 Release 标为 pre-release 或删掉——但 `releases/latest` 会立刻指向上一个版本，等于把已装用户留在原地。

### 3.5 改 dist 配置

`Cargo.toml` 里 `[workspace.metadata.dist]` 与 `[profile.dist]` 两段**由 `dist init` 整段重写**——手写的中文注释会被吞掉（所以说明都放在文件顶部）。改完必须：

```bash
dist init --yes                  # 同步到 .github/workflows/release.yml
dist plan --tag=cli/v1.0.0       # 替换成当前包版本
```

`.github/workflows/release.yml` 是**生成产物，不要手改**——下次 `dist init` 会覆盖。要改行为就改 `Cargo.toml` 里的配置。

`pr-run-mode = "skip"` 是非默认项，动之前先看理由：dist 默认给 `release.yml` 挂 `on: pull_request` 做 dry-run，那会与 `cli.yml` 的 PR 触发重叠，破坏三条 workflow 零交集的约定。

---

## 4. 还没做完的两项

**自定义域名**：`wrangler.jsonc` 里的 `routes` 目前是**注释状态**。启用步骤写在该文件的注释里（确认 zone 已托管 → 取消注释并填实际 `zone_name` → `pnpm deploy` → `curl -sI` 验证证书）。域名上线后，`Cargo.toml` 的 `homepage` 也应从仓库 URL 换成站点地址。

**Observability**：当前**显式关闭**。官方文档未给出 Workers Logs 是否默认记录客户端 IP 的明确结论，也没找到按字段排除 IP 的配置项——结论确认前，关掉才符合 [ADR-0008](./adr/0008-privacy-informed-consent-upfront.md) 的零留存承诺。**核实清楚之前不要打开。**

---

## 5. 加回 Homebrew 通道

当前**没有** Homebrew 安装方式。`brew install <owner>/<tap>/<formula>` 会被 Homebrew 解析成仓库 `github.com/<owner>/homebrew-<tap>`——`homebrew-` 前缀是命名硬规则，formula 不可能住在主仓库里，所以走 Homebrew 就必然多维护一个仓库，当前不值这个面。

要加回来的话，改动如下（都不难，难的是那个仓库要一直在）：

1. 建 public 仓库 `changyetech/homebrew-tap`，空的就行——formula 由 CI 自动推进去，你不用往里写任何东西
2. 配仓库 Secret `HOMEBREW_TAP_TOKEN`，对该 tap 仓库有 write
3. `Cargo.toml` 的 `[workspace.metadata.dist]`：`installers` 加回 `"homebrew"`，补 `tap = "changyetech/homebrew-tap"` 与 **`publish-jobs = ["homebrew"]`**
   - ⚠️ 只填 `tap` 不填 `publish-jobs`，dist **不会真的去推** formula，发版会静悄悄地少一半，只有一句 WARN
   - `[workspace.package]` 的 `homepage` 是 formula 的必填项，已经在了
4. `dist init --yes` 重生成 → `dist plan --tag=cli/v<版本>` 确认产物里出现 `preflight.rb`
5. 文案三处同步改回：`README.md` 的「安装 CLI」、`src/locales/en.ts` 与 `zh-hans.ts` 的 `actions.installCommand`，以及钉住它的 `tests/copy.test.ts`（其中有一条专门断言「不得出现 brew」，要一并删掉）

**主仓库仍然必须 public**，这一条与 Homebrew 无关：tap 里只有那个 `.rb` 文件，二进制始终躺在主仓库的 Release 里，formula 的 `url` 指向的就是它。
