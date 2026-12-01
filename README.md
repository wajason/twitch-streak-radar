<div align="center">

<img src="icons/icon128.png" alt="Twitch Streak Radar Logo" width="88" />

# 🔥 Twitch Streak Radar

**Never lose a 90-stream Twitch Watch Streak again.**  
*A 100% local, privacy-first cross-channel dashboard for Watch Streaks, 24h Rescue Countdowns, Channel Points & Subscriptions.*

[**English**](README.md) | [**繁體中文**](README.zh-TW.md) | [**Privacy Policy**](PRIVACY.md) | [**Security Audit**](SECURITY.md)

[![GitHub Stars](https://img.shields.io/github/stars/wajason/twitch-streak-radar?style=for-the-badge&color=9147FF)](https://github.com/wajason/twitch-streak-radar/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/wajason/twitch-streak-radar?style=for-the-badge&color=6441A5)](https://github.com/wajason/twitch-streak-radar/network/members)
[![GitHub Downloads](https://img.shields.io/github/downloads/wajason/twitch-streak-radar/total?style=for-the-badge&color=00DB84)](https://github.com/wajason/twitch-streak-radar/releases)
[![Chrome Web Store Users](https://img.shields.io/chrome-web-store/users/gfohggklbhljhpmgcafgdhjfidacnnlb?style=for-the-badge&logo=googlechrome&logoColor=white&label=Chrome%20Users&color=4285F4)](https://chromewebstore.google.com/detail/twitch-streak-radar/gfohggklbhljhpmgcafgdhjfidacnnlb)
[![Microsoft Edge Add-ons Users](https://img.shields.io/badge/dynamic/json?style=for-the-badge&logo=microsoftedge&logoColor=white&color=0078D7&label=Edge%20Users&query=%24.activeInstallCount&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Ffdnakjjldhmpadjmholhkeilngfnjjhf)](https://microsoftedge.microsoft.com/addons/detail/twitch-streak-radar/fdnakjjldhmpadjmholhkeilngfnjjhf)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![Zero Telemetry](https://img.shields.io/badge/Telemetry-Zero%20Servers-00DB84?style=for-the-badge)](PRIVACY.md)

<br />

<img src="docs/preview-en.png" alt="Twitch Streak Radar Dashboard Preview (Demo Data)" width="100%" />

<sub>*Screenshot rendered with sample top Twitch streamers for demonstration — no personal account data shown.*</sub>

</div>

---

## 🎯 Why Twitch Streak Radar?

If you follow **dozens of Twitch streamers** (including irregular broadcasters who stream once every few weeks), Twitch's native Watch Streak UI is painfully opaque:
- No cross-channel overview of **how many Watch Streaks you have active**
- No way to tell at a glance **which live stream has already credited today's streak** vs. which one still needs attention
- 24-hour recovery notices get buried under hundreds of bell notifications — miss the window and your 90-stream streak resets silently to zero!

**Twitch Streak Radar** gives you a single command center — **without** risky auto-farming bots, external servers, or manual spreadsheets.

---

## ✨ Key Features

| Feature | Description |
| :--- | :--- |
| 🔴 **24h Rescue Countdown & 1-Click Save** | Live ticking countdown for every `SUSPENDED` streak, desktop alerts at `6h / 2h / 30m`, and 1-click links to **24h Clips (5s rescue)** or **Latest VOD (5m rescue)**. |
| 🟠🟢 **Server-Accurate Live Credit Check** | Compares Twitch server `achievementTimestamp >= stream.createdAt` so you know with 100% accuracy whether today's stream is already locked in. |
| 🔍 **Zero Manual Entry (Followed + Unfollowed)** | One-click **Full Scan** discovers all followed channels (including offline/irregular streamers) + optionally scans Chrome browsing history & visited tabs to catch **unfollowed channels** automatically. |
| 📱 **Automatic Mobile App Sync** | Watch on iOS/Android Twitch App anywhere on 5G/Wi-Fi? Progress lives on Twitch's servers, so your desktop dashboard syncs automatically next time it refreshes. |
| 🧩 **Modular Toggles (Zero Clutter)** | Toggle **💰 Channel Points Balance & Total Portfolio**, **⭐ Subscription Badges (`T1/T2/T3/Prime`)**, and **📅 Follow Age** on/off anytime in Settings. |
| 🌐 **Trilingual UI (EN / 繁體中文 / 日本語)** | Auto-detects browser language with one-click switching right in the top bar. |
| 🛡️ **100% Local & Auditable** | Pure readable Manifest V3 ES Modules — **zero obfuscation, zero backend servers, zero telemetry, zero auto-botting**. |

---

## 🚀 Installation (Chrome / Edge / Brave / Arc / Opera)

Works natively on **all Chromium-based browsers** (Google Chrome, Microsoft Edge, Brave, Opera, Vivaldi, Arc).

### Option 1: Official Extension Stores *(Live Now — 1-Click Install!)*
- **Chrome Web Store** *(Chrome / Brave / Arc / Opera)*: [Install Twitch Streak Radar](https://chromewebstore.google.com/detail/twitch-streak-radar/gfohggklbhljhpmgcafgdhjfidacnnlb)
- **Microsoft Edge Add-ons**: [Install Twitch Streak Radar](https://microsoftedge.microsoft.com/addons/detail/twitch-streak-radar/fdnakjjldhmpadjmholhkeilngfnjjhf)

### Option 2: Load Unpacked (Developer Mode — Available Right Now in 30 Seconds)
1. Clone or download this repository as a ZIP and extract it:
   ```bash
   git clone https://github.com/wajason/twitch-streak-radar.git
   ```
2. Open your browser's extensions page:
   - **Chrome**: `chrome://extensions/`
   - **Microsoft Edge**: `edge://extensions/`
   - **Brave**: `brave://extensions/`
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the `twitch-streak-radar` folder.
5. Make sure you are signed into `twitch.tv`, click the 🔥 icon (opens in **Side Panel**, or click **↗ Full Tab** for 50+ channels), and click **🔍 Full Scan**.

---

## 🔒 Security & Privacy: How Does Data Loading Work?

- **Why didn't I enter my Twitch password?**  
  The extension reuses your browser's existing `twitch.tv` login session (`auth-token` cookie via Chrome's domain-scoped `cookies` API) and sends HTTPS GraphQL requests **strictly from your browser straight to `https://gql.twitch.tv/gql`**.
- **Zero external servers / zero tracking**: Check `manifest.json` (`host_permissions` only allows `*.twitch.tv` and `gql.twitch.tv`) and `src/gql.js` — no developer server exists, and your token never leaves your browser.
- **Can I look up another user's Watch Streaks?**  
  **No.** Twitch's backend enforces `self`-scoped authorization on `watchStreakMilestone`, `communityPoints`, and `subscriptionBenefit`. Your token can **only** read your own streaks.
- **Read-only & ToS-conscious**: No automated watching, no fake heartbeats, no auto-claiming bots. See [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md) for the full audit breakdown.

---

## ❓ FAQ & Troubleshooting

<details>
<summary><b>1. Does it work on Microsoft Edge, Brave, Opera, or Arc?</b></summary>

**Yes! 100% supported.** Any Chromium-based desktop browser supports Manifest V3 extensions:
- Edge: open `edge://extensions/` → turn on **Developer mode** (left sidebar) → **Load unpacked**.
- Brave / Opera / Arc / Vivaldi: open `chrome://extensions/` → **Developer mode** → **Load unpacked**.
</details>

<details>
<summary><b>2. Can I view this dashboard on my phone if my PC is turned off or on a different network?</b></summary>

- **Viewing the dashboard itself on mobile**: Because this is a **desktop Chromium extension**, it cannot run inside the official iOS/Android Twitch App (iOS does not support Chrome extensions; some Android users can load unpacked extensions on browsers like Kiwi Browser or Mises Browser, though desktop is the primary experience).
- **Syncing mobile watch progress**: **You do NOT need your PC turned on or on the same Wi-Fi!** When you watch a stream or rescue a streak with a clip on the Twitch Mobile App (5G / away from home), Twitch updates your streak on Twitch's servers. The moment you open your desktop browser later, the dashboard automatically syncs your updated streaks.
</details>

<details>
<summary><b>3. What if I always watch Twitch in Incognito / Private mode?</b></summary>

1. By default, browsers disable extensions in Incognito. Go to `chrome://extensions/` → **Details** → enable **Allow in Incognito**.
2. Because Incognito clears cookies & history once all private windows close, you must be **signed in to `twitch.tv`** inside the active session for the extension to read your session cookie, and Chrome history won't record Incognito visits (unfollowed channels will still be auto-captured while you visit them, or you can add them via **➕ Add Unfollowed**).
</details>

<details>
<summary><b>4. What if I have no Twitch cookies or no browser history (or declined History permission)?</b></summary>

- **No cookies (not logged in / cleared cookies)**: The extension cannot read your personal streaks until you log into `twitch.tv` in the same browser.
- **No history / declined optional `history` permission**: **All followed channels still scan 100% normally!** Only automatic discovery of *unfollowed* channels from past browsing history is skipped. Unfollowed channels can still be auto-captured when you open their tab, or pasted in bulk via **➕ Add Unfollowed**.
</details>

<details>
<summary><b>5. Troubleshooting: Streaks or Channel Points didn't show up?</b></summary>

- **Watch Streaks show `0` after a Twitch frontend update**: Twitch periodically rotates GraphQL persisted query hashes. Open any Twitch channel tab, click the **Channel Points** icon at the bottom of chat once (so our passive interceptor auto-learns the newest `RewardList` hash), then click **🔍 Full Scan** again.
- **Channel Points not visible**: Open **⚙️ Settings**, make sure **Show Channel Points Balance** is checked, click **Save Settings**, then click **🔄 Refresh**.
- **Check live logs**: Open **⚙️ Settings → Diagnostics** to inspect the latest GQL status and copy any message into a GitHub Issue.
</details>

---

## 📊 Usage & Download Metrics (Privacy-First)

To uphold our **Zero-Telemetry** promise, this extension intentionally embeds **zero analytics scripts**. Aggregate usage & downloads are tracked transparently via:
- **GitHub Releases** (`.zip` download counter badge above)
- **Chrome Web Store Developer Dashboard** (native Weekly Active Users & install metrics once published)

---

## 🤝 Contributing

PRs, issues, and feature ideas are very welcome! If this tool saved your Watch Streak, please drop a ⭐ **Star** so more Twitch viewers can find it!

## 📈 Star History

<a href="https://star-history.com/#wajason/twitch-streak-radar&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=wajason/twitch-streak-radar&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=wajason/twitch-streak-radar&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=wajason/twitch-streak-radar&type=Date" />
 </picture>
</a>

## 📄 License

[MIT License](LICENSE) · Independent community project, not affiliated with Twitch Interactive, Inc.
