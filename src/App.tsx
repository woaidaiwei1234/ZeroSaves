import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Compass,
  Download,
  FileArchive,
  Gamepad2,
  Github,
  HardDrive,
  Languages,
  Layers,
  Moon,
  PlusCircle,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import { CollectorView } from './components/CollectorView';
import { CommandPalette } from './components/CommandPalette';
import { GameDetailView } from './components/GameDetailView';
import { GamePoster } from './components/GamePoster';
import { LocalVaultView } from './components/LocalVaultView';
import { SaveCard } from './components/SaveCard';
import { GAMES_CATALOG } from './data/games';
import { NETWORK_SAVES } from './data/saves';
import type { GameGenre, LocalVaultSave, NetworkSaveEntry, SaveCategory, SaveSource } from './types/saves';
import { getSteamHeroUrl, triggerFileDownload } from './utils/helpers';
import { CATEGORY_LABELS, GENRE_LABELS, SOURCE_LABELS, UI_TEXT, type Locale } from './utils/i18n';
import {
  deleteVaultSave,
  listVaultSaves,
  loadBookmarks,
  loadSubmittedNetworkSaves,
  putVaultSave,
  saveBookmarks,
  saveSubmittedNetworkSaves,
} from './utils/vaultDb';

type NavTab = 'discover' | 'games' | 'saves' | 'vault' | 'collect';

