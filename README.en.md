# Salary Calculator · User Guide (Android App + iOS Web Version)

**Language:** [简体中文](README.md) | **English**

A small tool for tracking your monthly salary, calculating social insurance, housing fund and income tax, year-end bonus, overtime and leave.
**All data stays on your own device** — no sign-up, no login, and nothing is uploaded to any server.

## Screenshots

<table>
  <tr>
    <td align="center"><img src="screenshots/home.png" width="260" alt="Home · Salary & Weather"><br>Home · Salary &amp; Weather</td>
    <td align="center"><img src="screenshots/month-summary.png" width="260" alt="Monthly Summary · Savings Goal"><br>Monthly Summary · Savings Goal</td>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/other-income.png" width="260" alt="Multiple Other Incomes"><br>Multiple Other Incomes</td>
    <td align="center"><img src="screenshots/year-report.png" width="260" alt="Annual Report · Trends & Breakdown"><br>Annual Report · Trends &amp; Breakdown</td>
  </tr>
</table>

## Privacy

- **A use notice appears on first install**: This app has no cloud service and is completely free. If any channel charges you or pressures you to pay, do not pay and request a refund promptly.
- **Ledger data stays on your device**: Salary, social insurance, year-end bonus, backups and other data are stored locally on your device (in private app storage on Android; in browser local storage on the iOS web version). No sign-up or login is needed, and nothing is synced to the cloud.
- **Network access is used only for these purposes**: fetching weather (your location coordinates or manually selected city are sent to weather/geocoding services), checking for updates (visiting the GitHub release page), and sending content you fill in when you voluntarily submit feature requests or feedback. These requests never include your salary or other ledger data.
- **You control your data**: Uninstalling the app, clearing browser data or switching devices will erase local data. Please use "Backup" regularly to export a copy; backup files are saved only to the location you choose.

---

## 1. iOS Web Version (no install — open and use)

**URL: <https://wf6604.github.io/salary-web/>** (Safari on iPhone / iPad gives the best experience; Android phones and computers can also open it in a browser)

### Best way to use it

- **iPhone / iPad**: Open the URL above in Safari → tap "Share" at the bottom → "Add to Home Screen". After that, **always open it from the Home Screen icon** (Safari tabs and the Home Screen icon keep separate data).
- **Android phones**: Open it in Chrome / Edge / the system browser → choose "Add to Home screen" or "Install app" from the menu.
- On a computer, just open it in your browser.

### Highlights

- No installation and automatic updates: when a new version is available, a "🔄 A new version is available, tap to refresh" banner appears at the top of the page.
- Works offline after the first visit (the page is cached on your device).
- Data is stored in browser local storage: **do not use incognito/private mode, and do not clear browser data**. Back up before switching browsers or phones (see "Data Backup" below).

---

## 2. Android App

### Download & install

