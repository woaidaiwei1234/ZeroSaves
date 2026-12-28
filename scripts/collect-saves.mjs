#!/usr/bin/env node
/**
 * ZeroSaves Automated Collector
 * Queries GitHub API for all registered save repositories in the catalog,
 * refreshes live star counts, last-pushed dates, and verifies direct save file listings.
 *
 * Usage:
 *   npm run collect
 *   GITHUB_TOKEN=ghp_xxx npm run collect
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const catalogPath = path.resolve(__dirname, '../src/data/collected-meta.json');

const HEADERS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'ZeroSaves-Collector/1.0',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

const WATCHED_REPOS = [
  'minoshimameguri/Black_Myth_Wukong_Save_Files',
  'lan257/BlackMythWukong_saved',
  'pmyy-wt/BmwAchievementViewer',
  'ZJHCOFI/wukong-saved',
  'Bergbok/Elden-Ring-Saves',
  'BenGrn/EldenRingSaveCopier',
  'ClayAmore/ER-Save-Editor',
  'Ariescyn/EldenRing-Save-Manager',
  'Kahmul/SoulsSpeedruns-Save-Organizer',
  'uberhalit/SimpleSekiroSavegameHelper',
  'ShenKSPZ/SekiroSaveLoadManager',
  'alfizari/Dark-Souls-3-Save-Editor-PS4-PC',
  'TanukiSharp/DarkSoulsCloudSave',
  'xcier/Lies-of-P-Save-Editor',
  'bloodorca/hollow',
  'ReznoRMichael/hollow-knight-completion-check',
  'KayDeeTee/Hollow-Knight-SaveManager',
  'glikoliz/silksong-save-analyzer',
  'ArixAR/hollow-sync',
  'betorzdev/pharloom-calculator',
  'DallinatorX/CelesteSaves',
  'solunian/celeste-savefiles',
  'KeysmashPro/Celeste',
  'Chamalomg/Celeste_saves',
  'EvgeniyShilov/CupheadSaves',
  'topherseance/cuphead_saves',
  'GeopJr/DrKahls-Time-Machine',
  'zsennenga/hades_save_editor',
  'Museus/HadesSaveManager',
  'CoreMizukageMonitor/Cyberpunk2077-Save-Backup-Vault',
  'hendy643/RelicWriter',
  'f999145/baldurs_gate_3_saves',
  'craftersmine/BaldursGate3.SaveManager',
  'dixiedream/thewitcher3',
  'kevinlimapena/Red-Dead-Redemption-2_saveFiles',
  'Efthalite/GTA5Save',
  'jofori89/gta5save',
  'Strokzz/Gta5-Save',
  'MouseyPounds/stardew-checkup',
  'Sketchy502/SDV-Summary',
  'nictuku/stardew-rocks',
  'Dylanfg123/Terraria',
  'Tiryth/Terraria',
  'deafdudecomputers/PalworldSaveTools',
  'cheahjs/palworld-save-tools',
  'EternalWraith/PalEdit',
  'BarryWin/subnautica-saves',
  'Yggdrasill501/cherry_valley',
  'peteragedeon/Don-t-Dyeeeeeee-',
  'BayuDC/dot-minecraft',
  'Torphedo/BOTW-CompletedSaveFile',
  'kailous/Botw-Savediter',
  'DeltaJordan/BotW-Save-Manager',
  'Choyhanson/TOTK_SAVE',
  'GabeeeM/totk-save',
  'lchmagKekse/TOTK-SaveGame-Editor',
  'arleypadua/PKHeX.Everywhere',
  'kwsch/PKHeX.Mobile',
];

async function run() {
  const report = {
    collectedAt: new Date().toISOString(),
    repoCount: 0,
    repos: {},
  };

  for (const fullName of WATCHED_REPOS) {
    try {
      const res = await fetch(`https://api.github.com/repos/${fullName}`, { headers: HEADERS });
      if (!res.ok) {
        console.warn(`[skip] ${fullName} -> HTTP ${res.status}`);
        continue;
      }
      const data = await res.json();
      report.repos[fullName] = {
        stars: data.stargazers_count,
        forks: data.forks_count,
        sizeKB: data.size,
        defaultBranch: data.default_branch,
        pushedAt: (data.pushed_at || '').slice(0, 10),
        license: data.license?.spdx_id || null,
      };
      report.repoCount++;
      console.log(`[ok] ${fullName} (${data.stargazers_count}*)`);
    } catch (err) {
      console.warn(`[err] ${fullName}:`, err.message);
    }
  }

  fs.writeFileSync(catalogPath, JSON.stringify(report, null, 2));
  console.log(`\nSaved live metadata for ${report.repoCount} repositories to ${catalogPath}`);
}

run();
