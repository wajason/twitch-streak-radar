import {
  fetchAllFollowedChannels,
  fetchChannelsByLogins,
  fetchChannelsByIds,
  fetchWatchStreaksBatch,
  fetchChannelPointsBatch,
  parseWatchStreakObject,
  computeIsCreditedThisStream,
  computeIsSuspended,
  extractTwitchLoginFromUrl,
} from './gql.js';

const ALARM_REFRESH = 'twitch_streak_radar_refresh';
function detectDefaultLanguage() {
  try {
    const uiLang = (chrome.i18n?.getUILanguage?.() || '').toLowerCase();
    if (uiLang.startsWith('zh')) return 'zh-TW';
    if (uiLang.startsWith('ja')) return 'ja';
  } catch {
    // ignore
  }
  return 'en';
}

const DEFAULT_SETTINGS = {
  pollIntervalMin: 3,
  enableRescueAlerts: true,
  enableLiveAlerts: true,
  liveNotifyMinStreak: 5,
  scanHistoryDays: 90,
  showChannelPoints: true,
  showSubBadge: true,
  showFollowAge: false,
  language: detectDefaultLanguage(),
};

let isScanning = false;
let currentScanProgress = null;
const recentlyProbedLogins = new Map(); // login -> timestamp (防重複探測同一未追隨分頁)

async function getState() {
  const data = await chrome.storage.local.get([
    'user',
    'channels',
    'gqlMeta',
    'settings',
    'lastScanAt',
    'lastFullScanAt',
    'totalFollowsCount',
    'historyDiscoveredCount',
    'diagnostics',
    'alertHistory',
  ]);
  return {
    user: data.user || null,
    channels: data.channels || {},
    gqlMeta: data.gqlMeta || { clientId: null, hashes: {} },
    settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) },
    lastScanAt: data.lastScanAt || null,
    lastFullScanAt: data.lastFullScanAt || null,
    totalFollowsCount: data.totalFollowsCount || 0,
    historyDiscoveredCount: data.historyDiscoveredCount || 0,
    diagnostics: data.diagnostics || [],
    alertHistory: data.alertHistory || {},
  };
}

function pushDiag(diagnostics, message) {
  const entry = {
    time: new Date().toISOString(),
    message,
  };
  return [entry, ...(diagnostics || [])].slice(0, 50);
}

function broadcastToUi(type, payload) {
  chrome.runtime.sendMessage({ type, payload }).catch(() => {
    // No dashboard currently open
  });
}

async function ensureAlarm(intervalMin = 3) {
  const period = Math.max(1, Math.min(60, Number(intervalMin) || 3));
  await chrome.alarms.clear(ALARM_REFRESH);
  chrome.alarms.create(ALARM_REFRESH, {
    delayInMinutes: period,
    periodInMinutes: period,
  });
}

async function updateBadge(channelsMap) {
  const list = Object.values(channelsMap || {}).filter((c) => !c.hidden);
  const nowMs = Date.now();
  let rescueCount = 0;
  let uncreditedLiveCount = 0;

  for (const ch of list) {
    if (computeIsSuspended(ch, nowMs)) {
      rescueCount += 1;
    } else if (
      ch.isLive &&
      ch.streakCount > 0 &&
      !computeIsCreditedThisStream(ch)
    ) {
      uncreditedLiveCount += 1;
    }
  }

  if (rescueCount > 0) {
    await chrome.action.setBadgeText({ text: String(rescueCount) });
    await chrome.action.setBadgeBackgroundColor({ color: '#e91916' });
  } else if (uncreditedLiveCount > 0) {
    await chrome.action.setBadgeText({ text: String(uncreditedLiveCount) });
    await chrome.action.setBadgeBackgroundColor({ color: '#f59e0b' });
  } else {
    await chrome.action.setBadgeText({ text: '' });
  }
}

