# Security Policy & Architecture Audit

## 1. Threat Model & How Data Flows

```text
[Your Chrome Browser]
  ├── Reads local `auth-token` cookie (twitch.tv only)
  ├── Sends HTTPS POST strictly to https://gql.twitch.tv/gql
  └── Stores parsed streak metadata in local chrome.storage.local

[Third-Party / Developer Servers]
  └── NONE (0 external domains in host_permissions)
```

### Frequently Asked Security Questions

1. **Why didn't I have to enter my Twitch username or password?**  
   Because you are already signed in to `twitch.tv` in Chrome. The extension uses Chrome's `cookies` API scoped solely to `*.twitch.tv` (`host_permissions`) to attach your existing `auth-token` header directly to `https://gql.twitch.tv/gql` — the exact same endpoint Twitch's own website uses.

2. **Can this extension (or anyone using it) look up other users' Watch Streaks?**  
   **No.** Twitch's GraphQL `watchStreakMilestone`, `communityPoints`, and `subscriptionBenefit` fields are bound strictly to the authenticated `self` context on Twitch's backend. A token can **only** read the logged-in owner's own streaks and cannot inspect any other viewer.

3. **Can my account be banned for using this?**  
   Unlike automated channel-point miners or headless viewbots, Twitch Streak Radar is **strictly read-only**:
   - It never sends fake watch heartbeats, chat messages, or automated claim mutations.
   - All batch queries are gently rate-limited (10–15 channels per batch with delays).
   - However, because `gql.twitch.tv` is Twitch's internal frontend API (not the public Helix API), Twitch may change internal schemas at any time.

4. **How can I audit the code myself?**  
   This repository intentionally uses **zero minification, zero obfuscation, and zero external dependencies**. You can verify in 10 seconds that `fetch(` is called **only** against `https://gql.twitch.tv/gql` in `src/gql.js`.

## 2. Reporting a Vulnerability

If you discover a security issue (such as XSS in dashboard rendering or overly broad permissions), please open a private Security Advisory on GitHub instead of posting publicly.
