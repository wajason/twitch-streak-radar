import { computeIsCreditedThisStream, computeIsSuspended } from './gql.js';

const I18N = {
  'zh-TW': {
    btnFullScan: '🔍 全掃描（含未追隨）',
    btnQuickRefresh: '🔄 快速刷新',
    btnAddManual: '➕ 補登未追隨',
    btnOpenTab: '↗ 全螢幕',
    btnLangToggle: '🌐 EN',
    kpiRescue: '🔴 24h 急救中',
    kpiUncredited: '🟠 開台未入帳',
    kpiCredited: '🟢 本場已入帳',
    kpiTotal: '🔥 總計累積台數',
    searchPlaceholder: '搜尋主播名稱、帳號或遊戲分類...',
    tabs: {
      all: '全部',
      rescue: '🔴 急救',
      uncredited: '🟠 未入帳',
      credited: '🟢 已入帳',
      offline: '⚪ 離線',
      subscribed: '⭐ 已訂閱',
      unfollowed: '👻 未追隨',
      pinned: '📌 置頂',
      hidden: '🚫 已隱藏',
    },
    zones: {
      rescue: '🔴 24 小時補救倒數中（最優先）',
      uncredited: '🟠 開台中・本場尚未入帳',
      credited: '🟢 開台中・本場已入帳',
      offline: '⚪ 離線追蹤清單（含不定期開台）',
      subscribed: '⭐ 已訂閱頻道',
      unfollowed: '👻 未追隨但累積連續觀看的頻道',
      pinned: '📌 置頂必保清單',
      hidden: '🚫 已隱藏頻道',
    },
    badges: {
      rescue: '急需補救',
      uncredited: '本場未入帳',
      credited: '本場已入帳 ✓',
      unfollowed: '未追隨',
      open: '📺 開啟中',
    },
    unitChannels: '台',
    footerRight: '100% 本機直連 Twitch，手機 App / 網頁看台自動同步，絕不上傳資料',
    footerRate: '⭐ 給個好評支持',
    notScanned: '尚未掃描',
    historyGranted: '✓ 已授權瀏覽紀錄掃描',
    historyGrantBtn: '🔓 授權瀏覽紀錄（找未追隨台）',
  },
  en: {
    btnFullScan: '🔍 Full Scan',
    btnQuickRefresh: '🔄 Refresh',
    btnAddManual: '➕ Add Unfollowed',
    btnOpenTab: '↗ Full Tab',
    btnLangToggle: '🌐 日本語',
    kpiRescue: '🔴 24h Rescue',
    kpiUncredited: '🟠 Live · Uncredited',
    kpiCredited: '🟢 Live · Credited',
    kpiTotal: '🔥 Tracked Streaks',
    searchPlaceholder: 'Search streamer, login, or game...',
    tabs: {
      all: 'All',
      rescue: '🔴 Rescue',
      uncredited: '🟠 Uncredited',
      credited: '🟢 Credited',
      offline: '⚪ Offline',
      subscribed: '⭐ Subscribed',
      unfollowed: '👻 Unfollowed',
      pinned: '📌 Pinned',
      hidden: '🚫 Hidden',
    },
    zones: {
      rescue: '🔴 24h Recovery Window (Urgent)',
      uncredited: '🟠 Live · Not Yet Credited This Stream',
      credited: '🟢 Live · Credited This Stream',
      offline: '⚪ Offline Tracked Channels',
      subscribed: '⭐ Subscribed Channels',
      unfollowed: '👻 Unfollowed Channels With Streaks',
      pinned: '📌 Pinned Priority Channels',
      hidden: '🚫 Hidden Channels',
    },
    badges: {
      rescue: 'Rescue Now',
      uncredited: 'Uncredited',
      credited: 'Credited ✓',
      unfollowed: 'Not Following',
      open: '📺 Open Tab',
    },
    unitChannels: 'ch',
    footerRight: '100% local direct to Twitch · Mobile & Web auto-synced · Zero telemetry',
    footerRate: '⭐ Rate Extension',
    notScanned: 'Not scanned yet',
    historyGranted: '✓ History Permission Granted',
    historyGrantBtn: '🔓 Enable History Scan (Unfollowed)',
  },
  ja: {
    btnFullScan: '🔍 全チャンネルスキャン',
    btnQuickRefresh: '🔄 更新',
    btnAddManual: '➕ 未フォロー追加',
    btnOpenTab: '↗ 全画面タブ',
    btnLangToggle: '🌐 繁中',
    kpiRescue: '🔴 24時間復旧待ち',
    kpiUncredited: '🟠 配信中・未加算',
    kpiCredited: '🟢 配信中・加算済',
    kpiTotal: '🔥 追跡ストリーク数',
    searchPlaceholder: '配信者名・ID・ゲーム名で検索...',
    tabs: {
      all: 'すべて',
      rescue: '🔴 復旧',
      uncredited: '🟠 未加算',
      credited: '🟢 加算済',
      offline: '⚪ オフライン',
      subscribed: '⭐ サブスク',
      unfollowed: '👻 未フォロー',
      pinned: '📌 ピン留め',
      hidden: '🚫 非表示',
    },
    zones: {
      rescue: '🔴 24時間復旧カウントダウン（最優先）',
      uncredited: '🟠 配信中・今回まだ未加算',
      credited: '🟢 配信中・今回加算済み',
      offline: '⚪ オフライン追跡リスト',
      subscribed: '⭐ サブスク中のチャンネル',
      unfollowed: '👻 未フォロー（ストリークあり）',
      pinned: '📌 ピン留めチャンネル',
      hidden: '🚫 非表示チャンネル',
    },
    badges: {
      rescue: '要復旧',
      uncredited: '未加算',
      credited: '加算済 ✓',
      unfollowed: '未フォロー',
      open: '📺 タブ表示中',
    },
    unitChannels: '件',
    footerRight: '100% ローカル処理・Twitch直結・スマホアプリ自動同期',
    footerRate: '⭐ ストアで評価',
    notScanned: '未スキャン',
    historyGranted: '✓ 履歴スキャン許可済み',
    historyGrantBtn: '🔓 履歴から未フォロー検出を許可',
  },
};