- Latest APK: [Salary-1.0.17.apk](https://wf6604.github.io/salary-web/app/Salary-1.0.17.apk)
- Other versions: <https://github.com/wf6604/salary-web/tree/main/app> (pick the `Salary-<version>.apk` with the highest version number)
- Tap the downloaded file to install. If the system asks to "allow installation from unknown apps", follow the prompt (only needed the first time).
- On first launch you can set a lock-screen password and fingerprint/face unlock; if you prefer not to use a password, tap "Skip password and continue". You can turn the password off or set it again anytime in "🔒 Privacy settings".

### Main features

- **Monthly salary**: Enter gross salary, social insurance & housing fund, overtime (by hour/day), leave deductions, meal allowance/performance pay, other income, etc., and the app automatically calculates cumulative income tax and take-home pay.
  - In "⚙️ Social insurance settings" you can adjust social insurance/housing fund bases and rates, and save multiple "parameter presets".
  - "🍚 Pay packages" lets you save different meal allowance/performance combinations and switch with one tap.
- **Multiple other incomes**: Expand "Other income" under income items to add multiple after-tax incomes such as part-time or side gigs. They count only toward total disposable income and do not affect cumulative salary withholding or income tax; they are included in the monthly summary, annual report, CSV export and backups.
- **Savings goal**: Set a monthly savings goal in Settings, and the monthly summary shows your progress.
- **Year-end bonus**: Supports separate taxation and compares it with combining it into comprehensive income.
- **Annual report**: Yearly totals for income, income tax and social insurance & housing fund, plus a simulation of annual reconciliation tax due/refund.
- **Payslip reconciliation**: Enter gross pay, social insurance & housing fund (employee portion), income tax, other deductions and the actual amount paid from your payslip, and the app automatically compares them with its own calculation. If they do not match, use "Calibrate from payslip": enter monthly special additional deductions (as withheld on your payslip) and social insurance/housing fund details, then save with one tap / back-calculate contribution bases / correct this month's income tax so both this month and next month are more accurate.
- **Month-by-month records**: Switch months left and right, view overtime and leave in the calendar; data is saved automatically on your device.
- **Weather card**: On first launch the app asks for location permission and shows your city, weather, and cold/UV/allergy/clothing indices.
  - Location is cached for 6 hours; tap ↻ at the top-right of the weather card to locate again.
  - If you do not want to use location or deny permission, no problem: tap the **city name** on the weather card to manually pick a common city or search for one; you can tap "Use current location" in that dialog anytime to switch back.
- **Appearance**: Light / dark / follow system, etc.
- **Privacy**: Fingerprint/face unlock and screenshot protection (recent-apps thumbnails are blurred).
- **Quick access**: Home Screen widgets and long-press app icon shortcuts (overtime, leave, annual report, etc.).
- **Data backup**: See below.

---

## 3. Data Backup & Switching Phones

Data exists only on your device — **uninstalling the app or clearing browser data erases it**, so make regular backups a habit.

- **Export file**: Tap "Backup" to export a JSON file (in the app it can be saved to the "Downloads" folder; on the iOS web version it uses browser download).
- **Backup text (fallback)**: Settings → "💾 Backup fallback" → "📋 Copy backup text", then paste it into Notes / WeChat Favorites to keep (mainly for the web / iOS version; hidden in the Android app).
- **Restore**: On a new device tap "Restore data" and choose the backup file, or open "💾 Backup fallback" and tap "📥 Paste backup text" to restore.
- iOS web version and Android app data are separate; import the backup on both sides to keep them in sync.

---

## 4. Updates

- **Android App**: Checks for updates automatically on launch; you can also check manually in "Settings → 🔄 About & updates → Check for updates". Tap "Update now" to download and verify the APK, then the system installer appears — install over the old version and **your data will not be lost**.
  - If "allow installation from unknown apps" was not enabled before, the first update jumps to system settings; enable it, come back and tap "Update now" again.
- **iOS Web Version**: Updates automatically; when a "🔄 A new version is available, tap to refresh" banner appears at the top while opening the page, just tap it.

---

## 5. Bug Reports & Feature Requests

You can also report publicly on GitHub Issues: <https://github.com/wf6604/salary-web/issues> (a GitHub account is required; it is public, so do not paste salary details or other private information).

For a faster entry point, the **bottom of the Settings panel** in both the app and the iOS version has:

### 🐞 Report a bug

1. Tap "🐞 Report a bug" and describe what happened (the more specific, the better — e.g. which button you tapped, what you expected, and what actually happened).

### 💡 Feature request

Tap "💡 I want a feature", tick a candidate feature or write down your idea; the developer will see it after you submit.

---

## 6. FAQ

**Q: My iOS web version data suddenly disappeared?**
A: Common causes: using incognito mode, clearing browser data, opening it in a different browser, or on iPhone opening it from a Safari tab instead of the Home Screen icon. Data lives only in local browser storage — use a fixed entry point and back up regularly.

**Q: Can I still use the weather after denying location access?**
A: Yes. It will show "Using manual city"; tap the city name on the weather card to pick a common city or search for one. You can also tap "Use current location" anytime to re-enable location.

**Q: The APK downloaded during an update is still an old version?**
A: The update-manifest cache issue was fixed in 1.0.9. If an older app still reports an old version, open <https://wf6604.github.io/salary-web/> in a browser to see the latest download options, or simply install the latest APK over it.

**Q: The app says "App not installed"?**
A: Make sure you downloaded the APK linked in this guide and that the old version has not been re-signed by another channel (cases that require uninstalling first are very rare — remember to back up before uninstalling).

**Q: What calculation rules are used?**
A: By default it uses Shenzhen social insurance & housing fund rates and cumulative-withholding income tax; year-end bonus supports separate taxation. If local policies differ, adjust bases and rates in "⚙️ Social insurance settings".

---

## Feedback Email

None for now
