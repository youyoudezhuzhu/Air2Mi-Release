'use strict';

const REPO = 'youyoudezhuzhu/Air2Mi-Release';
const GITEE_REPO = 'youyoudezhuzhu/air2mi-release';
const GITEE_RELEASES_URL = `https://gitee.com/${GITEE_REPO}/releases`;
const RELEASES_URL = `https://github.com/${REPO}/releases`;
const RELEASES_API = `https://api.github.com/repos/${REPO}/releases?per_page=10`;

// 1. Interactive Hero multi-room mixer (local demo only)
const activeCountEl = document.querySelector('#active-room-count');
function refreshActiveRooms() {
  const rooms = [...document.querySelectorAll('.bridge-room')];
  const active = rooms.filter((room) => room.classList.contains('is-active')).length;
  if (activeCountEl) activeCountEl.textContent = `${active} 台音箱同步中`;
}

for (const room of document.querySelectorAll('.bridge-room')) {
  const range = room.querySelector('input[type="range"]');
  const out = room.querySelector('output');
  const toggle = room.querySelector('.bridge-toggle');
  if (range && out) {
    const paint = () => { out.textContent = `${range.value}%`; };
    range.addEventListener('input', paint);
    paint();
  }
  toggle?.addEventListener('click', () => {
    const next = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed', String(next));
    toggle.textContent = next ? '已加入' : '未加入';
    room.classList.toggle('is-active', next);
    if (range) range.disabled = !next;
    refreshActiveRooms();
  });
}
refreshActiveRooms();

// 2. Interactive latency preset switcher
const latencyHint = document.querySelector('#latency-hint');
const latencyNotes = {
  150: '150ms 极速档 · 适合刷 B 站/追剧音画同步',
  250: '250ms 均衡档 · 推荐默认，秒播且稳',
  350: '350ms 稳健档 · 复杂 Wi-Fi 多房间更抗抖动',
};
for (const btn of document.querySelectorAll('[data-latency]')) {
  btn.addEventListener('click', () => {
    const val = btn.dataset.latency;
    for (const item of document.querySelectorAll('[data-latency]')) {
      item.setAttribute('aria-pressed', String(item === btn));
    }
    if (latencyHint && latencyNotes[val]) latencyHint.textContent = latencyNotes[val];
  });
}

// 3. Real UI screenshot tabs (Overview / Configure / Settings)
const screens = {
  overview: {
    src: 'assets/shot-overview.webp',
    alt: 'Air2Mi 概览页：实时查看多台小爱音箱的同步播放状态与延迟',
    caption: '概览 · 实时播放与延迟',
  },
  configure: {
    src: 'assets/shot-configure.webp',
    alt: 'Air2Mi 配置页：自动发现局域网小爱音箱、管理 AirPlay 接收器与试音',
    caption: '配置 · 自动发现与测试音',
  },
  settings: {
    src: 'assets/shot-settings.webp',
    alt: 'Air2Mi 设置页：调节 150 / 250 / 350ms 延迟档位、音频增益与日志',
    caption: '设置 · 延迟档位与日志',
  },
};
const screenTabs = [...document.querySelectorAll('[data-screen]')];
const screenPanel = document.querySelector('#screen-panel');
const screenImage = document.querySelector('#screen-image');
const screenCaptionTitle = document.querySelector('#screen-caption .screen-title');

function selectScreen(tab, focus = false) {
  const item = screens[tab.dataset.screen];
  if (!item || !screenImage) return;
  for (const t of screenTabs) {
    const selected = t === tab;
    t.setAttribute('aria-selected', String(selected));
    t.tabIndex = selected ? 0 : -1;
  }
  screenImage.src = item.src;
  screenImage.alt = item.alt;
  if (screenCaptionTitle) screenCaptionTitle.textContent = item.caption;
  if (screenPanel) screenPanel.setAttribute('aria-labelledby', tab.id);
  if (focus) tab.focus();
}
for (const tab of screenTabs) {
  tab.addEventListener('click', () => selectScreen(tab));
  tab.addEventListener('keydown', (event) => {
    const idx = screenTabs.indexOf(tab);
    let next;
    if (event.key === 'ArrowDown') next = (idx + 1) % screenTabs.length;
    else if (event.key === 'ArrowUp') next = (idx - 1 + screenTabs.length) % screenTabs.length;
    if (next === undefined) return;
    event.preventDefault();
    selectScreen(screenTabs[next], true);
  });
}

// 4. Release metadata loader (dl/stable.json first, fallback to GitHub Releases API)
const checksumEl = document.querySelector('#checksum-value');
const copyChecksumBtn = document.querySelector('#copy-checksum');
const releaseNotesBox = document.querySelector('#release-notes-box');
const releaseNotesText = document.querySelector('#release-notes-text');
const downloadStatus = document.querySelector('#download-status');
let checksumText = '';

function formatSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function applyRelease(info) {
  if (!info || !info.version) return;
  document.querySelectorAll('[data-version]').forEach((el) => {
    el.textContent = `v${info.version.replace(/^v/i, '')}${info.prerelease ? ' · 测试版' : ' · 稳定版'}`;
  });
  const map = info.assets || {};
  for (const key of ['fnos', 'android', 'windows']) {
    const item = map[key];
    document.querySelectorAll(`[data-dl="${key}"]`).forEach((a) => {
      if (item && item.url) a.href = item.url;
    });
    document.querySelectorAll(`[data-dl-alt="${key}"]`).forEach((a) => {
      const alt = item?.url_alt || (item?.url && item.url.includes('github.com') ? item.url : '');
      if (alt) a.href = alt;
    });
    const meta = document.querySelector(`[data-dl-meta="${key}"]`);
    if (meta && item) {
      const parts = [item.name, formatSize(item.size)].filter(Boolean);
      if (parts.length) meta.textContent = parts.join(' · ');
    }
  }
  if (info.notes && releaseNotesBox && releaseNotesText) {
    releaseNotesText.textContent = info.notes.trim();
    releaseNotesBox.hidden = false;
  }
  if (info.checksums && checksumEl) {
    checksumText = info.checksums.trim();
    checksumEl.textContent = checksumText;
    if (copyChecksumBtn) copyChecksumBtn.disabled = false;
  }
}

function classifyAssets(assets) {
  const out = {};
  for (const a of assets || []) {
    const name = a.name || '';
    const url = a.browser_download_url || a.url || '';
    if (!url) continue;
    const lower = name.toLowerCase();
    if (lower.endsWith('.fpk') && !out.fnos) out.fnos = { name, url, size: a.size, sha256: a.sha256 };
    else if (lower.endsWith('.apk') && !out.android) out.android = { name, url, size: a.size, sha256: a.sha256 };
    else if (lower.endsWith('.zip') && lower.includes('win') && !out.windows) out.windows = { name, url, size: a.size, sha256: a.sha256 };
    else if (lower.endsWith('.zip') && !out.windows) out.windows = { name, url, size: a.size, sha256: a.sha256 };
  }
  return out;
}

async function loadRelease() {
  try {
    const res = await fetch('dl/stable.json', { cache: 'no-cache' });
    if (res.ok) {
      const data = await res.json();
      if (data && data.published === true && data.version_name) {
        const lines = [];
        for (const key of ['fnos', 'android', 'windows']) {
          const item = data.assets?.[key];
          if (item?.sha256 && item?.name) lines.push(`${item.sha256}  ${item.name}`);
        }
        applyRelease({
          version: data.version_name,
          prerelease: data.channel === 'test',
          assets: data.assets || {},
          notes: data.release_notes || data.notes || '',
          checksums: lines.join('\n'),
        });
        return;
      }
    }
  } catch { /* fall through to GitHub Releases API */ }

  try {
    const res = await fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) return;
    const releases = await res.json();
    if (!Array.isArray(releases) || releases.length === 0) return;
    const chosen = releases.find((r) => !r.draft && !r.prerelease) || releases.find((r) => !r.draft);
    if (!chosen) return;
    applyRelease({
      version: chosen.tag_name || chosen.name,
      prerelease: Boolean(chosen.prerelease),
      assets: classifyAssets(chosen.assets),
      notes: chosen.body || '',
    });
  } catch {
    // Keep GitHub Releases fallback links intact
  }
}

copyChecksumBtn?.addEventListener('click', async () => {
  if (!checksumText) return;
  try {
    await navigator.clipboard.writeText(checksumText);
    if (downloadStatus) downloadStatus.textContent = 'SHA-256 校验信息已复制。';
    copyChecksumBtn.textContent = '已复制';
    window.setTimeout(() => { copyChecksumBtn.textContent = '复制校验值'; }, 2000);
  } catch {
    copyChecksumBtn.textContent = '请手动复制';
  }
});

