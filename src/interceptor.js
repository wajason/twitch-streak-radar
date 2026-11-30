// MAIN world 輕量被動攔截器：
// 1. 自動擷取 Twitch 最新 Client-Id 與 RewardList / OnsiteNotifications 的 persistedQuery hash（永不怕 Twitch 改版失效）
// 2. 順手解析任何回應裡的 watchStreakMilestone 與「連續紀錄中斷」通知，即時同步給儀表板

(() => {
  if (window.__TWITCH_STREAK_RADAR_HOOKED__) return;
  window.__TWITCH_STREAK_RADAR_HOOKED__ = true;

  const MSG_SOURCE = 'TWITCH_STREAK_RADAR_MAIN';
  const origFetch = window.fetch;

  function safePost(type, payload) {
    try {
      window.postMessage({ source: MSG_SOURCE, type, payload }, '*');
    } catch {
      // ignore
    }
  }

  function inspectRequestMeta(input, init) {
    try {
      const headers = init?.headers;
      let clientId = null;
      if (headers instanceof Headers) {
        clientId = headers.get('Client-Id') || headers.get('client-id');
      } else if (headers && typeof headers === 'object') {
        clientId = headers['Client-Id'] || headers['client-id'];
      }

      const hashes = {};
      if (typeof init?.body === 'string' && init.body.includes('persistedQuery')) {
        const parsed = JSON.parse(init.body);
        const list = Array.isArray(parsed) ? parsed : [parsed];
        for (const op of list) {
          const opName = op?.operationName;
          const hash = op?.extensions?.persistedQuery?.sha256Hash;
          if (
            opName &&
            hash &&
            (opName === 'RewardList' ||
              opName.includes('WatchStreak') ||
              opName.includes('OnsiteNotifications') ||
              opName.includes('ChannelPointsContext'))
          ) {
            hashes[opName] = hash;
          }
        }
      }

      if (clientId || Object.keys(hashes).length > 0) {
        safePost('GQL_META', { clientId, hashes });
      }
    } catch {
      // ignore parse errors
    }
  }

  function extractFromResponse(reqBodyStr, jsonData) {
    try {
      let reqOps = [];
      if (typeof reqBodyStr === 'string') {
        const parsed = JSON.parse(reqBodyStr);
        reqOps = Array.isArray(parsed) ? parsed : [parsed];
      }

      const resList = Array.isArray(jsonData) ? jsonData : [jsonData];
      const streakEvents = [];
      const notifEvents = [];

      resList.forEach((resItem, idx) => {
        if (!resItem || !resItem.data) return;
        const reqOp = reqOps[idx] || {};
        const fallbackChannelId =
          reqOp?.variables?.channelID || reqOp?.variables?.channelId || null;
        const fallbackLogin =
          reqOp?.variables?.channelLogin || reqOp?.variables?.login || null;

        // 1) 擷取 watchStreakMilestone
        const wsm =
          resItem?.data?.channel?.self?.watchStreakMilestone ||
          resItem?.data?.user?.self?.watchStreakMilestone;
        if (wsm) {
          const chId =
            resItem?.data?.channel?.id ||
            resItem?.data?.user?.id ||
            fallbackChannelId;
          streakEvents.push({
            channelId: chId ? String(chId) : null,
            login: fallbackLogin ? String(fallbackLogin).toLowerCase() : null,
            raw: wsm,
          });
        }

        // 2) 擷取站內通知裡的「連續紀錄中斷 / 24 小時補救」
        const notifEdges =
          resItem?.data?.currentUser?.notifications?.edges ||
          resItem?.data?.user?.notifications?.edges;
        if (Array.isArray(notifEdges)) {
          for (const edge of notifEdges) {
            const node = edge?.node;
            const body = node?.body || '';
            const createdAt = node?.createdAt;
            if (!body || !createdAt) continue;

            // 支援繁中與英文中斷通知格式
            const isBrokenNotif =
              body.includes('連續紀錄中斷') ||
              body.includes('連續觀賞') ||
              /watch streak/i.test(body);
            if (!isBrokenNotif) continue;

            // 嘗試解析目標頻道名稱或連結
            let targetLogin = null;
            const actions = node?.actions || [];
            for (const act of actions) {
              const url = act?.url || '';
              const m = url.match(/twitch\.tv\/([a-zA-Z0-9_]+)/i);
              if (m && m[1] && !['directory', 'videos', 'clips', 'u'].includes(m[1].toLowerCase())) {
                targetLogin = m[1].toLowerCase();
                break;
              }
            }
            const zhMatch = body.match(/你在\s*([^\s的]+)的\s*(\d+)\s*場連續紀錄中斷/);
            const enMatch = body.match(/(\d+)[- ]stream watch streak.*?([a-zA-Z0-9_]+)/i);
            const streakNum = zhMatch
              ? parseInt(zhMatch[2], 10)
              : enMatch
                ? parseInt(enMatch[1], 10)
                : null;
            const displayHint = zhMatch ? zhMatch[1] : null;

            notifEvents.push({
              id: node.id,
              targetLogin,
              displayHint,
              streakCount: streakNum,
              createdAt,
              body,
            });
          }
        }
      });

      if (streakEvents.length > 0) {
        safePost('PASSIVE_STREAKS', { events: streakEvents });
      }
      if (notifEvents.length > 0) {
        safePost('PASSIVE_NOTIFS', { events: notifEvents });
      }
    } catch {
      // ignore
    }
  }

  window.fetch = async function (...args) {
    const [input, init] = args;
    const url = typeof input === 'string' ? input : input?.url || '';
    const isGql = url.includes('gql.twitch.tv/gql');

    if (isGql) {
      inspectRequestMeta(input, init);
    }

    const response = await origFetch.apply(this, args);

    if (isGql && response && response.ok) {
      try {
        const cloned = response.clone();
        cloned
          .json()
          .then((data) => extractFromResponse(init?.body, data))
          .catch(() => {});
      } catch {
        // ignore
      }
    }

    return response;
  };
})();