let appState = {
  user: null,
  channels: {},
  gqlMeta: { clientId: null, hashes: {} },
  settings: {},
  openTabs: {},
  hasHistoryPermission: false,
  lastScanAt: null,
  lastFullScanAt: null,
  totalFollowsCount: 0,
  diagnostics: [],
  isScanning: false,
  scanProgress: null,
};

let activeFilter = 'all';
let searchQuery = '';
let sortMode = 'smart';

const els = {
  accountStatus: document.getElementById('accountStatus'),
  btnFullScan: document.getElementById('btnFullScan'),
  btnQuickRefresh: document.getElementById('btnQuickRefresh'),
  btnToggleAddManual: document.getElementById('btnToggleAddManual'),
  btnOpenTab: document.getElementById('btnOpenTab'),
  btnToggleLang: document.getElementById('btnToggleLang'),
  btnToggleSettings: document.getElementById('btnToggleSettings'),
  manualAddPanel: document.getElementById('manualAddPanel'),
  manualAddInput: document.getElementById('manualAddInput'),
  btnSubmitManualAdd: document.getElementById('btnSubmitManualAdd'),
  btnCancelManualAdd: document.getElementById('btnCancelManualAdd'),
  manualAddStatus: document.getElementById('manualAddStatus'),
  progressBarWrap: document.getElementById('progressBarWrap'),
  progressText: document.getElementById('progressText'),
  progressPct: document.getElementById('progressPct'),
  progressFill: document.getElementById('progressFill'),
  errorBanner: document.getElementById('errorBanner'),
  errorText: document.getElementById('errorText'),
  btnDismissError: document.getElementById('btnDismissError'),
  kpiRescue: document.getElementById('kpiRescue'),
  kpiUncredited: document.getElementById('kpiUncredited'),
  kpiCredited: document.getElementById('kpiCredited'),
  kpiTotal: document.getElementById('kpiTotal'),
  searchInput: document.getElementById('searchInput'),
  filterTabs: document.getElementById('filterTabs'),
  sortSelect: document.getElementById('sortSelect'),
  settingsPanel: document.getElementById('settingsPanel'),
  setPollMin: document.getElementById('setPollMin'),
  setRescueAlerts: document.getElementById('setRescueAlerts'),
  setLiveAlerts: document.getElementById('setLiveAlerts'),
  setLiveMinStreak: document.getElementById('setLiveMinStreak'),
  setHistoryDays: document.getElementById('setHistoryDays'),
  setShowPoints: document.getElementById('setShowPoints'),
  setShowSub: document.getElementById('setShowSub'),
  setShowFollowAge: document.getElementById('setShowFollowAge'),
  btnSaveSettings: document.getElementById('btnSaveSettings'),
  btnGrantHistory: document.getElementById('btnGrantHistory'),
  btnExportPrefs: document.getElementById('btnExportPrefs'),
  btnImportPrefs: document.getElementById('btnImportPrefs'),
  importFileInput: document.getElementById('importFileInput'),
  diagMeta: document.getElementById('diagMeta'),
  diagLog: document.getElementById('diagLog'),
  mainContent: document.getElementById('mainContent'),
  footerSyncInfo: document.getElementById('footerSyncInfo'),
};

function getLang() {
  const l = appState.settings?.language;
  if (l === 'en' || l === 'ja' || l === 'zh-TW') return l;
  return 'en';
}

