import { GAMES_CATALOG } from '../data/games';
import type { GameEntry, NetworkSaveEntry, SaveFileItem } from '../types/saves';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val >= 100 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

/**
 * Generates official Steam store / library artwork URLs when a Steam AppID is present.
 */
export function getSteamCoverUrl(steamAppId?: number): string | null {
  if (!steamAppId) return null;
  return `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${steamAppId}/library_600x900.jpg`;
}

export function getSteamHeroUrl(steamAppId?: number): string | null {
  if (!steamAppId) return null;
  return `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${steamAppId}/header.jpg`;
}

/**
 * Automatically guesses which game a local save file belongs to based on its filename.
 */
export function detectGameByFilename(fileName: string): GameEntry | null {
  const lower = fileName.toLowerCase();
  // Priority exact filename matches
  if (lower.includes('er0000') || lower.endsWith('.co2')) {
    return GAMES_CATALOG.find((g) => g.id === 'elden-ring') ?? null;
  }
  if (lower.includes('s0000.sl2')) {
    return GAMES_CATALOG.find((g) => g.id === 'sekiro') ?? null;
  }
  if (lower.includes('ds30000')) {
    return GAMES_CATALOG.find((g) => g.id === 'dark-souls-3') ?? null;
  }
  if (lower.includes('archivesavefile') || lower.includes('wukong') || lower.includes('黑风山')) {
    return GAMES_CATALOG.find((g) => g.id === 'black-myth-wukong') ?? null;
  }
  if (lower.endsWith('.celeste')) {
    return GAMES_CATALOG.find((g) => g.id === 'celeste') ?? null;
  }
  if (lower.endsWith('.lsv') || lower.includes('honourmode')) {
    return GAMES_CATALOG.find((g) => g.id === 'baldurs-gate-3') ?? null;
  }
  if (lower.endsWith('.wld') || lower.endsWith('.plr')) {
    return GAMES_CATALOG.find((g) => g.id === 'terraria') ?? null;
  }
  if (lower.includes('srdr3')) {
    return GAMES_CATALOG.find((g) => g.id === 'rdr2') ?? null;
  }
  if (lower.includes('sgta5')) {
    return GAMES_CATALOG.find((g) => g.id === 'gta-v') ?? null;
  }
  if (lower.includes('cuphead')) {
    return GAMES_CATALOG.find((g) => g.id === 'cuphead') ?? null;
  }
  if (lower.includes('dlc-107') || lower.includes('silksong')) {
    return GAMES_CATALOG.find((g) => g.id === 'hollow-knight-silksong') ?? null;
  }
  if (lower.includes('user1.dat') || lower.includes('user2.dat')) {
    return GAMES_CATALOG.find((g) => g.id === 'hollow-knight') ?? null;
  }
  if (lower.includes('level.sav') || lower.includes('levelmeta')) {
    return GAMES_CATALOG.find((g) => g.id === 'palworld') ?? null;
  }
  if (lower.includes('progress.sav') || lower.includes('footprint.sav')) {
    return GAMES_CATALOG.find((g) => g.id === 'zelda-totk') ?? null;
  }
  if (lower.includes('game_data.sav') || lower.includes('caption.sav')) {
    return GAMES_CATALOG.find((g) => g.id === 'zelda-botw') ?? null;
  }
  if (lower.includes('emerald.sav') || lower.includes('savedata.bin')) {
    return GAMES_CATALOG.find((g) => g.id === 'pokemon') ?? null;
  }
  if (lower.includes('level.dat') || lower.endsWith('.mcworld')) {
    return GAMES_CATALOG.find((g) => g.id === 'minecraft') ?? null;
  }
  if (lower.includes('manualsave_') || lower.includes('checkpoint_')) {
    return GAMES_CATALOG.find((g) => g.id === 'witcher-3') ?? null;
  }
  if (lower.endsWith('.ess')) {
    return GAMES_CATALOG.find((g) => g.id === 'skyrim-se') ?? null;
  }
  if (lower.endsWith('.fos')) {
    return GAMES_CATALOG.find((g) => g.id === 'fallout-4') ?? null;
  }
  if (lower.endsWith('.sfs')) {
    return GAMES_CATALOG.find((g) => g.id === 'starfield') ?? null;
  }
  if (lower.includes('ff7remake')) {
    return GAMES_CATALOG.find((g) => g.id === 'ff7-remake') ?? null;
  }
  if (lower === 'data.dat') {
    return GAMES_CATALOG.find((g) => g.id === 'persona-5-royal') ?? null;
  }
  if (lower.includes('savedata1000')) {
    return GAMES_CATALOG.find((g) => g.id === 'monster-hunter-world') ?? null;
  }
  if (lower.endsWith('.jkr')) {
    return GAMES_CATALOG.find((g) => g.id === 'balatro') ?? null;
  }
  if (lower.endsWith('.rws')) {
    return GAMES_CATALOG.find((g) => g.id === 'rimworld') ?? null;
  }
  if (lower.endsWith('.dsv')) {
    return GAMES_CATALOG.find((g) => g.id === 'dyson-sphere-program') ?? null;
  }
  if (lower.endsWith('.srm')) {
    return GAMES_CATALOG.find((g) => g.id === 'retropie-classics') ?? null;
  }
  if (lower.includes('file1.bin')) {
    return GAMES_CATALOG.find((g) => g.id === 'mario-odyssey') ?? null;
  }
  if (lower.includes('new_save.xml')) {
    return GAMES_CATALOG.find((g) => g.id === 'risk-of-rain-2') ?? null;
  }
  if (lower.includes('ac60000')) {
    return GAMES_CATALOG.find((g) => g.id === 'armored-core-6') ?? null;
  }
  if (lower.includes('draks0005')) {
    return GAMES_CATALOG.find((g) => g.id === 'dark-souls-1') ?? null;
  }
  if (lower.includes('decr_savedata')) {
    return GAMES_CATALOG.find((g) => g.id === 'nioh-2') ?? null;
  }
  if (lower.endsWith('.autosave')) {
    return GAMES_CATALOG.find((g) => g.id === 'slay-the-spire') ?? null;
  }
  return null;
}

