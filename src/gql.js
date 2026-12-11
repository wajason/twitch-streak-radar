// Twitch GQL Client — 100% 本機直連 gql.twitch.tv，絕不經過任何第三方伺服器

export const GQL_ENDPOINT = 'https://gql.twitch.tv/gql';
export const DEFAULT_CLIENT_ID = 'kimne78kx3ncx6brgo4mv6wki5h1ko';
export const DEFAULT_REWARD_LIST_HASH =
  '0b1471876d7647993731b9e3c6a13bf304c67fb31d07f06a945d42286ee377c4';
export const DEFAULT_CHANNEL_POINTS_HASH =
  '1530a003a7d374b0380b79db0be0534f30ff46e61cffa2bc0e2468a909fbc024';

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getTwitchAuthToken() {
  const urls = ['https://www.twitch.tv', 'https://twitch.tv'];
  for (const url of urls) {
    try {
      const cookie = await chrome.cookies.get({ url, name: 'auth-token' });
      if (cookie && cookie.value) {
        return cookie.value;
      }
    } catch {
      // ignore and try next url
    }
  }
  return null;
}

export async function getGqlHeaders(gqlMeta = {}) {
  const token = await getTwitchAuthToken();
  if (!token) {
    throw new Error('NOT_LOGGED_IN');
  }
  return {
    'Client-Id': gqlMeta.clientId || DEFAULT_CLIENT_ID,
    Authorization: `OAuth ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function postGql(payload, gqlMeta = {}) {
  const headers = await getGqlHeaders(gqlMeta);
  const res = await fetch(GQL_ENDPOINT, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`GQL HTTP ${res.status}: ${text.slice(0, 160)}`);
  }
  return res.json();
}

function escapeGqlStr(str) {
  return String(str).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

const RESERVED_TWITCH_PATHS = new Set([
  'directory',
  'downloads',
  'jobs',
  'settings',
  'subscriptions',
  'inventory',
  'wallet',
  'drops',
  'videos',
  'clips',
  'u',
  'p',
  'search',
  'login',
  'signup',
  'turbo',
  'prime',
  'popout',
  'moderator',
  'embed',
  'following',
  'browse',
  'friends',
  'messages',
  'broadcast',
  'activate',
  'redeem',
  'store',
  'bits',
  'gifts',
  'schedule',
  'about',
]);

/**
 * 從任意 Twitch 網址或輸入字串擷取合法的頻道 login
 */
export function extractTwitchLoginFromUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const bare = trimmed.replace(/^@/, '');
  if (/^[a-zA-Z0-9_]{2,25}$/.test(bare)) {
    const low = bare.toLowerCase();
    return RESERVED_TWITCH_PATHS.has(low) ? null : low;
  }

  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const u = new URL(normalized);
    if (!u.hostname.endsWith('twitch.tv')) return null;
    const segments = u.pathname.split('/').filter(Boolean);
    if (segments.length === 0) return null;

    let candidate = segments[0].toLowerCase();
    if ((candidate === 'popout' || candidate === 'moderator') && segments[1]) {
      candidate = segments[1].toLowerCase();
    }
    if (!/^[a-z0-9_]{2,25}$/.test(candidate)) return null;
    if (RESERVED_TWITCH_PATHS.has(candidate)) return null;
    return candidate;
  } catch {
    return null;
  }
}

function normalizeTier(rawTier) {
  if (!rawTier) return null;
  const s = String(rawTier).trim();
  if (s === '1000' || s === '1') return 'T1';
  if (s === '2000' || s === '2') return 'T2';
  if (s === '3000' || s === '3') return 'T3';
  if (/prime/i.test(s)) return 'Prime';
  return s;
}

function normalizeUserNode(n, forcedFollowed = null) {
  if (!n || !n.id) return null;
  const selfObj = n.self || null;
  const followerObj = selfObj?.follower || null;
  const subObj = selfObj?.subscriptionBenefit || null;
  const pointsBal =
    n.channel?.self?.communityPoints?.balance ??
    selfObj?.communityPoints?.balance;

  // 若查詢包含 self.follower，直接以 Twitch 伺服器為準（徹底消除誤判為未追隨）
  let isFollowed = forcedFollowed;
  if (selfObj && Object.prototype.hasOwnProperty.call(selfObj, 'follower')) {
    isFollowed = Boolean(followerObj);
  }

  return {
    id: String(n.id),
    login: (n.login || '').toLowerCase(),
    displayName: n.displayName || n.login || String(n.id),
    avatar: n.profileImageURL || '',
    isLive: Boolean(n.stream),
    streamId: n.stream?.id || null,
    streamTitle: n.stream?.title || '',
    streamStartedAt: n.stream?.createdAt || null,
    viewersCount: n.stream?.viewersCount ?? null,
    gameName: n.stream?.game?.name || '',
    isFollowed,
    followedAt: followerObj?.followedAt || null,
    subTier: subObj ? normalizeTier(subObj.tier) || 'Sub' : null,
    channelPoints: typeof pointsBal === 'number' ? pointsBal : null,
  };
}

function buildSelfRelationFragment(includeSelfRel) {
  if (!includeSelfRel) return '';
  return `
    self {
      follower {
        followedAt
      }
      subscriptionBenefit {
        id
        tier
      }
    }
  `;
}

/**
 * 分頁拉取使用者的「全部追蹤頻道」（含追隨時間、訂閱等級與即時開台狀態）
 */
export async function fetchAllFollowedChannels(gqlMeta = {}, onProgress = null) {
  const allChannels = [];
  const seenIds = new Set();
  let currentUserInfo = null;
  let cursor = null;
  let page = 0;
  let includeGame = true;
  let includeSelfRel = true;
  const MAX_PAGES = 25; // 最多 2,500 台

  while (page < MAX_PAGES) {
    page += 1;
    const gameFragment = includeGame ? 'game { name }' : '';
    const selfFragment = buildSelfRelationFragment(includeSelfRel);
    const query = `
      query TwitchStreakRadarFollows($cursor: Cursor) {
        currentUser {
          id
          login
          displayName
          follows(first: 100, after: $cursor) {
            edges {
              cursor
              node {
                id
                login
                displayName
                profileImageURL(width: 70)
                ${selfFragment}
                stream {
                  id
                  title
                  createdAt
                  viewersCount
                  ${gameFragment}
                }
              }
            }
            pageInfo {
              hasNextPage
            }
          }
        }
      }
    `;

    const resp = await postGql(
      { query, variables: { cursor: cursor || null } },
      gqlMeta
    );
    if (resp?.errors?.length && !resp?.data?.currentUser) {
      const msg = resp.errors[0]?.message || '';
      if (includeSelfRel && (msg.includes('Cannot query field') || msg.includes('self'))) {
        includeSelfRel = false;
        page -= 1;
        continue;
      }
      if (includeGame && msg.includes('Cannot query field')) {
        includeGame = false;
        page -= 1;
        continue;
      }
      throw new Error(`Follows GQL 錯誤: ${msg || '未知錯誤'}`);
    }

    const cu = resp?.data?.currentUser;
    if (!cu) {
      throw new Error('NOT_LOGGED_IN');
    }
    if (!currentUserInfo) {
      currentUserInfo = {
        id: cu.id,
        login: cu.login,
        displayName: cu.displayName,
      };
    }

    const edges = cu.follows?.edges || [];
    let nextCursor = null;
    for (const edge of edges) {
      if (edge?.cursor) nextCursor = edge.cursor;
      const normalized = normalizeUserNode(edge?.node, true);
      if (!normalized || seenIds.has(normalized.id)) continue;
      seenIds.add(normalized.id);
      // 既然是從 currentUser.follows 拉出的，保證為已追隨
      normalized.isFollowed = true;
      allChannels.push(normalized);
    }

    if (onProgress) {
      onProgress({ phase: 'follows', loaded: allChannels.length, page });
    }

    const hasNext =
      Boolean(cu.follows?.pageInfo?.hasNextPage) &&
      edges.length > 0 &&
      nextCursor &&
      nextCursor !== cursor;
    if (!hasNext) break;
    cursor = nextCursor;
    await sleep(220);
  }

  return { user: currentUserInfo, channels: allChannels };
}

/**
 * 透過 login 清單批次查詢頻道（同時查回 self.follower 真實追隨狀態與訂閱等級，徹底避免誤判）
 */
export async function fetchChannelsByLogins(logins, gqlMeta = {}, onProgress = null) {
  const unique = Array.from(
    new Set((logins || []).map((l) => String(l).toLowerCase()).filter(Boolean))
  );
  const found = [];
  if (unique.length === 0) return found;

  let includeGame = true;
  let includeSelfRel = true;
  const CHUNK_SIZE = 15;

  for (let i = 0; i < unique.length; i += CHUNK_SIZE) {
    const chunk = unique.slice(i, i + CHUNK_SIZE);
    const buildOps = (withGame, withSelf) =>
      chunk.map((login) => ({
        query: `
          query LookupChannelByLogin {
            user(login: "${escapeGqlStr(login)}") {
              id
              login
              displayName
              profileImageURL(width: 70)
              ${buildSelfRelationFragment(withSelf)}
              stream {
                id
                title
                createdAt
                viewersCount
                ${withGame ? 'game { name }' : ''}
              }
            }
          }
        `,
      }));

    let batchResp = await postGql(buildOps(includeGame, includeSelfRel), gqlMeta);
    let firstErr = Array.isArray(batchResp)
      ? batchResp.find((r) => r?.errors?.length)?.errors?.[0]?.message
      : batchResp?.errors?.[0]?.message;

    if (firstErr && includeSelfRel && firstErr.includes('Cannot query field')) {
      includeSelfRel = false;
      batchResp = await postGql(buildOps(includeGame, false), gqlMeta);
      firstErr = Array.isArray(batchResp)
        ? batchResp.find((r) => r?.errors?.length)?.errors?.[0]?.message
        : batchResp?.errors?.[0]?.message;
    }
    if (firstErr && includeGame && firstErr.includes('Cannot query field')) {
      includeGame = false;
      batchResp = await postGql(buildOps(false, includeSelfRel), gqlMeta);
    }

    if (Array.isArray(batchResp)) {
      for (const item of batchResp) {
        const normalized = normalizeUserNode(item?.data?.user, null);
        if (normalized) found.push(normalized);
      }
    }

    if (onProgress) {
      onProgress({
        phase: 'history_lookup',
        scanned: Math.min(i + chunk.length, unique.length),
        total: unique.length,
      });
    }

    if (i + CHUNK_SIZE < unique.length) {
      await sleep(280);
    }
  }

  return found;
}

/**
 * 透過 channel IDs 批次更新頻道的即時開台、追隨與訂閱狀態
 */
export async function fetchChannelsByIds(channelIds, gqlMeta = {}) {
  const unique = Array.from(new Set((channelIds || []).map(String).filter(Boolean)));
  const found = [];
  if (unique.length === 0) return found;

  let includeGame = true;
  let includeSelfRel = true;
  const CHUNK_SIZE = 15;

  for (let i = 0; i < unique.length; i += CHUNK_SIZE) {
    const chunk = unique.slice(i, i + CHUNK_SIZE);
    const buildOps = (withGame, withSelf) =>
      chunk.map((id) => ({
        query: `
          query LookupChannelById {
            user(id: "${escapeGqlStr(id)}") {
              id
              login
              displayName
              profileImageURL(width: 70)
              ${buildSelfRelationFragment(withSelf)}
              stream {
                id
                title
                createdAt
                viewersCount
                ${withGame ? 'game { name }' : ''}
              }
            }
          }
        `,
      }));

    let batchResp = await postGql(buildOps(includeGame, includeSelfRel), gqlMeta);
    let firstErr = Array.isArray(batchResp)
      ? batchResp.find((r) => r?.errors?.length)?.errors?.[0]?.message
      : batchResp?.errors?.[0]?.message;

    if (firstErr && includeSelfRel && firstErr.includes('Cannot query field')) {
      includeSelfRel = false;
      batchResp = await postGql(buildOps(includeGame, false), gqlMeta);
      firstErr = Array.isArray(batchResp)
        ? batchResp.find((r) => r?.errors?.length)?.errors?.[0]?.message
        : batchResp?.errors?.[0]?.message;
    }
    if (firstErr && includeGame && firstErr.includes('Cannot query field')) {
      includeGame = false;
      batchResp = await postGql(buildOps(false, includeSelfRel), gqlMeta);
    }

    if (Array.isArray(batchResp)) {
      for (const item of batchResp) {
        const normalized = normalizeUserNode(item?.data?.user, null);
        if (normalized) found.push(normalized);
      }
    }

    if (i + CHUNK_SIZE < unique.length) {
      await sleep(280);
    }
  }

  return found;
}

/**
 * 從任意 GQL 回應物件解析 watchStreakMilestone
 */
export function parseWatchStreakObject(wsm) {
  if (!wsm || typeof wsm !== 'object') return null;

  const inner =
    wsm.watchStreakMilestone && typeof wsm.watchStreakMilestone === 'object'
      ? wsm.watchStreakMilestone
      : wsm;

  const rawValue = inner.value ?? wsm.value ?? wsm.streakCount ?? wsm.count;
  const streakCount =
    rawValue !== undefined && rawValue !== null && rawValue !== ''
      ? Number.parseInt(String(rawValue), 10)
      : 0;

  const state =
    (wsm.state || inner.state || '').toUpperCase() ||
    (streakCount > 0 ? 'ACTIVE' : 'NONE');
  const achievementTimestamp =
    inner.achievementTimestamp || wsm.achievementTimestamp || null;
  const shareStatus = inner.shareStatus || wsm.shareStatus || null;
  const threshold =
    typeof wsm.watchStreakThreshold === 'number' ? wsm.watchStreakThreshold : null;
  const bonusPoints =
    typeof wsm.watchStreakCopoBonus === 'number' ? wsm.watchStreakCopoBonus : null;
  const missedStreams =
    typeof wsm.missedStreams === 'number' ? wsm.missedStreams : null;
  const expiresAt = wsm.expiresAt || inner.expiresAt || null;

  if (
    !Number.isFinite(streakCount) &&
    !achievementTimestamp &&
    !expiresAt &&
    state === 'NONE'
  ) {
    return null;
  }

  return {
    streakCount: Number.isFinite(streakCount) ? streakCount : 0,
    state,
    achievementTimestamp,
    shareStatus,
    threshold,
    bonusPoints,
    missedStreams,
    expiresAt,
  };
}

/**
 * 批次查詢多個頻道的連續觀看狀態 + 忠誠點數餘額（Persisted Query RewardList 優先，自動降級 Raw GQL）
 */
export async function fetchWatchStreaksBatch(channelIds, gqlMeta = {}, onProgress = null) {
  const results = new Map();
  const diagnostics = {
    modeUsed: 'persisted',
    persistedFailed: false,
    rawFieldFallback: false,
    errors: [],
  };

  if (!channelIds || channelIds.length === 0) {
    return { results, diagnostics };
  }

  const rewardHash = gqlMeta?.hashes?.RewardList || DEFAULT_REWARD_LIST_HASH;
  let useRaw = false;
  let includeExtraFields = true;
  const CHUNK_SIZE = 10;

  for (let i = 0; i < channelIds.length; i += CHUNK_SIZE) {
    const chunk = channelIds.slice(i, i + CHUNK_SIZE);
    let batchResp = null;

    if (!useRaw) {
      const ops = chunk.map((channelID) => ({
        operationName: 'RewardList',
        variables: {
          channelID: String(channelID),
          shouldIncludeAllSuspendedStreaks: true,
        },
        extensions: {
          persistedQuery: {
            version: 1,
            sha256Hash: rewardHash,
          },
        },
      }));

      try {
        batchResp = await postGql(ops, gqlMeta);
        const firstErr = Array.isArray(batchResp)
          ? batchResp.find((r) => r?.errors?.length)?.errors?.[0]?.message
          : batchResp?.errors?.[0]?.message;

        if (
          firstErr &&
          (firstErr.includes('PersistedQueryNotFound') ||
            firstErr.includes('Unknown argument') ||
            firstErr.includes('Variable'))
        ) {
          useRaw = true;
          diagnostics.persistedFailed = true;
          diagnostics.modeUsed = 'raw';
          diagnostics.errors.push(`Persisted RewardList 降級: ${firstErr}`);
        }
      } catch (err) {
        useRaw = true;
        diagnostics.persistedFailed = true;
        diagnostics.modeUsed = 'raw';
        diagnostics.errors.push(`Persisted 請求異常: ${err.message}`);
      }
    }

    if (useRaw) {
      const buildRawOps = (withExtra) =>
        chunk.map((channelID) => ({
          query: `
            query WatchStreakSingle {
              channel(id: "${escapeGqlStr(channelID)}") {
                id
                self {
                  communityPoints {
                    balance
                  }
                  watchStreakMilestone {
                    watchStreakMilestone {
                      id
                      value
                      category
                      achievementTimestamp
                      shareStatus
                    }
                    watchStreakThreshold
                    watchStreakCopoBonus
                    state
                    ${withExtra ? 'missedStreams expiresAt' : ''}
                  }
                }
              }
            }
          `,
        }));

      batchResp = await postGql(buildRawOps(includeExtraFields), gqlMeta);
      const rawErr = Array.isArray(batchResp)
        ? batchResp.find((r) => r?.errors?.length)?.errors?.[0]?.message
        : batchResp?.errors?.[0]?.message;

      if (rawErr && includeExtraFields && rawErr.includes('Cannot query field')) {
        includeExtraFields = false;
        diagnostics.rawFieldFallback = true;
        diagnostics.errors.push(`Raw GQL 降級安全欄位: ${rawErr}`);
        batchResp = await postGql(buildRawOps(false), gqlMeta);
      } else if (rawErr) {
        diagnostics.errors.push(`Raw GQL 訊息: ${rawErr}`);
      }
    }

    if (Array.isArray(batchResp)) {
      batchResp.forEach((item, idx) => {
        const chId = String(chunk[idx]);
        const selfNode = item?.data?.channel?.self || item?.data?.user?.self || null;
        const wsm = selfNode?.watchStreakMilestone || null;
        const cpBalance = selfNode?.communityPoints?.balance;
        const parsed = parseWatchStreakObject(wsm);

        if (parsed) {
          results.set(chId, {
            ...parsed,
            channelPoints: typeof cpBalance === 'number' ? cpBalance : null,
          });
        } else if (item?.data?.channel || item?.data?.user) {
          results.set(chId, {
            streakCount: 0,
            state: 'NONE',
            achievementTimestamp: null,
            shareStatus: null,
            threshold: null,
            bonusPoints: null,
            missedStreams: null,
            expiresAt: null,
            channelPoints: typeof cpBalance === 'number' ? cpBalance : null,
          });
        }
      });
    }

    if (onProgress) {
      onProgress({
        phase: 'streaks',
        scanned: Math.min(i + chunk.length, channelIds.length),
        total: channelIds.length,
      });
    }

    if (i + CHUNK_SIZE < channelIds.length) {
      await sleep(380);
    }
  }

  return { results, diagnostics };
}

/**
 * 批次查詢追蹤頻道的忠誠點數餘額（ChannelPointsContext 優先，自動降級 Raw GQL）
 */
export async function fetchChannelPointsBatch(channelsList, gqlMeta = {}) {
  const balances = new Map(); // login -> number
  const uniqueLogins = Array.from(
    new Set((channelsList || []).map((c) => (typeof c === 'string' ? c : c.login)).filter(Boolean))
  );
  if (uniqueLogins.length === 0) return balances;

  const cpHash = gqlMeta?.hashes?.ChannelPointsContext || DEFAULT_CHANNEL_POINTS_HASH;
  let useRaw = false;
  const CHUNK_SIZE = 15;

  for (let i = 0; i < uniqueLogins.length; i += CHUNK_SIZE) {
    const chunk = uniqueLogins.slice(i, i + CHUNK_SIZE);
    let batchResp = null;

    if (!useRaw) {
      const ops = chunk.map((channelLogin) => ({
        operationName: 'ChannelPointsContext',
        variables: {
          channelLogin,
          includeGoalTypes: ['CREATOR', 'BOOST'],
        },
        extensions: {
          persistedQuery: {
            version: 1,
            sha256Hash: cpHash,
          },
        },
      }));

      try {
        batchResp = await postGql(ops, gqlMeta);
        const firstErr = Array.isArray(batchResp)
          ? batchResp.find((r) => r?.errors?.length)?.errors?.[0]?.message
          : batchResp?.errors?.[0]?.message;
        if (firstErr && firstErr.includes('PersistedQueryNotFound')) {
          useRaw = true;
        }
      } catch {
        useRaw = true;
      }
    }

    if (useRaw) {
      const rawOps = chunk.map((channelLogin) => ({
        query: `
          query ChannelPointsBalanceSingle {
            community(login: "${escapeGqlStr(channelLogin)}") {
              channel {
                self {
                  communityPoints {
                    balance
                  }
                }
              }
            }
          }
        `,
      }));
      try {
        batchResp = await postGql(rawOps, gqlMeta);
      } catch {
        batchResp = null;
      }
    }

    if (Array.isArray(batchResp)) {
      batchResp.forEach((item, idx) => {
        const login = chunk[idx];
        const bal =
          item?.data?.community?.channel?.self?.communityPoints?.balance ??
          item?.data?.user?.channel?.self?.communityPoints?.balance ??
          item?.data?.channel?.self?.communityPoints?.balance;
        if (typeof bal === 'number') {
          balances.set(login, bal);
        }
      });
    }

    if (i + CHUNK_SIZE < uniqueLogins.length) {
      await sleep(260);
    }
  }

  return balances;
}

/**
 * 判斷目前實況場次是否已成功累積連續觀看紀錄
 */
export function computeIsCreditedThisStream(channel) {
  if (!channel.isLive || !channel.streamStartedAt) return false;
  if (!channel.streakCount || channel.streakCount <= 0) return false;

  const streamStartMs = Date.parse(channel.streamStartedAt);
  const achievedMs = channel.lastAchievedAt ? Date.parse(channel.lastAchievedAt) : NaN;

  if (Number.isFinite(streamStartMs) && Number.isFinite(achievedMs)) {
    if (achievedMs >= streamStartMs - 2 * 60 * 1000) {
      return true;
    }
  }

  if (
    channel.creditedStreamId &&
    channel.streamId &&
    channel.creditedStreamId === channel.streamId
  ) {
    return true;
  }

  return false;
}

/**
 * 判斷頻道是否處於 24h 急救狀態
 */
export function computeIsSuspended(channel, nowMs = Date.now()) {
  const deadlineStr = channel.expiresAt || channel.notifRecoveryDeadline || null;
  const deadlineMs = deadlineStr ? Date.parse(deadlineStr) : NaN;

  // 若使用者手動標記「已救回」且仍在同一個補救期限內，直接視為已解決
  if (channel.rescuedDeadline && deadlineStr && channel.rescuedDeadline === deadlineStr) {
    return false;
  }

  // 1) Twitch 伺服器明確回報 SUSPENDED / ELIGIBLE_FOR_RECOVERY
  if (channel.state === 'SUSPENDED' || channel.state === 'ELIGIBLE_FOR_RECOVERY') {
    if (channel.expiresAt) {
      return Date.parse(channel.expiresAt) > nowMs;
    }
    return true;
  }

  // 2) 若 Twitch 伺服器已回報為 ACTIVE（例如看剪輯 5 秒／VOD 5 分鐘救回成功），
  //    注意救回操作不會更新 achievementTimestamp，因此以伺服器 ACTIVE 狀態為最高優先權！
  if (channel.state === 'ACTIVE') {
    const checkedMs = channel.lastCheckedAt ? Date.parse(channel.lastCheckedAt) : 0;
    const brokenMs = channel.notifBrokenAt ? Date.parse(channel.notifBrokenAt) : 0;
    // 只要最近一次向伺服器確認 ACTIVE 的時間晚於中斷通知時間，就代表已經救回成功
    if (!brokenMs || checkedMs >= brokenMs) {
      return false;
    }
  }

  // 3) 若伺服器狀態尚未明確為 ACTIVE，但仍有未過期之 expiresAt 且有漏場
  if (
    channel.state !== 'ACTIVE' &&
    channel.expiresAt &&
    Date.parse(channel.expiresAt) > nowMs &&
    channel.missedStreams > 0
  ) {
    return true;
  }

  // 4) 僅從站內通知攔截到中斷、且尚未被伺服器 ACTIVE 覆寫時
  if (channel.notifRecoveryDeadline && Date.parse(channel.notifRecoveryDeadline) > nowMs) {
    const achievedMs = channel.lastAchievedAt ? Date.parse(channel.lastAchievedAt) : 0;
    const brokenMs = channel.notifBrokenAt ? Date.parse(channel.notifBrokenAt) : 0;
    if (achievedMs > brokenMs) return false;
    return true;
  }

  return false;
}
