import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, FileArchive, Gamepad2, Search, X } from 'lucide-react';
import type { GameEntry, NetworkSaveEntry } from '../types/saves';
import { UI_TEXT, type Locale } from '../utils/i18n';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  games: GameEntry[];
  saves: NetworkSaveEntry[];
  onSelectGame: (gameId: string) => void;
  onSelectSave: (save: NetworkSaveEntry) => void;
  locale: Locale;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  games,
  saves,
  onSelectGame,
  onSelectSave,
  locale,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const t = UI_TEXT[locale];

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const matchedGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return games.slice(0, 5);
    return games
      .filter(
        (g) =>
          g.titleZh.toLowerCase().includes(q) ||
          g.titleEn.toLowerCase().includes(q) ||
          g.developer.toLowerCase().includes(q) ||
          g.filePatterns.some((p) => p.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [games, query]);

  const matchedSaves = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return saves.slice(0, 5);
    return saves
      .filter(
        (s) =>
          s.titleZh.toLowerCase().includes(q) ||
          s.titleEn.toLowerCase().includes(q) ||
          s.summaryZh.toLowerCase().includes(q) ||
          s.tags.some((tag) => tag.toLowerCase().includes(q)) ||
          (s.files ?? []).some((f) => f.path.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [saves, query]);

  if (!open) return null;

  return (
    <div className="zs-cmd-backdrop" onClick={onClose}>
      <div className="zs-cmd-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="zs-cmd-input-row">
          <Search size={17} className="zs-accent-text" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchShortcut}
          />
          <button type="button" className="zs-icon-pill" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div className="zs-cmd-results">
          {matchedGames.length === 0 && matchedSaves.length === 0 && (
            <div className="zs-cmd-empty">{t.commandEmpty}</div>
          )}

          {matchedGames.length > 0 && (
            <div className="zs-cmd-group">
              <div className="zs-cmd-group-label">{t.navGames}</div>
              {matchedGames.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className="zs-cmd-item"
                  onClick={() => {
                    onSelectGame(g.id);
                    onClose();
                  }}
                >
                  <Gamepad2 size={15} className="zs-accent-text" />
                  <div className="zs-cmd-item-text">
                    <strong>{locale === 'zh' ? g.titleZh : g.titleEn}</strong>
                    <span>{locale === 'zh' ? g.titleEn : g.developer}</span>
                  </div>
                  <ArrowRight size={14} className="zs-meta-muted" />
                </button>
              ))}
            </div>
          )}

          {matchedSaves.length > 0 && (
            <div className="zs-cmd-group">
              <div className="zs-cmd-group-label">{t.navSaves}</div>
              {matchedSaves.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="zs-cmd-item"
                  onClick={() => {
                    onSelectSave(s);
                    onClose();
                  }}
                >
                  <FileArchive size={15} className="zs-blue-text" />
                  <div className="zs-cmd-item-text">
                    <strong>{locale === 'zh' ? s.titleZh : s.titleEn}</strong>
                    <span>
                      {s.author} · {s.sizeLabel}
                    </span>
                  </div>
                  <ArrowRight size={14} className="zs-meta-muted" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