async function evaluateAlerts(prevChannels, nextChannels, settings, alertHistory) {
  const nowMs = Date.now();
  const updatedHistory = { ...(alertHistory || {}) };

  for (const [k, ts] of Object.entries(updatedHistory)) {
    if (nowMs - ts > 48 * 3600 * 1000) {
      delete updatedHistory[k];
    }
  }

  for (const ch of Object.values(nextChannels)) {
    if (ch.hidden) continue;
    const prev = prevChannels[ch.id];

    // 1) 24 小時補救倒數告警
    if (settings.enableRescueAlerts && computeIsSuspended(ch, nowMs)) {
      const deadlineStr = ch.expiresAt || ch.notifRecoveryDeadline;
      const deadlineMs = deadlineStr ? Date.parse(deadlineStr) : null;
      const hoursLeft = deadlineMs ? (deadlineMs - nowMs) / 3600000 : null;

      let tier = 'detected';
      let urgencyLabel = '連續觀看紀錄中斷！可於 24 小時內補救';
      if (hoursLeft !== null) {
        if (hoursLeft <= 0.5) {
          tier = '30m';
          urgencyLabel = '緊急！剩不到 30 分鐘過期';
        } else if (hoursLeft <= 2) {
          tier = '2h';
          urgencyLabel = `剩約 ${Math.ceil(hoursLeft * 60)} 分鐘過期`;
        } else if (hoursLeft <= 6) {
          tier = '6h';
          urgencyLabel = `剩約 ${hoursLeft.toFixed(1)} 小時過期`;
        } else {
          tier = 'detected';
          urgencyLabel = `剩約 ${hoursLeft.toFixed(1)} 小時可補救（看剪輯 5 秒或 VOD 5 分鐘）`;
        }
      }

      const key = `rescue:${ch.id}:${deadlineStr || 'nodate'}:${tier}`;
      if (!updatedHistory[key]) {
        updatedHistory[key] = nowMs;
        chrome.notifications.create(`rescue::${ch.login}::${Date.now()}`, {
          type: 'basic',
          iconUrl: chrome.runtime.getURL('icons/icon128.png'),
          title: `🔴 ${ch.displayName}（${ch.streakCount} 場）急需救回！`,
          message: urgencyLabel,
          priority: 2,
        });
      }
    }

    // 2) 高場數／置頂主播上線提醒（包含未追隨但有累積紀錄的台）
    if (
      settings.enableLiveAlerts &&
      ch.isLive &&
      !computeIsCreditedThisStream(ch) &&
      (ch.pinned || ch.streakCount >= (settings.liveNotifyMinStreak || 5))
    ) {
      const wasLiveSameStream = prev?.isLive && prev?.streamId === ch.streamId;
      if (!wasLiveSameStream && ch.streamId) {
        const key = `live:${ch.id}:${ch.streamId}`;
        if (!updatedHistory[key]) {
          updatedHistory[key] = nowMs;
          chrome.notifications.create(`live::${ch.login}::${Date.now()}`, {
            type: 'basic',
            iconUrl: chrome.runtime.getURL('icons/icon128.png'),
            title: `🟠 ${ch.displayName} 開台了（目前 ${ch.streakCount} 場${ch.isFollowed ? '' : ' · 未追隨'}）`,
            message: ch.streamTitle || '點擊前往直播間累積本場連續觀看',
            priority: 1,
          });
        }
      }
    }
  }

  return updatedHistory;
}

/**
 * 從 Chrome 瀏覽紀錄自動挖掘最近 N 天造訪過的所有 Twitch 頻道 login（含未追隨頻道）
 */
async function discoverLoginsFromChromeHistory(days = 90) {
  const logins = new Set();
  try {
    const hasPerm = await chrome.permissions?.contains?.({ permissions: ['history'] });
    if (hasPerm && chrome.history?.search) {
      const startTime = Date.now() - Math.max(7, days) * 24 * 3600 * 1000;
      const items = await chrome.history.search({
        text: 'twitch.tv/',
        startTime,
        maxResults: 5000,
      });
      for (const item of items) {
        const login = extractTwitchLoginFromUrl(item.url);
        if (login) logins.add(login);
      }
    }
  } catch {
    // optional history permission not granted or unavailable
  }

  // 一併納入目前開啟中的所有 Twitch 分頁
  const openMap = await getOpenTwitchLogins();
  for (const login of Object.keys(openMap)) {
    logins.add(login);
  }

  return Array.from(logins);
}

