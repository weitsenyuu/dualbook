# Design notes · 2026-12-30

- [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and the [Pages API](https://docs.github.com/en/rest/pages/pages) describe branch deployment. Serving only `docs/` keeps tests and development notes outside the web root. No custom CI, server or build dependencies.
- [MDN on disclosure controls](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details) informed the native keyboard-accessible disclosures. Charts and the order book use original SVG and HTML. No third-party code or artwork from the references is distributed.
- [Playwright](https://github.com/microsoft/playwright) (Apache-2.0) is an optional local test runner. It is not served to visitors.
- Performance figures are author-approved daily aggregates for matched sessions. Quotes, order diagrams and the fee example are illustrative. No individual trade records or production code are included.
- [W3C on use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) and [Observable Plot cell marks](https://observablehq.com/plot/marks/cell) informed the signed values and aligned calendar grids. Native HTML buttons and original SVG keep both maps accessible without external chart packages. No code or assets were copied.

## 2027-01-02, the gap

Looked at on a phone-sized screen for headline size, how a product fragment is cropped, and how colour is rationed. Nothing was copied from them.

- Product pages: [Family](https://family.co), [Linear](https://linear.app), [Mercury](https://mercury.com), [Ramp](https://ramp.com), [Stripe](https://stripe.com), [Raycast](https://www.raycast.com), [Copilot Money](https://www.copilot.money), [Cash App](https://cash.app), [Phantom](https://phantom.com), [Wise](https://wise.com), [Flighty](https://flighty.com), [Things](https://culturedcode.com/things/), [Amie](https://amie.so), [Teenage Engineering](https://teenage.engineering)
- Trading: [Robinhood](https://robinhood.com/us/en/) and [Legend](https://robinhood.com/us/en/legend/), [Public](https://public.com), [TradingView](https://www.tradingview.com), [Composer](https://www.composer.trade)
- Traditional Chinese type sizes: [Apple Taiwan](https://www.apple.com/tw/airpods-pro/)
- [Geist](https://github.com/vercel/geist-font) (SIL OFL 1.1), Latin subset from Fontsource. Licence text is in `docs/licenses.txt`.