function t() {
  return I18N[getLang()];
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatPoints(num) {
  if (typeof num !== 'number' || !Number.isFinite(num)) return '';
  const lang = getLang();
  if (lang === 'en') {
    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return String(num);
  }
  if (lang === 'ja') {
    if (num >= 10000) return `${(num / 10000).toFixed(1)}万`;
    return num.toLocaleString('ja-JP');
  }
  if (num >= 10000) return `${(num / 10000).toFixed(1)}萬`;
  return num.toLocaleString('zh-TW');
}

function formatFollowAge(isoStr) {
  if (!isoStr) return '';
  const ms = Date.parse(isoStr);
  if (!Number.isFinite(ms)) return '';
  const days = Math.max(0, Math.floor((Date.now() - ms) / 86400000));
  const lang = getLang();
  if (lang === 'en') {
    if (days >= 365) return `Followed ${(days / 365).toFixed(1)}y`;
    if (days >= 30) return `Followed ${Math.floor(days / 30)}mo`;
    return `Followed ${days}d`;
  }
  if (lang === 'ja') {
    if (days >= 365) return `フォロー ${(days / 365).toFixed(1)}年`;
    if (days >= 30) return `フォロー ${Math.floor(days / 30)}ヶ月`;
    return `フォロー ${days}日`;
  }
  if (days >= 365) return `追隨 ${(days / 365).toFixed(1)} 年`;
  if (days >= 30) return `追隨 ${Math.floor(days / 30)} 個月`;
  return `追隨 ${days} 天`;
}

function formatRelativeTime(isoStr) {
  const lang = getLang();
  if (!isoStr) return lang === 'en' ? 'Unknown' : lang === 'ja' ? '不明' : '未知';
  const ms = Date.parse(isoStr);
  if (!Number.isFinite(ms)) return lang === 'en' ? 'Unknown' : lang === 'ja' ? '不明' : '未知';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (lang === 'en') {
    if (diffSec < 60) return 'just now';
    const m = Math.floor(diffSec / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    return d < 30 ? `${d}d ago` : `${Math.floor(d / 7)}w ago`;
  }
  if (lang === 'ja') {
    if (diffSec < 60) return 'たった今';
    const m = Math.floor(diffSec / 60);
    if (m < 60) return `${m}分前`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}時間前`;
    const d = Math.floor(h / 24);
    return d < 30 ? `${d}日前` : `${Math.floor(d / 7)}週間前`;
  }
  if (diffSec < 60) return '剛剛';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} 分鐘前`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} 小時前`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay} 天前`;
  return `${Math.floor(diffDay / 7)} 週前`;
}

function formatClock(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '';
  const locale = getLang() === 'en' ? 'en-US' : getLang() === 'ja' ? 'ja-JP' : 'zh-TW';
  return d.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function formatLiveDuration(startedIso) {
  if (!startedIso) return { text: '', minutes: 0 };
  const ms = Date.parse(startedIso);
  if (!Number.isFinite(ms)) return { text: '', minutes: 0 };
  const totalMin = Math.max(0, Math.floor((Date.now() - ms) / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  const lang = getLang();
  if (lang === 'en') {
    return { minutes: totalMin, text: h > 0 ? `Live ${h}h ${m}m` : `Live ${m}m` };
  }
  if (lang === 'ja') {
    return { minutes: totalMin, text: h > 0 ? `配信 ${h}時間${m}分` : `配信 ${m}分` };
  }
  return {
    minutes: totalMin,
    text: h > 0 ? `已開台 ${h} 時 ${m} 分` : `已開台 ${m} 分`,
  };
}

function formatCountdown(deadlineIso) {
  const lang = getLang();
  const fallback = lang === 'en' ? '24h window' : lang === 'ja' ? '24時間以内' : '24 小時內有效';
  if (!deadlineIso) return fallback;
  const ms = Date.parse(deadlineIso) - Date.now();
  if (!Number.isFinite(ms)) return fallback;
  if (ms <= 0) return lang === 'en' ? 'Expired' : lang === 'ja' ? '期限切れ' : '已過期';
  const totalSec = Math.floor(ms / 1000);
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  if (lang === 'en') return `${h}:${m}:${s} left`;
  if (lang === 'ja') return `残り ${h}:${m}:${s}`;
  return `剩 ${h}:${m}:${s}`;
}

function classifyChannel(ch, nowMs) {
  if (computeIsSuspended(ch, nowMs)) return 'rescue';
  if (ch.isLive) {
    if (computeIsCreditedThisStream(ch)) return 'credited';
    if (ch.streakCount > 0 || ch.pinned || ch.manualAdded) return 'uncredited';
    return 'live_zero';
  }
  return 'offline';
}

function showError(rawErr) {
  let msg = rawErr;
  if (rawErr === 'NOT_LOGGED_IN') {
    msg =
      getLang() === 'en'
        ? 'Not logged into Twitch. Please log in on twitch.tv in Chrome first, then click Full Scan.'
        : '尚未偵測到 Twitch 登入狀態。請先在 Chrome 開啟 twitch.tv 並登入帳號後，再按「全掃描」。';
  } else if (rawErr === 'SCAN_IN_PROGRESS') {
    msg = getLang() === 'en' ? 'A scan is already running.' : '掃描正在進行中，請稍候完成。';
  }
  els.errorText.textContent = msg;
  els.errorBanner.classList.remove('hidden');
}

function hideError() {
  els.errorBanner.classList.add('hidden');
}

function applyStaticI18n() {
  const dict = t();
  els.btnFullScan.textContent = dict.btnFullScan;
  els.btnQuickRefresh.textContent = dict.btnQuickRefresh;
  els.btnToggleAddManual.textContent = dict.btnAddManual;
  els.btnOpenTab.textContent = dict.btnOpenTab;
  els.btnToggleLang.textContent = dict.btnLangToggle;
  els.searchInput.placeholder = dict.searchPlaceholder;

  document.querySelector('.kpi-rescue .kpi-label').textContent = dict.kpiRescue;
  document.querySelector('.kpi-uncredited .kpi-label').textContent = dict.kpiUncredited;
  document.querySelector('.kpi-credited .kpi-label').textContent = dict.kpiCredited;
  document.querySelector('.kpi-total .kpi-label').textContent = dict.kpiTotal;

  els.filterTabs.querySelectorAll('.tab').forEach((btn) => {
    const key = btn.dataset.filter;
    if (dict.tabs[key]) btn.textContent = dict.tabs[key];
  });

  const footerPrivacyNote = document.getElementById('footerPrivacyNote');
  if (footerPrivacyNote) footerPrivacyNote.textContent = dict.footerRight;
  const footerRateLink = document.getElementById('footerRateLink');
  if (footerRateLink) {
    footerRateLink.textContent = dict.footerRate;
    const isEdge = navigator.userAgent.includes('Edg/');
    footerRateLink.href = isEdge
      ? 'https://microsoftedge.microsoft.com/addons/detail/twitch-streak-radar/fdnakjjldhmpadjmholhkeilngfnjjhf'
      : 'https://chromewebstore.google.com/detail/twitch-streak-radar/gfohggklbhljhpmgcafgdhjfidacnnlb/reviews';
  }

  if (appState.hasHistoryPermission) {
    els.btnGrantHistory.textContent = dict.historyGranted;
    els.btnGrantHistory.disabled = true;
  } else {
    els.btnGrantHistory.textContent = dict.historyGrantBtn;
    els.btnGrantHistory.disabled = false;
  }
}

function renderProgress(prog) {
  if (!prog) {
    els.progressBarWrap.classList.add('hidden');
    return;
  }
  els.progressBarWrap.classList.remove('hidden');
  const en = getLang() === 'en';
  if (prog.phase === 'follows') {
    els.progressText.textContent = en
      ? `1/3 Loading followed channels... (${prog.loaded || 0})`
      : `1/3 讀取已追隨清單... 已載入 ${prog.loaded || 0} 個頻道`;
    els.progressPct.textContent = '15%';
    els.progressFill.style.width = '15%';
  } else if (prog.phase === 'history_lookup') {
    const total = Math.max(1, prog.total || 1);
    const scanned = prog.scanned || 0;
    const pct = 15 + Math.round((scanned / total) * 25);
    els.progressText.textContent = en
      ? `2/3 Checking unfollowed channels from Chrome history: ${scanned} / ${total}...`
      : `2/3 自動比對 Chrome 瀏覽紀錄中的未追隨頻道：${scanned} / ${total} 台...`;
    els.progressPct.textContent = `${pct}%`;
    els.progressFill.style.width = `${pct}%`;
  } else if (prog.phase === 'streaks') {
    const total = Math.max(1, prog.total || 1);
    const scanned = prog.scanned || 0;
    const pct = Math.min(100, 40 + Math.round((scanned / total) * 60));
    els.progressText.textContent = en
      ? `3/3 Fetching watch streaks & channel points: ${scanned} / ${total}...`
      : `3/3 查詢連續觀看紀錄與點數：${scanned} / ${total} 台...`;
    els.progressPct.textContent = `${pct}%`;
    els.progressFill.style.width = `${pct}%`;
  }
}

function sortChannels(list) {
  const nowMs = Date.now();
  return [...list].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;

    if (sortMode === 'streak_desc') {
      return (b.streakCount || 0) - (a.streakCount || 0);
    }
    if (sortMode === 'points_desc') {
      return (b.channelPoints || 0) - (a.channelPoints || 0);
    }
    if (sortMode === 'achieved_desc') {
      return (Date.parse(b.lastAchievedAt || 0) || 0) - (Date.parse(a.lastAchievedAt || 0) || 0);
    }
    if (sortMode === 'achieved_asc') {
      return (Date.parse(a.lastAchievedAt || 0) || 0) - (Date.parse(b.lastAchievedAt || 0) || 0);
    }

    const za = classifyChannel(a, nowMs);
    const zb = classifyChannel(b, nowMs);
    if (za === 'rescue' && zb === 'rescue') {
      const da = Date.parse(a.expiresAt || a.notifRecoveryDeadline || 0) || Infinity;
      const db = Date.parse(b.expiresAt || b.notifRecoveryDeadline || 0) || Infinity;
      return da - db;
    }
    if ((b.streakCount || 0) !== (a.streakCount || 0)) {
      return (b.streakCount || 0) - (a.streakCount || 0);
    }
    return (a.displayName || '').localeCompare(b.displayName || '');
  });
}

function renderCard(ch, zone) {
  const dict = t();
  const en = getLang() === 'en';
  const s = appState.settings || {};
  const isOpen = Boolean(appState.openTabs?.[ch.login]);
  const liveDur = ch.isLive ? formatLiveDuration(ch.streamStartedAt) : null;
  const deadline = ch.expiresAt || ch.notifRecoveryDeadline || null;

  let statusBadge = '';
  let midLeft = '';
  let midRight = '';
  let actionButtons = '';

  if (zone === 'rescue') {
    statusBadge = `<span class="badge badge-rescue">${dict.badges.rescue}</span>`;
    midLeft = `<span class="countdown-text" data-deadline="${escapeHtml(deadline || '')}">${escapeHtml(formatCountdown(deadline))}</span>`;
    midRight = ch.isLive
      ? en ? '📺 Streamer is LIVE' : '📺 主播現在開台中'
      : en ? 'Watch clip (5s) or VOD (5m)' : '看剪輯 5 秒或 VOD 5 分鐘';
    actionButtons = `
      <button class="btn btn-sm btn-rescue" data-action="open-url" data-url="https://www.twitch.tv/${encodeURIComponent(ch.login)}/clips?filter=clips&range=24hr">${en ? '✂️ Clip (5s)' : '✂️ 剪輯(5秒)'}</button>
      <button class="btn btn-sm btn-secondary" data-action="open-url" data-url="https://www.twitch.tv/${encodeURIComponent(ch.login)}/videos?filter=archives&sort=time">${en ? '🎞️ VOD (5m)' : '🎞️ VOD(5分)'}</button>
      ${ch.isLive ? `<button class="btn btn-sm btn-primary" data-action="open-channel" data-login="${escapeHtml(ch.login)}">${en ? '▶ Live' : '▶ 直播間'}</button>` : ''}
      <button class="btn btn-sm btn-ghost" data-action="mark-rescued" data-id="${escapeHtml(ch.id)}" data-deadline="${escapeHtml(deadline || '')}" title="${en ? 'Dismiss if already saved' : '若已救回可手動移除'}">${en ? '✓ Saved' : '✓ 已救回'}</button>
    `;
  } else if (zone === 'uncredited') {
    statusBadge = `<span class="badge badge-uncredited">${dict.badges.uncredited}</span>`;
    const shortHint = liveDur && liveDur.minutes < 10 ? (en ? ' · <10m' : ' · 未滿10分') : '';
    midLeft = `${escapeHtml(liveDur?.text || (en ? 'Live' : '開台中'))}${shortHint}`;
    midRight = ch.lastAchievedAt
      ? `${en ? 'Last: ' : '上次入帳：'}${formatRelativeTime(ch.lastAchievedAt)}`
      : '';
    actionButtons = `
      <button class="btn btn-sm btn-watch" data-action="open-channel" data-login="${escapeHtml(ch.login)}">
        ${isOpen ? (en ? '↗ Switch Tab' : '↗ 切回分頁') : en ? '▶ Watch Now' : '▶ 前往觀看'}
      </button>
    `;
  } else if (zone === 'credited') {
    statusBadge = `<span class="badge badge-credited">${dict.badges.credited}</span>`;
    midLeft = `${escapeHtml(liveDur?.text || (en ? 'Live' : '開台中'))}`;
    midRight = ch.lastAchievedAt
      ? en
        ? `Credited ${formatClock(ch.lastAchievedAt)}`
        : `${formatClock(ch.lastAchievedAt)} 已入帳`
      : en
        ? 'Locked in'
        : '本場已鎖定';
    actionButtons = `
      <button class="btn btn-sm btn-secondary" data-action="open-channel" data-login="${escapeHtml(ch.login)}">
        ${isOpen ? (en ? '↗ Switch Tab' : '↗ 切回分頁') : en ? 'Stream' : '直播間'}
      </button>
    `;
  } else {
    midLeft = ch.lastAchievedAt
      ? `${en ? 'Last credited: ' : '上次入帳：'}${formatRelativeTime(ch.lastAchievedAt)}`
      : en
        ? 'Offline tracked'
        : '離線追蹤中';
    midRight =
      s.showFollowAge && ch.followedAt
        ? formatFollowAge(ch.followedAt)
        : ch.lastSeenLiveAt
          ? `${en ? 'Last live: ' : '上次見開台：'}${formatRelativeTime(ch.lastSeenLiveAt)}`
          : '';
    actionButtons = `
      <button class="btn btn-sm btn-ghost" data-action="open-channel" data-login="${escapeHtml(ch.login)}">${en ? 'Channel' : '頻道頁'}</button>
    `;
  }

  const milestoneProgress =
    ch.threshold && ch.streakCount < ch.threshold
      ? `${ch.streakCount}/${ch.threshold}`
      : ch.bonusPoints
        ? `+${ch.bonusPoints} pts`
        : en
          ? 'Streak'
          : '連續觀看';

  const subtitle = ch.isLive
    ? escapeHtml(ch.gameName ? `[${ch.gameName}] ${ch.streamTitle || ''}` : ch.streamTitle || `@${ch.login}`)
    : `@${escapeHtml(ch.login)}`;

  const showPoints = s.showChannelPoints !== false && typeof ch.channelPoints === 'number';
  const showSub = s.showSubBadge !== false && Boolean(ch.subTier);
  const showFollowAgeInline =
    s.showFollowAge && ch.followedAt && zone !== 'offline';

  return `
    <article class="card zone-${zone}" data-id="${escapeHtml(ch.id)}">
      <div class="card-top">
        <div class="avatar-wrap">
          <img class="avatar" src="${escapeHtml(ch.avatar || '../icons/icon48.png')}" alt="" loading="lazy" />
          ${ch.isLive ? '<span class="live-dot" title="LIVE"></span>' : ''}
        </div>
        <div class="card-identity">
          <div class="name-row">
            <a href="https://www.twitch.tv/${encodeURIComponent(ch.login)}" target="_blank" class="display-name" title="${escapeHtml(ch.displayName)}">
              ${escapeHtml(ch.displayName)}
            </a>
            ${statusBadge}
            ${showSub ? `<span class="badge badge-sub">⭐ ${escapeHtml(ch.subTier)}</span>` : ''}
            ${ch.isFollowed === false ? `<span class="badge badge-unfollowed">${dict.badges.unfollowed}</span>` : ''}
            ${isOpen ? `<span class="badge badge-open">${dict.badges.open}</span>` : ''}
          </div>
          <div class="meta-sub" title="${subtitle}">${subtitle}</div>
        </div>
        <div class="streak-box">
          <div class="streak-num">${ch.streakCount || 0} 🔥</div>
          <div class="streak-sub">${escapeHtml(milestoneProgress)}</div>
        </div>
      </div>

      <div class="card-mid">
        <span>${midLeft}</span>
        <span>
          ${showPoints ? `<span class="points-pill">💰 ${escapeHtml(formatPoints(ch.channelPoints))}</span>` : ''}
          ${showPoints && midRight ? ' · ' : ''}
          ${escapeHtml(midRight)}
          ${showFollowAgeInline ? ` · <span class="follow-age-pill">${escapeHtml(formatFollowAge(ch.followedAt))}</span>` : ''}
        </span>
      </div>

      <div class="card-actions">
        <div class="card-btn-group">${actionButtons}</div>
        <div>
          <button class="btn-icon-sm ${ch.pinned ? 'active-pin' : ''}" data-action="toggle-pin" data-id="${escapeHtml(ch.id)}" title="${ch.pinned ? 'Unpin' : 'Pin'}">📌</button>
          <button class="btn-icon-sm" data-action="toggle-hide" data-id="${escapeHtml(ch.id)}" title="${ch.hidden ? 'Unhide' : 'Hide'}">${ch.hidden ? '👁️' : '🚫'}</button>
        </div>
      </div>
    </article>
  `;
}

function renderZoneSection(title, zoneKey, items) {
  if (items.length === 0) return '';
  return `
    <section class="zone-section">
      <div class="zone-header">
        <div class="zone-title">
          <span>${title}</span>
          <span class="zone-count">${items.length} ${t().unitChannels}</span>
        </div>
      </div>
      <div class="channel-grid">
        ${items.map((ch) => renderCard(ch, zoneKey)).join('')}
      </div>
    </section>
  `;
}

function renderDashboard() {
  applyStaticI18n();
  const dict = t();
  const en = getLang() === 'en';
  const nowMs = Date.now();
  const s = appState.settings || {};
  const allChannels = Object.values(appState.channels || {});

  const visibleTracked = allChannels.filter(
    (c) => !c.hidden && (c.streakCount > 0 || c.pinned || c.manualAdded || computeIsSuspended(c, nowMs))
  );

  // 計算全站忠誠點數總計
  const totalPoints = visibleTracked.reduce(
    (sum, c) => sum + (typeof c.channelPoints === 'number' ? c.channelPoints : 0),
    0
  );

  if (appState.user) {
    const unfollowedNum = visibleTracked.filter((c) => c.isFollowed === false).length;
    const ptsText =
      s.showChannelPoints !== false && totalPoints > 0
        ? ` · 💰 ${formatPoints(totalPoints)}`
        : '';
    els.accountStatus.textContent = en
      ? `@${appState.user.login} · ${appState.totalFollowsCount || 0} follows · ${unfollowedNum} unfollowed${ptsText}`
      : `@${appState.user.login} · 追隨 ${appState.totalFollowsCount || 0} 台 · 未追隨 ${unfollowedNum} 台${ptsText}`;
  } else {
    els.accountStatus.textContent = en
      ? 'Click "Full Scan" to load your Twitch watch streaks'
      : '請先點擊「🔍 全掃描（含未追隨）」讀取你的 Twitch 紀錄';
  }

  els.btnFullScan.disabled = appState.isScanning;
  els.btnQuickRefresh.disabled = appState.isScanning;
  renderProgress(appState.isScanning ? appState.scanProgress : null);

  const buckets = { rescue: [], uncredited: [], credited: [], offline: [] };
  for (const ch of visibleTracked) {
    const z = classifyChannel(ch, nowMs);
    if (z === 'rescue') buckets.rescue.push(ch);
    else if (z === 'uncredited') buckets.uncredited.push(ch);
    else if (z === 'credited') buckets.credited.push(ch);
    else buckets.offline.push(ch);
  }

  els.kpiRescue.textContent = String(buckets.rescue.length);
  els.kpiUncredited.textContent = String(buckets.uncredited.length);
  els.kpiCredited.textContent = String(buckets.credited.length);
  els.kpiTotal.textContent = String(visibleTracked.length);

  // 回填設定欄位
  els.setPollMin.value = s.pollIntervalMin ?? 3;
  els.setRescueAlerts.checked = s.enableRescueAlerts !== false;
  els.setLiveAlerts.checked = s.enableLiveAlerts !== false;
  els.setLiveMinStreak.value = s.liveNotifyMinStreak ?? 5;
  els.setHistoryDays.value = s.scanHistoryDays ?? 90;
  els.setShowPoints.checked = s.showChannelPoints !== false;
  els.setShowSub.checked = s.showSubBadge !== false;
  els.setShowFollowAge.checked = Boolean(s.showFollowAge);

  const rewardHash = appState.gqlMeta?.hashes?.RewardList;
  els.diagMeta.textContent = `Client-Id: ${appState.gqlMeta?.clientId || 'Default Web ID'} | RewardList Hash: ${
    rewardHash ? `${rewardHash.slice(0, 14)}... (Auto)` : 'Built-in'
  } | History Perm: ${appState.hasHistoryPermission ? 'Granted' : 'Optional'} | Last Full Scan: ${
    appState.lastFullScanAt ? formatRelativeTime(appState.lastFullScanAt) : 'None'
  }`;

  els.diagLog.innerHTML =
    (appState.diagnostics || [])
      .map(
        (d) =>
          `<div class="diag-log-item">[${escapeHtml(formatClock(d.time))}] ${escapeHtml(d.message)}</div>`
      )
      .join('') || '<div class="diag-log-item">No diagnostic logs yet</div>';

  els.footerSyncInfo.textContent = appState.lastScanAt
    ? en
      ? `Updated ${formatClock(appState.lastScanAt)} (${formatRelativeTime(appState.lastScanAt)})`
      : `上次更新：${formatClock(appState.lastScanAt)}（${formatRelativeTime(appState.lastScanAt)}）`
    : dict.notScanned;

  if (allChannels.length === 0 && !appState.lastScanAt) {
    els.mainContent.innerHTML = `
      <div class="empty-state">
        <h2>${en ? '🔥 Welcome to Twitch Streak Radar' : '🔥 開始建立你的連續觀看戰情室'}</h2>
        <p>${
          en
            ? 'No manual list needed! Click Full Scan to automatically discover all your followed (and optionally Chrome-visited unfollowed) channels with active Watch Streaks.'
            : '完全不需要手動輸入 50+ 個頻道！只要 Chrome 已登入 Twitch，點擊下方按鈕即可自動掃描<strong>所有追隨與未追隨頻道</strong>（包含好幾週才開一次的主播）。'
        }</p>
        <p>${
          en
            ? '100% local & privacy-first — talks directly to Twitch with zero external servers, and automatically stays in sync with Twitch Mobile App.'
            : '100% 本機直連 Twitch（絕不經任何第三方伺服器），手機 App 與電腦觀看紀錄皆會自動同步。'
        }</p>
        <div style="margin-top: 14px;">
          <button id="btnEmptyFullScan" class="btn btn-primary">${dict.btnFullScan}</button>
        </div>
      </div>
    `;
    document.getElementById('btnEmptyFullScan')?.addEventListener('click', triggerFullScan);
    return;
  }

  const q = searchQuery.trim().toLowerCase();
  const matchesQuery = (ch) => {
    if (!q) return true;
    return (
      (ch.displayName || '').toLowerCase().includes(q) ||
      (ch.login || '').toLowerCase().includes(q) ||
      (ch.gameName || '').toLowerCase().includes(q) ||
      (ch.streamTitle || '').toLowerCase().includes(q)
    );
  };

  let html = '';
  const renderFlatZone = (title, list) =>
    list.length === 0
      ? ''
      : `
        <section class="zone-section">
          <div class="zone-header">
            <div class="zone-title"><span>${title}</span><span class="zone-count">${list.length} ${dict.unitChannels}</span></div>
          </div>
          <div class="channel-grid">
            ${list.map((ch) => renderCard(ch, classifyChannel(ch, nowMs))).join('')}
          </div>
        </section>
      `;

  if (activeFilter === 'hidden') {
    html = renderZoneSection(dict.zones.hidden, 'offline', sortChannels(allChannels.filter((c) => c.hidden && matchesQuery(c))));
  } else if (activeFilter === 'subscribed') {
    html = renderFlatZone(dict.zones.subscribed, sortChannels(visibleTracked.filter((c) => Boolean(c.subTier) && matchesQuery(c))));
  } else if (activeFilter === 'unfollowed') {
    html = renderFlatZone(dict.zones.unfollowed, sortChannels(visibleTracked.filter((c) => c.isFollowed === false && matchesQuery(c))));
  } else if (activeFilter === 'pinned') {
    html = renderFlatZone(dict.zones.pinned, sortChannels(visibleTracked.filter((c) => c.pinned && matchesQuery(c))));
  } else if (activeFilter === 'rescue') {
    html = renderZoneSection(dict.zones.rescue, 'rescue', sortChannels(buckets.rescue.filter(matchesQuery)));
  } else if (activeFilter === 'uncredited') {
    html = renderZoneSection(dict.zones.uncredited, 'uncredited', sortChannels(buckets.uncredited.filter(matchesQuery)));
  } else if (activeFilter === 'credited') {
    html = renderZoneSection(dict.zones.credited, 'credited', sortChannels(buckets.credited.filter(matchesQuery)));
  } else if (activeFilter === 'offline') {
    html = renderZoneSection(dict.zones.offline, 'offline', sortChannels(buckets.offline.filter(matchesQuery)));
  } else {
    html =
      renderZoneSection(dict.zones.rescue, 'rescue', sortChannels(buckets.rescue.filter(matchesQuery))) +
      renderZoneSection(dict.zones.uncredited, 'uncredited', sortChannels(buckets.uncredited.filter(matchesQuery))) +
      renderZoneSection(dict.zones.credited, 'credited', sortChannels(buckets.credited.filter(matchesQuery))) +
      renderZoneSection(dict.zones.offline, 'offline', sortChannels(buckets.offline.filter(matchesQuery)));
  }

  if (!html.trim()) {
    html = `
      <div class="empty-state">
        <h2>${en ? 'No matching channels' : '目前沒有符合條件的頻道'}</h2>
        <p>${en ? 'Try clearing filters or running Full Scan.' : '可切換篩選條件、清除搜尋關鍵字，或點右上角執行全掃描。'}</p>
      </div>
    `;
  }

  els.mainContent.innerHTML = html;
}

async function loadState() {
  const resp = await chrome.runtime.sendMessage({ type: 'GET_DASHBOARD_DATA' });
  if (resp && resp.ok) {
    appState = { ...appState, ...resp };
    renderDashboard();
  }
}

async function requestHistoryPermissionIfNeeded() {
  if (appState.hasHistoryPermission) return true;
  try {
    const granted = await chrome.permissions.request({ permissions: ['history'] });
    appState.hasHistoryPermission = Boolean(granted);
    return appState.hasHistoryPermission;
  } catch {
    return false;
  }
}

async function triggerFullScan() {
  hideError();
  // 在使用者點擊全掃描時溫和詢問一次選用 history 權限（拒絕也能正常掃全部追隨頻道）
  await requestHistoryPermissionIfNeeded();
  appState.isScanning = true;
  renderDashboard();
  const resp = await chrome.runtime.sendMessage({ type: 'RUN_FULL_SCAN' });
  if (resp && !resp.ok) {
    showError(resp.error);
  }
  await loadState();
}

async function triggerQuickRefresh() {
  hideError();
  appState.isScanning = true;
  renderDashboard();
  const resp = await chrome.runtime.sendMessage({ type: 'RUN_QUICK_REFRESH' });
  if (resp && !resp.ok) {
    showError(resp.error);
  }
  await loadState();
}

function setFilter(nextFilter) {
  activeFilter = nextFilter;
  els.filterTabs.querySelectorAll('.tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === nextFilter);
  });
  renderDashboard();
}

// === 事件綁定 ===

els.btnFullScan.addEventListener('click', triggerFullScan);
els.btnQuickRefresh.addEventListener('click', triggerQuickRefresh);
els.btnToggleAddManual.addEventListener('click', () => {
  els.manualAddPanel.classList.toggle('hidden');
  els.manualAddStatus.textContent = '';
  if (!els.manualAddPanel.classList.contains('hidden')) {
    els.manualAddInput.focus();
  }
});
els.btnCancelManualAdd.addEventListener('click', () => {
  els.manualAddPanel.classList.add('hidden');
});
els.btnSubmitManualAdd.addEventListener('click', async () => {
  const rawText = els.manualAddInput.value.trim();
  if (!rawText) return;
  els.btnSubmitManualAdd.disabled = true;
  els.manualAddStatus.textContent =
    getLang() === 'en' ? 'Looking up channels on Twitch...' : '正在向 Twitch 查詢頻道與連續觀看紀錄...';
  try {
    const resp = await chrome.runtime.sendMessage({
      type: 'ADD_MANUAL_CHANNELS',
      payload: { rawText },
    });
    if (resp?.ok) {
      els.manualAddStatus.textContent =
        getLang() === 'en'
          ? `Added ${resp.count}: ${(resp.addedNames || []).join(', ')}`
          : `已加入 ${resp.count} 台：${(resp.addedNames || []).join('、')}`;
      els.manualAddInput.value = '';
      await loadState();
    } else {
      showError(resp?.error || 'Failed to add channels');
      els.manualAddStatus.textContent = '';
    }
  } finally {
    els.btnSubmitManualAdd.disabled = false;
  }
});

els.btnOpenTab.addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('src/dashboard.html') });
});

