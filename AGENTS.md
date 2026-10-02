<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Voltify architecture

- Voltify is a client-only PWA: localStorage stores meters, preferences, and receipts; the gateway module owns mock verification, payment latency, and token generation so a live aggregator can replace one boundary later.
- Offline app-shell support uses vite-plugin-pwa generateSW with a guarded registration wrapper; previews never register a service worker to avoid stale preview state.
