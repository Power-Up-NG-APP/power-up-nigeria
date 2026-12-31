# Power Up Nigeria

Here is a complete blueprint and build sequence for Voltify, tailored to the Nigerian market, your ₦80,000 scope, and the Pope Technologies baseline.

---

Tech & Platform Note

Lovable builds responsive mobile web applications and installable Progressive Web Apps (PWAs) rather than native Kotlin/Java Android code. Built with a mobile-first layout, touch targets, and a persistent bottom navigation bar, it looks and behaves like an Android app when pinned to the home screen. We will keep to pure client-side storage (IndexedDB and LocalStorage) so it runs fully in the browser without requiring Lovable Cloud.

---

Branding & Visual Language

* Palette: Deep obsidian/charcoal background (`#0A0F1D` and `#131B2E`) with a vibrant amber/electric yellow accent (`#F59E0B` / `#FACC15`) and electric green status indicators (`#10B981`).
* Tone: Clean, utilitarian, and high-trust. Meter recharge requires immediate clarity, so balances, tokens, and errors use bold, high-contrast typography.
* Pope Technologies Touchpoints: "Engineered by Pope Technologies" tag in the drawer/settings footer, receipt watermarks, and splash screen.
* Monetization Slot: Native-styled sponsor card on the dashboard and banner slot on the transaction confirmation screen.

---

Nigerian DisCo & Utility Coverage

The app handles both Prepaid (STS 20-digit token generation) and Postpaid (bill reconciliation) across all 11 licensed Nigerian electricity distribution companies:
* Ikeja Electric (IKEDC)
* Eko Electricity (EKEDC)
* Abuja Electricity (AEDC)
* Ibadan Electricity (IBEDC)
* Enugu Electricity (EEDC)
* Port Harcourt Electricity (PHED)
* Kano Electricity (KEDCO)
* Kaduna Electricity (KAEDCO)
* Jos Electricity (JEDC)
* Benin Electricity (BEDC)
* Yola Electricity (YEDC)

---

Practical AI Capabilities ("Voltify AI")

Instead of a generic chatbot, Voltify includes three high-utility features tailored to Nigerian power conditions:

1. Token Diagnostics & KCT Assistant:
   Users frequently encounter meter error codes (e.g., `Reject`, `Error 02`, `Old/Tamper`, or unapplied Key Change Tokens after tariff updates). The AI troubleshooter lets users select their meter brand (Conlog, Hexing, MOJEC, Chint, Landis+Gyr) or describe the error to receive instant, step-by-step resolution steps.
2. Burn-Rate & Unit Depletion Estimator:
   Estimates how many kilowatt-hours (kWh) a purchase will yield based on the user's DisCo feeder band (Band A: 20+ hrs at premium tariff, down to Band E) and forecasts how long the token will last based on household appliance profiles (e.g., 1.5hp inverter AC, deep freezer, lighting).
3. Smart Top-Up Advisory:
   Alerts the user on optimal recharge thresholds to avoid mid-night outages and advises on debt-recovery deductions for meters carrying migration arrears.

---

Screen-by-Screen Architecture

1. Home / Dashboard
* Quick-action bar: "Buy Electricity", "Verify Meter", "Token History".
* Quick-recharge card for saved meters (e.g., "Home - IKEDC", "Shop - EKEDC", "Mom's Place - AEDC").
* Sponsor banner placement (responsive interstitial card).
* Live feed: Recent token purchases with one-tap copy for 20-digit codes.
* Quick DisCo status widget: Feeder/grid announcements or known downtime.

2. Electricity Purchase Flow
* Step 1: DisCo & Meter Input:
  * DisCo selector with logo chips.
  * Account type toggle (Prepaid STS vs Postpaid).
  * 11 or 13-digit meter/account number input with auto-formatting.
  * Instant name verification lookup (retrieves customer name, address, and tariff band).
* Step 2: Amount & Power Calculation:
  * Preset chips (₦2,000, ₦5,000, ₦10,000, ₦20,000, Custom).
  * Real-time breakdown: Gross amount, VAT (7.5%), DisCo service charge, estimated kWh units allocated.
* Step 3: Payment Simulation:
  * Mock payment methods: Debit Card (Paystack/Flutterwave UI preview), USSD, Bank Transfer, and In-App Wallet balance.
* Step 4: Token Delivery & Receipt:
  * Large, formatted 20-digit STS token (e.g., `4521 - 8902 - 1145 - 6720 - 9912`) with a prominent "Copy Token" button.
  * Step-by-step keypad instructions for punching the token into common CIU (Customer Interface Units).
  * Shareable receipt exportable as PDF/image or direct WhatsApp share.

