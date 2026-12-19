// 简体中文文案。结构由 `Copy`（源语言英文，见 en.ts）约束，漏译一个字段即编译错误。
//
// 多条受 ADR 硬性约束（第三方披露、初步结论标注、零留存声明等），
// 改动前先读 tests/copy.test.ts 里对应的断言。

import type { Copy } from "./en.ts";

export const ZH_HANS: Copy = {
  site: {
    title: "Preflight · 网络环境体检",
    tagline: "使用对 IP 敏感的工具前，先看清当前网络环境",
  },

  products: {
    trigger: "产品",
    name: "OmniKit 产品",
    heading: "OmniKit 产品",
    current: "当前",
    attribution: "OmniKit 旗下产品",
    rights: "保留所有权利。",
    tools: {
      label: "浏览器本地工具",
      description: "在浏览器中使用日常开发工具。",
    },
    sqlite: {
      label: "本地网页应用",
      description: "在本地查看 SQLite 数据库并运行只读 SQL。",
    },
    preflight: { label: "在线检测", description: "检查 IP、DNS 和网络环境。" },
    tabs: {
      label: "Chrome 扩展",
      description: "跨 Chrome 窗口查找、分组和保存标签页。",
    },
  },

  nav: {
    switchLanguageTo: "切换语言到",
    skipToContent: "跳到主要内容",
    brand: "Preflight",
    checks: "网页检测",
    cliChecks: "需 CLI",
    why: "为什么",
    install: "安装 CLI",
    compare: "对照表",
    dns: "DNS 清单",
    guide: "CLI 手册",
    backToTop: "回到顶部",
    theme: {
      switchToLight: "切换为浅色主题",
      switchToDark: "切换为深色主题",
    },
  },

  verdict: {
    level: {
      low: "低风险",
      medium: "中风险",
      high: "高风险",
    },
    insufficientLabel: "暂无结论",
    preliminaryBadge: "初步 · 未含 IP 风险评分",
    fullBadge: "完整 · 已含 IP 风险评分",
    summary: {
      insufficient:
        "尚无检测项产出可用信号。请等待检测完成，或重试下方标为「检测失败」的项。",
      preliminaryLow:
        "已完成检测未发现风险信号。尚未纳入 IP 风险评分，当前为初步结论。",
      preliminaryMedium: "自动检测发现风险信号，建议先核对下方需关注的项。",
      fullLow: "已完成的网页检测均未发现风险信号。",
      fullMedium: "检测到风险信号，建议逐项核对下方需关注的项。",
      fullHigh: "出口 IP 风险过高，使用对 IP 敏感的服务极易触发风控。",
    },
    exitIpLabel: "出口 IP",
    exitIpUnknown: "未能取得",
    exitIpNote: "对外可见的出口公网地址，而非代理背后的本机地址。",
    summaryLabel: "综合结论",
    live: {
      checking: "检测中",
      ready: "已就绪",
    },
  },

  coverage: {
    label: "覆盖度",
    done: "已完成",
    needCli: "需 CLI",
    failed: "检测失败",
    pending: "按需未测",
    total: "共 10 项",
    hint: "结论仅基于已完成项。需 CLI 的项浏览器无法读取，安装 CLI 可补全全部 10 项。",
  },

  cardStatus: {
    idle: "未开始",
    running: "检测中",
    done: "已完成",
    failed: "检测失败",
    needCli: "需 CLI",
  },

  actions: {
    expand: "展开全部",
    collapse: "收起全部",
    search: "搜索 IP、服务商或地区",
    all: "全部用途",
    empty: "没有匹配的服务器",
    contents: "目录",
    copyFailed: "复制失败",
    unavailable: "无从比对",
    attention: "需关注",
    retry: "重试",
    copy: "复制",
    copied: "已复制",
    installCommand:
      "curl --proto '=https' --tlsv1.2 -LsSf https://github.com/0xkangl/preflight/releases/latest/download/preflight-installer.sh | sh",
    installCommandWindows:
      'powershell -c "irm https://github.com/0xkangl/preflight/releases/latest/download/preflight-installer.ps1 | iex"',
    meaningLabel: "这意味着什么",
  },

  checks: {
    O1: {
      title: "出口 IP 与归属",
      meaning:
        "目标服务看到的公网 IP 与归属地。频繁跨区切换，或与时区、DNS、IPv6 等信号不一致时，容易触发风控。",
      fields: {
        location: "归属地",
        asn: "运营商 / ASN",
        timezone: "IP 时区",
        colo: "接入节点",
      },
      unknown: "未知",
    },
    O2: {
      title: "系统时区一致性",
      match: "系统时区与出口 IP 时区一致。",
      mismatch: "系统时区与出口 IP 时区不一致。",
      unknown: "未获取到出口 IP 时区，无法比对。",
      meaning:
        "常见的代理特征之一：出口 IP 在美国，系统时钟却在东八区，极易被风控识别。",
      scopeNote:
        "对应图形界面应用（浏览器即系统时区）；命令行工具认 $TZ，见 C4。",
      browserLabel: "系统（浏览器）时区",
      exitLabel: "出口 IP 时区",
    },
    O3: {
      title: "IPv6 泄露",
      leak: "检测到 IPv6 出口，IPv6 流量可能绕过仅接管 IPv4 的代理。",
      disabled: "未检测到 IPv6 出口，无 IPv6 泄露。",
      meaning:
        "不少代理仅接管 IPv4。若本机启用了 IPv6，部分流量会直接出网，在代理 IPv4 之外暴露宽带的 IPv6 地址。",
      ipv6Label: "IPv6 出口地址",
      failed:
        "IPv6 对照探测未完成，本项无法判定（不代表你没有 IPv6）。网络恢复后可重试。",
      thirdPartyNote:
        "由浏览器直连 ipify（api.ipify.org / api6.ipify.org）完成，ipify 可见你的出口地址，本站不经手也不存储。",
      retryLabel: "重试（再次直连 ipify）",
    },
    O4: {
      title: "IP 类型与风险",
      idle: "按需检测项，需手动触发。",
      consentButton:
        "检测 IP 风险（将把你的出口 IP 发送至 proxycheck.io 查询）",
      consentNote:
        "点击后先加载 Cloudflare Turnstile（challenges.cloudflare.com）完成人机验证，再将出口 IP 发往 proxycheck.io 与 StopForumSpam 查询。本站不存储任何结果。",
      meaning:
        "机房 IP、公开代理和有滥用记录的地址最容易触发风控；风险分越高，登录或接口调用越容易被拦。",
      fields: {
        networkType: "网络类型",
        riskScore: "风险分",
        detections: "代理检出",
        abuse: "滥用收录",
      },
      networkType: {
        Residential: "住宅宽带",
        Business: "企业专线",
        Wireless: "移动网络",
        Hosting: "机房 / 云主机",
        unknown: "未知",
      },
      detectionLabels: {
        proxy: "代理",
        vpn: "VPN",
        tor: "Tor",
        scraper: "爬虫",
      },
      noDetection: "未检出",
      hostingNote:
        "机房 IP 与代理检出仅作分项提醒，本身不拉高综合结论，但更容易受到风控关注。",
      anonymousNote: "该 IP 当前被标记为匿名化地址，综合结论判高阈值降至 51。",
      abuse: {
        listed: "有收录",
        clean: "无收录",
        unknown: "未知（数据源不可用）",
      },
      quotaExhausted:
        "今日共享额度已用尽（UTC 零点重置），本项按「检测失败」计入覆盖度，其余检测与初步结论不受影响。",
      turnstileMissing: "人机验证未配置，本项暂不可用。",
    },
    O5: {
      title: "DNS 出口泄露",
      meaning:
        "若 DNS 查询与代理流量从不同国家出网，即便 HTTP/TCP 已走代理，解析链路上仍会暴露你访问的域名。与 UDP（O6）同属常见的分流泄露。",
      scopeNote:
        "测的是浏览器 DNS 路径。若浏览器开启了安全 DNS（DoH），结果可能与命令行使用的系统 resolver 不同；两者不一致时以 CLI 为准。",
      resolverLabel: "resolver 归属",
      resolverNote:
        "仅供参考，不参与判定：resolver 归属取决于所选 DNS 服务商，与流量是否走代理无关。",
      ecsLabel: "DNS 客户端子网归属国",
      exitLabel: "出口 IP 归属国",
      leak: "DNS 查询似乎与出口 IP 从不同国家出网，可能正在绕过代理。",
      noLeak: "DNS 查询与出口 IP 从同一国家出网，未检测到 DNS 出口泄露。",
      noEcs:
        "当前 DNS 服务商未发送 ECS（客户端子网）信息，无法判定 DNS 是否走代理。",
      unmappedCountry: "返回的客户端子网地区无法识别，暂时无法比对。",
      unknownExitCountry: "尚未取得出口 IP 归属国（见 O1），暂时无法比对。",
      failed: "DNS 出口探测未完成，网络恢复后可重试。",
      thirdPartyNote:
        "由浏览器直连随机生成的 ip-api.com 子域名完成，对方可见你的出口地址，本站不经手也不存储。",
      retryLabel: "重试（再次直连 ip-api.com）",
    },
    O6: {
      title: "UDP 出口一致性",
      meaning:
        "不少代理仅稳定接管 TCP。若 UDP 流量（WebRTC、QUIC/HTTP3、语音或部分客户端）走直连，会暴露与 TCP 代理不同的出口地址。",
      reflexiveLabel: "UDP 反射地址",
      exitLabel: "出口 IP",
      mismatch: "UDP 流量似乎从与出口 IP 不同的地址出网，可能正在绕过代理。",
      noMismatch: "UDP 流量与出口 IP 从同一地址出网，未检测到 UDP 出口不一致。",
      familyMismatch:
        "与出口 IP 同协议族（IPv4/IPv6）的反射地址不足两个，无法比对。",
      unknownExitIp: "尚未取得出口 IP（见 O1），暂时无法比对。",
      stunDisagree:
        "两个 STUN 服务器返回的地址不一致，无法比对（常见于多出口集群或对称 NAT）。",
      webrtcUnavailable:
        "浏览器禁用了 WebRTC，无法在此检测 UDP 出口；CLI 使用裸 UDP socket，不受此限制。",
      stunUnanswered:
        "两个 STUN 服务器均超时未应答，多为临时网络波动，可重试。",
      thirdPartyNote:
        "通过浏览器 WebRTC 探测 stun.cloudflare.com 与 stun.l.google.com 获取 UDP 反射地址，本站不经手也不存储。",
      retryLabel: "重试（再次探测 stun.cloudflare.com 与 stun.l.google.com）",
    },
    C1: {
      title: "本机真实 IP 与归属",
      meaning:
        "经中国大陆直连回显获取本机真实公网 IP 与归属（规则代理默认对大陆直连）。网页只能看到出口 IP，看不到代理背后的本机出口。",
    },
    C2: {
      // 契约 §1 收缩：DNS 泄露判定拆到 O5，本项只剩「本地 DNS 服务器配置」（ADR-0014）。
      title: "本地 DNS 服务器配置",
      meaning:
        "读取本机系统配置的 DNS 服务器，网页结构性无法获取。DNS 查询实际是否经代理出网由 O5 检测。",
    },
    C3: {
      title: "代理检测（环境变量 / 系统代理 / TUN）",
      meaning:
        "检测本机环境变量代理、系统代理与 TUN/VPN 开关状态，及时发现代理未生效或未全局接管的情况。",
    },
    C4: {
      title: "$TZ 时区一致性",
      meaning:
        "比对命令行工具读取的 $TZ 环境变量与出口 IP 时区。网页无法读取 $TZ，O2 仅覆盖系统时区。",
    },
  },

  sections: {
    online: {
      title: "网页可测（6 项）",
      body: "由浏览器与 Cloudflare 边缘完成，无需安装任何软件。",
    },
    cli: {
      title: "仅 CLI 可测（4 项）",
      body: "需读取本机环境或发起直连探测，浏览器无法完成，需使用 CLI。",
    },
  },

  landing: {
    why: {
      title: "为什么需要体检",
      lede: "对 IP 敏感的工具与服务极易因网络细节触发风控，常见隐患集中在四类：",
      items: [
        {
          title: "出口 IP 类型与滥用记录",
          body: "机房段、公开代理与存在滥用记录的 IP 最容易直接触发风控。",
        },
        {
          title: "时区不一致",
          body: "出口 IP 在海外而系统时钟在国内，是最容易暴露代理的信号之一。",
        },
        {
          title: "IPv6 泄露",
          body: "代理仅接管 IPv4 时，IPv6 流量会直连出网，暴露本机宽带的真实归属。",
        },
        {
          title: "本地 DNS 配置",
          body: "本机若配置了国内或运营商 DNS，即使流量走代理也可能暴露域名解析习惯。",
        },
      ],
      checkedOnlineTag: "网页可测",
      foot: "本站可在线检测前三类（另含 DNS 与 UDP 出口泄露）；本地 DNS 服务器配置需要读取本机环境，属于仅 CLI 项。",
    },
    install: {
      title: "安装 CLI，覆盖全部 10 项检测",
      body: "网页版适合快速摸底（6 项）；CLI 覆盖全部 10 项——补全本机真实 IP、本地 DNS 配置、代理与 TUN 状态及 $TZ 时区，且直连第三方、不占用网页版共享配额。",
      platforms: "macOS · Linux · Windows",
      guideLink: "查看完整使用手册 →",
      shotAlt:
        "Preflight 终端报告截图，展示中等风险结论、6 项在线检测（O1–O6）与 4 项本机检测（C1–C4）。",
      shotCaption:
        "末尾 C1–C4 为四项本机检测，需读取浏览器无法访问的本机信息。",
    },
    compare: {
      title: "Web 与 CLI 功能对照",
      columnId: "编号",
      columnItem: "检测项",
      columnWeb: "网页",
      columnCli: "CLI",
      auto: "自动",
      onDemand: "按需",
      available: "支持",
      dash: "—",
    },
  },

  footer: {
    privacy: "本站不存储任何检测结果。",
    autoLabel: "自动发起",
    autoBody:
      "页面加载时由浏览器直连第三方：ipify（IPv6）、ip-api.com（DNS 出口）以及 stun.cloudflare.com、stun.l.google.com（UDP 出口）。",
    onDemandLabel: "需手动触发",
    onDemandBody:
      "仅在你手动触发 IP 风险检测时执行：先加载 Cloudflare Turnstile 人机验证，再将出口 IP 发送至 proxycheck.io 与 StopForumSpam。",
  },

  errors: {
    network: "网络请求失败，请稍后重试。",
    badRequest: "请求无效，本项无法完成。刷新后若仍如此，请联系我们。",
    malformed: "响应数据不完整，本项按检测失败处理。",
    rateLimited: "请求过于频繁，请稍后重试。",
    humanVerification: "人机验证未通过，请重试。",
    upstream: "数据源不可用，本项未能完成。",
    clientIp: "未能确定出口 IP。",
    unknown: "检测失败，请稍后重试。",
  },

  dns: {
    title: "公共 DNS 服务器 · Preflight",
    description:
      "常用公共 DNS 服务器清单，涵盖 Cloudflare、Google、Quad9、AliDNS 等，标注地区与用途。",
    heading: "公共 DNS 服务器",
    tableHeaders: {
      ip: "IP",
      provider: "提供商",
      region: "地区",
      filter: "用途",
    },
    variants: {
      standard: "普通解析",
      security: "拦截恶意",
      family: "家庭保护",
      adblock: "拦截广告",
    },
    cliHint: "想在本机实测连通性与延迟？在 CLI 中运行 preflight dns --check。",
  },

  guide: {
    title: "CLI 使用手册 · Preflight",
    description:
      "Preflight CLI 使用手册：安装、命令参数、退出码、配置、JSON 输出与常见场景。",
    heading: "CLI 使用手册",
    lede: "在终端运行全部 10 项网络体检，输出带覆盖度的综合结论。探测直连第三方、不存储结果；各检测项含义见首页。",
    install: {
      heading: "安装",
      intro: "按平台执行对应命令，从 GitHub Releases 自动下载并安装：",
      linuxLabel: "Linux / macOS",
      windowsLabel: "Windows（PowerShell）",
      verify: "验证安装：",
    },
    sections: [
      {
        heading: "快速开始",
        paras: ["直接运行 preflight 即可体检，无需子命令："],
        code: ["preflight"],
        table: { headers: [], rows: [] },
        after: [
          "所有探测并发执行并一次性输出完整报告：综合结论（低 / 中 / 高风险或「暂无结论」）、覆盖度（n/10）及逐项结果。",
          "进度提示仅输出到交互式终端的 stderr；stdout 保持干净，可直接管道或重定向到文件。",
        ],
      },
      {
        heading: "命令与参数",
        paras: ["共五条命令，不带子命令时默认执行体检："],
        code: [
          "preflight [OPTIONS]            # 体检（默认）",
          "preflight dns [--check]        # 公共 DNS 服务器清单",
          "preflight config <ACTION>      # 查看与修改配置",
          "preflight update               # 更新到最新版",
          "preflight uninstall [--purge]  # 卸载（--purge 连配置一起删）",
        ],
        table: {
          headers: ["参数", "说明"],
          rows: [
            ["--lang <LANG>", "界面语言（en / zh-hans）。全局参数，位置不限。"],
            [
              "--json",
              "输出机器可读的 JSON（支持体检与 dns），须放在子命令之前。",
            ],
            ["-v, --verbose", "展开各项字段与说明（默认输出为紧凑模式）。"],
            ["-V / --version", "短版本号 / 完整版本信息。"],
          ],
        },
        after: [
          "语言解析优先级：--lang > 配置项 language > 系统 locale > 英文（update 与 uninstall 不读取配置文件）。",
        ],
      },
      {
        heading: "退出码与输出",
        paras: ["退出码面向脚本集成设计："],
        code: [],
        table: {
          headers: ["退出码", "含义"],
          rows: [
            [
              "0",
              "体检完成，与风险档位无关——请从报告或 JSON 读取档位，避免脚本把高风险与工具报错混为一谈。",
            ],
            ["1", "工具自身报错（配置不合法、语言无效等）。"],
            [
              "2",
              "体检已运行但未产出可用信号（结论为「暂无结论」），报告仍会输出。",
            ],
          ],
        },
        after: [
          "stdout 非终端（管道或重定向）时自动关闭彩色，也可通过 NO_COLOR 或 config set no-color true 关闭；终端宽度自适应，重定向时使用固定宽度。",
        ],
      },
      {
        heading: "preflight dns",
        paras: [
          "列出内置公共 DNS 清单（IP / 提供商 / 地区 / 用途，与本站 DNS 清单页同源）。加 --check 可向每台服务器发真实 UDP 查询，实测连通性与延迟：",
        ],
        code: [
          "preflight dns",
          "preflight dns --check",
          "preflight --json dns --check",
        ],
        table: {
          headers: ["状态", "判据"],
          rows: [
            [
              "ok",
              "收到应答，TXID 匹配、RCODE 为 NOERROR，且至少有一条非私网 A 记录。",
            ],
            ["suspicious", "收到应答但不满足上述条件，可能存在劫持或污染。"],
            ["unreachable", "超时未收到有效应答。"],
          ],
        },
        after: [],
      },
      {
        heading: "preflight config",
        paras: [
          "path 打印配置文件路径；list 与 get 查看合并后的生效值；set 与 unset 写入配置文件：",
        ],
        code: [
          "preflight config set language zh-hans",
          "preflight config set timeout 20",
          "preflight config set proxycheck-key   # 交互式输入，不回显",
          "preflight config unset timeout",
        ],
        table: {
          headers: ["键", "取值", "默认", "说明"],
          rows: [
            ["language", "en / zh-hans", "跟随系统 locale", "界面语言"],
            [
              "proxycheck-key",
              "交互式输入",
              "未设置",
              "proxycheck.io API key，见下文",
            ],
            ["timeout", "1–120（秒）", "10", "网络探测超时"],
            ["no-color", "true / false", "false", "关闭彩色输出"],
          ],
        },
        after: [
          "仅允许配置上述四个白名单键，判级阈值与检测项开关不可配置。",
          "proxycheck-key 不提供明文参数，避免进入 shell 历史或 ps 列表。若刚写入的值被更高优先级来源覆盖，stderr 会给出提示。",
        ],
      },
      {
        heading: "配置文件、优先级与环境变量",
        paras: [
          "优先级：命令行参数 > 环境变量 > 配置文件 > 内置默认。",
          "配置文件为 TOML 格式，使用下划线键名（proxycheck_key、no_color），遇到未知键会报错退出。默认路径：Linux / macOS 为 $XDG_CONFIG_HOME/preflight/config.toml（或 ~/.config/preflight/config.toml，权限 600）；Windows 为 %APPDATA%\\preflight\\config.toml。",
        ],
        code: [],
        table: {
          headers: ["变量", "作用"],
          rows: [
            [
              "PROXYCHECK_API_KEY",
              "覆盖配置文件中的 proxycheck_key；空值视为未设置。",
            ],
            [
              "NO_COLOR",
              "存在且非空即关闭彩色输出（遵循 no-color.org 约定）。",
            ],
            ["PREFLIGHT_CONFIG", "覆盖配置文件路径。"],
          ],
        },
        after: [],
      },
      {
        heading: "proxycheck API key",
        paras: [
          "IP 风险（O4）与归属查询（O1/C1）通过 proxycheck.io 完成。无 key 时匿名额度为每出口 IP 每日 100 次（同一代理节点上与他人共享）；配置免费 key 后可提升至每日 1000 次：",
        ],
        code: [
          "preflight config set proxycheck-key    # 或 export PROXYCHECK_API_KEY=…",
          "preflight config get proxycheck-key    # 只报「已设置 / 未设置」",
        ],
        table: { headers: [], rows: [] },
        after: [
          "key 不会出现在报告、--json 或错误信息中。CLI 直连 proxycheck、使用你自己的配额，不经过本站，也不占用网页版共享配额。",
        ],
      },
      {
        heading: "--json 输出",
        paras: [
          "preflight --json 输出单个 JSON 对象：verdict（stage 取值为 insufficient / preliminary / full；insufficient 时 level 为 null）、coverage（done / failed / total）、三态 signals（true / false / null，null 表示未知而非 false）以及 checks 下各检测项结果（失败项带 upstream / quotaExhausted / local 之一的原因）。",
        ],
        code: [
          "{",
          '  "verdict":  { "stage": "full", "level": "low" },',
          '  "coverage": { "done": 10, "failed": 0, "total": 10 },',
          '  "signals":  { "ipv6Leak": false, "dnsEgressLeak": false, … },',
          '  "checks":   { "O1": { "status": "done", … }, … }',
          "}",
        ],
        table: { headers: [], rows: [] },
        after: [
          'preflight --json dns 使用独立 schema：{ "servers": [ … ] }，包含 ip / name / region / variant，执行 --check 时附带 check 字段。',
        ],
      },
      {
        heading: "更新与卸载",
        paras: ["更新至最新版本，或从本机移除 Preflight CLI："],
        code: [
          "preflight update",
          "preflight uninstall",
          "preflight uninstall --purge",
        ],
        table: { headers: [], rows: [] },
        after: [
          "update 会检查 GitHub Releases 并复用官方安装脚本完成更新（仅支持官方脚本安装，源码构建请自行重新编译）。",
          "uninstall 删除二进制与安装记录并保留配置；加 --purge 会一并删除默认配置目录（不会触碰 PREFLIGHT_CONFIG 指定的自定义路径）。",
        ],
      },
    ],
    scenarios: {
      heading: "典型场景",
      items: [
        {
          title: "切换代理节点后",
          body: "使用敏感服务前先体检，确认 DNS、UDP、IPv6 未绕过代理，且出口 IP 风险处于可控范围。",
          code: ["preflight"],
        },
        {
          title: "脚本与自动化",
          body: "结合 --json 与退出码：退出码反映工具是否正常结束，风险档位从 JSON 读取。",
          code: [
            "out=$(preflight --json) || exit 1",
            "level=$(echo \"$out\" | jq -r '.verdict.level')",
            '[ "$level" = "high" ] && echo "高风险出口，中止后续操作" >&2 && exit 1',
          ],
        },
        {
          title: "已启用代理，但仍触发风控",
          body: "重点查看 O5（DNS 出口）、O6（UDP 出口）、O3（IPv6 泄露）与 C3（TUN 未开启）；加 -v 查看完整字段与说明。",
          code: ["preflight -v"],
        },
        {
          title: "选择可用的公共 DNS",
          body: "在本机实测清单中每台服务器的连通性与延迟，同时识别可疑应答。",
          code: ["preflight dns --check"],
        },
        {
          title: "网络较慢导致探测超时",
          body: "调大探测超时（1–120 秒）。",
          code: ["preflight config set timeout 30"],
        },
      ],
    },
  },

  legal: {
    privacyLink: "隐私说明",
    termsLink: "使用条款",
    privacy: {
      updated: "最后更新：2026-12-13",
      title: "隐私说明 · Preflight",
      heading: "隐私说明",
      lede: "无账号、无数据库、无访问统计，不存储你的任何检测结果。",
      sections: [
        {
          heading: "我们存了什么",
          body: "不存储任何个人或检测数据。检测要么在浏览器本地完成，要么经 Worker 转发第三方后直接返回，不落库、不留存 IP 或报告（仅维护一个不含 IP 的共享日配额计数）。",
        },
        {
          heading: "涉及的第三方",
          body: "页面加载时，浏览器会直连 ipify（IPv6）、ip-api.com（DNS 出口）以及 stun.cloudflare.com、stun.l.google.com（UDP 出口）。手动触发 IP 风险检测时，浏览器先加载 Cloudflare Turnstile 人机验证，随后由本站 Worker 将出口 IP 发往 proxycheck.io 与 StopForumSpam 查询。各第三方按其自身隐私政策处理收到的出口 IP。",
        },
        {
          heading: "Cookie 与本地存储",
          body: "不设 Cookie，不接统计。本地仅在 localStorage 的 preflight-theme 键中保存主题偏好（浅色 / 深色），不会离开浏览器；语言完全由 URL 路径决定。",
        },
        {
          heading: "风险查询不带标记",
          body: "发往 proxycheck.io 的请求附带 p=0（紧凑输出）与 tag=0，使查询不被打标，也不会记入对方后台的正向检出日志。",
        },
        {
          heading: "命令行工具",
          body: "Preflight CLI 直连第三方服务，不经过本站服务器；不保存检测结果，仅在配置时写入你本机的配置文件。",
        },
        {
          heading: "托管",
          body: "本站托管于 Cloudflare Workers，请求由 Cloudflare 边缘按其标准网络方式处理，O1 的出口 IP 归属亦来自边缘请求元数据。",
        },
      ],
    },
    terms: {
      updated: "最后更新：2026-12-13",
      contactHeading: "联系我们",
      title: "使用条款 · Preflight",
      heading: "使用条款",
      lede: "免费的网络诊断工具，按现状提供；请仅用于你自有或已获授权测试的网络。",
      sections: [
        {
          heading: "按现状提供",
          body: "Preflight 免费按现状提供，不附带任何明示或默示担保。检测可能失败、数据可能滞后，服务也可能随时中断。",
        },
        {
          heading: "仅作信号，不构成保证",
          body: "检测结果仅反映某一时刻、单一观测点看到的信号。低风险不代表绝对匿名、安全或合规，标黄或标红也不构成违规证明，请勿将其作为关键决策的唯一依据。",
        },
        {
          heading: "合理使用",
          body: "请仅检测你自有或已获授权的网络。请勿大规模自动化调用本站接口，或用于攻击及规避风控。本站实行限流与每日配额，并可能随时调整。",
        },
        {
          heading: "第三方服务",
          body: "检测依赖 ipify、ip-api.com、Cloudflare（STUN 与 Turnstile）、Google STUN、proxycheck.io 及 StopForumSpam。各服务的准确性、可用性与条款由其自行负责。",
        },
        {
          heading: "服务可用性",
          body: "本站不承诺持续可用，接口、检测项及站点本身均可能随时变更或下线。",
        },
        {
          heading: "责任限制",
          body: "在法律允许的最大范围内，我们不对因使用 Preflight 或依赖其检测结果而产生的任何损失承担责任。",
        },
      ],
    },
  },
};