function mergeChannelSnapshot(prev = {}, snap, fallbackFollowed, discoverySource = null) {
  const isNewStream = snap.isLive && snap.streamId && snap.streamId !== prev.streamId;
  // 優先採用 Twitch 伺服器 self.follower 回傳的真實追隨狀態，徹底消除誤判
  const resolvedFollowed =
    typeof snap.isFollowed === 'boolean'
      ? snap.isFollowed
      : typeof fallbackFollowed === 'boolean'
        ? fallbackFollowed
        : Boolean(prev.isFollowed);

  return {
    ...prev,
    id: snap.id,
    login: snap.login,
    displayName: snap.displayName || prev.displayName || snap.login,
    avatar: snap.avatar || prev.avatar || '',
    isLive: snap.isLive,
    streamId: snap.streamId,
    streamTitle: snap.streamTitle,
    streamStartedAt: snap.streamStartedAt,
    viewersCount: snap.viewersCount,
    gameName: snap.gameName,
    isFollowed: resolvedFollowed,
    followedAt: snap.followedAt || prev.followedAt || null,
    subTier: snap.subTier !== undefined ? snap.subTier : prev.subTier || null,
    channelPoints:
      typeof snap.channelPoints === 'number'
        ? snap.channelPoints
        : typeof prev.channelPoints === 'number'
          ? prev.channelPoints
          : null,
    discoverySource:
      prev.discoverySource || discoverySource || (resolvedFollowed ? 'follow' : 'history'),
    streakAtStreamStart: isNewStream
      ? prev.streakCount || 0
      : prev.streakAtStreamStart ?? prev.streakCount ?? 0,
    lastSeenLiveAt: snap.isLive ? new Date().toISOString() : prev.lastSeenLiveAt || null,
  };
}

/**
 * 執行掃描（mode = 'full' 掃全部追蹤 + Chrome 90天未追隨紀錄；mode = 'quick' 掃開台中 + 全部已追蹤/未追隨有紀錄頻道）
 */