export const App: React.FC = () => {
  const [nav, setNav] = useState<NavTab>('discover');
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [vaultDefaultGameId, setVaultDefaultGameId] = useState<string | null>(null);

  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [locale, setLocale] = useState<Locale>('zh');
  const [cmdOpen, setCmdOpen] = useState(false);

  // Filters
  const [genreFilter, setGenreFilter] = useState<GameGenre | 'all'>('all');
  const [gameSearch, setGameSearch] = useState('');
  const [saveQuery, setSaveQuery] = useState('');
  const [saveGameFilter, setSaveGameFilter] = useState<string>('all');
  const [saveCatFilter, setSaveCatFilter] = useState<SaveCategory | 'all'>('all');
  const [saveSourceFilter, setSaveSourceFilter] = useState<SaveSource | 'all'>('all');
  const [saveSort, setSaveSort] = useState<'popular' | 'newest' | 'files'>('popular');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  // Featured carousel index
  const featuredGames = useMemo(() => GAMES_CATALOG.filter((g) => g.featured), []);
  const [heroIdx, setHeroIdx] = useState(0);

  // User data (IndexedDB vault + local submitted network saves + bookmarks)
  const [vaultSaves, setVaultSaves] = useState<LocalVaultSave[]>([]);
  const [userNetworkSaves, setUserNetworkSaves] = useState<NetworkSaveEntry[]>(() =>
    loadSubmittedNetworkSaves()
  );
  const [bookmarks, setBookmarks] = useState<Set<string>>(() => new Set(loadBookmarks()));

  const t = UI_TEXT[locale];

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    listVaultSaves()
      .then(setVaultSaves)
      .catch(() => {});
  }, []);

  // Global Ctrl+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const allSaves = useMemo(
    () => [...userNetworkSaves, ...NETWORK_SAVES],
    [userNetworkSaves]
  );

  const gameMap = useMemo(() => new Map(GAMES_CATALOG.map((g) => [g.id, g])), []);

  const saveCountByGame = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of allSaves) {
      map.set(s.gameId, (map.get(s.gameId) ?? 0) + 1);
    }
    return map;
  }, [allSaves]);

  const directPackCount = useMemo(
    () => allSaves.filter((s) => s.source === 'github_direct' && s.category !== 'tool_manager').length,
    [allSaves]
  );

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveBookmarks(Array.from(next));
      return next;
    });
  };

  const handleAddNetworkSave = (entry: NetworkSaveEntry) => {
    setUserNetworkSaves((prev) => {
      const next = [entry, ...prev];
      saveSubmittedNetworkSaves(next);
      return next;
    });
  };

  const handleVaultAdd = async (entry: LocalVaultSave) => {
    await putVaultSave(entry);
    const updated = await listVaultSaves();
    setVaultSaves(updated);
  };

  const handleVaultDelete = async (id: string) => {
    await deleteVaultSave(id);
    setVaultSaves((prev) => prev.filter((item) => item.id !== id));
  };

  const handleVaultDownload = (entry: LocalVaultSave) => {
    if (entry.blob) {
      triggerFileDownload(entry.fileName, entry.blob);
    }
  };

  const openGameDetail = (gameId: string) => {
    setSelectedGameId(gameId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filtered games for Games Library & Discover
  const filteredGames = useMemo(() => {
    const q = gameSearch.trim().toLowerCase();
    return GAMES_CATALOG.filter((g) => {
      if (genreFilter !== 'all' && g.genre !== genreFilter) return false;
      if (!q) return true;
      return (
        g.titleZh.toLowerCase().includes(q) ||
        g.titleEn.toLowerCase().includes(q) ||
        g.developer.toLowerCase().includes(q)
      );
    });
  }, [genreFilter, gameSearch]);

  // Filtered & sorted saves feed
  const filteredSaves = useMemo(() => {
    const q = saveQuery.trim().toLowerCase();
    const list = allSaves.filter((s) => {
      if (saveGameFilter !== 'all' && s.gameId !== saveGameFilter) return false;
      if (saveCatFilter !== 'all' && s.category !== saveCatFilter) return false;
      if (saveSourceFilter !== 'all' && s.source !== saveSourceFilter) return false;
      if (bookmarkedOnly && !bookmarks.has(s.id)) return false;
      if (!q) return true;
      const g = gameMap.get(s.gameId);
      return (
        s.titleZh.toLowerCase().includes(q) ||
        s.titleEn.toLowerCase().includes(q) ||
        s.summaryZh.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q) ||
        s.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        (g && (g.titleZh.toLowerCase().includes(q) || g.titleEn.toLowerCase().includes(q)))
      );
    });

    return [...list].sort((a, b) => {
      if (saveSort === 'newest') return b.updatedAt.localeCompare(a.updatedAt);
      if (saveSort === 'files') return (b.fileCount ?? 0) - (a.fileCount ?? 0);
      // Popular: prioritize real playable save archives & direct raw files first, then stars
      const scoreA =
        (a.category === 'tool_manager' ? 0 : 1000) +
        (a.files?.length ? 300 : 0) +
        (a.stars ?? 0) +
        Math.min(150, a.fileCount ?? 0);
      const scoreB =
        (b.category === 'tool_manager' ? 0 : 1000) +
        (b.files?.length ? 300 : 0) +
        (b.stars ?? 0) +
        Math.min(150, b.fileCount ?? 0);
      return scoreB - scoreA;
    });
  }, [allSaves, saveGameFilter, saveCatFilter, saveSourceFilter, bookmarkedOnly, bookmarks, saveQuery, saveSort, gameMap]);

  const activeGame = selectedGameId ? gameMap.get(selectedGameId) ?? null : null;
  const heroGame = featuredGames[heroIdx % featuredGames.length] ?? GAMES_CATALOG[0];
  const heroBgUrl = getSteamHeroUrl(heroGame.steamAppId);

  return (
    <div className="zs-layout">
      {/* Left Navigation Sidebar (Hydra / Heroic / Modrinth Style) */}
      <aside className="zs-sidebar">
        <button
          type="button"
          className="zs-brand"
          onClick={() => {
            setSelectedGameId(null);
            setNav('discover');
          }}
        >
          <div className="zs-brand-mark">
            <Layers size={18} />
          </div>
          <div className="zs-brand-copy">
            <strong>{t.brand}</strong>
            <span>{t.brandSub}</span>
          </div>
        </button>

        <button type="button" className="zs-cmd-trigger" onClick={() => setCmdOpen(true)}>
          <Search size={14} />
          <span>{locale === 'zh' ? '快捷搜索…' : 'Quick Search…'}</span>
          <kbd>Ctrl K</kbd>
        </button>

        <nav className="zs-nav-list">
          <button
            type="button"
            className={`zs-nav-item ${nav === 'discover' && !activeGame ? 'active' : ''}`}
            onClick={() => {
              setSelectedGameId(null);
              setNav('discover');
            }}
          >
            <Compass size={16} />
            <span>{t.navDiscover}</span>
          </button>

          <button
            type="button"
            className={`zs-nav-item ${nav === 'games' || activeGame ? 'active' : ''}`}
            onClick={() => {
              setSelectedGameId(null);
              setNav('games');
            }}
          >
            <Gamepad2 size={16} />
            <span>{t.navGames}</span>
            <span className="zs-nav-badge">{GAMES_CATALOG.length}</span>
          </button>

          <button
            type="button"
            className={`zs-nav-item ${nav === 'saves' && !activeGame ? 'active' : ''}`}
            onClick={() => {
              setSelectedGameId(null);
              setNav('saves');
            }}
          >
            <FileArchive size={16} />
            <span>{t.navSaves}</span>
            <span className="zs-nav-badge">{allSaves.length}</span>
          </button>

          <div className="zs-nav-divider" />

          <button
            type="button"
            className={`zs-nav-item ${nav === 'vault' && !activeGame ? 'active' : ''}`}
            onClick={() => {
              setSelectedGameId(null);
              setNav('vault');
            }}
          >
            <HardDrive size={16} />
            <span>{t.navVault}</span>
            <span className="zs-nav-badge green">{vaultSaves.length}</span>
          </button>

          <button
            type="button"
            className={`zs-nav-item ${nav === 'collect' && !activeGame ? 'active' : ''}`}
            onClick={() => {
              setSelectedGameId(null);
              setNav('collect');
            }}
          >
            <PlusCircle size={16} />
            <span>{t.navCollect}</span>
          </button>
        </nav>

        {/* Quick Genre Shortcuts */}
        <div className="zs-sidebar-section">
          <div className="zs-sidebar-heading">
            {locale === 'zh' ? '按品类浏览' : 'Browse Genres'}
          </div>
          {(Object.keys(GENRE_LABELS) as GameGenre[]).map((g) => (
            <button
              key={g}
              type="button"
              className={`zs-genre-link ${genreFilter === g && nav === 'games' ? 'active' : ''}`}
              onClick={() => {
                setSelectedGameId(null);
                setGenreFilter(g);
                setNav('games');
              }}
            >
              <span>{locale === 'zh' ? GENRE_LABELS[g].zh : GENRE_LABELS[g].en}</span>
              <span className="zs-meta-muted">
                {GAMES_CATALOG.filter((item) => item.genre === g).length}
              </span>
            </button>
          ))}
        </div>

        <div className="zs-sidebar-footer">
          <a
            href="https://github.com/woaidaiwei1234/ZeroSaves"
            target="_blank"
            rel="noreferrer"
            className="zs-gh-pill"
          >
            <Github size={14} />
            <span>woaidaiwei1234/ZeroSaves</span>
          </a>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="zs-main-shell">
        <header className="zs-topbar">
          <div className="zs-topbar-stats">
            <span className="zs-top-metric">
              <strong>{GAMES_CATALOG.length}</strong> {t.statsGames}
            </span>
            <span className="zs-top-metric">
              <strong>{allSaves.length}</strong> {t.statsSaves}
            </span>
            <span className="zs-top-metric accent">
              <strong>{directPackCount}</strong> {t.statsDirect}
            </span>
          </div>

          <div className="zs-topbar-actions">
            <button
              type="button"
              className="zs-icon-pill"
              title={theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
              onClick={() => setTheme((th) => (th === 'dark' ? 'light' : 'dark'))}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button
              type="button"
              className="zs-icon-pill"
              title="中文 / English"
              onClick={() => setLocale((l) => (l === 'zh' ? 'en' : 'zh'))}
            >
              <Languages size={15} />
            </button>
          </div>
        </header>

        <main className="zs-content">
          {activeGame ? (
            <GameDetailView
              game={activeGame}
              saves={allSaves.filter((s) => s.gameId === activeGame.id)}
              vaultSaves={vaultSaves.filter((v) => v.gameId === activeGame.id)}
              bookmarks={bookmarks}
              onToggleBookmark={toggleBookmark}
              onBack={() => setSelectedGameId(null)}
              onDownloadVaultSave={handleVaultDownload}
              onGoToVault={(gid) => {
                setVaultDefaultGameId(gid);
                setSelectedGameId(null);
                setNav('vault');
              }}
              locale={locale}
            />
          ) : nav === 'discover' ? (
            <div className="zs-section-stack">
              {/* Spotlight Hero Banner (Hydra Launcher Inspired) */}
              <section className="zs-spotlight">
                {heroBgUrl ? (
                  <div
                    className="zs-spotlight-bg"
                    style={{ backgroundImage: `url(${heroBgUrl})` }}
                  />
                ) : (
                  <div
                    className="zs-spotlight-bg"
                    style={{
                      background: `linear-gradient(125deg, ${heroGame.accentColors[0]}, ${heroGame.accentColors[1]})`,
                    }}
                  />
                )}
                <div className="zs-spotlight-scrim" />

                <div className="zs-spotlight-body">
                  <div className="zs-spotlight-tag">
                    <Sparkles size={13} />
                    <span>{t.featuredTag}</span>
                  </div>
                  <h1 className="zs-spotlight-title">
                    {locale === 'zh' ? heroGame.titleZh : heroGame.titleEn}
                  </h1>
                  <p className="zs-spotlight-desc">
                    {locale === 'zh' ? heroGame.summaryZh : heroGame.summaryEn}
                  </p>
                  <div className="zs-spotlight-actions">
                    <button
                      type="button"
                      className="zs-btn primary lg"
                      onClick={() => openGameDetail(heroGame.id)}
                    >
                      <Download size={15} />
                      <span>
                        {t.exploreGame} ({saveCountByGame.get(heroGame.id) ?? 0})
                      </span>
                    </button>
                    <button
                      type="button"
                      className="zs-btn glass"
                      onClick={() => setNav('saves')}
                    >
                      <span>{t.navSaves}</span>
                    </button>
                  </div>

                  <div className="zs-spotlight-switcher">
                    {featuredGames.map((fg, i) => (
                      <button
                        key={fg.id}
                        type="button"
                        className={`zs-dot-pill ${i === heroIdx % featuredGames.length ? 'active' : ''}`}
                        onClick={() => setHeroIdx(i)}
                      >
                        {locale === 'zh' ? fg.titleZh : fg.titleEn}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {/* Popular Categorized Games Strip */}
              <section>
                <div className="zs-row-head">
                  <h2>{locale === 'zh' ? '热门游戏存档专区' : 'Popular Game Save Hubs'}</h2>
                  <button
                    type="button"
                    className="zs-link-btn"
                    onClick={() => {
                      setGenreFilter('all');
                      setNav('games');
                    }}
                  >
                    {locale === 'zh'
                      ? `查看全部 ${GAMES_CATALOG.length} 款游戏 →`
                      : `View all ${GAMES_CATALOG.length} games →`}
                  </button>
                </div>

                <div className="zs-poster-grid">
                  {GAMES_CATALOG.slice(0, 12).map((game) => (
                    <button
                      key={game.id}
                      type="button"
                      className="zs-game-card"
                      onClick={() => openGameDetail(game.id)}
                    >
                      <div className="zs-game-card-art">
                        <GamePoster game={game} variant="portrait" locale={locale} />
                        <span className="zs-card-count-badge">
                          {saveCountByGame.get(game.id) ?? 0} {t.savesCount}
                        </span>
                      </div>
                      <div className="zs-game-card-meta">
                        <strong>{locale === 'zh' ? game.titleZh : game.titleEn}</strong>
                        <span>
                          {locale === 'zh'
                            ? GENRE_LABELS[game.genre].zh
                            : GENRE_LABELS[game.genre].en}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Direct-Download Verified Highlights */}
              <section>
                <div className="zs-row-head">
                  <h2>
                    {locale === 'zh'
                      ? '精选直链存档（含单文件 `.sav / .dat / .lsv / .celeste` 秒下）'
                      : 'Verified Direct-Download Save Packs'}
                  </h2>
                  <button type="button" className="zs-link-btn" onClick={() => setNav('saves')}>
                    {locale === 'zh' ? '进入全网存档流 →' : 'Browse all saves →'}
                  </button>
                </div>

                <div className="zs-save-list">
                  {allSaves
                    .filter((s) => s.files && s.files.length > 0)
                    .slice(0, 6)
                    .map((save) => (
                      <SaveCard
                        key={save.id}
                        save={save}
                        game={gameMap.get(save.gameId)}
                        bookmarked={bookmarks.has(save.id)}
                        onToggleBookmark={toggleBookmark}
                        onOpenGame={openGameDetail}
                        locale={locale}
                      />
                    ))}
                </div>
              </section>
            </div>
          ) : nav === 'games' ? (
            <div className="zs-section-stack">
              <div className="zs-page-head">
                <div>
                  <h1 className="zs-page-title">
                    <Gamepad2 size={22} className="zs-accent-text" />
                    <span>{t.navGames}</span>
                  </h1>
                  <p className="zs-page-desc">
                    {locale === 'zh'
                      ? `已收录 ${GAMES_CATALOG.length} 款热门单机/主机游戏，点击任意游戏查看该作专属网络存档、官方路径与一键备份命令。`
                      : `${GAMES_CATALOG.length} categorized PC & console titles. Click any game for verified saves, save paths, and safe backup commands.`}
                  </p>
                </div>
                <div className="zs-search-pill">
                  <Search size={14} />
                  <input
                    type="text"
                    value={gameSearch}
                    onChange={(e) => setGameSearch(e.target.value)}
                    placeholder={locale === 'zh' ? '筛选游戏名或开发商…' : 'Filter game or studio…'}
                  />
                </div>
              </div>

              <div className="zs-filter-chips">
                <button
                  type="button"
                  className={`zs-chip ${genreFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setGenreFilter('all')}
                >
                  {t.allGenres} ({GAMES_CATALOG.length})
                </button>
                {(Object.keys(GENRE_LABELS) as GameGenre[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`zs-chip ${genreFilter === g ? 'active' : ''}`}
                    onClick={() => setGenreFilter(g)}
                  >
                    {locale === 'zh' ? GENRE_LABELS[g].zh : GENRE_LABELS[g].en}
                  </button>
                ))}
              </div>

              <div className="zs-poster-grid">
                {filteredGames.map((game) => (
                  <button
                    key={game.id}
                    type="button"
                    className="zs-game-card"
                    onClick={() => openGameDetail(game.id)}
                  >
                    <div className="zs-game-card-art">
                      <GamePoster game={game} variant="portrait" locale={locale} />
                      <span className="zs-card-count-badge">
                        {saveCountByGame.get(game.id) ?? 0} {t.savesCount}
                      </span>
                    </div>
                    <div className="zs-game-card-meta">
                      <strong>{locale === 'zh' ? game.titleZh : game.titleEn}</strong>
                      <span>
                        {game.developer} · {game.releaseYear}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : nav === 'saves' ? (
            <div className="zs-section-stack">
              <div className="zs-page-head">
                <div>
                  <h1 className="zs-page-title">
                    <FileArchive size={22} className="zs-accent-text" />
                    <span>{t.navSaves}</span>
                  </h1>
                  <p className="zs-page-desc">
                    {locale === 'zh'
                      ? '按游戏、存档类型、来源渠道与关键词精准筛选全网已核验游戏存档与开源存档工具。'
                      : 'Filter all verified public save archives, direct raw files, and open-source save utilities.'}
                  </p>
                </div>
              </div>

              {/* Modrinth-inspired filter bar */}
              <div className="zs-filter-toolbar">
                <div className="zs-search-pill grow">
                  <Search size={14} />
                  <input
                    type="text"
                    value={saveQuery}
                    onChange={(e) => setSaveQuery(e.target.value)}
                    placeholder={t.searchShortcut}
                  />
                </div>

                <select
                  className="zs-select"
                  value={saveGameFilter}
                  onChange={(e) => setSaveGameFilter(e.target.value)}
                >
                  <option value="all">{t.allGames}</option>
                  {GAMES_CATALOG.map((g) => (
                    <option key={g.id} value={g.id}>
                      {locale === 'zh' ? g.titleZh : g.titleEn}
                    </option>
                  ))}
                </select>

                <select
                  className="zs-select"
                  value={saveCatFilter}
                  onChange={(e) => setSaveCatFilter(e.target.value as SaveCategory | 'all')}
                >
                  <option value="all">{t.allCategories}</option>
                  {(Object.keys(CATEGORY_LABELS) as SaveCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {locale === 'zh' ? CATEGORY_LABELS[k].zh : CATEGORY_LABELS[k].en}
                    </option>
                  ))}
                </select>

                <select
                  className="zs-select"
                  value={saveSourceFilter}
                  onChange={(e) => setSaveSourceFilter(e.target.value as SaveSource | 'all')}
                >
                  <option value="all">{t.allSources}</option>
                  {(Object.keys(SOURCE_LABELS) as SaveSource[]).map((k) => (
                    <option key={k} value={k}>
                      {locale === 'zh' ? SOURCE_LABELS[k].zh : SOURCE_LABELS[k].en}
                    </option>
                  ))}
                </select>

                <select
                  className="zs-select"
                  value={saveSort}
                  onChange={(e) => setSaveSort(e.target.value as 'popular' | 'newest' | 'files')}
                >
                  <option value="popular">{t.sortPopular}</option>
                  <option value="newest">{t.sortNewest}</option>
                  <option value="files">{t.sortFiles}</option>
                </select>

                <button
                  type="button"
                  className={`zs-btn ${bookmarkedOnly ? 'primary' : 'outline'}`}
                  onClick={() => setBookmarkedOnly((v) => !v)}
                >
                  <Bookmark size={14} />
                  <span>{t.bookmarkedOnly}</span>
                </button>
              </div>

              <div className="zs-save-list">
                {filteredSaves.length === 0 ? (
                  <div className="zs-empty-state">{t.noResults}</div>
                ) : (
                  filteredSaves.map((save) => (
                    <SaveCard
                      key={save.id}
                      save={save}
                      game={gameMap.get(save.gameId)}
                      bookmarked={bookmarks.has(save.id)}
                      onToggleBookmark={toggleBookmark}
                      onOpenGame={openGameDetail}
                      locale={locale}
                    />
                  ))
                )}
              </div>
            </div>
          ) : nav === 'vault' ? (
            <LocalVaultView
              vaultSaves={vaultSaves}
              defaultGameId={vaultDefaultGameId}
              onSaveAdded={handleVaultAdd}
              onSaveDeleted={handleVaultDelete}
              onDownloadSave={handleVaultDownload}
              locale={locale}
            />
          ) : (
            <CollectorView
              allSaves={allSaves}
              onAddSave={handleAddNetworkSave}
              locale={locale}
            />
          )}
        </main>
      </div>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        games={GAMES_CATALOG}
        saves={allSaves}
        onSelectGame={openGameDetail}
        onSelectSave={(save) => openGameDetail(save.gameId)}
        locale={locale}
      />
    </div>
  );
};
