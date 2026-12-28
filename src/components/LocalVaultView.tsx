import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileUp,
  HardDrive,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { GAMES_CATALOG } from '../data/games';
import type { LocalVaultSave, SaveCategory } from '../types/saves';
import { detectGameByFilename, formatBytes } from '../utils/helpers';
import { CATEGORY_LABELS, UI_TEXT, type Locale } from '../utils/i18n';
import { computeSha256Hex } from '../utils/vaultDb';

interface LocalVaultViewProps {
  vaultSaves: LocalVaultSave[];
  defaultGameId?: string | null;
  onSaveAdded: (entry: LocalVaultSave) => Promise<void>;
  onSaveDeleted: (id: string) => Promise<void>;
  onDownloadSave: (entry: LocalVaultSave) => void;
  locale: Locale;
}

export const LocalVaultView: React.FC<LocalVaultViewProps> = ({
  vaultSaves,
  defaultGameId,
  onSaveAdded,
  onSaveDeleted,
  onDownloadSave,
  locale,
}) => {
  const [selectedGameId, setSelectedGameId] = useState<string>(defaultGameId || GAMES_CATALOG[0].id);
  const [category, setCategory] = useState<SaveCategory>('boss_checkpoint');
  const [notes, setNotes] = useState('');
  const [filterGame, setFilterGame] = useState<string>('all');
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [autoMatchedMsg, setAutoMatchedMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const t = UI_TEXT[locale];

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setBusy(true);
    setAutoMatchedMsg(null);
    try {
      for (const file of Array.from(fileList)) {
        const detected = detectGameByFilename(file.name);
        const gameId = detected ? detected.id : selectedGameId;
        if (detected) {
          setSelectedGameId(detected.id);
          setAutoMatchedMsg(
            locale === 'zh'
              ? `已自动识别为《${detected.titleZh}》并完成 SHA-256 校验入库`
              : `Auto-detected "${detected.titleEn}" and archived with SHA-256 checksum`
          );
        }
        const sha256 = await computeSha256Hex(file);
        const entry: LocalVaultSave = {
          id: `vault_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          gameId,
          title: file.name.replace(/\.[^.]+$/, ''),
          fileName: file.name,
          sizeBytes: file.size,
          sha256,
          category,
          notes: notes.trim(),
          createdAt: new Date().toISOString(),
          blob: file,
        };
        await onSaveAdded(entry);
      }
      setNotes('');
    } finally {
      setBusy(false);
    }
  };

  const gameMap = useMemo(() => new Map(GAMES_CATALOG.map((g) => [g.id, g])), []);

  const filteredSaves = useMemo(
    () => (filterGame === 'all' ? vaultSaves : vaultSaves.filter((s) => s.gameId === filterGame)),
    [vaultSaves, filterGame]
  );

  const totalBytes = useMemo(() => vaultSaves.reduce((sum, s) => sum + s.sizeBytes, 0), [vaultSaves]);

  return (
    <div className="zs-section-stack">
      <div className="zs-page-head">
        <div>
          <h1 className="zs-page-title">
            <HardDrive size={22} className="zs-accent-text" />
            <span>{t.vaultTitle}</span>
          </h1>
          <p className="zs-page-desc">{t.vaultDesc}</p>
        </div>
        <div className="zs-vault-summary-chip">
          <ShieldCheck size={15} className="zs-accent-text" />
          <span>
            {vaultSaves.length} {t.savesCount} · {formatBytes(totalBytes)}
          </span>
        </div>
      </div>

      {/* Upload & Auto-Detect Form */}
      <div className="zs-vault-uploader">
        <div className="zs-form-row-3">
          <label className="zs-field">
            <span>{locale === 'zh' ? '默认归属游戏（拖入文件时自动按后缀识别）' : 'Target Game (Auto-detected by filename)'}</span>
            <select value={selectedGameId} onChange={(e) => setSelectedGameId(e.target.value)}>
              {GAMES_CATALOG.map((g) => (
                <option key={g.id} value={g.id}>
                  {locale === 'zh' ? `${g.titleZh} (${g.titleEn})` : g.titleEn}
                </option>
              ))}
            </select>
          </label>

          <label className="zs-field">
            <span>{locale === 'zh' ? '存档标签类型' : 'Save Category'}</span>
            <select value={category} onChange={(e) => setCategory(e.target.value as SaveCategory)}>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {locale === 'zh' ? v.zh : v.en}
                </option>
              ))}
            </select>
          </label>

          <label className="zs-field">
            <span>{locale === 'zh' ? '进度备注（可选）' : 'Progress Note (Optional)'}</span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.vaultNotesPlaceholder}
            />
          </label>
        </div>

        <div
          className={`zs-dropzone ${dragging ? 'dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <FileUp size={28} className="zs-accent-text" />
          <strong>{busy ? 'Computing SHA-256 & Saving…' : t.dropHint}</strong>
          <span className="zs-meta-muted">
            .sav · .sl2 · .dat · .celeste · .lsv · .wld · .plr · .zip · .bin
          </span>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>

        {autoMatchedMsg && (
          <div className="zs-toast-inline">
            <Sparkles size={14} />
            <span>{autoMatchedMsg}</span>
          </div>
        )}
      </div>

      {/* Filter & Stored Items */}
      {vaultSaves.length > 0 && (
        <div className="zs-filter-chips">
          <button
            type="button"
            className={`zs-chip ${filterGame === 'all' ? 'active' : ''}`}
            onClick={() => setFilterGame('all')}
          >
            {t.allGames} ({vaultSaves.length})
          </button>
          {Array.from(new Set(vaultSaves.map((v) => v.gameId))).map((gid) => {
            const g = gameMap.get(gid);
            const count = vaultSaves.filter((v) => v.gameId === gid).length;
            return (
              <button
                key={gid}
                type="button"
                className={`zs-chip ${filterGame === gid ? 'active' : ''}`}
                onClick={() => setFilterGame(gid)}
              >
                {g ? (locale === 'zh' ? g.titleZh : g.titleEn) : gid} ({count})
              </button>
            );
          })}
        </div>
      )}

      <div className="zs-vault-list">
        {filteredSaves.length === 0 ? (
          <div className="zs-empty-state">{t.vaultEmpty}</div>
        ) : (
          filteredSaves.map((item) => {
            const g = gameMap.get(item.gameId);
            const cat = CATEGORY_LABELS[item.category];
            return (
              <div key={item.id} className="zs-vault-card">
                <div className="zs-vault-card-info">
                  <div className="zs-vault-card-head">
                    <strong>{item.title}</strong>
                    {g && (
                      <span className="zs-pill">
                        {locale === 'zh' ? g.titleZh : g.titleEn}
                      </span>
                    )}
                    <span
                      className="zs-cat-pill"
                      style={{
                        color: cat.color,
                        borderColor: `${cat.color}44`,
                        backgroundColor: `${cat.color}16`,
                      }}
                    >
                      {locale === 'zh' ? cat.zh : cat.en}
                    </span>
                  </div>
                  <div className="zs-vault-card-meta">
                    <span>{item.fileName}</span>
                    <span>· {formatBytes(item.sizeBytes)}</span>
                    <span>· {item.createdAt.slice(0, 16).replace('T', ' ')}</span>
                    <button
                      type="button"
                      className="zs-hash-btn"
                      onClick={async () => {
                        await navigator.clipboard.writeText(item.sha256);
                        setCopiedId(item.id);
                        setTimeout(() => setCopiedId(null), 1500);
                      }}
                      title="Copy full SHA-256"
                    >
                      {copiedId === item.id ? <Check size={11} /> : <Copy size={11} />}
                      SHA-256: {item.sha256.slice(0, 14)}…
                    </button>
                  </div>
                  {item.notes && <p className="zs-vault-notes">{item.notes}</p>}
                </div>

                <div className="zs-vault-card-actions">
                  <button
                    type="button"
                    className="zs-btn primary"
                    onClick={() => onDownloadSave(item)}
                  >
                    <Download size={14} /> {t.vaultDownload}
                  </button>
                  <button
                    type="button"
                    className="zs-btn danger"
                    onClick={() => void onSaveDeleted(item.id)}
                  >
                    <Trash2 size={14} /> {t.vaultDelete}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