async function runScan(mode = 'quick') {
  if (isScanning) {
    return { ok: false, error: 'SCAN_IN_PROGRESS' };
  }

  isScanning = true;
  currentScanProgress = { mode, phase: 'follows', loaded: 0, scanned: 0, total: 0 };
  broadcastToUi('SCAN_PROGRESS', currentScanProgress);

  const state = await getState();
  let diagnostics = state.diagnostics;

  try {
    // 1) 取得全部已追隨頻道與即時開台狀態
    const { user, channels: followedList } = await fetchAllFollowedChannels(
      state.gqlMeta,
      (prog) => {
        currentScanProgress = { mode, ...prog };
        broadcastToUi('SCAN_PROGRESS', currentScanProgress);
      }
    );

    const prevChannels = state.channels || {};
    const nextChannels = { ...prevChannels };
    const followedIdSet = new Set();
    const followedLoginSet = new Set();

    for (const f of followedList) {
      followedIdSet.add(f.id);
      followedLoginSet.add(f.login);
      nextChannels[f.id] = mergeChannelSnapshot(prevChannels[f.id], f, true, 'follow');
    }

    // 2) 處理「未追隨頻道」：
    //    - full 模式：自動從 Chrome 90 天瀏覽紀錄 + 開啟分頁挖掘未追隨頻道，並批次查詢 ID 與開台狀態
    //    - quick 模式：更新所有已收錄的未追隨頻道（含之前挖掘或手動補登）的即時開台狀態
    const unfollowedCheckedIds = new Set();
    let historyNewCandidateCount = 0;

    // 先收集既有已追蹤但未追隨的頻道 ID
    const existingUnfollowedIds = Object.values(prevChannels)
      .filter(
        (c) =>
          !followedIdSet.has(c.id) &&
          (c.streakCount > 0 ||
            c.pinned ||
            c.manualAdded ||
            c.state === 'SUSPENDED' ||
            c.notifRecoveryDeadline)
      )
      .map((c) => c.id);

    if (existingUnfollowedIds.length > 0) {
      const refreshedUnfollowed = await fetchChannelsByIds(existingUnfollowedIds, state.gqlMeta);
      for (const u of refreshedUnfollowed) {
        nextChannels[u.id] = mergeChannelSnapshot(prevChannels[u.id], u, false);
        unfollowedCheckedIds.add(u.id);
      }
    }

    if (mode === 'full') {
      const historyLogins = await discoverLoginsFromChromeHistory(
        state.settings.scanHistoryDays || 90
      );
      const existingLogins = new Set(
        Object.values(nextChannels)
          .filter((c) => followedIdSet.has(c.id) || unfollowedCheckedIds.has(c.id))
          .map((c) => c.login)
      );
      // 扣除自己帳號與已追隨／已查詢的頻道，上限 350 台避免過度請求
      const unfollowedLogins = historyLogins
        .filter((l) => l !== user?.login?.toLowerCase() && !followedLoginSet.has(l) && !existingLogins.has(l))
        .slice(0, 350);

      historyNewCandidateCount = unfollowedLogins.length;

      if (unfollowedLogins.length > 0) {
        const resolved = await fetchChannelsByLogins(
          unfollowedLogins,
          state.gqlMeta,
          (prog) => {
            currentScanProgress = { mode, ...prog };
            broadcastToUi('SCAN_PROGRESS', currentScanProgress);
          }
        );
        for (const u of resolved) {
          if (followedIdSet.has(u.id)) continue;
          nextChannels[u.id] = mergeChannelSnapshot(prevChannels[u.id], u, false, 'history');
          unfollowedCheckedIds.add(u.id);
        }
      }
    }

    // 3) 決定本次要查 RewardList 連續觀看紀錄的頻道 IDs
    let targetIds = [];
    if (mode === 'full') {
      const allIds = new Set([...followedList.map((f) => f.id), ...unfollowedCheckedIds]);
      targetIds = Array.from(allIds);
    } else {
      const idSet = new Set([...unfollowedCheckedIds]);
      for (const f of followedList) {
        const existing = prevChannels[f.id];
        if (
          f.isLive ||
          (existing &&
            (existing.streakCount > 0 ||
              existing.pinned ||
              existing.state === 'SUSPENDED' ||
              existing.notifRecoveryDeadline))
        ) {
          idSet.add(f.id);
        }
      }
      targetIds = Array.from(idSet);
    }

    // 4) 批次拉取連續觀看紀錄（同時自動涵蓋手機／網頁的所有進度）
    const { results: streakMap, diagnostics: batchDiag } = await fetchWatchStreaksBatch(
      targetIds,
      state.gqlMeta,
      (prog) => {
        currentScanProgress = { mode, ...prog };
        broadcastToUi('SCAN_PROGRESS', currentScanProgress);
      }
    );

    const nowIso = new Date().toISOString();
    let activeStreakCount = 0;
    let unfollowedStreakCount = 0;

    for (const [chId, parsed] of streakMap.entries()) {
      const ch = nextChannels[chId];
      if (!ch) continue;
      const prev = prevChannels[chId] || {};

      let creditedStreamId = prev.creditedStreamId || null;
      if (
        ch.isLive &&
        ch.streamId &&
        parsed.streakCount > 0 &&
        prev.streamId === ch.streamId &&
        typeof ch.streakAtStreamStart === 'number' &&
        parsed.streakCount > ch.streakAtStreamStart
      ) {
        creditedStreamId = ch.streamId;
      }

      // 若 Twitch 伺服器已確認回到 ACTIVE（包含看剪輯 5 秒 / VOD 5 分鐘救回成功），立即清除舊的中斷通知與倒數殘留
      const isServerActive = parsed.state === 'ACTIVE';
      nextChannels[chId] = {
        ...ch,
        streakCount: parsed.streakCount,
        state: parsed.state,
        lastAchievedAt: parsed.achievementTimestamp || ch.lastAchievedAt || null,
        shareStatus: parsed.shareStatus,
        threshold: parsed.threshold,
        bonusPoints: parsed.bonusPoints,
        missedStreams: isServerActive ? 0 : parsed.missedStreams,
        expiresAt: isServerActive ? null : parsed.expiresAt,
        notifRecoveryDeadline: isServerActive ? null : ch.notifRecoveryDeadline || null,
        notifBrokenAt: isServerActive ? null : ch.notifBrokenAt || null,
        rescuedDeadline: isServerActive ? null : ch.rescuedDeadline || null,
        channelPoints:
          typeof parsed.channelPoints === 'number'
            ? parsed.channelPoints
            : ch.channelPoints ?? null,
        creditedStreamId,
        lastCheckedAt: nowIso,
      };

      if (parsed.streakCount > 0 || parsed.state === 'SUSPENDED') {
        activeStreakCount += 1;
        if (!ch.isFollowed) unfollowedStreakCount += 1;
      }
    }

    // 5) 清理完全無紀錄、未置頂、非手動加入的離線頻道（避免 300 個路過頻道塞爆 storage）
    for (const [id, ch] of Object.entries(nextChannels)) {
      const keep =
        ch.streakCount > 0 ||
        (ch.isFollowed && ch.isLive) ||
        ch.pinned ||
        ch.hidden ||
        ch.manualAdded ||
        ch.state === 'SUSPENDED' ||
        ch.notifRecoveryDeadline;
      if (!keep) {
        delete nextChannels[id];
      }
    }

    // 5.5) 若啟用「顯示忠誠點數」，批次查詢有效追蹤頻道的忠誠點數餘額
    if (state.settings.showChannelPoints !== false) {
      const trackedForPoints = Object.values(nextChannels).filter(
        (c) => !c.hidden && (c.streakCount > 0 || c.pinned || c.manualAdded || c.state === 'SUSPENDED')
      );
      if (trackedForPoints.length > 0) {
        try {
          const cpMap = await fetchChannelPointsBatch(trackedForPoints, state.gqlMeta);
          for (const ch of trackedForPoints) {
            const bal = cpMap.get(ch.login);
            if (typeof bal === 'number') {
              nextChannels[ch.id] = { ...nextChannels[ch.id], channelPoints: bal };
            }
          }
        } catch {
          // 忠誠點數查詢為可選增強功能，失敗不影響連續觀看主流程
        }
      }
    }

    // 6) 產生告警與更新 Badge
    const nextAlertHistory = await evaluateAlerts(
      prevChannels,
      nextChannels,
      state.settings,
      state.alertHistory
    );

    const historyNote =
      mode === 'full' ? `＋瀏覽紀錄未追隨 ${historyNewCandidateCount} 台` : '';
    diagnostics = pushDiag(
      diagnostics,
      `[${mode === 'full' ? '全追蹤＋紀錄掃描' : '快速刷新'}] 追隨 ${followedList.length} 台${historyNote}，查詢 ${targetIds.length} 台（${batchDiag.modeUsed}），有效紀錄 ${activeStreakCount} 台（含未追隨 ${unfollowedStreakCount} 台）`
    );
    if (batchDiag.errors.length > 0) {
      diagnostics = pushDiag(diagnostics, `GQL 訊息: ${batchDiag.errors[0]}`);
    }

    const toSave = {
      user,
      channels: nextChannels,
      lastScanAt: nowIso,
      totalFollowsCount: followedList.length,
      historyDiscoveredCount: Object.values(nextChannels).filter(
        (c) => !c.isFollowed && (c.streakCount > 0 || c.state === 'SUSPENDED')
      ).length,
      diagnostics,
      alertHistory: nextAlertHistory,
    };
    if (mode === 'full') {
      toSave.lastFullScanAt = nowIso;
    }

    await chrome.storage.local.set(toSave);
    await updateBadge(nextChannels);
    broadcastToUi('STATE_UPDATED', { mode, lastScanAt: nowIso });

    return {
      ok: true,
      totalFollows: followedList.length,
      scanned: targetIds.length,
      unfollowedStreakCount,
    };
  } catch (err) {
    const errMsg = err?.message || String(err);
    diagnostics = pushDiag(diagnostics, `[錯誤] ${errMsg}`);
    await chrome.storage.local.set({ diagnostics });
    broadcastToUi('SCAN_ERROR', { error: errMsg });
    return { ok: false, error: errMsg };
  } finally {
    isScanning = false;
    currentScanProgress = null;
    broadcastToUi('SCAN_DONE', {});
  }
}

