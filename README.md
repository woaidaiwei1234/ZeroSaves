<div align="center">

# ZeroSaves · 零之游戏存档库

**全网游戏存档聚合平台、按游戏分类直链下载库与本地 SHA-256 存档保险箱。**<br>
融合 Modrinth / Hydra Launcher / Heroic Games Launcher 设计语言，收录 **62 款热门 PC 与主机大作**、**96 条核验存档与高星工具**、**157 个实测可下载直链（80 原始单文件 + 77 ZIP 整包）**。

[在线体验 (GitHub Pages)](https://woaidaiwei1234.github.io/ZeroSaves/) · [English](README.en.md) · [MIT License](LICENSE)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/discover-dark.png">
  <img src="docs/media/discover-light.png" width="980" alt="ZeroSaves 零之游戏存档库 — 探索大厅与 62 款热门游戏封面墙">
</picture>

</div>

## 核心亮点

- **62 款游戏 · 157 个实测可下载直链**：覆盖魂系动作、开放世界 RPG、JRPG 与剧情大作、独立/肉鸽动作、沙盒生存建造、工业自动化与策略、任天堂与怀旧主机、恐怖与射击动作 **8 大品类**；所有直链单文件（`.sav / .dat / .lsv / .celeste / .ess / .wld / .bin / .srm / .xml`）与 GitHub ZIP 整包均经过 `npm run verify` 真实 HTTP 字节流与 PKZIP 魔数头校验（157/157 零失败）。
- **高星开源 UI 设计语言**：参考 GitHub 高热游戏平台（**Hydra Launcher** 电影级封面海报墙与 Spotlight 横幅、**Modrinth** 高可读性资源卡片与筛选栏、**Heroic** 侧栏导航、**Raycast / GitHub** `Ctrl + K` 全局指令检索），内置暗黑黑曜石与浅色极简双主题 + 中英双语切换。
- **官方存档目录与一键安全备份助手**：每款游戏详情页提供经 PCGamingWiki 核实的 **Windows / Steam / Steam Deck (Linux)** 精准存档路径、SteamID 绑定重签提醒，以及**一键复制 PowerShell 安全备份命令**。
- **本地存档保险箱（IndexedDB 离线持久化）**：拖入电脑里的本地存档即可按文件名自动识别所属游戏、实时计算 **SHA-256 校验值** 并离线归档在本地浏览器，绝不上传第三方服务器。
- **全网存档实时采集与链接探活**：前端支持粘贴任意公开 GitHub 存档仓库实时调用 API 抓取直链，并附带 `npm run collect` 批量采集脚本与 `npm run verify` 真下载探活脚本。

## 界面预览

| 游戏专属详情页（黑神话：悟空 · 150 个全 Boss 独立直链存档） | 全网存档流（直链可玩存档优先排序） |
| --- | --- |
| [![游戏详情与路径助手](docs/media/game-detail.png)](docs/media/game-detail.png) | [![全网存档筛选流](docs/media/all-saves.png)](docs/media/all-saves.png) |

## 已收录游戏矩阵（62 款 · 8 大品类）

| 品类 | 收录代表游戏 |
| --- | --- |
| **魂系动作 (12)** | 黑神话：悟空（150 Boss 节点 + 六周目）、艾尔登法环（100+ 构筑 + 565★ 迁移器）、只狼、黑暗之魂 1/2/3、装甲核心 VI、仁王 2、匹诺曹的谎言、怪物猎人：世界 / 崛起 / 荒野 |
| **开放世界 RPG (11)** | 赛博朋克 2077、博德之门 3（荣誉模式双 `.lsv`）、对马岛之魂（15 文件 `.sav`）、上古卷轴 V：天际（4 套 `.ess`）、巫师 3（8 节点 `.sav`）、荒野大镖客 2、GTA V、霍格沃茨之遗、天国：拯救 II、辐射 4、星空 |
| **JRPG 与剧情大作 (5)** | 最终幻想 VII 重制版（本体+尤菲篇双 9.4MB `.sav`）、女神异闻录 5 皇家版（8 槽位 `DATA.DAT`）、尼尔：机械纪元、光与影：33 号远征队、暗喻幻想 |
| **独立 / 肉鸽动作 (12)** | 空洞骑士：丝之歌（107% `dlc-107.dat`）、空洞骑士、黑帝斯 I / II（2026 `Profile1.sav`）、雨中冒险 2（100% `new_save.xml`）、蔚蓝（71 文件 `.celeste`）、茶杯头、杀戮尖塔、小丑牌、以撒的结合、吸血鬼幸存者、奥日与萤火意志 |
| **沙盒生存建造 (5)** | 我的世界（樱花谷 164 文件世界）、星露谷物语、泰拉瑞亚（`.wld`/`.plr`）、幻兽帕鲁（867★/838★ 工具）、深海迷航（815 文件基地档） |
| **工业自动化与策略 (4)** | 异星工厂（8.7MB/44.8MB 基地 + 蓝图直链）、幸福工厂（305★ 编辑器）、环世界（282★ 编辑器）、戴森球计划 |
| **任天堂与怀旧主机 (7)** | 超级马力欧：奥德赛（全 17 王国 `File1.bin`）、塞尔达：旷野之息（100% 53 文件）、塞尔达：王国之泪（26 文件 `progress.sav`）、集合啦！动物森友会（1274★ NHSE）、异度神剑 3、宝可梦系列（绿宝石 `.sav`）、怀旧主机 390 款全解锁 `.srm` 合集 |
| **恐怖与射击动作 (6)** | 毁灭战士：永恒（`GAME-AUTOSAVE0` + 71★ 管理器）、生化危机 2/4/8、战神 (2018)、寂静岭 2 重制版 |

## 本地开发、采集与下载核验

需要 Node.js 20+：

```bash
npm install
npm run dev        # 启动本地开发服务器
npm run typecheck  # TypeScript 严格类型检查
npm test           # 运行目录完整性、URL 与文件名自动识别单测 (Vitest)
npm run verify     # 对全站全部直链单文件与 ZIP 包发起真实 HTTP 字节流与 PKZIP 头核验
npm run build      # 构建静态产物至 dist/
npm run collect    # 调用 GitHub API 刷新收录仓库的最新星标与更新日期
```

> [!NOTE]
> 所有外部存档与开源工具均保留原作者署名与源站直链；下载与使用任何社区存档前请务必使用内置的 PowerShell 备份命令或本地保险箱备份你的原档。

---

[MIT License](LICENSE) © 2026 woaidaiwei1234
