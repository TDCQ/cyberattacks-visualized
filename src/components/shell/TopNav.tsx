import { brand, modeTabs } from '../../data/course'

type Props = {
  search: string
  onSearch: (value: string) => void
  dark: boolean
  onToggleTheme: () => void
  lang: 'zh' | 'en'
  onToggleLang: () => void
}

const tabIcons: Record<string, string> = {
  tutorial: 'M4 6h16M4 12h16M4 18h10',
  playground: 'M5 3l14 9-14 9V3z',
  practice: 'M9 12l2 2 4-4M7 20h10a2 2 0 002-2V6a2 2 0 00-2-2H7a2 2 0 00-2 2v12a2 2 0 002 2z',
  reference: 'M4 19.5A2.5 2.5 0 016.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z',
}

export function TopNav({ search, onSearch, dark, onToggleTheme, lang, onToggleLang }: Props) {
  return (
    <header className="shell-topnav">
      <div className="shell-brand">
        <span className="shell-brand-mark" aria-hidden>
          <svg viewBox="0 0 32 32" width="28" height="28">
            <defs>
              <linearGradient id="brandCube" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#cf7b57" />
                <stop offset="100%" stopColor="#c46c48" />
              </linearGradient>
            </defs>
            <path d="M16 3l11 6.5v13L16 29 5 22.5v-13L16 3z" fill="url(#brandCube)" opacity="0.9" />
            <path d="M16 3v13l11 6.5V9.5L16 3z" fill="#fff" opacity="0.25" />
            <path d="M16 16L5 9.5v13L16 29V16z" fill="#000" opacity="0.12" />
          </svg>
        </span>
        <div className="shell-brand-text">
          <span className="shell-brand-name">{brand.name}</span>
          <span className="shell-brand-sub">{brand.nameZh}：{brand.tagline}</span>
        </div>
      </div>

      <nav className="shell-modes" aria-label="模式">
        {modeTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`shell-mode ${tab.active ? 'is-active' : ''}`}
            disabled={!tab.active}
            title={tab.active ? undefined : '即将推出'}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d={tabIcons[tab.id]} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {tab.label}
          </button>
        ))}
      </nav>

      <label className="shell-search">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="搜索主题..."
          aria-label="搜索主题"
        />
        <kbd>Ctrl K</kbd>
      </label>

      <div className="shell-utils">
        <button type="button" className="shell-util" onClick={onToggleLang} aria-label="切换语言">
          {lang === 'zh' ? '中文' : 'EN'}
        </button>
        <button type="button" className="shell-util" onClick={onToggleTheme} aria-label="切换主题">
          {dark ? (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeLinecap="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M21 14.5A8.5 8.5 0 1110.5 3a7 7 0 0010.5 11.5z" strokeLinejoin="round" />
            </svg>
          )}
        </button>
        <a
          className="shell-util shell-profile"
          href="https://www.huntress.com/blog/most-common-cyberattacks"
          target="_blank"
          rel="noreferrer"
          aria-label="内容来源"
          title="Huntress 参考文章"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </a>
      </div>
    </header>
  )
}