els.btnToggleLang.addEventListener('click', async () => {
  const order = ['zh-TW', 'en', 'ja'];
  const idx = order.indexOf(getLang());
  const nextLang = order[(idx + 1) % order.length];
  await chrome.runtime.sendMessage({
    type: 'UPDATE_SETTINGS',
    payload: { language: nextLang },
  });
  await loadState();
});

els.btnToggleSettings.addEventListener('click', () => {
  els.settingsPanel.classList.toggle('hidden');
});

els.btnGrantHistory.addEventListener('click', async () => {
  await requestHistoryPermissionIfNeeded();
  await loadState();
});

els.btnDismissError.addEventListener('click', hideError);

els.searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderDashboard();
});

els.sortSelect.addEventListener('change', (e) => {
  sortMode = e.target.value;
  renderDashboard();
});

els.filterTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('.tab');
  if (!btn) return;
  setFilter(btn.dataset.filter);
});

document.querySelectorAll('.kpi-card').forEach((card) => {
  card.addEventListener('click', () => setFilter(card.dataset.filter));
});

els.mainContent.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === 'open-channel') {
    await chrome.runtime.sendMessage({
      type: 'FOCUS_OR_OPEN_TAB',
      payload: { login: btn.dataset.login },
    });
  } else if (action === 'open-url') {
    await chrome.runtime.sendMessage({
      type: 'FOCUS_OR_OPEN_TAB',
      payload: { url: btn.dataset.url },
    });
  } else if (action === 'mark-rescued') {
    const id = btn.dataset.id;
    const dl = btn.dataset.deadline || new Date().toISOString();
    await chrome.runtime.sendMessage({
      type: 'UPDATE_CHANNEL_PREF',
      payload: {
        channelId: id,
        patch: {
          rescuedDeadline: dl,
          notifRecoveryDeadline: null,
          notifBrokenAt: null,
          expiresAt: null,
          state: 'ACTIVE',
        },
      },
    });
    await loadState();
  } else if (action === 'toggle-pin') {
    const id = btn.dataset.id;
    const ch = appState.channels[id];
    if (!ch) return;
    await chrome.runtime.sendMessage({
      type: 'UPDATE_CHANNEL_PREF',
      payload: { channelId: id, patch: { pinned: !ch.pinned } },
    });
    await loadState();
  } else if (action === 'toggle-hide') {
    const id = btn.dataset.id;
    const ch = appState.channels[id];
    if (!ch) return;
    await chrome.runtime.sendMessage({
      type: 'UPDATE_CHANNEL_PREF',
      payload: { channelId: id, patch: { hidden: !ch.hidden } },
    });
    await loadState();
  }
});