/**
 * 靜默探測單一造訪中的 Twitch 頻道（未追隨也能自動發現並收錄！）
 */
async function probeSingleVisitedLogin(login) {
  if (!login || isScanning) return;
  const now = Date.now();
  const lastProbed = recentlyProbedLogins.get(login) || 0;
  if (now - lastProbed < 5 * 60 * 1000) return;
  recentlyProbedLogins.set(login, now);

  try {
    const state = await getState();
    if (!state.user) return; // 尚未初始化過時等使用者主動掃描
    if (login === state.user.login?.toLowerCase()) return;

    const existing = Object.values(state.channels).find((c) => c.login === login);
    // 若已在追蹤池中且 2 分鐘內查過就略過
    if (existing && existing.lastCheckedAt && now - Date.parse(existing.lastCheckedAt) < 120000) {
      return;
    }

    const resolved = await fetchChannelsByLogins([login], state.gqlMeta);
    const snap = resolved[0];
    if (!snap) return;

    const { results } = await fetchWatchStreaksBatch([snap.id], state.gqlMeta);
    const parsed = results.get(snap.id);
    if (!parsed) return;

    // 只有當原本就在清單內，或真的有連續觀看紀錄／處於補救中才自動收錄
    if (!existing && parsed.streakCount <= 0 && parsed.state !== 'SUSPENDED') {
      return;
    }

    const channels = { ...state.channels };
    const merged = mergeChannelSnapshot(
      existing,
      snap,
      existing ? Boolean(existing.isFollowed) : false,
      existing ? null : 'auto_visit'
    );
    channels[snap.id] = {
      ...merged,
      streakCount: parsed.streakCount,
      state: parsed.state,
      lastAchievedAt: parsed.achievementTimestamp || merged.lastAchievedAt || null,
      shareStatus: parsed.shareStatus,
      threshold: parsed.threshold,
      bonusPoints: parsed.bonusPoints,
      missedStreams: parsed.missedStreams,
      expiresAt: parsed.expiresAt,
      channelPoints:
        typeof parsed.channelPoints === 'number'
          ? parsed.channelPoints
          : merged.channelPoints ?? null,
      lastCheckedAt: new Date().toISOString(),
    };

    const diagnostics = existing
      ? state.diagnostics
      : pushDiag(
          state.diagnostics,
          `[自動收錄未追隨頻道] 造訪 ${snap.displayName}（@${snap.login}）時偵測到 ${parsed.streakCount} 場連續紀錄，已自動加入儀表板`
        );

    await chrome.storage.local.set({ channels, diagnostics });
    await updateBadge(channels);
    broadcastToUi('STATE_UPDATED', { mode: 'auto_visit' });
  } catch {
    // 靜默失敗不干擾正常瀏覽
  }
}

