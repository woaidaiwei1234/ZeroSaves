import { describe, expect, it } from 'vitest';
import { GAMES_CATALOG } from '../src/data/games';
import { NETWORK_SAVES } from '../src/data/saves';
import {
  buildBackupPowerShellCommand,
  detectGameByFilename,
  formatBytes,
  parseGitHubRepoSlug,
} from '../src/utils/helpers';

describe('Game & Save Catalog Integrity', () => {
  it('contains unique game IDs and complete verified metadata', () => {
    const ids = new Set<string>();
    expect(GAMES_CATALOG.length).toBeGreaterThanOrEqual(60);
    for (const g of GAMES_CATALOG) {
      expect(ids.has(g.id)).toBe(false);
      ids.add(g.id);
      expect(g.titleZh.length).toBeGreaterThan(0);
      expect(g.titleEn.length).toBeGreaterThan(0);
      expect(g.windowsSavePath.length).toBeGreaterThan(0);
    }
  });

  it('links every network save to a valid game with valid URLs and unique IDs', () => {
    const gameIds = new Set(GAMES_CATALOG.map((g) => g.id));
    const saveIds = new Set<string>();
    expect(NETWORK_SAVES.length).toBeGreaterThanOrEqual(90);

    for (const s of NETWORK_SAVES) {
      expect(saveIds.has(s.id)).toBe(false);
      saveIds.add(s.id);
      expect(gameIds.has(s.gameId)).toBe(true);
      expect(s.sourceUrl.startsWith('https://')).toBe(true);
      if (s.directZipUrl) {
        expect(s.directZipUrl.startsWith('https://')).toBe(true);
      }
      for (const f of s.files ?? []) {
        expect(f.downloadUrl.startsWith('https://')).toBe(true);
        expect(f.path.length).toBeGreaterThan(0);
      }
    }
  });

  it('covers every game in catalog with at least one verified save or utility entry', () => {
    for (const g of GAMES_CATALOG) {
      const count = NETWORK_SAVES.filter((s) => s.gameId === g.id).length;
      expect(count).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('Save Helpers & Auto-Detection', () => {
  it('auto-detects popular games by save filenames', () => {
    expect(detectGameByFilename('ER0000.sl2')?.id).toBe('elden-ring');
    expect(detectGameByFilename('S0000.sl2')?.id).toBe('sekiro');
    expect(detectGameByFilename('ArchiveSaveFile.5.sav')?.id).toBe('black-myth-wukong');
    expect(detectGameByFilename('0.celeste')?.id).toBe('celeste');
    expect(detectGameByFilename('HonourMode.lsv')?.id).toBe('baldurs-gate-3');
    expect(detectGameByFilename('Mad_Lads_Land.wld')?.id).toBe('terraria');
    expect(detectGameByFilename('dlc-107.dat')?.id).toBe('hollow-knight-silksong');
    expect(detectGameByFilename('user1.dat')?.id).toBe('hollow-knight');
    expect(detectGameByFilename('emerald.sav')?.id).toBe('pokemon');
  });

  it('parses GitHub repository URLs and owner/repo slugs', () => {
    expect(parseGitHubRepoSlug('https://github.com/lan257/BlackMythWukong_saved')).toBe(
      'lan257/BlackMythWukong_saved'
    );
    expect(parseGitHubRepoSlug('https://github.com/BenGrn/EldenRingSaveCopier.git')).toBe(
      'BenGrn/EldenRingSaveCopier'
    );
    expect(parseGitHubRepoSlug('Torphedo/BOTW-CompletedSaveFile')).toBe(
      'Torphedo/BOTW-CompletedSaveFile'
    );
    expect(parseGitHubRepoSlug('not a repo')).toBeNull();
  });

  it('generates safe PowerShell backup commands and formats byte sizes', () => {
    const er = GAMES_CATALOG.find((g) => g.id === 'elden-ring')!;
    const cmd = buildBackupPowerShellCommand(er);
    expect(cmd).toContain('$env:APPDATA\\EldenRing');
    expect(cmd).toContain('Compress-Archive');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(2099336)).toBe('2.0 MB');
  });
});
