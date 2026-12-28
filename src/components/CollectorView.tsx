import React, { useState } from 'react';
import { CheckCircle2, Code2, Download, Github, PlusCircle, Sparkles } from 'lucide-react';
import { GAMES_CATALOG } from '../data/games';
import type { NetworkSaveEntry, PlatformTag, SaveCategory, SaveFileItem } from '../types/saves';
import { fetchGitHubRepoAsSave, triggerFileDownload } from '../utils/helpers';
import { CATEGORY_LABELS, UI_TEXT, type Locale } from '../utils/i18n';

interface CollectorViewProps {
  allSaves: NetworkSaveEntry[];
  onAddSave: (save: NetworkSaveEntry) => void;
  locale: Locale;
}

export const CollectorView: React.FC<CollectorViewProps> = ({ allSaves, onAddSave, locale }) => {
  const [repoInput, setRepoInput] = useState('');
  const [fetching, setFetching] = useState(false);
  const [fetchMsg, setFetchMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const [gameId, setGameId] = useState(GAMES_CATALOG[0].id);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [category, setCategory] = useState<SaveCategory>('complete_100');
  const [platform, setPlatform] = useState<PlatformTag>('PC / Steam');
  const [author, setAuthor] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [directZipUrl, setDirectZipUrl] = useState('');
  const [tagsRaw, setTagsRaw] = useState('社区收录, 实测可用');
  const [fetchedFiles, setFetchedFiles] = useState<SaveFileItem[]>([]);
  const [fetchedStars, setFetchedStars] = useState<number | undefined>(undefined);
  const [sizeLabel, setSizeLabel] = useState('Community');
  const [submittedOk, setSubmittedOk] = useState(false);

  const t = UI_TEXT[locale];

  const handleFetchGitHub = async () => {
    if (!repoInput.trim()) return;
    setFetching(true);
    setFetchMsg(null);
    const res = await fetchGitHubRepoAsSave(repoInput, gameId);
    setFetching(false);

    if (res.error) {
      setFetchMsg({ kind: 'err', text: res.error });
      return;
    }

    setTitle(res.titleZh || '');
    setSummary(res.summaryZh || '');
    setAuthor(res.author || '');
    setSourceUrl(res.sourceUrl || '');
    setDirectZipUrl(res.directZipUrl || '');
    setFetchedFiles(res.files || []);
    setFetchedStars(res.stars);
    setSizeLabel(res.sizeLabel || 'Repository');
    setFetchMsg({
      kind: 'ok',
      text:
        locale === 'zh'
          ? `抓取成功！发现 ${res.files?.length ?? 0} 个可直链下载存档文件，${res.stars ?? 0}★`
          : `Fetched successfully! Found ${res.files?.length ?? 0} direct save files (${res.stars ?? 0} stars).`,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !sourceUrl.trim()) return;

    const entry: NetworkSaveEntry = {
      id: `user_${Date.now()}`,
      gameId,
      titleZh: title.trim(),
      titleEn: title.trim(),
      summaryZh: summary.trim() || title.trim(),
      summaryEn: summary.trim() || title.trim(),
      category,
      source: directZipUrl ? 'github_direct' : 'user_submitted',
      platform,
      author: author.trim() || 'Community',
      stars: fetchedStars,
      fileCount: fetchedFiles.length || undefined,
      sizeLabel,
      updatedAt: new Date().toISOString().slice(0, 10),
      sourceUrl: sourceUrl.trim(),
      directZipUrl: directZipUrl.trim() || undefined,
      files: fetchedFiles.length ? fetchedFiles : undefined,
      tags: tagsRaw
        .split(/[,，]/)
        .map((s) => s.trim())
        .filter(Boolean),
      verified: Boolean(directZipUrl),
    };

    onAddSave(entry);
    setSubmittedOk(true);
    setTitle('');
    setSummary('');
    setSourceUrl('');
    setDirectZipUrl('');
    setFetchedFiles([]);
    setTimeout(() => setSubmittedOk(false), 3000);
  };

  return (
    <div className="zs-section-stack">
      <div className="zs-page-head">
        <div>
          <h1 className="zs-page-title">
            <Sparkles size={22} className="zs-accent-text" />
            <span>{t.collectTitle}</span>
          </h1>
          <p className="zs-page-desc">{t.collectDesc}</p>
        </div>

        <button
          type="button"
          className="zs-btn outline"
          onClick={() =>
            triggerFileDownload('zerosaves-catalog.json', JSON.stringify(allSaves, null, 2))
          }
        >
          <Download size={14} /> {t.exportCatalogJson}
        </button>
      </div>

      {/* Live GitHub API Harvester */}
      <section className="zs-collector-box">
        <div className="zs-collector-box-head">
          <Github size={16} />
          <strong>
            {locale === 'zh'
              ? '步骤 1：粘贴 GitHub 存档仓库链接，自动解析直链与文件清单'
              : 'Step 1: Paste a public GitHub save repo URL to harvest files live'}
          </strong>
        </div>

        <div className="zs-harvest-bar">
          <input
            type="text"
            value={repoInput}
            onChange={(e) => setRepoInput(e.target.value)}
            placeholder="https://github.com/owner/game-saves  or  owner/repo"
          />
          <button
            type="button"
            className="zs-btn primary"
            disabled={fetching}
            onClick={() => void handleFetchGitHub()}
          >
            <Github size={14} />
            <span>{fetching ? t.fetching : t.fetchGitHub}</span>
          </button>
        </div>

        {fetchMsg && (
          <div className={`zs-toast-inline ${fetchMsg.kind === 'err' ? 'err' : ''}`}>
            <CheckCircle2 size={14} />
            <span>{fetchMsg.text}</span>
          </div>
        )}
      </section>

      {/* Structured Submit Form */}
      <form className="zs-collector-form" onSubmit={handleSubmit}>
        <div className="zs-form-row-2">
          <label className="zs-field">
            <span>{locale === 'zh' ? '所属游戏分类' : 'Game'}</span>
            <select value={gameId} onChange={(e) => setGameId(e.target.value)}>
              {GAMES_CATALOG.map((g) => (
                <option key={g.id} value={g.id}>
                  {locale === 'zh' ? `${g.titleZh} · ${g.titleEn}` : g.titleEn}
                </option>
              ))}
            </select>
          </label>

          <label className="zs-field">
            <span>{locale === 'zh' ? '存档类型' : 'Category'}</span>
            <select value={category} onChange={(e) => setCategory(e.target.value as SaveCategory)}>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {locale === 'zh' ? v.zh : v.en}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="zs-form-row-2">
          <label className="zs-field">
            <span>{locale === 'zh' ? '存档标题 *' : 'Save Title *'}</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={locale === 'zh' ? '例如：100% 全收集五周目通关存档' : 'e.g. 100% Completion NG+ Save'}
            />
          </label>

          <label className="zs-field">
            <span>{locale === 'zh' ? '平台' : 'Platform'}</span>
            <select value={platform} onChange={(e) => setPlatform(e.target.value as PlatformTag)}>
              <option value="PC / Steam">PC / Steam</option>
              <option value="Epic / GOG">Epic / GOG</option>
              <option value="Switch">Switch</option>
              <option value="Wii U / Cemu">Wii U / Cemu</option>
              <option value="PS4 / PS5">PS4 / PS5</option>
              <option value="GBA / 3DS">GBA / 3DS</option>
              <option value="Cross-Platform">Cross-Platform</option>
            </select>
          </label>
        </div>

        <label className="zs-field">
          <span>{locale === 'zh' ? '存档说明 / 进度节点详情' : 'Description & Checkpoint Details'}</span>
          <textarea
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder={
              locale === 'zh'
                ? '说明存档进度、包含物品、是否需要 DLC 或 SteamID 重签…'
                : 'Describe progression, unlocked gear, DLC requirements, or install steps…'
            }
          />
        </label>

        <div className="zs-form-row-2">
          <label className="zs-field">
            <span>{locale === 'zh' ? '来源地址 URL *' : 'Source Page URL *'}</span>
            <input
              type="url"
              required
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://github.com/... or https://www.nexusmods.com/..."
            />
          </label>

          <label className="zs-field">
            <span>{locale === 'zh' ? 'ZIP 直链下载地址（可选）' : 'Direct ZIP Download URL (Optional)'}</span>
            <input
              type="url"
              value={directZipUrl}
              onChange={(e) => setDirectZipUrl(e.target.value)}
              placeholder="https://github.com/.../archive/refs/heads/main.zip"
            />
          </label>
        </div>

        <div className="zs-form-row-2">
          <label className="zs-field">
            <span>{locale === 'zh' ? '作者 / 来源名' : 'Author'}</span>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="GitHub username or community author"
            />
          </label>

          <label className="zs-field">
            <span>{locale === 'zh' ? '标签（逗号分隔）' : 'Tags (comma separated)'}</span>
            <input
              type="text"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
            />
          </label>
        </div>

        <div className="zs-form-footer">
          <div className="zs-meta-muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Code2 size={14} />
            <span>
              {locale === 'zh'
                ? '本地 CLI 批量采集命令：npm run collect'
                : 'Batch CLI refresh command: npm run collect'}
            </span>
          </div>

          <button type="submit" className="zs-btn primary">
            <PlusCircle size={15} />
            <span>{t.addToHub}</span>
          </button>
        </div>

        {submittedOk && (
          <div className="zs-toast-inline">
            <CheckCircle2 size={14} />
            <span>
              {locale === 'zh'
                ? '已成功收录并按游戏分类！可前往「全网存档流」或对应游戏详情页查看。'
                : 'Added to your categorized catalog! View it in All Saves or the Game Detail page.'}
            </span>
          </div>
        )}
      </form>
    </div>
  );
};
