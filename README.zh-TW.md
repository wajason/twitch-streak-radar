<div align="center">

<img src="icons/icon128.png" alt="Twitch Streak Radar Logo" width="88" />

# 🔥 Twitch Streak Radar — 連續觀看戰情室

**別再讓辛辛苦苦累積 90 場的 Twitch 連續觀看紀錄莫名斷掉了！**  
*100% 本機執行、零追蹤、免掛機封號風險的跨頻道連續觀看儀表板，支援 24 小時急救倒數、忠誠點數資產統計、訂閱徽章與手機 App 自動同步。*

[**English**](README.md) | [**繁體中文**](README.zh-TW.md) | [**隱私權政策**](PRIVACY.md) | [**資安架構說明**](SECURITY.md)

[![GitHub Stars](https://img.shields.io/github/stars/wajason/twitch-streak-radar?style=for-the-badge&color=9147FF)](https://github.com/wajason/twitch-streak-radar/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/wajason/twitch-streak-radar?style=for-the-badge&color=6441A5)](https://github.com/wajason/twitch-streak-radar/network/members)
[![GitHub Downloads](https://img.shields.io/github/downloads/wajason/twitch-streak-radar/total?style=for-the-badge&color=00DB84)](https://github.com/wajason/twitch-streak-radar/releases)
[![Chrome 線上商店活躍用戶數](https://img.shields.io/chrome-web-store/users/gfohggklbhljhpmgcafgdhjfidacnnlb?style=for-the-badge&logo=googlechrome&logoColor=white&label=Chrome%20%E5%AE%89%E8%A3%9D%E4%BA%BA%E6%95%B8&color=4285F4)](https://chromewebstore.google.com/detail/twitch-streak-radar/gfohggklbhljhpmgcafgdhjfidacnnlb)
[![Edge 附加元件活躍用戶數](https://img.shields.io/badge/dynamic/json?style=for-the-badge&logo=microsoftedge&logoColor=white&color=0078D7&label=Edge%20%E5%AE%89%E8%A3%9D%E4%BA%BA%E6%95%B8&query=%24.activeInstallCount&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Ffdnakjjldhmpadjmholhkeilngfnjjhf)](https://microsoftedge.microsoft.com/addons/detail/twitch-streak-radar/fdnakjjldhmpadjmholhkeilngfnjjhf)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![Zero Telemetry](https://img.shields.io/badge/Zero%20Telemetry-100%25%20%E6%9C%AC%E6%A9%9F-00DB84?style=for-the-badge)](PRIVACY.md)

<br />

<img src="docs/preview-zh.png" alt="Twitch Streak Radar 儀表板示範預覽（範例資料）" width="100%" />

<sub>*上圖使用 Twitch 全球熱門實況主製作之示範畫面，不含任何個人真實帳號與追隨隱私。*</sub>

</div>

---

## 🎯 解決哪些痛點？

如果你同時追 50+ 台 Twitch 實況（甚至包含好幾週才開一次的主播），官方介面有三大痛點：
1. **沒有總覽儀表板**：完全不知道自己目前有幾台正在累積、各自累積到幾場。
2. **不知道本場到底算進去了沒**：無法一眼確認哪些開台中的頻道今天已經入帳、哪些還沒入帳。
3. **24 小時補救通知被洗掉**：中斷通知淹沒在數百則站內通知裡，滑到時早就超過 24 小時直接歸零。

---

## ✨ 核心功能

- **🔴 24 小時補救倒數 ＋ 一鍵急救**：精準抓取過期時間 `expiresAt` 即時倒數，剩餘 **6 小時 / 2 小時 / 30 分鐘** 推播桌面告警，附 **「✂️ 剪輯(5秒)」** 與 **「🎞️ VOD(5分)」** 一鍵直達按鈕。
- **🟠🟢 本場入帳狀態精準判讀**：直接比對伺服器 `achievementTimestamp >= stream.createdAt`，一眼分出「本場尚未入帳」與「本場已入帳 ✓」。
- **🔍 免手動輸入（自動涵蓋已追隨＋未追隨頻道）**：
  - 一鍵 **「全掃描」** 自動掃完所有已追隨頻道（含不定期開台主播），並可選用授權 Chrome 瀏覽紀錄自動挖掘未追隨頻道。
  - 逛到任何未追隨的 Twitch 直播間也會自動偵測收錄；僅用手機看過的未追隨台則可透過「➕ 補登未追隨」批次貼上一次搞定。
- **📱 手機 App 看台無縫同步**：所有進度皆與 Twitch 伺服器同步，在外用手機 5G 看台或看剪輯救回，回家打開儀表板自動更新。
- **🧩 模組化顯示開關（版面清爽不雜亂）**：可在 ⚙️ 設定中自由決定開關：
  - 💰 **忠誠點數餘額 & 全站總點數**（支援依點數高低排序）
  - ⭐ **訂閱徽章**（`T1 / T2 / T3 / Prime` ＋「⭐ 已訂閱」篩選分頁）
  - 📅 **追隨資歷**（顯示已追隨幾年／幾個月）
  - 🌐 **繁體中文 / English / 日本語 三語介面一鍵切換**（自動偵測瀏覽器語系）

---

## 🚀 安裝方式（Chrome / Edge / Brave / Arc / Opera 通用）

支援所有 **Chromium 核心桌面瀏覽器**：

### 方式一：官方擴充功能商店一鍵安裝（✅ 已正式上架！）
- **Chrome 線上應用程式商店**（適用 Chrome / Brave / Arc / Opera）：[前往安裝 Twitch Streak Radar](https://chromewebstore.google.com/detail/twitch-streak-radar/gfohggklbhljhpmgcafgdhjfidacnnlb)
- **Microsoft Edge 附加元件商店**：[前往安裝 Twitch Streak Radar](https://microsoftedge.microsoft.com/addons/detail/twitch-streak-radar/fdnakjjldhmpadjmholhkeilngfnjjhf)

### 方式二：手動載入未封裝項目（30 秒立即使用）
1. 下載或 Clone 本專案至本機資料夾：
   ```bash
   git clone https://github.com/wajason/twitch-streak-radar.git
   ```
2. 開啟擴充功能管理頁面：
   - **Chrome**：`chrome://extensions/`
   - **Microsoft Edge**：`edge://extensions/`
   - **Brave**：`brave://extensions/`
3. 開啟 **「開發人員模式」**。
4. 點擊 **「載入未封裝項目」**，選擇 `twitch-streak-radar` 資料夾。
5. 確認瀏覽器已登入 `twitch.tv`，點擊 🔥 圖示開啟側邊欄（看 50+ 台建議按 **「↗ 全螢幕」**），按 **「🔍 全掃描（含未追隨）」** 即可使用！

---

## 🔒 資安與隱私：資料是怎麼載入的？

1. **我沒輸入 Twitch 帳號密碼，資料怎麼抓到的？安全嗎？**
   本插件透過瀏覽器 `cookies` API（權限嚴格限定在 `*.twitch.tv`），在本機讀取你已登入的 `auth-token` Cookie，**直接由你的電腦連線至 Twitch 官方端點 `https://gql.twitch.tv/gql`**。
2. **完全零中繼伺服器（Zero Backend）**：
   `manifest.json` 的 `host_permissions` 只允許 `twitch.tv` 與 `gql.twitch.tv`，沒有任何開發者後端、資料庫或分析追蹤碼；你的 Token 與名單永遠不會外流。所有程式碼均無混淆，歡迎直接檢視 [PRIVACY.md](PRIVACY.md) 與 [SECURITY.md](SECURITY.md)。
3. **我能用這個查詢其他人的連續觀看紀錄嗎？**
   **不行。** Twitch 伺服器的 `watchStreakMilestone`、`communityPoints`、`subscriptionBenefit` 全部綁定在當前登入者（`self`）權限內，你的 Token **只能查到你自己的紀錄**，無法窺探任何其他觀眾。
4. **純唯讀、不做自動掛機**：不送假觀看封包、不自動點寶箱、不自動發訊息，僅做儀表板狀態讀取與提醒。

---

## ❓ 常見問題與疑難排解（FAQ）

<details>
<summary><b>1. 用 Microsoft Edge、Brave、Opera 或 Arc 瀏覽器可以看嗎？</b></summary>

**完全可以！** 本專案採用標準 Manifest V3，所有 Chromium 核心桌面瀏覽器皆 100% 通用：
- **Edge**：網址列輸入 `edge://extensions/` → 開啟左側「開發人員模式」→ 點「載入解壓縮的擴充功能」選擇資料夾即可。
- **Brave / Opera / Arc / Vivaldi**：前往 `chrome://extensions/` 依相同步驟載入。
</details>

<details>
<summary><b>2. 如果我只用手機，沒開電腦也沒連同一個 Wi-Fi，可以在手機上看這個儀表板嗎？</b></summary>

- **在手機上「打開儀表板」**：本工具為 **桌面瀏覽器擴充功能**，無法直接嵌進 iOS / Android 的官方 Twitch App 內（iOS 系統不開放瀏覽器安裝 Chrome 擴充功能；Android 進階用戶雖可透過 Kiwi Browser / Mises Browser 嘗試載入，但仍以電腦瀏覽器體驗最完整）。
- **手機看台的「紀錄同步」**：**完全不需要開著電腦，也不需要連同一個網路！** 你在外面用手機 5G 看實況或看剪輯救回連續觀看，進度會直接寫入 Twitch 官方伺服器；等你回家打開電腦瀏覽器，儀表板就會自動同步成最新場數與已入帳狀態。
</details>

<details>
<summary><b>3. 我平常都用「無痕模式（Incognito）」看 Twitch 可以嗎？</b></summary>

1. 瀏覽器預設不會在無痕模式啟用擴充功能：請到 `chrome://extensions/` → 本擴充功能的 **「詳細資料」** → 開啟 **「允許在無痕模式中執行」**。
2. 須注意無痕視窗全部關閉後會自動清除 Cookie 與瀏覽紀錄：因此必須在**已登入 Twitch 的視窗**才能讀取資料，且無痕瀏覽不會留下 Chrome History（未追隨的台只能在你打開直播間當下自動收錄，或改用「➕ 補登未追隨」手動貼上）。
</details>

<details>
<summary><b>4. 如果沒有 Cookies 或沒有瀏覽紀錄（History）怎麼辦？</b></summary>

- **沒有 Cookies（未登入或已清除 Cookie）**：因為需要你的 Twitch 登入態才能向伺服器查詢你本人的紀錄，請先在瀏覽器登入 `twitch.tv` 再點擊掃描。
- **沒有 History（或拒絕授權選用的 `history` 權限）**：**完全不影響全部已追隨頻道的掃描！** 只有「自動從歷史紀錄挖掘未追隨頻道」這項會略過；未追隨頻道仍可在你實際打開直播間時自動收錄，或用右上角 **「➕ 補登未追隨」** 批次貼上帳號／網址。
</details>

<details>
<summary><b>5. 疑難排解：掃描後看不到連續場數或忠誠點數？</b></summary>

- **連續觀看場數沒出現**：可能是 Twitch 剛輪換了內部的 GraphQL Query Hash。請在任意 Twitch 直播間點開右下角「忠誠點數面板」一次，讓被動攔截器自動學習最新 Hash，再回儀表板按 **「🔍 全掃描」** 即可。
- **沒看到忠誠點數餘額**：點右上角 ⚙️ 確認已勾選 **「💰 顯示忠誠點數餘額 & 全站總點數」** → 按「儲存設定」→ 再按一次 **「🔄 快速刷新」**。
- **版本更新後異常**：請到 `chrome://extensions/` 按本擴充功能的 **「🔄 重新載入」** 按鈕，並可打開 ⚙️「連線診斷」查看詳細日誌回報 Issue。
</details>

## 📈 Star History

<a href="https://star-history.com/#wajason/twitch-streak-radar&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=wajason/twitch-streak-radar&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=wajason/twitch-streak-radar&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=wajason/twitch-streak-radar&type=Date" />
 </picture>
</a>

---

## 📄 授權條款

採用 [MIT License](LICENSE) 開源釋出。如果你覺得這個工具救了你的連續觀看紀錄，歡迎點一顆 ⭐ **Star** 讓更多 Twitch 觀眾看到！
