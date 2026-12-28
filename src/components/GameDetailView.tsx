import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderOpen,
  HardDrive,
  ShieldCheck,
  Terminal,
  Wrench,
} from 'lucide-react';
import type { GameEntry, LocalVaultSave, NetworkSaveEntry, SaveCategory } from '../types/saves';
import { buildBackupPowerShellCommand, formatBytes, getSteamHeroUrl } from '../utils/helpers';
import { CATEGORY_LABELS, GENRE_LABELS, UI_TEXT, type Locale } from '../utils/i18n';
import { GamePoster } from './GamePoster';
import { SaveCard } from './SaveCard';

interface GameDetailViewProps {
  game: GameEntry;
  saves: NetworkSaveEntry[];
  vaultSaves: LocalVaultSave[];
  bookmarks: Set<string>;
  onToggleBookmark: (id: string) => void;
  onBack: () => void;
  onDownloadVaultSave: (entry: LocalVaultSave) => void;
  onGoToVault: (gameId: string) => void;
  locale: Locale;
}

export const GameDetailView: React.FC<GameDetailViewProps> = ({
  game,
  saves,
  vaultSaves,
  bookmarks,
  onToggleBookmark,
  onBack,
  onDownloadVaultSave,
  onGoToVault,
  locale,
}) => {
  const [activeTab, setActiveTab] = useState<'saves' | 'tools' | 'vault'>('saves');
  const [catFilter, setCatFilter] = useState<SaveCategory | 'all'>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const t = UI_TEXT[locale];

  const heroImg = getSteamHeroUrl(game.steamAppId);
  const psBackupCmd = useMemo(() => buildBackupPowerShellCommand(game), [game]);

  const archiveSaves = useMemo(
    () => saves.filter((s) => s.category !== 'tool_manager'),
    [saves]
  );
  const toolSaves = useMemo(
    () => saves.filter((s) => s.category === 'tool_manager'),
    [saves]
  );

  const visibleArchives = useMemo(
    () => (catFilter === 'all' ? archiveSaves : archiveSaves.filter((s) => s.category === catFilter)),
    [archiveSaves, catFilter]
  );

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="zs-detail">
      <button type="button" className="zs-back-btn" onClick={onBack}>
        <ArrowLeft size={15} />
        <span>{t.backToGames}</span>
      </button>

      {/* Hero Header (Hydra / SteamGridDB inspired) */}
      <section className="zs-game-hero">
        {heroImg ? (
          <div className="zs-game-hero-bg" style={{ backgroundImage: `url(${heroImg})` }} />
        ) : (
          <div
            className="zs-game-hero-bg"
            style={{
              background: `linear-gradient(135deg, ${game.accentColors[0]}88, ${game.accentColors[1]}cc)`,
            }}
          />
        )}
        <div className="zs-game-hero-scrim" />

        <div className="zs-game-hero-content">
          <div className="zs-game-hero-poster">
            <GamePoster game={game} variant="portrait" locale={locale} />
          </div>

          <div className="zs-game-hero-info">
            <div className="zs-hero-pills">
              <span className="zs-pill accent">
                {locale === 'zh' ? GENRE_LABELS[game.genre].zh : GENRE_LABELS[game.genre].en}
              </span>
              {game.platforms.map((p) => (
                <span key={p} className="zs-pill">
                  {p}
                </span>
              ))}
              <span className="zs-pill">{game.releaseYear}</span>
            </div>

            <h1 className="zs-hero-title">
              {locale === 'zh' ? game.titleZh : game.titleEn}
            </h1>
            <div className="zs-hero-sub">
              {locale === 'zh' ? game.titleEn : game.titleZh} · {game.developer}
            </div>
            <p className="zs-hero-desc">{locale === 'zh' ? game.summaryZh : game.summaryEn}</p>

            <div className="zs-hero-links">
              {game.steamAppId && (
                <a
                  href={`https://store.steampowered.com/app/${game.steamAppId}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="zs-btn outline"
                >
                  <ExternalLink size={13} /> Steam
                </a>
              )}
              {game.pcgwUrl && (
                <a href={game.pcgwUrl} target="_blank" rel="noreferrer" className="zs-btn outline">
                  <ExternalLink size={13} /> PCGamingWiki
                </a>
              )}
              {game.nexusUrl && (
                <a href={game.nexusUrl} target="_blank" rel="noreferrer" className="zs-btn outline">
                  <ExternalLink size={13} /> Nexus Mods
                </a>
              )}
              <button
                type="button"
                className="zs-btn primary"
                onClick={() => onGoToVault(game.id)}
              >
                <HardDrive size={13} />
                <span>{locale === 'zh' ? '备份我的本地存档' : 'Archive My Local Save'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Save Path & PowerShell Safe Backup Card */}
      <section className="zs-path-panel">
        <div className="zs-path-head">
          <div className="zs-path-title">
            <FolderOpen size={16} className="zs-accent-text" />
            <span>{t.savePathTitle}</span>
          </div>
          <button
            type="button"
            className="zs-btn subtle"
            onClick={() => handleCopy('ps', psBackupCmd)}
          >
            {copiedKey === 'ps' ? <Check size={13} /> : <Terminal size={13} />}
            <span>{copiedKey === 'ps' ? t.copied : t.copyPsBackup}</span>
          </button>
        </div>

        <div className="zs-path-grid">
          <div className="zs-path-box">
            <span className="zs-path-label">{t.windowsPath}</span>
            <div className="zs-code-row">
              <code>{game.windowsSavePath}</code>
              <button
                type="button"
                className="zs-copy-btn"
                onClick={() => handleCopy('win', game.windowsSavePath)}
              >
                {copiedKey === 'win' ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedKey === 'win' ? t.copied : t.copyPath}</span>
              </button>
            </div>
          </div>

          {game.linuxSavePath && (
            <div className="zs-path-box">
              <span className="zs-path-label">{t.linuxPath}</span>
              <div className="zs-code-row">
                <code>{game.linuxSavePath}</code>
                <button
                  type="button"
                  className="zs-copy-btn"
                  onClick={() => handleCopy('linux', game.linuxSavePath!)}
                >
                  {copiedKey === 'linux' ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedKey === 'linux' ? t.copied : t.copyPath}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {(game.accountBound || game.accountNoteZh) && (
          <div className={`zs-path-callout ${game.accountBound ? 'warn' : 'info'}`}>
            {game.accountBound ? <AlertTriangle size={15} /> : <ShieldCheck size={15} />}
            <div>
              <strong>{game.accountBound ? t.accountBoundWarn : 'Tip'}: </strong>
              <span>
                {locale === 'zh'
                  ? game.accountNoteZh
                  : game.accountNoteEn ?? game.accountNoteZh}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Tabs */}
      <div className="zs-tabs-bar">
        <button
          type="button"
          className={`zs-tab ${activeTab === 'saves' ? 'active' : ''}`}
          onClick={() => setActiveTab('saves')}
        >
          <Download size={14} />
          <span>{t.tabNetworkSaves}</span>
          <span className="zs-tab-count">{archiveSaves.length}</span>
        </button>

        <button
          type="button"
          className={`zs-tab ${activeTab === 'tools' ? 'active' : ''}`}
          onClick={() => setActiveTab('tools')}
        >
          <Wrench size={14} />
          <span>{t.tabTools}</span>
          <span className="zs-tab-count">{toolSaves.length}</span>
        </button>

        <button
          type="button"
          className={`zs-tab ${activeTab === 'vault' ? 'active' : ''}`}
          onClick={() => setActiveTab('vault')}
        >
          <HardDrive size={14} />
          <span>{t.tabMyVault}</span>
          <span className="zs-tab-count">{vaultSaves.length}</span>
        </button>
      </div>

      {activeTab === 'saves' && (
        <div className="zs-tab-content">
          {archiveSaves.length > 1 && (
            <div className="zs-filter-chips">
              <button
                type="button"
                className={`zs-chip ${catFilter === 'all' ? 'active' : ''}`}
                onClick={() => setCatFilter('all')}
              >
                {t.allCategories}
              </button>
              {Array.from(new Set(archiveSaves.map((s) => s.category))).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`zs-chip ${catFilter === cat ? 'active' : ''}`}
                  onClick={() => setCatFilter(cat)}
                >
                  {locale === 'zh' ? CATEGORY_LABELS[cat].zh : CATEGORY_LABELS[cat].en}
                </button>
              ))}
            </div>
          )}

          <div className="zs-save-list">
            {visibleArchives.length === 0 ? (
              <div className="zs-empty-state">{t.noResults}</div>
            ) : (
              visibleArchives.map((s) => (
                <SaveCard
                  key={s.id}
                  save={s}
                  game={game}
                  bookmarked={bookmarks.has(s.id)}
                  onToggleBookmark={onToggleBookmark}
                  locale={locale}
                  showGameChip={false}
                />
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'tools' && (
        <div className="zs-save-list">
          {toolSaves.length === 0 ? (
            <div className="zs-empty-state">
              {locale === 'zh'
                ? '此游戏暂无需专用重签工具，下载存档后按上方目录直接放入即可。'
                : 'No dedicated resigner required — drop saves directly into the verified path above.'}
            </div>
          ) : (
            toolSaves.map((s) => (
              <SaveCard
                key={s.id}
                save={s}
                game={game}
                bookmarked={bookmarks.has(s.id)}
                onToggleBookmark={onToggleBookmark}
                locale={locale}
                showGameChip={false}
              />
            ))
          )}
        </div>
      )}

      {activeTab === 'vault' && (
        <div className="zs-vault-mini-list">
          {vaultSaves.length === 0 ? (
            <div className="zs-empty-state">
              <p>{t.vaultEmpty}</p>
              <button
                type="button"
                className="zs-btn primary"
                style={{ marginTop: 12 }}
                onClick={() => onGoToVault(game.id)}
              >
                {locale === 'zh' ? '立即存入本地存档' : 'Add Local Save Now'}
              </button>
            </div>
          ) : (
            vaultSaves.map((v) => (
              <div key={v.id} className="zs-vault-row">
                <div>
                  <strong>{v.title}</strong>
                  <div className="zs-meta-muted">
                    {v.fileName} · {formatBytes(v.sizeBytes)} · SHA-256: <code>{v.sha256.slice(0, 14)}…</code>
                  </div>
                  {v.notes && <p className="zs-vault-notes">{v.notes}</p>}
                </div>
                <button
                  type="button"
                  className="zs-btn primary"
                  onClick={() => onDownloadVaultSave(v)}
                >
                  <Download size={14} /> {t.vaultDownload}
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
