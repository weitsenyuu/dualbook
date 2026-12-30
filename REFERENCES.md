# Design notes · 2026-12-30

- [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and the [Pages API](https://docs.github.com/en/rest/pages/pages) describe branch deployment. Serving only `docs/` keeps tests and development notes outside the web root. No custom CI, server or build dependencies.
- [MDN on disclosure controls](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details) informed the native keyboard-accessible disclosures. Charts and the order book use original SVG and HTML. No third-party code or artwork from the references is distributed.
- [Playwright](https://github.com/microsoft/playwright) (Apache-2.0) is an optional local test runner. It is not served to visitors.
- Performance figures are author-approved daily aggregates for matched sessions. Quotes, scenarios, costs and the separate eight-day fee example are illustrative. No individual trade records or production code are included.
