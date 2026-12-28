<div align="center">

# ZeroSaves

**Open-source PC & console game save hub, categorized direct-download catalog, and offline SHA-256 local save vault.**<br>
Featuring **62 popular games**, **96 curated save archives & tools**, and **157 real HTTP-verified direct download links** (80 raw save files + 77 ZIP archives) in a Modrinth / Hydra / Heroic inspired interface.

[Live Demo (GitHub Pages)](https://woaidaiwei1234.github.io/ZeroSaves/) · [简体中文](README.md) · [MIT License](LICENSE)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/discover-dark.png">
  <img src="docs/media/discover-light.png" width="980" alt="ZeroSaves Discover Hub and 62-Game Poster Library">
</picture>

</div>

## Highlights

- **62 Games Across 8 Genres · 157 Verified Direct Downloads**: Covers Soulslikes, Open-World RPGs, JRPGs, Indie/Roguelikes, Sandbox/Survival, Factory/Strategy, Nintendo & Retro Classics, and Action/Horror. Every raw save file and ZIP URL is verified via `npm run verify` (HTTP 200/206 binary payload & valid `PK\x03\x04` ZIP headers — 157/157 passing).
- **High-Star Open-Source UI Aesthetic**: Combines Hydra-style cinematic game poster grids and hero spotlights, Modrinth-style clean filterable cards with emerald accents, genre navigation sidebar, `Ctrl + K` global search palette, dark/light themes, and English/Chinese toggle.
- **Verified Save Paths & Safe Backup One-Liner**: PCGamingWiki-verified Windows/Steam & Linux/Steam Deck paths with one-click copy, SteamID-binding warnings, and PowerShell timestamped ZIP backup commands.
- **Offline Local Save Vault (IndexedDB + SHA-256)**: Drop local save files to auto-detect the game by filename, compute SHA-256 checksums, and archive locally in your browser.
- **Live GitHub Collector & Verifier**: Harvest any public GitHub save repo from the UI, or run `npm run collect` and `npm run verify` from CLI.

## Gallery

| Game Detail View (Black Myth: Wukong · 150 Boss Saves) | Filterable All-Saves Feed |
| --- | --- |
| [![Game Detail & Path Helper](docs/media/game-detail.png)](docs/media/game-detail.png) | [![All Saves Feed](docs/media/all-saves.png)](docs/media/all-saves.png) |

## Local Development & Verification

```bash
npm install
npm run dev        # Start local dev server
npm run typecheck  # Strict TypeScript check
npm test           # Run catalog integrity & filename detection tests
npm run verify     # Real HTTP binary/PKZIP download verification across all 157 links
npm run build      # Build production bundle to dist/
npm run collect    # Refresh GitHub repo metadata via CLI
```

---

[MIT License](LICENSE) © 2026 woaidaiwei1234