/**
 * 批次手動補登未追隨頻道（主要針對只用手機 App 看過、未出現在 Chrome 紀錄的頻道）
 */
async function addManualChannels(rawText) {
  const tokens = String(rawText || '')
    .split(/[\s,，、;\n]+/)
    .map((t) => extractTwitchLoginFromUrl(t))
    .filter(Boolean);

  const uniqueLogins = Array.from(new Set(tokens));
  if (uniqueLogins.length === 0) {
    return { ok: false, error: '找不到有效的 Twitch 帳號或網址，請確認格式（例如 kaicenat 或 https://www.twitch.tv/caedrel）。' };
  }

  const state = await getState();
  const resolved = await fetchChannelsByLogins(uniqueLogins, state.gqlMeta);
  if (resolved.length === 0) {
    return { ok: false, error: 'Twitch 查無這些頻道帳號，請確認拼字是否正確。' };
  }

  const { results } = await fetchWatchStreaksBatch(
    resolved.map((r) => r.id),
    state.gqlMeta
  );

  const channels = { ...state.channels };
  const nowIso = new Date().toISOString();
  const addedNames = [];

  for (const snap of resolved) {
    const prev = channels[snap.id];
    const parsed = results.get(snap.id) || { streakCount: 0, state: 'NONE' };
    const merged = mergeChannelSnapshot(prev, snap, prev ? Boolean(prev.isFollowed) : false, 'manual');
    channels[snap.id] = {
      ...merged,
      manualAdded: true,
      hidden: false,
      streakCount: parsed.streakCount,
      state: parsed.state,
      lastAchievedAt: parsed.achievementTimestamp || merged.lastAchievedAt || null,
      shareStatus: parsed.shareStatus,
      threshold: parsed.threshold,
      bonusPoints: parsed.bonusPoints,
      missedStreams: parsed.missedStreams,
      expiresAt: parsed.expiresAt,
      channelPoints:
        typeof parsed.channelPoints === 'number'
          ? parsed.channelPoints
          : merged.channelPoints ?? null,
      lastCheckedAt: nowIso,
    };
    addedNames.push(`${snap.displayName}(${parsed.streakCount}場)`);
  }

  const diagnostics = pushDiag(
    state.diagnostics,
    `[手動補登] 已加入 ${resolved.length} 台：${addedNames.join('、')}`
  );

  await chrome.storage.local.set({ channels, diagnostics });
  await updateBadge(channels);
  broadcastToUi('STATE_UPDATED', { mode: 'manual_add' });

  return { ok: true, count: resolved.length, addedNames };
}

async function handlePassiveMeta(payload) {
  if (!payload) return;
  const state = await getState();
  const nextMeta = {
    clientId: payload.clientId || state.gqlMeta.clientId,
    hashes: {
      ...(state.gqlMeta.hashes || {}),
      ...(payload.hashes || {}),
    },
    updatedAt: new Date().toISOString(),
  };
  await chrome.storage.local.set({ gqlMeta: nextMeta });
}

