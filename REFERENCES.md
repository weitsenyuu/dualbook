# Design notes · 2026-12-30

- [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and the [Pages API](https://docs.github.com/en/rest/pages/pages) describe branch deployment. Serving only `docs/` keeps tests and development notes outside the web root. No custom CI, server or build dependencies.
- [MDN on disclosure controls](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details) informed the native keyboard-accessible disclosures. Charts and the order book use original SVG and HTML. No third-party code or artwork from the references is distributed.
- [Playwright](https://github.com/microsoft/playwright) (Apache-2.0) is an optional local test runner. It is not served to visitors.
- Performance figures are author-approved daily aggregates for matched sessions. Quotes, order diagrams and the fee example are illustrative. No individual trade records or production code are included.
- [W3C on use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) and [Observable Plot cell marks](https://observablehq.com/plot/marks/cell) informed the signed values and aligned calendar grids. Native HTML buttons and original SVG keep both maps accessible without external chart packages. No code or assets were copied.

## 2027-01-02, the cube

- [three.js](https://github.com/mrdoob/three.js) 0.188.0 (MIT) draws the blocks. `docs/three.min.js` is an esbuild bundle of only the classes `docs/scene.js` uses, served from this site.
- [Glow Sans](https://github.com/welai/glow-sans) 0.93 (SIL OFL 1.1), TC Compressed ExtraBold, subset to the words and figures shown. Licence texts are in `docs/licenses.txt`.
