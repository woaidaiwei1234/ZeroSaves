export type GameGenre =
  | 'soulslike'
  | 'openworld'
  | 'jrpg'
  | 'indie'
  | 'sandbox'
  | 'strategy'
  | 'nintendo'
  | 'action';

export type SaveCategory =
  | 'complete_100'
  | 'boss_checkpoint'
  | 'ng_plus'
  | 'build_loadout'
  | 'speedrun_practice'
  | 'world_farm'
  | 'clean_start'
  | 'tool_manager';

export type SaveSource =
  | 'github_direct'
  | 'nexus_mods'
  | 'savegame_community'
  | 'user_submitted';

export type PlatformTag = 'PC / Steam' | 'Epic / GOG' | 'Switch' | 'Wii U / Cemu' | 'PS4 / PS5' | 'GBA / 3DS' | 'Cross-Platform';

export interface SaveFileItem {
  /** File path inside repository or filename */
  path: string;
  /** Size in bytes (optional) */
  sizeBytes?: number;
  /** Direct raw download URL */
  downloadUrl: string;
  /** Optional human note */
  note?: string;
}

export interface GameEntry {
  id: string;
  titleZh: string;
  titleEn: string;
  developer: string;
  releaseYear: number;
  genre: GameGenre;
  platforms: PlatformTag[];
  /** Steam AppID for official header / vertical library art */
  steamAppId?: number;
  /** Fallback gradient colors for bespoke poster art */
  accentColors: [string, string];
  /** Official / PCGamingWiki verified Windows save folder */
  windowsSavePath: string;
  /** Steam Deck / Linux path if applicable */
  linuxSavePath?: string;
  /** Common save file extensions used for automatic matching in Local Vault */
  filePatterns: string[];
  /** Whether downloaded saves are tied to SteamID / account profile */
  accountBound: boolean;
  accountNoteZh?: string;
  accountNoteEn?: string;
  summaryZh: string;
  summaryEn: string;
  pcgwUrl?: string;
  nexusUrl?: string;
  featured?: boolean;
}

export interface NetworkSaveEntry {
  id: string;
  gameId: string;
  titleZh: string;
  titleEn: string;
  summaryZh: string;
  summaryEn: string;
  category: SaveCategory;
  source: SaveSource;
  platform: PlatformTag;
  author: string;
  repoFullName?: string;
  stars?: number;
  fileCount?: number;
  sizeLabel: string;
  updatedAt: string;
  /** Primary page URL (GitHub repo, Nexus category/page, SaveGame page) */
  sourceUrl: string;
  /** Direct ZIP archive download URL (when hosted on GitHub) */
  directZipUrl?: string;
  /** Verified individual save files with direct raw download links */
  files?: SaveFileItem[];
  tags: string[];
  verified: boolean;
  requiresResign?: boolean;
  installHintZh?: string;
  installHintEn?: string;
}

export interface LocalVaultSave {
  id: string;
  gameId: string;
  title: string;
  fileName: string;
  sizeBytes: number;
  sha256: string;
  category: SaveCategory;
  notes: string;
  createdAt: string;
  /** Stored binary payload in IndexedDB */
  blob?: Blob;
}