async function handlePassiveStreaks(payload) {
  const events = payload?.events;
  if (!Array.isArray(events) || events.length === 0) return;

  const state = await getState();
  const channels = { ...state.channels };
  let changed = false;

  for (const ev of events) {
    const parsed = parseWatchStreakObject(ev.raw);
    if (!parsed) continue;

    let targetId = ev.channelId && channels[ev.channelId] ? ev.channelId : null;
    if (!targetId && ev.login) {
      const found = Object.values(channels).find((c) => c.login === ev.login);
      if (found) targetId = found.id;
    }

    // 若是未追隨且尚未收錄的新頻道，但真的有連續紀錄或補救中，自動查資料並收錄！
    if (!targetId && (parsed.streakCount > 0 || parsed.state === 'SUSPENDED')) {
      try {
        let resolved = [];
        if (ev.channelId) {
          resolved = await fetchChannelsByIds([ev.channelId], state.gqlMeta);
        } else if (ev.login) {
          resolved = await fetchChannelsByLogins([ev.login], state.gqlMeta);
        }
        if (resolved[0]) {
          const snap = resolved[0];
          channels[snap.id] = mergeChannelSnapshot({}, snap, false, 'passive');
          targetId = snap.id;
        }
      } catch {
        // ignore
      }
    }

    if (!targetId) continue;

    const prev = channels[targetId];
    const isServerActive = parsed.state === 'ACTIVE';
    channels[targetId] = {
      ...prev,
      streakCount: parsed.streakCount,
      state: parsed.state,
      lastAchievedAt: parsed.achievementTimestamp || prev.lastAchievedAt,
      shareStatus: parsed.shareStatus,
      threshold: parsed.threshold ?? prev.threshold,
      bonusPoints: parsed.bonusPoints ?? prev.bonusPoints,
      missedStreams: isServerActive ? 0 : (parsed.missedStreams ?? prev.missedStreams),
      expiresAt: isServerActive ? null : (parsed.expiresAt ?? prev.expiresAt),
      notifRecoveryDeadline: isServerActive ? null : prev.notifRecoveryDeadline || null,
      notifBrokenAt: isServerActive ? null : prev.notifBrokenAt || null,
      rescuedDeadline: isServerActive ? null : prev.rescuedDeadline || null,
      lastCheckedAt: new Date().toISOString(),
    };
    changed = true;
  }

  if (changed) {
    await chrome.storage.local.set({ channels });
    await updateBadge(channels);
    broadcastToUi('STATE_UPDATED', { mode: 'passive' });
  }
}

async function handlePassiveNotifs(payload) {
  const events = payload?.events;
  if (!Array.isArray(events) || events.length === 0) return;

  const state = await getState();
  const channels = { ...state.channels };
  let changed = false;

  for (const ev of events) {
    const brokenMs = Date.parse(ev.createdAt);
    if (!Number.isFinite(brokenMs)) continue;
    const deadlineIso = new Date(brokenMs + 24 * 3600 * 1000).toISOString();

    let matched = Object.values(channels).find(
      (c) =>
        (ev.targetLogin && c.login === ev.targetLogin) ||
        (ev.displayHint &&
          (c.displayName.toLowerCase() === ev.displayHint.toLowerCase() ||
            c.login === ev.displayHint.toLowerCase()))
    );

    // 若是未追隨頻道的中斷通知，嘗試用 targetLogin 自動建檔進急救區
    if (!matched && ev.targetLogin && Date.parse(deadlineIso) > Date.now()) {
      try {
        const resolved = await fetchChannelsByLogins([ev.targetLogin], state.gqlMeta);
        if (resolved[0]) {
          const snap = resolved[0];
          channels[snap.id] = mergeChannelSnapshot({}, snap, false, 'notif');
          matched = channels[snap.id];
        }
      } catch {
        // ignore
      }
    }

    if (!matched) continue;

    const prevBrokenMs = matched.notifBrokenAt ? Date.parse(matched.notifBrokenAt) : 0;
    if (brokenMs >= prevBrokenMs) {
      channels[matched.id] = {
        ...matched,
        streakCount: matched.streakCount || ev.streakCount || 0,
        notifBrokenAt: ev.createdAt,
        notifRecoveryDeadline: deadlineIso,
        notifBody: ev.body,
      };
      changed = true;
    }
  }

  if (changed) {
    await chrome.storage.local.set({ channels });
    await updateBadge(channels);
    broadcastToUi('STATE_UPDATED', { mode: 'passive_notif' });
  }
}

async function getOpenTwitchLogins() {
  const tabs = await chrome.tabs.query({
    url: ['https://www.twitch.tv/*', 'https://m.twitch.tv/*'],
  });
  const openMap = {};
  for (const t of tabs) {
    const login = extractTwitchLoginFromUrl(t.url);
    if (login) {
      openMap[login] = t.id;
    }
  }
  return openMap;
}

// === Lifecycle & Event Listeners ===