/**
 * Generates a safe, non-destructive Windows PowerShell one-liner that zips the game's
 * current save folder onto Desktop with a timestamp before importing a downloaded save.
 */
export function buildBackupPowerShellCommand(game: GameEntry): string {
  const cleanDir = game.windowsSavePath
    .replace(/%APPDATA%/gi, '$env:APPDATA')
    .replace(/%LOCALAPPDATA%/gi, '$env:LOCALAPPDATA')
    .replace(/%USERPROFILE%/gi, '$env:USERPROFILE')
    .replace(/\\<[^>]+>\\?$/, '');
  const slug = game.id.replace(/[^a-z0-9-]/gi, '_');
  return `$src = "${cleanDir}"; $ts = Get-Date -Format "yyyyMMdd-HHmmss"; Compress-Archive -Path "$src\\*" -DestinationPath "$env:USERPROFILE\\Desktop\\${slug}_backup_$ts.zip" -Force`;
}

/**
 * Parses a GitHub repository URL into "owner/repo".
 */
export function parseGitHubRepoSlug(input: string): string | null {
  const trimmed = input.trim();
  const urlMatch = trimmed.match(/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/i);
  if (urlMatch) {
    return `${urlMatch[1]}/${urlMatch[2].replace(/\.git$/, '')}`;
  }
  if (/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

const SAVE_FILE_REGEX = /\.(sl2|co2|sav|dat|celeste|wld|plr|lsv|bin|zip|7z|rar|srm|dsv|mcworld|bak)$/i;

/**
 * Live GitHub public API fetcher used in the "Collect / Submit" view so users can paste
 * any GitHub repository URL and automatically harvest its metadata and direct raw save links.
 */
export async function fetchGitHubRepoAsSave(
  repoUrlOrSlug: string,
  gameId: string
): Promise<Partial<NetworkSaveEntry> & { error?: string }> {
  const slug = parseGitHubRepoSlug(repoUrlOrSlug);
  if (!slug) {
    return { error: 'Invalid GitHub repository URL or owner/repo format.' };
  }
  try {
    const repoRes = await fetch(`https://api.github.com/repos/${slug}`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!repoRes.ok) {
      return { error: `GitHub API HTTP ${repoRes.status}` };
    }
    const repo = (await repoRes.json()) as {
      full_name: string;
      name: string;
      owner: { login: string };
      description: string | null;
      stargazers_count: number;
      size: number;
      default_branch: string;
      pushed_at: string;
      html_url: string;
    };

    const branch = repo.default_branch || 'main';
    let files: SaveFileItem[] = [];
    try {
      const treeRes = await fetch(
        `https://api.github.com/repos/${slug}/git/trees/${branch}?recursive=1`,
        { headers: { Accept: 'application/vnd.github+json' } }
      );
      if (treeRes.ok) {
        const treeData = (await treeRes.json()) as {
          tree?: Array<{ type: string; path: string; size?: number }>;
        };
        files = (treeData.tree ?? [])
          .filter((t) => t.type === 'blob' && SAVE_FILE_REGEX.test(t.path))
          .slice(0, 12)
          .map((t) => ({
            path: t.path,
            sizeBytes: t.size,
            downloadUrl: `https://raw.githubusercontent.com/${repo.full_name}/${branch}/${encodeURI(t.path)}`,
          }));
      }
    } catch {
      // ignore tree errors
    }

    return {
      gameId,
      titleZh: repo.name,
      titleEn: repo.name,
      summaryZh: repo.description || `来自 GitHub 公开仓库 ${repo.full_name} 的游戏存档资源。`,
      summaryEn: repo.description || `Public game save archive collected from ${repo.full_name}.`,
      source: 'github_direct',
      author: repo.owner?.login || slug.split('/')[0],
      repoFullName: repo.full_name,
      stars: repo.stargazers_count,
      fileCount: files.length || undefined,
      sizeLabel: formatBytes((repo.size || 0) * 1024),
      updatedAt: (repo.pushed_at || new Date().toISOString()).slice(0, 10),
      sourceUrl: repo.html_url,
      directZipUrl: `https://github.com/${repo.full_name}/archive/refs/heads/${branch}.zip`,
      files,
      verified: true,
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Network error' };
  }
}

export function triggerFileDownload(filename: string, content: string | Blob, mimeType?: string): void {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType ?? 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