// 5. Downloads history subpage loader (docs/downloads/index.html)
const releaseListEl = document.querySelector('#release-list');
async function loadAllReleases() {
  if (!releaseListEl) return;
  let giteeLatest = null;
  try {
    const mRes = await fetch('../dl/stable.json', { cache: 'no-cache' });
    if (mRes.ok) {
      const mData = await mRes.json();
      if (mData?.published && mData?.tag_name) giteeLatest = mData;
    }
  } catch { /* ignore */ }

  const renderLatestFromManifest = () => {
    if (!giteeLatest) return false;
    const dateStr = giteeLatest.published_at ? new Date(giteeLatest.published_at).toLocaleDateString('zh-CN') : '';
    const assetsHtml = ['fnos', 'android', 'windows'].map((key) => {
      const a = giteeLatest.assets?.[key];
      if (!a?.url) return '';
      return `<a class="asset-link" href="${a.url}"><span>${a.name}（Gitee 高速）</span><small>${formatSize(a.size)}</small></a>` +
        (a.url_alt ? `<a class="asset-link" href="${a.url_alt}"><span>${a.name}（GitHub 备用）</span><small>${formatSize(a.size)}</small></a>` : '');
    }).join('');
    releaseListEl.innerHTML = `
      <article class="release-item">
        <div class="release-item-head">
          <h2>Air2Mi ${giteeLatest.version_name}</h2>
          <div style="display:flex;align-items:center;gap:10px"><span class="badge badge-stable">最新稳定版</span><small style="color:var(--muted)">${dateStr}</small></div>
        </div>
        ${giteeLatest.release_notes ? `<pre style="margin:14px 0 0;font:13.5px/1.75 var(--sans);white-space:pre-wrap;color:var(--muted)">${giteeLatest.release_notes.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}</pre>` : ''}
        <div class="release-assets">${assetsHtml}</div>
      </article>
    `;
    return true;
  };

  // Render local manifest immediately (fast for mainland China users)
  renderLatestFromManifest();

  try {
    const res = await fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error('API unavailable');
    const releases = (await res.json()).filter((r) => !r.draft);
    if (releases.length === 0) {
      if (!giteeLatest) {
        releaseListEl.innerHTML = `<div class="release-item"><div class="release-item-head"><h2>暂未发布正式安装包</h2></div><p style="margin-top:10px;color:var(--muted)">第一个版本发布后会自动展示在这里，你也可以直接前往 <a href="${RELEASES_URL}" style="color:var(--blue-deep);font-weight:600">GitHub Releases</a> 查看。</p></div>`;
      }
      return;
    }
    releaseListEl.innerHTML = '';
    for (const rel of releases) {
      const card = document.createElement('article');
      card.className = 'release-item';
      const dateStr = rel.published_at ? new Date(rel.published_at).toLocaleDateString('zh-CN') : '';
      const badge = rel.prerelease
        ? '<span class="badge badge-pre">测试版</span>'
        : '<span class="badge badge-stable">稳定版</span>';
      const isGiteeLatest = giteeLatest && rel.tag_name === giteeLatest.tag_name;
      const giteeByName = {};
      if (isGiteeLatest) {
        for (const key of ['fnos', 'android', 'windows']) {
          const item = giteeLatest.assets?.[key];
          if (item?.name && item?.url) giteeByName[item.name] = item.url;
        }
      }
      const assetsHtml = (rel.assets || []).map((a) => {
        const gUrl = giteeByName[a.name];
        const primaryUrl = gUrl || a.browser_download_url;
        const primaryLabel = gUrl ? `${a.name}（Gitee 高速）` : a.name;
        return `<a class="asset-link" href="${primaryUrl}"><span>${primaryLabel}</span><small>${formatSize(a.size)}</small></a>` +
          (gUrl ? `<a class="asset-link" href="${a.browser_download_url}"><span>${a.name}（GitHub 备用）</span><small>${formatSize(a.size)}</small></a>` : '');
      }).join('');
      card.innerHTML = `
        <div class="release-item-head">
          <h2>${rel.name || rel.tag_name}</h2>
          <div style="display:flex;align-items:center;gap:10px">${badge}<small style="color:var(--muted)">${dateStr}</small></div>
        </div>
        ${rel.body ? `<pre style="margin:14px 0 0;font:13.5px/1.75 var(--sans);white-space:pre-wrap;color:var(--muted)">${rel.body.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}</pre>` : ''}
        <div class="release-assets">${assetsHtml || `<a class="asset-link" href="${rel.html_url}">在 GitHub 查看此版本</a>`}</div>
      `;
      releaseListEl.appendChild(card);
    }
  } catch {
    if (!renderLatestFromManifest()) {
      releaseListEl.innerHTML = `<div class="release-item"><p style="color:var(--muted)">无法读取实时版本列表，请直接前往 <a href="${GITEE_RELEASES_URL}" style="color:var(--blue-deep);font-weight:600">Gitee Releases</a> 或 <a href="${RELEASES_URL}" style="color:var(--blue-deep);font-weight:600">GitHub Releases</a> 下载。</p></div>`;
    }
  }
}

loadRelease();
loadAllReleases();