chrome.runtime.onInstalled.addListener(async () => {
  if (chrome.sidePanel?.setPanelBehavior) {
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }
  const state = await getState();
  await ensureAlarm(state.settings.pollIntervalMin);
});

chrome.runtime.onStartup.addListener(async () => {
  const state = await getState();
  await ensureAlarm(state.settings.pollIntervalMin);
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_REFRESH) {
    runScan('quick');
  }
});

// 只要在 Chrome 打開任何未追隨的 Twitch 直播間，自動靜默檢查並收錄有連續紀錄的頻道
chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !tab?.url) return;
  if (!tab.url.includes('twitch.tv/')) return;
  const login = extractTwitchLoginFromUrl(tab.url);
  if (login) {
    probeSingleVisitedLogin(login);
  }
});

chrome.notifications.onClicked.addListener((notifId) => {
  const parts = notifId.split('::');
  const kind = parts[0];
  const login = parts[1];
  if (!login) return;
  const targetUrl =
    kind === 'rescue'
      ? `https://www.twitch.tv/${login}/clips?filter=clips&range=24hr`
      : `https://www.twitch.tv/${login}`;
  chrome.tabs.create({ url: targetUrl });
  chrome.notifications.clear(notifId);
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    switch (msg?.type) {
      case 'GQL_META':
        await handlePassiveMeta(msg.payload);
        sendResponse({ ok: true });
        break;
      case 'PASSIVE_STREAKS':
        await handlePassiveStreaks(msg.payload);
        sendResponse({ ok: true });
        break;
      case 'PASSIVE_NOTIFS':
        await handlePassiveNotifs(msg.payload);
        sendResponse({ ok: true });
        break;
      case 'GET_DASHBOARD_DATA': {
        const state = await getState();
        const openTabs = await getOpenTwitchLogins();
        const hasHistoryPermission = Boolean(
          await chrome.permissions?.contains?.({ permissions: ['history'] }).catch(() => false)
        );
        sendResponse({
          ok: true,
          ...state,
          openTabs,
          hasHistoryPermission,
          isScanning,
          scanProgress: currentScanProgress,
        });
        break;
      }
      case 'RUN_FULL_SCAN': {
        const res = await runScan('full');
        sendResponse(res);
        break;
      }
      case 'RUN_QUICK_REFRESH': {
        const res = await runScan('quick');
        sendResponse(res);
        break;
      }
      case 'ADD_MANUAL_CHANNELS': {
        const res = await addManualChannels(msg.payload?.rawText || '');
        sendResponse(res);
        break;
      }
      case 'UPDATE_CHANNEL_PREF': {
        const { channelId, patch } = msg.payload || {};
        const state = await getState();
        if (channelId && state.channels[channelId]) {
          state.channels[channelId] = { ...state.channels[channelId], ...patch };
          await chrome.storage.local.set({ channels: state.channels });
          await updateBadge(state.channels);
        }
        sendResponse({ ok: true });
        break;
      }
      case 'UPDATE_SETTINGS': {
        const state = await getState();
        const nextSettings = { ...state.settings, ...(msg.payload || {}) };
        await chrome.storage.local.set({ settings: nextSettings });
        await ensureAlarm(nextSettings.pollIntervalMin);
        sendResponse({ ok: true, settings: nextSettings });
        break;
      }
      case 'IMPORT_PREFS': {
        const { prefs } = msg.payload || {};
        const state = await getState();
        const channels = { ...state.channels };
        if (prefs && typeof prefs === 'object') {
          for (const [id, p] of Object.entries(prefs)) {
            if (channels[id]) {
              channels[id] = {
                ...channels[id],
                pinned: Boolean(p.pinned),
                hidden: Boolean(p.hidden),
              };
            }
          }
          await chrome.storage.local.set({ channels });
          await updateBadge(channels);
        }
        sendResponse({ ok: true });
        break;
      }
      case 'FOCUS_OR_OPEN_TAB': {
        const { login, url } = msg.payload || {};
        const openTabs = await getOpenTwitchLogins();
        if (!url && login && openTabs[login]) {
          const tab = await chrome.tabs.update(openTabs[login], { active: true });
          if (tab?.windowId) {
            await chrome.windows.update(tab.windowId, { focused: true });
          }
        } else {
          await chrome.tabs.create({ url: url || `https://www.twitch.tv/${login}` });
        }
        sendResponse({ ok: true });
        break;
      }
      default:
        sendResponse({ ok: false, error: 'UNKNOWN_MESSAGE' });
    }
  })();
  return true;
});
