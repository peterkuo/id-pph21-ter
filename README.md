# ID PPh 21 TER Tax Calc (`id-pph21-ter`)

**Live App**: https://peterkuo.github.io/id-pph21-ter/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator for Indonesia's PPh 21 monthly **Tarif Efektif Rata-rata (TER)** and **December Pasal 17 annual reconciliation** (`ID` region only).

> **Disclaimer**: For local estimation reference only — not official tax, legal, or financial advice. Calculations use Indonesia PP No. 58/2023, PMK No. 168/2023 (TER Category A/B/C tables), PMK No. 101/PMK.010/2016 (PTKP TK/0 to K/3), and UU No. 7/2021 HPP (Pasal 17 progressive rates) for 2025–2026. Confirm final tax slips (*Bukti Potong 1721-A1*) with your HR or tax advisor.

## Features

- **Monthly PPh 21 TER (Jan–Nov)**: Select any PTKP status (`TK/0`–`K/3`) to automatically map to **TER Category A, B, or C**, and compute exact monthly withholding and estimated take-home pay.
- **THR / Bonus Impact Simulator**: Enter annual THR or tap `1× Gross` to see how a single-month gross spike jumps your TER tier in the payout month and triggers a **December over-withholding** adjustment.
- **December Pasal 17 Reconciliation**: Full-year breakdown showing **Annual Gross**, **Biaya Jabatan** (5% capped at Rp 6,000,000/yr) + **Employee Pension / JHT+JP**, **PKP** (rounded down to the nearest Rp 1,000), **Annual Pasal 17 Tax**, and the exact December due or over-withheld balance.
- **TER Rate Ladder Chart**: Pure inline SVG step chart highlighting your current bracket, THR month jump, and exact Rupiah headroom before the next TER rate tier.
- **100% Local & Offline**: Zero external runtime CDN, zero server uploads. Preferences and inputs remain in your device's `localStorage`.
- **Languages**: Indonesian (`id`) and English (`en`) UI per `(A)`-class region-specific Beta policy (`ID`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/id-pph21-ter/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
