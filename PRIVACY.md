# Privacy Policy — Twitch Streak Radar

*Last updated: 2026-11-30*

**Twitch Streak Radar** is built with a strict **100% Local, Zero-Telemetry** architecture. Your data never leaves your browser except to communicate directly with official Twitch servers (`https://gql.twitch.tv/gql`).

---

## 1. Data We Access (Locally Only)

To deliver its single purpose — displaying your personal Twitch Watch Streaks, live credit status, 24-hour recovery countdowns, and optional channel points/subscription badges — the extension accesses the following data **strictly on your local device**:

| Permission | Why It Is Needed | Leaves Your Device? |
| :--- | :--- | :--- |
| `cookies` (`twitch.tv`) | Reads your existing `auth-token` cookie solely to authenticate direct GraphQL queries to `https://gql.twitch.tv/gql` on your behalf. | **No** (sent only to `gql.twitch.tv`, never to any third-party server). |
| `storage` | Saves your scanned channel list, streak counts, UI preferences (pinned/hidden channels, language, display toggles) in local `chrome.storage.local`. | **No** (stored only on your device). |
| `tabs` | Detects currently open `twitch.tv` tabs so you can switch back to an open stream and auto-detect streaks on visited unfollowed channels. | **No**. |
| `notifications` & `alarms` | Refreshes live/streak status periodically and sends local desktop notifications for 24h recovery countdowns or live streamers. | **No**. |
| `history` *(Optional)* | Only requested when you explicitly grant permission to scan your past `twitch.tv/*` URLs to discover unfollowed channels with active Watch Streaks. | **No** (parsed strictly locally; only channel usernames are queried against `gql.twitch.tv`). |

## 2. What We Do NOT Collect

- We do **NOT** operate any backend server, database, or proxy.
- We do **NOT** collect, sell, log, or transmit your Twitch `auth-token`, username, watch history, or browsing history to any third party.
- We do **NOT** use Google Analytics, telemetry SDKs, advertising trackers, or remote code execution.

## 3. Compliance with Chrome Web Store User Data Policy

The use of information received from browser APIs strictly adheres to the **Chrome Web Store User Data Policy**, including the **Limited Use** requirements.

## 4. Deleting Your Data

Uninstalling the extension from `chrome://extensions/` immediately deletes all locally cached data in `chrome.storage.local`.

---

# 隱私權政策（繁體中文摘要）

**Twitch Streak Radar** 採用 **100% 純本機、零遙測（Zero-Telemetry）** 架構：
- 本擴充功能**沒有任何後端伺服器**，不會將你的 Twitch `auth-token`、觀看紀錄或瀏覽歷史傳送至任何第三方伺服器。
- 所有 GraphQL 查詢均由你的瀏覽器直接連線至 Twitch 官方端點（`https://gql.twitch.tv/gql`），快取資料僅儲存在你電腦本機的 `chrome.storage.local`。
- `history`（瀏覽紀錄）屬**選用權限**，僅在你同意用來尋找未追隨頻道時於本機比對 `twitch.tv/*` 網址。
- 移除本擴充功能即會立即清除所有本機資料。