3. Saved Meters & Multi-Property Manager
* Saved list with custom nicknames, last recharged date, and average monthly spend.
* Low-unit warning threshold settings.

4. Voltify AI Hub
* Interactive token error assistant with quick-tap error chips.
* Appliance power calculator: sliders for fridge, TV, AC, pumping machine to estimate weekly kWh usage.
* Band tariff guide showing current NERC-approved rates across DisCos.

5. History & Offline Receipts
* Full transaction ledger with status tags (Successful, Pending, Failed).
* Cached offline storage: users can view and copy previous tokens even during network downtime or blackout situations.
* Filter by meter, DisCo, or date range.

6. Settings & Attribution
* Ad preferences and privacy toggle.
* App cache and offline data management.
* Prominent card: "Built by Pope Technologies" with contact links, version info, and developer attribution.

---

Technical Baseline (No Cloud Required)

* UI Layer: TanStack Start / React with Tailwind CSS, Lucide icons, and shadcn components.
* Persistence: `localStorage` and `IndexedDB` for saving meter profiles, recent transactions, generated tokens, and app preferences.
* Mock Gateway Layer: A dedicated service file with realistic network latency (1.5s delay) that simulates meter verification lookups and generates standard Luhn-compliant 20-digit tokens. When Pope Technologies is ready to plug in a live aggregator (like BuyPower, VTpass, or Baxi), swapping the mock service for live endpoints requires changing only one file.
 Bottom Navigation: Fixed 4-tab bar: Home, Recharge, Voltify AI, Receipts*.

---

Suggested Build Sequence

When you are ready to spend credits and build, we can execute this in 3 clean iterations:

1. Phase 1: Foundation & Design System
   * Dark theme with yellow accents, mobile shell with bottom navigation, and Pope Technologies attribution.
   * Dashboard, DisCo directory, and ad banner placeholder cards.
2. Phase 2: Purchase Engine & Token Generation
   * Meter validation flow, prepaid/postpaid switcher, unit calculator with VAT/tariff calculations, and 20-digit token receipt screen with copy/share actions.
   * Local storage integration for offline history and saved meters.
3. Phase 3: Voltify AI & Polish
   * Appliance consumption estimator, CIU error troubleshooter, PWA offline caching manifest, and final mobile layout review.

Let me know if you want to tweak any feature or adjust the DisCo handling before we kick off Phase 1. I'll look up the current list of Nigerian electricity distribution companies, including recent licensing updates and state-level unbundlings.

Here is the updated, concrete plan for Voltify incorporating your technical requirements, design standards, and the verified Nigerian utility landscape.

---

Important Technical Clarification: APK vs PWA

Lovable builds modern full-stack web applications and Progressive Web Apps (PWAs). A web build cannot compile a binary Android `.apk` file directly inside the code repository.

Here is the clean, production-grade approach that meets your requirement:
1. PWA & Android Native Feel: We configure the web app with a complete web app manifest (`manifest.json`), service worker for offline asset/data caching, Android theme-color meta tags, system safe-area insets, and Material 3-style touch interactions.
2. iOS Custom Install Prompt: We add an iOS-specific onboarding banner/modal that detects Safari on iOS and shows step-by-step visual instructions ("Tap the Share button ⎋, then select 'Add to Home Screen' ⊞").
3. Android APK Bridge: In the codebase, we will include a dedicated download/developer section with a pre-configured configuration file and build script (e.g., Bubblewrap / Trusted Web Activity configuration) that Pope Technologies can run in one command through Android Studio or CLI to output a native `.apk` pointing to your hosted URL.

---

Verified Nigerian DisCos (All 12 Providers)

