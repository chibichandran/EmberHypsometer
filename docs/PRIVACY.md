# Ember Hypsometer — Privacy Notice

## 1. Local-First Data Storage

**Ember Hypsometer** runs entirely inside your web browser as a client-side application with no dedicated backend server or external account system.

All progression, profile, analytics, and preference data is stored strictly on your device using browser `localStorage`:

| Storage Key | Purpose | Contents |
| :--- | :--- | :--- |
| `ember_hypsometer_save_v1` | Campaign & Profile Persistence (`schemaVersion: 5`) | Active/completed levels, objective progress, thermal/airflow/gear/barometric/hypsometer states, customizable player display name, lifetime statistics, 50-run gameplay history, personal records, scientific journal entries, and unlocked achievements. |
| `ember_hypsometer_settings_v1` | Audio & Presentation Preferences (`schemaVersion: 3`) | Master, music, ambient, and SFX volume levels, mute state, graphics quality preset (`low`, `medium`, `high`), reduced-motion toggle, and cinematic intro playback preferences. |

## 2. Network Behaviour & Telemetry

- **No Accounts Required**: You do not sign in, register, or submit an email address or password.
- **No Application Tracking**: The game contains no third-party analytics SDKs, telemetry beacons, crash-reporting uploads, or advertising trackers.
- **No Save Transmission**: Saved gameplay records, customizable profile names, and exported CSV reports remain solely on your device unless you manually share an exported file.
- **Font Requests**: When loading from `index.html`, the browser requests Google Fonts stylesheets (`Cinzel`, `Plus Jakarta Sans`, `JetBrains Mono`) from `fonts.googleapis.com` / `fonts.gstatic.com`. Standard HTTP request headers apply to those font requests unless blocked by browser settings or offline mode.

## 3. Player-Initiated Exports

- From the **Performance Analytics** and **Achievement Gallery** interfaces, you may manually trigger **CSV downloads** (Gameplay History, Scientific Experiments, Achievements, Personal Records).
- Exports are generated locally in memory via browser `Blob` URLs (`URL.createObjectURL`), sanitized against spreadsheet formula injection, and saved directly to your device's Downloads folder.
- **Print-Friendly Views**: The **Performance Summary** and **Final Scientific Report** use standard browser `@media print` stylesheets without uploading document contents to any service.

## 4. Storage Lifecycle & Portability Limitations

- **Clearing Browser Data**: Clearing site data or `localStorage` in your browser removes all saved Ember Hypsometer progress, player profiles, analytics history, and audio/graphics settings. Using the **New Game** confirmation flow or explicit data reset options in-game also replaces active save state as requested.
- **Origin & Browser Isolation**: Because `localStorage` is scoped by browser origin (`scheme + host + port`), saves created during local development (for example `http://localhost:3000/`) will not transfer automatically to a hosted deployment URL, a different browser, or a separate device.
- **Tamper Scope**: Client-side schema and consistency checks guard against accidental file corruption and future save mismatches, not intentional manual editing through browser developer tools.

## 5. Static Hosting Provider Infrastructure

When Ember Hypsometer is served from a static web host such as GitHub Pages, the hosting provider processes standard network connection metadata (such as IP address and HTTP access logs) outside the control of the application code and subject to the hosting platform's own privacy policies.
