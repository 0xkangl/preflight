// 英文文案 —— 全站的**源语言**（规格第 7 节）。
// 其余语种按这里的结构对齐：漏译、多译一个字段都是编译错误，而不是运行时才发现某处掉回英文。
//
// 纯字符串模块，不引任何 DOM 依赖，因此可被单测直接断言（部分文案是 ADR 的硬性要求，不得被改版误删）。

export const EN = {
  site: {
    title: "Preflight · Network Environment Checkup",
    tagline: "Know your network before you use IP-sensitive tools",
  },

  products: {
    trigger: "Products",
    name: "OmniKit products",
    heading: "OmniKit Products",
    current: "Current",
    attribution: "An OmniKit product",
    rights: "All rights reserved.",
    tools: {
      label: "Browser local",
      description: "Use everyday developer tools in your browser.",
    },
    sqlite: {
      label: "Local web app",
      description: "Inspect SQLite files and run read-only SQL locally.",
    },
    preflight: {
      label: "Online check",
      description: "Check your IP, DNS and network environment.",
    },
    tabs: {
      label: "Chrome extension",
      description: "Find, group and save tabs across Chrome windows.",
    },
  },

  nav: {
    /** 语言切换器无障碍名称的前缀，后接目标语种简写（在 LOCALES 表里，不在文案里翻译），
     *  拼成「Switch language to 中文」（单键直切）。 */
    switchLanguageTo: "Switch language to",
    /** 跳过导航链接（规格 §4 要点 6）：键盘用户可跳过顶栏 5 个锚点直达正文。 */
    skipToContent: "Skip to main content",
    /** 顶栏品牌名与锚点标签：短于 landing 各段标题，顶栏放不下长标题。 */
    brand: "Preflight",
    checks: "Web checks",
    cliChecks: "CLI-only",
    why: "Why",
    install: "Install CLI",
    compare: "Comparison",
    /** 跨页导航项（其余都是首页锚点），因此顶栏与锚点组分开排布。 */
    dns: "DNS list",
    /** 第二个跨页导航项：CLI 使用手册（spec docs/specs/2026-08-14-cli-guide-page.md）。 */
    guide: "CLI guide",
    /** 回顶按钮只有图标，标签给读屏用。 */
    backToTop: "Back to top",
    /** 主题切换器：双态单键直切（浅色/深色），默认无存储时自动跟随系统。 */
    theme: {
      switchToLight: "Switch to light theme",
      switchToDark: "Switch to dark theme",
    },
  },

  verdict: {
    level: {
      low: "Low risk",
      medium: "Medium risk",
      high: "High risk",
    },
    /** 数据不足时的档位文案。绝不能落到「低风险」——没测成不是安全。 */
    insufficientLabel: "No verdict yet",
    /** 初步结论必须带此标注（ADR-0004 / ADR-0005，验收标准 4）。 */
    preliminaryBadge: "Preliminary · IP risk score not included",
    fullBadge: "Full · IP risk score included",
    summary: {
      insufficient:
        'No check has produced a usable signal yet. Wait for checks to finish, or retry items marked "Check failed" below.',
      preliminaryLow:
        "No risk signals found in the completed checks. IP risk score isn't included yet, so this verdict is preliminary.",
      preliminaryMedium:
        "Risk signals found in the automatic checks — review the flagged items below.",
      fullLow: "No risk signals found in the completed web checks.",
      fullMedium: "Risk signals found — review the flagged items below.",
      fullHigh:
        "Your exit IP is high risk — IP-sensitive services are likely to flag or block it.",
    },
    exitIpLabel: "Exit IP",
    exitIpUnknown: "Unavailable",
    /** 「真实 IP」一词禁用（CONTEXT.md）。 */
    exitIpNote:
      "Public address your traffic exits through — not the local address behind a proxy.",
    /** 控制台右栏 eyebrow（原型「综合结论」），非「分档」本身的文案。 */
    summaryLabel: "Overall verdict",
    /** 控制台顶部运行指示（原型 .live）：是否还有在线项在检测中。 */
    live: {
      checking: "Checking",
      ready: "Ready",
    },
  },

  coverage: {
    /** 控制台右栏覆盖度小节的 eyebrow。 */
    label: "Coverage",
    done: "Done",
    needCli: "Needs CLI",
    failed: "Check failed",
    pending: "Not run yet",
    total: "10 items total",
    hint: "Verdict reflects completed items only. CLI-only items can't run in a browser — use the CLI for full coverage.",
  },

  cardStatus: {
    idle: "Not started",
    running: "Checking",
    done: "Done",
    failed: "Check failed",
    needCli: "Needs CLI",
  },

  actions: {
    expand: "Expand all",
    collapse: "Collapse all",
    search: "Search IP, provider or region",
    all: "All filters",
    empty: "No matching servers",
    contents: "Contents",
    copyFailed: "Copy failed",
    unavailable: "Not comparable",
    attention: "Needs attention",
    retry: "Retry",
    copy: "Copy",
    copied: "Copied",
    /**
     * 两条安装命令与 README「安装 CLI」一致——用户会直接复制执行，改这里要同步 README。
     * 没有 Homebrew 那条：那需要独立的 tap 仓库，已按 docs/deployment.md 第 5 节摘掉。
     * 命令本身是命令，不翻译；两个语种共用同一份字面量。
     */
    installCommand:
      "curl --proto '=https' --tlsv1.2 -LsSf https://github.com/0xkangl/preflight/releases/latest/download/preflight-installer.sh | sh",
    /** Windows 是一等支持（dist 有 x86_64-pc-windows-msvc，探测侧有 cfg(windows) 分支）。 */
    installCommandWindows:
      'powershell -c "irm https://github.com/0xkangl/preflight/releases/latest/download/preflight-installer.ps1 | iex"',
    meaningLabel: "What this means",
  },

  checks: {
    O1: {
      title: "Exit IP and Ownership",
      meaning:
        "The public IP and location every service sees for your requests. Sudden region shifts or mismatches with other signals (timezone, DNS, IPv6) can trigger risk checks.",
      fields: {
        location: "Location",
        asn: "ISP / ASN",
        timezone: "IP timezone",
        colo: "Edge colo",
      },
      unknown: "Unknown",
    },
    O2: {
      title: "System Timezone Consistency",
      meaning:
        "A common proxy tell: an exit IP in the US paired with a system clock in Beijing time is an easy signal for anti-abuse checks.",
      match: "System timezone matches exit IP timezone.",
      mismatch: "System timezone does not match exit IP timezone.",
      unknown: "Exit IP timezone unavailable — cannot compare.",
      /**
       * 必须显式区分两个时区来源（规格 2.2 / 验收标准 2）。
       * CLI 那一侧的完整说明归 C4 卡，这里只留最小限定 + 指路，避免两张卡讲同一段话。
       */
      scopeNote:
        "Covers GUI apps (browser = system timezone). Command-line tools read $TZ — see C4.",
      browserLabel: "System (browser) timezone",
      exitLabel: "Exit IP timezone",
    },
    O3: {
      title: "IPv6 Leak",
      leak: "IPv6 exit reachable — IPv6 traffic may bypass an IPv4-only proxy.",
      disabled: "No IPv6 exit reachable — no IPv6 leak.",
      meaning:
        "Many proxies only tunnel IPv4. If your device has IPv6, IPv6 traffic can connect directly and expose your ISP's location alongside your proxied IPv4.",
      ipv6Label: "IPv6 exit address",
      failed:
        "IPv6 probe didn't complete — this item can't be determined. This does not mean you have no IPv6; retry when your network recovers.",
      /**
       * O3 自动执行、无控件可挂披露，只能就地放在卡片说明位（终审修复波：ipify 无就地披露）。
       * O4 遵守了「重试按钮写明第三方」这条规则（consentButton 兼作 retryLabel），O3 保持一致。
       */
      thirdPartyNote:
        "Runs directly from your browser via ipify (api.ipify.org / api6.ipify.org); ipify sees your exit IP, and this site never receives or stores it.",
      retryLabel: "Retry (queries ipify again)",
    },
    O4: {
      title: "IP Type & Risk",
      idle: "On-demand check — trigger manually to run.",
      /** ADR-0008：第三方调用必须写在触发它的控件上。文案改动前先读 ADR-0008。 */
      consentButton: "Check IP risk (sends exit IP to proxycheck.io)",
      /** 终审修复波：Turnstile 会加载 challenges.cloudflare.com 且把出口 IP 提交给 Cloudflare。 */
      consentNote:
        "Loads Cloudflare Turnstile (challenges.cloudflare.com) first for bot verification, then queries proxycheck.io and StopForumSpam with your exit IP. No results are stored.",
      meaning:
        "Datacenter IPs, public proxies, and abused addresses are the primary triggers for anti-abuse blocks — higher risk scores mean higher friction at login or API calls.",
      fields: {
        networkType: "Network type",
        riskScore: "Risk score",
        detections: "Proxy detections",
        abuse: "Abuse records",
      },
      networkType: {
        Residential: "Residential",
        Business: "Business",
        Wireless: "Wireless",
        Hosting: "Datacenter / Hosting",
        unknown: "Unknown",
      },
      detectionLabels: {
        proxy: "Proxy",
        vpn: "VPN",
        tor: "Tor",
        scraper: "Scraper",
      },
      noDetection: "None detected",
      hostingNote:
        "Datacenter IPs and proxy/VPN detections are per-item flags — they don't raise the overall verdict on their own, though they draw closer scrutiny.",
      /**
       * 契约 §6 的呈现义务：`anonymous: true` 且分数 51–75 时会出现「结论高 · 分项黄」，
       * 缺了这句解释，用户看到高风险结论却找不到哪一项显红，会以为结论算错了。
       * 与 CLI 的 `values.anonymous_flag` 说同一件事，措辞对齐。
       */
      anonymousNote:
        "This IP is currently flagged as an anonymising address — the high-risk threshold drops to 51.",
      abuse: {
        listed: "Listed",
        clean: "Clean",
        /** 第三方不可用时必须显示「未知」，不得冒充「无收录」（docs/api.md 3.1）。 */
        unknown: "Unknown (source unavailable)",
      },
      quotaExhausted:
        'Today\'s shared quota is exhausted (resets at UTC 00:00). Counted as "Check failed" in coverage; other checks and the preliminary verdict are unaffected.',
      turnstileMissing:
        "Human verification isn't configured — this check is temporarily unavailable.",
    },
    O5: {
      title: "DNS Egress Leak",
      meaning:
        "If DNS queries exit from a different country than your proxy, that resolver and path can see every domain you look up — even while HTTP/TCP is proxied. Along with UDP (O6), this is a common split-tunnel leak.",
      /** 契约 §5.5 呈现约束：缺了这句，用户会拿浏览器 DoH 的绿色结论去为命令行工具背书。 */
      scopeNote:
        "Checks your browser's DNS path. With browser Secure DNS (DoH) enabled, this can differ from the system resolver used by terminal tools — trust the CLI if they disagree.",
      resolverLabel: "Resolver location",
      /** 契约 §2.1／§2.5 硬约束 1：resolver 归属只展示，不参与判定。 */
      resolverNote:
        "Reference only — doesn't affect the verdict. Resolver location reflects your chosen DNS provider, not whether traffic is proxied.",
      ecsLabel: "DNS client subnet country",
      exitLabel: "Exit IP country",
      leak: "DNS queries appear to exit from a different country than your exit IP — DNS may be bypassing the proxy.",
      noLeak:
        "DNS queries exit from the same country as your exit IP — no DNS egress leak detected.",
      /** 三种「无从比对」各一条独立说明，都不得回退成「泄露」或「未泄露」（契约 §2.5 硬约束 3）。 */
      noEcs:
        "Your DNS provider doesn't send EDNS Client Subnet (ECS) data, so DNS proxying can't be determined.",
      unmappedCountry:
        "Resolver reported an unrecognized client-subnet location — cannot compare.",
      unknownExitCountry:
        "Exit IP country unavailable (see O1) — cannot compare.",
      failed:
        "DNS egress probe didn't complete — retry when your network recovers.",
      thirdPartyNote:
        "Runs directly from your browser via a random ip-api.com subdomain; ip-api.com sees your exit IP, and this site never receives or stores it.",
      retryLabel: "Retry (queries ip-api.com again)",
    },
    O6: {
      title: "UDP Egress Consistency",
      meaning:
        "Many proxies only tunnel TCP reliably. Direct UDP traffic (WebRTC, QUIC/HTTP3, VoIP, some clients) can leak a different exit address than your TCP proxy.",
      reflexiveLabel: "UDP reflexive address",
      exitLabel: "Exit IP",
      mismatch:
        "UDP traffic appears to exit from a different address than your exit IP — UDP may be bypassing the proxy.",
      noMismatch:
        "UDP traffic exits from the same address as your exit IP — no UDP egress mismatch detected.",
      /** 三种「无从比对」各一条，且必须与命中／未命中在措辞上可区分（契约 §2.6 判定表第 2/3/4 行）。 */
      familyMismatch:
        "Fewer than two reflexive addresses matched your exit IP's address family (IPv4/IPv6) — cannot compare.",
      unknownExitIp: "Exit IP unavailable (see O1) — cannot compare.",
      stunDisagree:
        "The two STUN servers returned different addresses — cannot compare (common with multi-exit clusters or symmetric NAT).",
      /** 契约 §5.6 呈现约束：必须区分「浏览器不允许」与「探测超时」，且前者绝不渲染成绿色。 */
      webrtcUnavailable:
        "WebRTC is disabled in your browser, so UDP proxying can't be checked here. The CLI uses raw UDP sockets and isn't affected.",
      stunUnanswered:
        "Both STUN servers timed out — likely a temporary network issue. Please retry.",
      thirdPartyNote:
        "Uses WebRTC STUN against stun.cloudflare.com and stun.l.google.com; they see your UDP reflexive address, and this site never receives or stores it.",
      retryLabel: "Retry (probes stun.cloudflare.com & stun.l.google.com)",
    },
    C1: {
      title: "Real Public IP and Ownership",
      meaning:
        "Checks your real ISP public IP and ownership via a mainland China echo service (routed directly by rule-based proxies). A webpage can only see the proxy exit IP.",
    },
    C2: {
      /** 契约 §1 收缩：DNS 泄露判定拆到 O5，本项只剩「本地 DNS 服务器配置」（ADR-0014）。 */
      title: "Local DNS Server Configuration",
      meaning:
        "Reads the DNS servers configured on your OS, which a browser cannot access. Whether queries actually exit through the proxy is checked separately by O5.",
    },
    C3: {
      title: "Proxy Detection (env vars / system proxy / TUN)",
      meaning:
        "Inspects local proxy environment variables, system proxy settings, and TUN/VPN interfaces to catch cases where a proxy appears on without covering all traffic.",
    },
    C4: {
      title: "$TZ Timezone Consistency",
      meaning:
        "Compares the $TZ environment variable used by terminal tools against your exit IP timezone. A browser cannot read $TZ — O2 only checks the system timezone.",
    },
  },

  /** 检测卡区的两个分区标题（规格第 4 节第 2 项）。 */
  sections: {
    online: {
      title: "Web checks (6)",
      body: "Runs in your browser and on the Cloudflare edge — no installation needed.",
    },
    cli: {
      title: "CLI-only checks (4)",
      body: "Requires local OS access or direct-connect probing that a browser cannot perform.",
    },
  },

  /** 落地内容三段（规格第 4 节第 3 项）。 */
  landing: {
    why: {
      title: "Why check your network",
      /** 四栏枚举前的引导句（原型 .why-lede，新增结构性文案）。 */
      lede: "IP-sensitive tools and services flag subtle network inconsistencies. Four common issues account for most blocks:",
      /** 四栏枚举，顺序与 O4/O2/O3/C2 对应（原型 .why-grid）。 */
      items: [
        {
          title: "Exit IP type & abuse history",
          body: "Datacenter ranges, public proxies, and IPs with abuse history trigger blocks fastest.",
        },
        {
          title: "Timezone mismatch",
          body: "An exit IP in one country paired with a system clock in another is an immediate proxy tell.",
        },
        {
          title: "IPv6 leak",
          body: "IPv4-only proxies let IPv6 traffic go direct, exposing your real ISP location alongside the proxy.",
        },
        {
          title: "Local DNS configuration",
          body: "Domestic or ISP resolvers configured on your device can reveal which domains you look up.",
        },
      ],
      /** 前三项标签后缀（原型「网页可测」）；第四项（CLI-only）复用 coverage.needCli，不新造近义词。 */
      checkedOnlineTag: "Checked online",
      /** 段尾收束句，明示 C2 边界。 */
      foot: "This page checks the first three online (plus DNS and UDP egress leaks). Reading your local DNS server configuration requires local OS access and is CLI-only.",
    },
    install: {
      title: "Install the CLI for all 10 checks",
      body: "The web page gives a fast 6-item checkup. Install the CLI for all 10 checks — adding real public IP, local DNS config, proxy/TUN state, and $TZ timezone — using direct probes and your own quota.",
      /** 安装命令的适用平台（原型 .install-meta .plat），与 Cargo.toml 的 dist targets 一致。 */
      platforms: "macOS · Linux · Windows",
      /** 安装区块通往 /guide/ 的入口（spec docs/specs/2026-08-14-cli-guide-page.md 决策 3）。 */
      guideLink: "Read the CLI guide →",
      shotAlt:
        "Preflight CLI terminal report showing medium risk across 6 online checks (O1–O6) and 4 local checks (C1–C4).",
      shotCaption:
        "C1–C4 at the bottom run locally and inspect device settings a browser can't reach.",
    },
    compare: {
      title: "Web vs. CLI Comparison",
      columnId: "ID",
      columnItem: "Check item",
      columnWeb: "Web",
      columnCli: "CLI",
      auto: "Automatic",
      onDemand: "On demand",
      /**
       * CLI 覆盖全部 10 项（CLI README 功能表），这一列没有「—」的取值（C1 修复）。
       * 用带文字的「支持」而不是裸符号「✓」——屏幕阅读器对孤立符号的朗读不稳定（N3）。
       */
      available: "Yes",
      dash: "—",
    },
  },

  /** 页脚双栏披露（原型 .footer-cols）：按「自动发起／需手动触发」拆开。 */
  footer: {
    privacy: "This site stores none of your check results.",
    autoLabel: "Runs automatically",
    autoBody:
      "On page load, your browser directly queries ipify (IPv6), ip-api.com (DNS egress), and stun.cloudflare.com / stun.l.google.com (UDP egress).",
    onDemandLabel: "Triggered manually",
    onDemandBody:
      "IP risk check runs only when you trigger it: loads Cloudflare Turnstile for bot verification, then sends your exit IP to proxycheck.io and StopForumSpam.",
  },

  errors: {
    network: "Network request failed — please retry shortly.",
    /** 1001 / 4001：前端请求本身不合法，重试不会好转，措辞里不给「稍后重试」的暗示。 */
    badRequest:
      "Invalid request — this item couldn't be completed. Refresh and contact us if it persists.",
    malformed: "Incomplete response — treated as a check failure.",
    rateLimited: "Too many requests — please retry shortly.",
    humanVerification: "Human verification failed — please retry.",
    upstream: "Data source unavailable — check could not complete.",
    clientIp: "Couldn't determine your exit IP.",
    unknown: "Check failed — please retry shortly.",
  },

  dns: {
    title: "Public DNS Servers · Preflight",
    description:
      "Curated list of public DNS servers (Cloudflare, Google, Quad9, AliDNS, and more) by region and filtering type.",
    heading: "Public DNS Servers",
    tableHeaders: {
      ip: "IP",
      provider: "Provider",
      region: "Region",
      filter: "Filter",
    },
    variants: {
      standard: "Standard",
      security: "Security",
      family: "Family",
      adblock: "Ad-block",
    },
    cliHint:
      "To test reachability and latency from your machine, run preflight dns --check in the CLI.",
  },

  /**
   * CLI 使用手册页（/guide/，spec docs/specs/2026-08-14-cli-guide-page.md）。
   * 底稿是 docs/cli-guide.md——只谈「怎么用」，判级规则不复述（契约红线）。
   * `sections` 每项为统一形状（paras / code / table / after，空数组表示该块缺席）：
   * 统一形状让 en/zh 的结构约束经得起 `Widen` 类型的展开。
   */
  guide: {
    title: "CLI Guide · Preflight",
    description:
      "Preflight CLI usage guide: installation, commands, exit codes, configuration, JSON output, and common workflows.",
    heading: "CLI Guide",
    lede: "Run all 10 network checks from your terminal with an overall verdict and coverage summary. Probes contact third-party services directly without storing results. See the home page for what each check measures.",
    install: {
      heading: "Installation",
      intro: "Install the prebuilt binary from GitHub Releases:",
      linuxLabel: "Linux / macOS",
      windowsLabel: "Windows (PowerShell)",
      verify: "Verify the installation:",
    },
    sections: [
      {
        heading: "Quick start",
        paras: [
          "Run preflight with no arguments to start a checkup — no subcommand needed:",
        ],
        code: ["preflight"],
        table: { headers: [], rows: [] },
        after: [
          "Probes run concurrently and print the full report in one pass: overall verdict (low / medium / high risk, or “No verdict yet”) with coverage (n/10), followed by per-check results.",
          "Progress prints to stderr on interactive terminals only; stdout stays clean for pipes and file redirects.",
        ],
      },
      {
        heading: "Commands and options",
        paras: [
          "Five commands; running without a subcommand starts a checkup:",
        ],
        code: [
          "preflight [OPTIONS]            # checkup (default)",
          "preflight dns [--check]        # public DNS server list",
          "preflight config <ACTION>      # view and change configuration",
          "preflight update               # update to the latest release",
          "preflight uninstall [--purge]  # uninstall (--purge removes config too)",
        ],
        table: {
          headers: ["Option", "Notes"],
          rows: [
            [
              "--lang <LANG>",
              "Interface language (en / zh-hans). Global flag; accepted anywhere.",
            ],
            [
              "--json",
              "Machine-readable JSON output (checkup and dns). Must precede the subcommand.",
            ],
            [
              "-v, --verbose",
              "Expand per-check fields and explanations (default output is compact).",
            ],
            ["-V / --version", "Short version number / full version info."],
          ],
        },
        after: [
          "Language resolution order: --lang > config language > system locale > English (update and uninstall skip the config file).",
        ],
      },
      {
        heading: "Exit codes and output",
        paras: ["Exit codes are designed for scripts:"],
        code: [],
        table: {
          headers: ["Exit code", "Meaning"],
          rows: [
            [
              "0",
              "Checkup completed regardless of risk level — read the level from the report or JSON so scripts can separate high risk from tool errors.",
            ],
            [
              "1",
              "Tool error (invalid configuration, unsupported language, etc.).",
            ],
            [
              "2",
              "Checkup ran but produced no contributing signal (“No verdict yet”). The report still prints.",
            ],
          ],
        },
        after: [
          "Colors turn off automatically on non-TTY stdout (pipes/redirects), or via NO_COLOR / config set no-color true. Width adapts to the terminal and falls back to a fixed width when redirected.",
        ],
      },
      {
        heading: "preflight dns",
        paras: [
          "Lists the built-in public DNS servers (IP / Provider / Region / Filter — shared with the DNS list page). Pass --check to send a real UDP query to each server for reachability and latency:",
        ],
        code: [
          "preflight dns",
          "preflight dns --check",
          "preflight --json dns --check",
        ],
        table: {
          headers: ["Status", "Criteria"],
          rows: [
            [
              "ok",
              "Response received with matching TXID, RCODE NOERROR, and at least one non-private A record.",
            ],
            [
              "suspicious",
              "Response received but fails one or more criteria above — possible hijacking or pollution.",
            ],
            ["unreachable", "No valid response before timeout."],
          ],
        },
        after: [],
      },
      {
        heading: "preflight config",
        paras: [
          "Use path to print the active file path, list / get for effective merged values, and set / unset to update the config file:",
        ],
        code: [
          "preflight config set language zh-hans",
          "preflight config set timeout 20",
          "preflight config set proxycheck-key   # interactive prompt, hidden input",
          "preflight config unset timeout",
        ],
        table: {
          headers: ["Key", "Values", "Default", "Notes"],
          rows: [
            ["language", "en / zh-hans", "system locale", "Interface language"],
            [
              "proxycheck-key",
              "interactive prompt",
              "unset",
              "proxycheck.io API key — see below",
            ],
            ["timeout", "1–120 (seconds)", "10", "Network probe timeout"],
            ["no-color", "true / false", "false", "Disable colored output"],
          ],
        },
        after: [
          "Only these four keys are accepted — verdict thresholds and check toggles are not configurable.",
          "proxycheck-key has no plaintext flag so keys stay out of shell history and ps listings. If a setting is overridden by a higher-priority source, stderr prints a notice.",
        ],
      },
      {
        heading: "Config file, precedence, and env vars",
        paras: [
          "Precedence: CLI flag > environment variable > config file > built-in default.",
          "The TOML config file uses underscore keys (proxycheck_key, no_color) and rejects unknown keys loudly. Default paths: $XDG_CONFIG_HOME/preflight/config.toml (or ~/.config/preflight/config.toml) on Linux/macOS with mode 600; %APPDATA%\\preflight\\config.toml on Windows.",
        ],
        code: [],
        table: {
          headers: ["Variable", "Effect"],
          rows: [
            [
              "PROXYCHECK_API_KEY",
              "Overrides proxycheck_key in the config file; empty value counts as unset.",
            ],
            [
              "NO_COLOR",
              "Disables colored output when present and non-empty (no-color.org convention).",
            ],
            ["PREFLIGHT_CONFIG", "Overrides the config file path."],
          ],
        },
        after: [],
      },
      {
        heading: "proxycheck API key",
        paras: [
          "IP risk (O4) and ownership lookups (O1/C1) use proxycheck.io. Without a key, anonymous quota is 100 queries/day per exit IP (shared with other users on the same proxy node); a free key raises this to 1,000/day:",
        ],
        code: [
          "preflight config set proxycheck-key    # or: export PROXYCHECK_API_KEY=…",
          "preflight config get proxycheck-key    # reports set / unset only",
        ],
        table: { headers: [], rows: [] },
        after: [
          "The key never appears in reports, --json, or errors. CLI requests go straight to proxycheck using your own quota and never touch the web site's shared quota.",
        ],
      },
      {
        heading: "--json output",
        paras: [
          "preflight --json prints a single JSON object: verdict (stage: insufficient / preliminary / full; level is null when insufficient), coverage (done / failed / total), tri-state signals (true / false / null — null means unknown, not false), and per-check entries under checks (failed entries carry reason: upstream, quotaExhausted, or local).",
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
          'preflight --json dns uses a separate schema: { "servers": [ … ] }, with ip / name / region / variant and an optional check object when --check is passed.',
        ],
      },
      {
        heading: "Update and uninstall",
        paras: [
          "Update to the latest release or remove the binary from your machine:",
        ],
        code: [
          "preflight update",
          "preflight uninstall",
          "preflight uninstall --purge",
        ],
        table: { headers: [], rows: [] },
        after: [
          "update checks GitHub Releases and reruns the official installer (official installer copies only; rebuild source installs manually).",
          "uninstall removes the binary and install receipt while keeping your config; add --purge to remove the default config directory as well (custom PREFLIGHT_CONFIG paths are untouched).",
        ],
      },
    ],
    scenarios: {
      heading: "Typical scenarios",
      items: [
        {
          title: "After switching proxy nodes",
          body: "Confirm DNS, UDP, and IPv6 aren't bypassing the proxy and that exit IP risk is acceptable before using sensitive services.",
          code: ["preflight"],
        },
        {
          title: "Scripts and automation",
          body: "Pair --json with exit codes: the exit code signals completion, while the risk level comes from JSON.",
          code: [
            "out=$(preflight --json) || exit 1",
            "level=$(echo \"$out\" | jq -r '.verdict.level')",
            '[ "$level" = "high" ] && echo "high-risk exit, aborting" >&2 && exit 1',
          ],
        },
        {
          title: "Proxy enabled, yet still flagged",
          body: "Check O5 (DNS egress), O6 (UDP egress), O3 (IPv6 leak), and C3 (TUN off); add -v for full fields and explanations.",
          code: ["preflight -v"],
        },
        {
          title: "Choosing a usable public DNS",
          body: "Measure reachability and latency for every listed server from your machine while flagging suspicious answers.",
          code: ["preflight dns --check"],
        },
        {
          title: "Probes time out on a slow network",
          body: "Raise the probe timeout (1–120 seconds).",
          code: ["preflight config set timeout 30"],
        },
      ],
    },
  },

  /**
   * 隐私说明与使用条款（spec docs/specs/2026-08-14-legal-pages.md）。
   * 这里的每一句都是对现网行为的陈述——第三方清单、p=0/tag=0、localStorage 只存主题——
   * 行为改了，这段文案必须同步改，否则页面就成了与事实不符的声明。
   */
  legal: {
    privacyLink: "Privacy",
    termsLink: "Terms",
    privacy: {
      updated: "Last updated: 2026-12-13",
      title: "Privacy · Preflight",
      heading: "Privacy",
      lede: "No accounts, no database, no analytics. Nothing you check here is stored.",
      sections: [
        {
          heading: "What we store",
          body: "Nothing personal and no check data. Checks run in your browser or pass through our Worker to third-party APIs and back to you; no IP address, result, or report is stored (only an anonymous daily counter is kept for the shared risk-check quota).",
        },
        {
          heading: "Third-party services",
          body: "On page load, your browser directly contacts ipify (IPv6), ip-api.com (DNS egress), and stun.cloudflare.com / stun.l.google.com (UDP egress). When you manually run the IP risk check, your browser loads Cloudflare Turnstile for bot verification, and our Worker forwards your exit IP to proxycheck.io and StopForumSpam. Each service receives your exit IP under its own privacy policy.",
        },
        {
          heading: "Cookies and local storage",
          body: "No cookies and no analytics. Only your theme preference (light / dark) is saved under preflight-theme in localStorage and never leaves your browser. Language is determined solely by the URL path.",
        },
        {
          heading: "Untagged risk lookups",
          body: "Requests to proxycheck.io carry p=0 (compact output) and tag=0 so lookups are not tagged or logged as labelled detections in their dashboard.",
        },
        {
          heading: "Command-line tool",
          body: "Preflight CLI contacts third-party services directly and never routes checks through this site. It stores no check results and only writes your local configuration file when configured.",
        },
        {
          heading: "Hosting",
          body: "Hosted on Cloudflare Workers. Cloudflare processes incoming requests at its edge and supplies the exit IP geolocation used by O1.",
        },
      ],
    },
    terms: {
      updated: "Last updated: 2026-12-13",
      contactHeading: "Contact us",
      title: "Terms · Preflight",
      heading: "Terms",
      lede: "A free diagnostic tool provided as is — use it only on networks you are authorized to test.",
      sections: [
        {
          heading: "Provided as is",
          body: "Preflight is provided free of charge, as is, with no warranties of any kind. Checks may fail, return outdated data, or become unavailable without notice.",
        },
        {
          heading: "Signals, not guarantees",
          body: "Results reflect signals observed at one moment from one vantage point. A clean verdict does not guarantee anonymity, security, or compliance, and a flagged result does not prove wrongdoing. Do not rely on it as the sole basis for critical decisions.",
        },
        {
          heading: "Acceptable use",
          body: "Test only networks you own or are authorized to check. Do not automate high-volume requests against site endpoints, or use Preflight for attacks or evading abuse controls. Rate limits and daily quotas apply and may change without notice.",
        },
        {
          heading: "Third-party services",
          body: "Checks rely on ipify, ip-api.com, Cloudflare (STUN and Turnstile), Google STUN, proxycheck.io, and StopForumSpam. Their data, availability, and terms are their own; we make no guarantees regarding them.",
        },
        {
          heading: "Availability",
          body: "There is no uptime commitment. Endpoints, checks, and the site itself may change or be discontinued at any time.",
        },
        {
          heading: "Liability",
          body: "To the maximum extent permitted by law, we are not liable for any loss or damage arising from your use of, or reliance on, Preflight or its results.",
        },
      ],
    },
  },
} as const;

/**
 * 把 EN 的字面量类型（`"Exit IP"` 这种具体字符串）拓宽成 `string`。
 * 各语种按 `Copy`（而非 `typeof EN`）类型检查，这样译文不必凑巧等于某个英文字面量，
 * 同时保留结构约束：漏译、多译一个字段照样是编译错误。
 */
type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly Widen<U>[]
    : { [K in keyof T]: Widen<T[K]> };

export type Copy = Widen<typeof EN>;