els.btnSaveSettings.addEventListener('click', async () => {
  await chrome.runtime.sendMessage({
    type: 'UPDATE_SETTINGS',
    payload: {
      pollIntervalMin: Number(els.setPollMin.value) || 3,
      enableRescueAlerts: els.setRescueAlerts.checked,
      enableLiveAlerts: els.setLiveAlerts.checked,
      liveNotifyMinStreak: Number(els.setLiveMinStreak.value) || 5,
      scanHistoryDays: Math.max(7, Math.min(365, Number(els.setHistoryDays.value) || 90)),
      showChannelPoints: els.setShowPoints.checked,
      showSubBadge: els.setShowSub.checked,
      showFollowAge: els.setShowFollowAge.checked,
    },
  });
  els.btnSaveSettings.textContent = getLang() === 'en' ? 'Saved ✓' : '已儲存 ✓';
  setTimeout(() => {
    els.btnSaveSettings.textContent = getLang() === 'en' ? 'Save Settings' : '儲存設定';
  }, 1400);
  await loadState();
});

els.btnExportPrefs.addEventListener('click', () => {
  const prefs = {};
  for (const [id, ch] of Object.entries(appState.channels || {})) {
    if (ch.pinned || ch.hidden) {
      prefs[id] = { login: ch.login, pinned: Boolean(ch.pinned), hidden: Boolean(ch.hidden) };
    }
  }
  const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), prefs }, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `twitch-streak-radar-prefs-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

els.btnImportPrefs.addEventListener('click', () => els.importFileInput.click());
els.importFileInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const json = JSON.parse(text);
    await chrome.runtime.sendMessage({
      type: 'IMPORT_PREFS',
      payload: { prefs: json.prefs || json },
    });
    await loadState();
  } catch {
    showError('Invalid JSON backup file.');
  } finally {
    els.importFileInput.value = '';
  }
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === 'SCAN_PROGRESS') {
    appState.isScanning = true;
    appState.scanProgress = msg.payload;
    renderProgress(msg.payload);
  } else if (msg?.type === 'STATE_UPDATED' || msg?.type === 'SCAN_DONE') {
    loadState();
  } else if (msg?.type === 'SCAN_ERROR') {
    showError(msg.payload?.error || 'Unknown error');
    loadState();
  }
});

setInterval(() => {
  document.querySelectorAll('.countdown-text[data-deadline]').forEach((el) => {
    const dl = el.dataset.deadline;
    if (dl) el.textContent = formatCountdown(dl);
  });
}, 1000);

loadState();