According to official NERC licensing data, Nigeria currently has 12 active distribution companies [[3](https://nairametrics.com/2026/08/02/meet-the-12-ceos-running-nigerias-electricity-distribution-companies-in-2026/#:~:text=Since%20the%20sector%E2%80%99s%20privatization%20in,challenges), [4](https://worldwebnewspapers.com/2025/10/08/discos-meet-ceos-of-nigerias-12-electricity-distribution-companies/#:~:text=Since%20the%20privatization%20of%20electricity,total%20of%2012%20in%20Nigeria)]:

1. IKEDC – Ikeja Electric (Lagos Mainland)
2. EKEDC – Eko Electricity Distribution (Lagos Island, Lekki, Epe)
3. AEDC – Abuja Electricity Distribution (FCT, Niger, Kogi, Nasarawa)
4. IBEDC – Ibadan Electricity Distribution (Oyo, Ogun, Osun, Kwara)
5. EEDC – Enugu Electricity Distribution (Enugu, Imo, Ebonyi, Anambra)
6. PHED – Port Harcourt Electricity Distribution (Rivers, Bayelsa, Cross River, Akwa Ibom)
7. KEDCO – Kano Electricity Distribution (Kano, Katsina, Jigawa)
8. KAEDCO – Kaduna Electricity Distribution (Kaduna, Kebbi, Sokoto, Zamfara)
9. JEDC – Jos Electricity Distribution (Plateau, Bauchi, Benue, Gombe)
10. BEDC – Benin Electricity Distribution (Edo, Delta, Ondo, Ekiti)
11. YEDC – Yola Electricity Distribution (Adamawa, Borno, Taraba, Yobe)
12. Aba Power (Geometric Power) – Nigeria's first integrated private utility covering the 9 local government areas of the Aba ring-fenced ring [[3](https://nairametrics.com/2026/08/02/meet-the-12-ceos-running-nigerias-electricity-distribution-companies-in-2026/#:~:text=Ugochukwu%20Opiegbe%20is%20the%20managing,industrial%20city%20of%20Aba)].

Both Prepaid (STS Token) and Postpaid (Bill Reconciliation & Arrears Settlement) flows will be implemented for all 12 providers.

---

Design System & Visual Direction

To avoid a generic template look, Voltify will use:
* Palette: Ultra-dark carbon background (`#0B0E14`), deep slate container cards (`#141923`), with high-voltage electric amber (`#F59E0B` / `#FBBF24`) as the primary glow accent, complemented by crisp mint green (`#10B981`) for confirmed transactions and token chips.
* Typography: Syne or Plus Jakarta Sans for punchy, modern headers paired with JetBrains Mono for 20-digit STS tokens, meter digits, and kWh counters.
* Custom SVG Icons: Handcrafted custom vector icons for each power category (Lightning strike, CIU meter pad, high-voltage transformer, appliance icons, Band A-E badges, and Pope Technologies seal).
* Dynamic Cards: Glassmorphic depth with subtle radial gradients, interactive card flip animations between meter entry and customer verification details, and tactile button feedback.

---

Extended Feature Breakdown

1. Core Payments (Prepaid & Postpaid)
* Prepaid Flow: Instant 11/13-digit meter validation, customer name lookup, feeder band indicator (e.g. Band A: ₦206/kWh), breakdown of VAT (7.5%) and DisCo charges, simulated card/USSD/transfer checkout, and display of a 20-digit STS token with one-touch clipboard copy and share sheet.
* Postpaid Flow: Account number lookup, retrieval of outstanding billing balance / previous bill arrears, minimum payment threshold, and generation of a stamped digital clearance receipt with DisCo reconciliation reference numbers.

2. Voltify AI Hub
* CIU Error Diagnostician: Interactive meter fault decoder covering common keypad errors (`Reject`, `Error 02`, `Tamper lock`, `Key Change Token (KCT)` entry steps for Conlog, Hexing, MOJEC, Chint, and Landis+Gyr meters).
* Power & Tariff Calculator: Select your DisCo, feeder band, and appliances (e.g. inverter AC, pumping machine, deep freezer) to estimate monthly consumption in kWh and cost in Naira.

3. Native & Offline Engine
* Offline Vault: Uses IndexedDB and LocalStorage so all generated tokens, receipts, and saved meters remain accessible even without an active internet connection.
* iOS Install Trigger: Smart bottom sheet prompt displaying Safari "Add to Home Screen" instructions.
* Pope Technologies Attribution: Sleek footer badge on settings, watermarked digital receipts, and developer info modal.
* Ad Banner Space: Native sponsor card on the dashboard and interstitial ad placeholder on transaction completion.

---

When you're ready to proceed and spend credits, let me know and I will start building the project.Build a high-end, mobile-first web app and Progressive Web App called "Voltify" — an electricity bill payment and STS token purchase application built specifically for the Nigerian utility market. 

Attribution requirement: prominently feature "Engineered by Pope Technologies" in the app header/footer, on digital receipts, and inside the settings screen.
Target platform: Mobile web app designed with an Android native feel (Material 3 depth, haptic-style button press animations, safe-area padding, and a persistent fixed bottom navigation bar). Basic offline support is required so users can view previously purchased tokens, meter lists, and receipts without an internet connection. No Lovable Cloud backend — use IndexedDB and localStorage for 100% client-side persistence and a mock gateway service for instant, realistic simulations.

1. BRANDING, TYPOGRAPHY & DESIGN SYSTEM
- Theme: Ultra-dark mode aesthetic. Background in deep obsidian (#0A0F1D) and surface cards in charcoal slate (#131B2E) with high-voltage electric amber/gold accents (#F59E0B / #FACC15) and electric mint green (#10B981) for success/token chips.
- Typography: Plus Jakarta Sans for clean, punchy headings and JetBrains Mono for 20-digit STS tokens, meter numbers, and kWh readouts.
- Custom Vector Icons: Include bespoke, custom-crafted inline SVG icons for: Electric Bolt, CIU Keypad, Power Transformer, Feeder Band Badge, Meter Box, Receipt Shield, and the Pope Technologies crest. Avoid generic stock icon sets.
- Dynamic UI Cards: Neumorphic/glassmorphic card containers with subtle radial amber glows, interactive flip/reveal cards for meter verification details, and smooth tab transitions.

2. NIGERIAN DISCO COVERAGE (ALL 12 PROVIDERS)
Support all 12 licensed Nigerian electricity distribution companies with custom logos, short codes, and state coverage:
1. IKEDC (Ikeja Electric - Lagos Mainland)
2. EKEDC (Eko Electricity - Lagos Island & Lekki)
3. AEDC (Abuja Electricity - FCT, Niger, Kogi, Nasarawa)
4. IBEDC (Ibadan Electricity - Oyo, Ogun, Osun, Kwara)
5. EEDC (Enugu Electricity - Enugu, Imo, Ebonyi, Anambra)
6. PHED (Port Harcourt Electricity - Rivers, Bayelsa, Cross River, Akwa Ibom)
7. KEDCO (Kano Electricity - Kano, Katsina, Jigawa)
8. KAEDCO (Kaduna Electricity - Kaduna, Kebbi, Sokoto, Zamfara)
9. JEDC (Jos Electricity - Plateau, Bauchi, Benue, Gombe)
10. BEDC (Benin Electricity - Edo, Delta, Ondo, Ekiti)
11. YEDC (Yola Electricity - Adamawa, Borno, Taraba, Yobe)
12. Aba Power / Geometric Power (Abia State 9 LGAs ring-fence)

3. CORE PURCHASE & PAYMENT FLOW
Dual Payment Modes:
- PREPAID (STS Token): 11 or 13-digit meter number input with auto-formatting, instant customer lookup simulation (returns realistic customer name, feeder band e.g. Band A @ ₦206/kWh, and property address), quick amount chips (₦2,000, ₦5,000, ₦10,000, ₦20,000), real-time VAT (7.5%) and DisCo service fee calculation, simulated payment options (Card, USSD, Bank Transfer), and instant generation of a formatted 20-digit STS token (e.g., 4521 - 8902 - 1145 - 6720 - 9912). Provide a 1-tap "Copy Token" button, CIU keypad punch-in instructions, and a receipt exportable to WhatsApp or image download.
- POSTPAID (Bill Payment): Account number validation, simulated outstanding billing balance and past arrears lookup, flexible settlement amount input, and digital stamped clearance receipt.
- Saved Meters: Multi-property manager to save and label meters (e.g., "Home - IKEDC", "Shop - EKEDC", "Parent's Flat - AEDC") with quick 1-tap re-order.

4. VOLTIFY AI SUITE
- CIU Error Diagnostician: An interactive troubleshooting wizard where users select their meter brand (Conlog, Hexing, MOJEC, Chint, Landis+Gyr) and report error codes (Reject, Error 02, Tamper Lock, Low Battery, Key Change Token / KCT requirement after tariff revisions) to receive instant, step-by-step button sequences to fix the issue.
- Appliance Burn-Rate & Tariff Calculator: Interactive sliders for household appliances (Inverter AC, deep freezer, pumping machine, LED lighting, TV) and DisCo feeder band selection (Band A to E) to calculate estimated kWh usage and forecast how many days a ₦5,000 or ₦10,000 top-up will last.

5. PWA, IOS INSTALL & ANDROID BRIDGE
- Full PWA configuration with manifest.json, theme color meta tags, and service worker caching for offline access to token history and receipts.
- iOS-Only Custom Install Prompt: A dedicated, styled bottom sheet that detects Safari on iOS and shows step-by-step visual guidance to install ("Tap Share ⎋ -> Add to Home Screen ⊞").
- Android APK Bridge: Include a dedicated Developer / APK Bridge section in the settings with a pre-configured Bubblewrap/TWA (Trusted Web Activity) manifest file and instructions so Pope Technologies can compile a native Android APK in one CLI command.

6. MONETIZATION & BOTTOM NAVIGATION
- Native sponsor cards on the dashboard and banner placeholder slots on transaction success screens for future ad monetization.
- Fixed 5-tab bottom navigation bar: Home, Recharge, Voltify AI, Receipts, Settings.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6a27fa66-02fa-4968-ac7a-8fd5647454b3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
