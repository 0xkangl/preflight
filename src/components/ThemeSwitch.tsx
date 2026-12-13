// 右上角双态单键主题切换：仅在浅色 / 深色间直切，移除下拉菜单与跟随系统手动项。
// 默认无存储覆盖时自动跟随系统 prefers-color-scheme（详见 ../theme.ts）。

import { useCopy } from "../i18n";
import { useTheme } from "../theme";

/** 太阳图标：当前处于浅色模式。 */
function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2.5 12h2.2M19.3 12h2.2M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56" />
    </svg>
  );
}

/** 月牙图标：当前处于深色模式。 */
function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.2 14.3A8.4 8.4 0 0 1 9.7 3.8a8.4 8.4 0 1 0 10.5 10.5z" />
    </svg>
  );
}

export function ThemeSwitch() {
  const COPY = useCopy();
  const { resolved, toggleTheme } = useTheme();
  const label =
    resolved === "dark"
      ? COPY.nav.theme.switchToLight
      : COPY.nav.theme.switchToDark;

  return (
    <button
      type="button"
      className="theme-switch"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
    >
      {resolved === "dark" ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}
