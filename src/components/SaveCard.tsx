import React, { useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileArchive,
  FileDown,
  Github,
  Globe,
  HardDrive,
  Star,
} from 'lucide-react';
import type { GameEntry, NetworkSaveEntry } from '../types/saves';
import { formatBytes } from '../utils/helpers';
import { CATEGORY_LABELS, SOURCE_LABELS, UI_TEXT, type Locale } from '../utils/i18n';
import { GamePoster } from './GamePoster';

interface SaveCardProps {
  save: NetworkSaveEntry;
  game: GameEntry | undefined;
  bookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onOpenGame?: (gameId: string) => void;
  locale: Locale;
  showGameChip?: boolean;
}

export const SaveCard: React.FC<SaveCardProps> = ({
  save,
  game,
  bookmarked,
  onToggleBookmark,
  onOpenGame,
  locale,
  showGameChip = true,
}) => {
  const [filesExpanded, setFilesExpanded] = useState(false);
  const t = UI_TEXT[locale];
  const catMeta = CATEGORY_LABELS[save.category];
  const srcMeta = SOURCE_LABELS[save.source];

  return (
    <article className="zs-save-card">
      <div className="zs-save-card-main">
        {showGameChip && game && (
          <button
            type="button"
            className="zs-save-thumb-btn"
            onClick={() => onOpenGame?.(game.id)}
            title={locale === 'zh' ? game.titleZh : game.titleEn}
          >
            <GamePoster game={game} variant="thumb" locale={locale} />
          </button>
        )}

        <div className="zs-save-body">
          <div className="zs-save-top-row">
            <div className="zs-save-title-wrap">
              <h3 className="zs-save-title">{locale === 'zh' ? save.titleZh : save.titleEn}</h3>
              {save.verified && (
                <span className="zs-verified-pill" title="Verified public archive">
                  <CheckCircle2 size={13} />
                </span>
              )}
            </div>

            <button
              type="button"
              className={`zs-icon-pill ${bookmarked ? 'bookmarked' : ''}`}
              onClick={() => onToggleBookmark(save.id)}
              title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
            >
              <Bookmark size={14} fill={bookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="zs-save-meta-line">
            {showGameChip && game && (
              <button
                type="button"
                className="zs-game-inline-link"
                onClick={() => onOpenGame?.(game.id)}
              >
                {locale === 'zh' ? game.titleZh : game.titleEn}
              </button>
            )}
            <span
              className="zs-cat-pill"
              style={{
                color: catMeta.color,
                borderColor: `${catMeta.color}44`,
                backgroundColor: `${catMeta.color}16`,
              }}
            >
              {locale === 'zh' ? catMeta.zh : catMeta.en}
            </span>
            <span className={`zs-source-pill ${save.source}`}>
              {save.source === 'github_direct' ? <Github size={11} /> : <Globe size={11} />}
              {locale === 'zh' ? srcMeta.zh : srcMeta.en}
            </span>
            <span className="zs-meta-muted">by {save.author}</span>
            <span className="zs-meta-muted">· {save.platform}</span>
          </div>

          <p className="zs-save-summary">{locale === 'zh' ? save.summaryZh : save.summaryEn}</p>

          {(save.installHintZh || save.requiresResign) && (
            <div className="zs-save-notice">
              <AlertTriangle size={13} />
              <span>
                {save.installHintZh
                  ? locale === 'zh'
                    ? save.installHintZh
                    : save.installHintEn ?? save.installHintZh
                  : locale === 'zh'
                    ? '此游戏存档绑定 SteamID，请配合同游戏页收录的重签 / 复制工具导入。'
                    : 'Profile-bound save. Use the accompanying SteamID resigner / copier tool listed under this game.'}
              </span>
            </div>
          )}

          <div className="zs-save-footer">
            <div className="zs-save-stats">
              {typeof save.stars === 'number' && save.stars > 0 && (
                <span className="zs-stat-chip star">
                  <Star size={12} fill="currentColor" /> {save.stars}
                </span>
              )}
              {typeof save.fileCount === 'number' && save.fileCount > 0 && (
                <span className="zs-stat-chip">
                  <FileArchive size={12} /> {save.fileCount} files
                </span>
              )}
              <span className="zs-stat-chip">
                <HardDrive size={12} /> {save.sizeLabel}
              </span>
              <span className="zs-stat-chip">{save.updatedAt}</span>
              <div className="zs-tag-row">
                {save.tags.slice(0, 4).map((tag) => (
                  <span key={tag} className="zs-tag">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="zs-save-actions">
              {save.files && save.files.length > 0 && (
                <button
                  type="button"
                  className="zs-btn subtle"
                  onClick={() => setFilesExpanded((v) => !v)}
                >
                  <FileDown size={14} />
                  <span>{save.files.length} Raw</span>
                  {filesExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>
              )}

              {save.directZipUrl && (
                <a
                  href={save.directZipUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="zs-btn primary"
                >
                  <Download size={14} />
                  <span>{t.directZip}</span>
                </a>
              )}

              <a
                href={save.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className={`zs-btn ${save.directZipUrl ? 'outline' : 'primary'}`}
              >
                <ExternalLink size={14} />
                <span>{t.openSource}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {filesExpanded && save.files && save.files.length > 0 && (
        <div className="zs-files-drawer">
          <div className="zs-files-drawer-title">{t.includedFiles}</div>
          <div className="zs-files-list">
            {save.files.map((file) => (
              <a
                key={file.path}
                href={file.downloadUrl}
                target="_blank"
                rel="noreferrer"
                download
                className="zs-file-row"
              >
                <div className="zs-file-info">
                  <FileDown size={14} className="zs-accent-text" />
                  <span className="zs-file-path">{file.path}</span>
                  {file.note && <span className="zs-file-note">{file.note}</span>}
                </div>
                <span className="zs-file-size">
                  {file.sizeBytes ? formatBytes(file.sizeBytes) : 'RAW'}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};
