<div align="center">

# ZeroSaves

**Open-source PC & console game save hub, categorized direct-download catalog, and offline SHA-256 local save vault.**<br>
Designed with visual inspiration from top-starred GitHub gaming platforms (Modrinth, Hydra Launcher, Heroic Games Launcher, and Raycast Ctrl+K search).

[Live Demo (GitHub Pages)](https://woaidaiwei1234.github.io/ZeroSaves/) · [简体中文](README.md) · [MIT License](LICENSE)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/discover-dark.png">
  <img src="docs/media/discover-light.png" width="980" alt="ZeroSaves Discover Hub and Game Poster Grid">
</picture>

</div>

## Highlights

- **24 Categorized Games & 40+ Verified Public Saves**: Covers Soulslikes, Open-World RPGs, Indie/Metroidvanias, Sandbox/Survival, Nintendo Classics, and Action Horror. GitHub-hosted save repositories include verified raw file drawers (`.sav`, `.dat`, `.lsv`, `.celeste`, `.wld`) and one-click ZIP archive downloads.
- **High-Star Open-Source UI Aesthetic**: Combines Hydra-style cinematic game poster grids and hero spotlights, Modrinth-style clean filterable resource cards with emerald accents, a collapsible genre sidebar, `Ctrl + K` global command palette, dark/light themes, and English/Chinese toggle.
- **Verified Save Paths & Safe Backup One-Liner**: Every game page lists PCGamingWiki-verified Windows/Steam & Steam Deck/Linux save paths with one-click copy, SteamID-binding warnings, and a generated PowerShell timestamped ZIP backup command.
- **Offline Local Save Vault (IndexedDB + SHA-256)**: Drop your own `.sav / .sl2 / .dat / .zip` files into the browser vault to auto-detect the game by filename, calculate SHA-256 checksums, add progress notes, and archive locally without uploading to any third-party server.
- **Live GitHub Collector**: Paste any public GitHub save repo URL in the Collector tab to harvest live stars, branches, and raw save file listings via the GitHub API, or run `npm run collect` from CLI.

## Gallery

| Game Detail View (Black Myth: Wukong · 150 Boss Saves) | Filterable All-Saves Feed |
| --- | --- |
| [![Game Detail & Path Helper](docs/media/game-detail.png)](docs/media/game-detail.png) | [![All Saves Feed](docs/media/all-saves.png)](docs/media/all-saves.png) |

## Local Development

```bash
npm install
npm run dev        # Start local dev server
npm run typecheck  # Strict TypeScript check
npm test           # Run catalog integrity & helper tests
npm run build      # Build production bundle to dist/
npm run collect    # Refresh GitHub repo metadata via CLI
```

---

[MIT License](LICENSE) © 2026 woaidaiwei1234
