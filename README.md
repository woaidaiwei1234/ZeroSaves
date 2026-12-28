<div align="center">

# ZeroSaves · 零之游戏存档库

**全网游戏存档聚合平台、按游戏分类直链下载库与本地 SHA-256 存档保险箱。**<br>
融合 Modrinth / Hydra Launcher / Heroic Games Launcher 设计语言，收录 24 款热门 PC 与主机大作的真实公开存档、单文件直链、官方路径指南与一键备份命令。

[在线体验 (GitHub Pages)](https://woaidaiwei1234.github.io/ZeroSaves/) · [English](README.en.md) · [MIT License](LICENSE)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/discover-dark.png">
  <img src="docs/media/discover-light.png" width="980" alt="ZeroSaves 零之游戏存档库 — 探索大厅与热门游戏封面墙">
</picture>

</div>

## 核心亮点

- **真实网络存档聚合（按 24 款热门游戏精细分类）**：涵盖魂系动作、开放世界 RPG、独立/类银河战士、沙盒生存建造、任天堂主机经典与动作恐怖 6 大品类；所有 GitHub 公开仓库均经 API 核验文件树，支持**打包下载 ZIP** 或展开清单**点击单个 `.sav / .dat / .lsv / .celeste / .wld` 文件秒下**。
- **高星开源 UI 设计语言**：参考 GitHub 高热游戏平台（**Hydra Launcher** 电影级封面海报墙与 Spotlight 横幅、**Modrinth** 高可读性资源卡片与筛选栏、**Heroic** 侧栏导航、**Raycast / GitHub** `Ctrl + K` 全局指令检索），内置暗黑黑曜石与浅色极简双主题 + 中英双语切换。
- **官方存档目录与一键安全备份助手**：每个游戏详情页均提供经 PCGamingWiki 核实的 **Windows / Steam / Steam Deck (Linux)** 精准存档目录、是否绑定 SteamID / 需重签提示，以及**一键复制 PowerShell 安全备份命令**（自动按时间戳压缩备份到桌面再替换，杜绝丢档）。
- **本地存档保险箱（IndexedDB 离线持久化）**：直接把电脑里的本地存档拖进网页，**自动根据文件名识别所属游戏**（如 `ER0000.sl2`、`ArchiveSaveFile.5.sav`、`user1.dat`、`HonourMode.lsv`、`0.celeste`），实时计算 **SHA-256 校验值**并离线持久化存储在浏览器本地，随时分类查找与下载取回。
- **全网存档实时采集器**：前端内置 GitHub Public API 实时抓取表单，粘贴任意公开游戏存档仓库链接即可自动提取星标、分支与可直链下载的存档文件清单；仓库同时附带 CLI 脚本 `npm run collect` 用于批量刷新目录元数据。

## 界面预览

| 游戏专属详情页（黑神话：悟空 · 150 个全 Boss 独立直链存档） | 全网存档流 & 本地 SHA-256 存档保险箱 |
| --- | --- |
| [![游戏详情与路径助手](docs/media/game-detail.png)](docs/media/game-detail.png) | [![全网存档筛选流](docs/media/all-saves.png)](docs/media/all-saves.png) |

## 已收录游戏矩阵（24 款 · 40+ 核验存档与高星工具）

| 品类 | 收录游戏 |
| --- | --- |
| **魂系动作** | 黑神话：悟空（150 Boss 节点 + 六周目全档）、艾尔登法环（100+ 构筑 + 565★ SteamID 迁移器）、只狼：影逝二度、黑暗之魂 III、匹诺曹的谎言 |
| **开放世界 RPG** | 赛博朋克 2077、博德之门 3（荣誉模式双 `.lsv` 直链）、巫师 3：狂猎（8 节点 `.sav` 直链）、荒野大镖客：救赎 2（12 文件 `SRDR30000`）、侠盗猎车手 V |
| **独立 / 平台动作** | 空洞骑士：丝之歌（107% 全收集 `dlc-107.dat` 直链）、空洞骑士（349★ 编辑器 + 112% 查漏）、蔚蓝（71 文件 `.celeste` 存档包）、茶杯头（3 槽位 `.sav` 直链）、黑帝斯 |
| **沙盒生存建造** | 星露谷物语、泰拉瑞亚（`.wld` 世界 + `.plr` 角色直链）、幻兽帕鲁（867★/838★ 工具套件）、我的世界（樱花谷 164 文件大型生存世界）、深海迷航（815 文件 `slot0000` 基地档） |
| **任天堂主机经典** | 塞尔达传说：旷野之息（100% 53 文件大师档 + 433★ Switch↔Cemu 转换器）、塞尔达传说：王国之泪（26 文件全槽位 `progress.sav`）、宝可梦系列（绿宝石 `emerald.sav` + 873★ PKHeX） |
| **恐怖与射击动作** | 生化危机 4 重制版（专业 S+ 猫耳 / 无限弹药专区） |

## 架构概览

```text
ZeroSaves/
├── scripts/
│   └── collect-saves.mjs   # GitHub 公开仓库批量元数据采集脚本 (npm run collect)
├── src/
│   ├── data/
│   │   ├── games.ts        # 24 款游戏元信息、官方存档路径与 Steam AppID
│   │   └── saves.ts        # 核验网络存档目录（含 GitHub Raw/ZIP 直链清单）
│   ├── components/
│   │   ├── GamePoster.tsx      # Steam 官方高清海报 + 几何艺术兜底封面
│   │   ├── SaveCard.tsx        # Modrinth 风格高可读性资源卡片 & 可展开 Raw 文件抽屉
│   │   ├── GameDetailView.tsx  # 游戏专属详情、路径复制 & PowerShell 安全备份生成器
│   │   ├── LocalVaultView.tsx  # IndexedDB 离线本地存档保险箱 + SHA-256 校验
│   │   ├── CollectorView.tsx   # GitHub API 实时抓取器 & PR JSON 导出
│   │   └── CommandPalette.tsx  # Ctrl+K 全局瞬搜指令面板
│   └── utils/              # IndexedDB 封装、文件名自动归类引擎、双语词典
└── tests/
    └── catalog.test.ts     # 目录外键完整性、URL 校验、文件名识别与备份命令单测
```

## 本地开发与自动采集

需要 Node.js 20+：

```bash
npm install
npm run dev        # 启动本地开发服务器
npm run typecheck  # TypeScript 严格类型检查
npm test           # 运行目录完整性与工具函数单元测试 (Vitest)
npm run build      # 构建静态产物至 dist/
npm run collect    # 调用 GitHub API 刷新收录仓库的最新星标与更新日期
```

> [!NOTE]
> 所有外部存档与开源工具均保留原作者署名与源站直链，本站不重新分发受版权限制的第三方二进制文件；使用任何社区存档前请务必先备份你的本地原档。

---

[MIT License](LICENSE) © 2026 woaidaiwei1234
