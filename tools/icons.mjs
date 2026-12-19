// Rasterize the amber Moto Halo toolbar gauge icon at the sizes Chrome requests.
import { chromium } from "playwright";
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const size of [16, 32, 48, 128]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(
      '<style>body{margin:0}</style><svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><rect fill="#12141a" width="32" height="32" rx="8"/><circle cx="16" cy="16" r="10.5" fill="none" stroke="#2a2e39" stroke-width="3"/><path d="M8.6 23.4A10.5 10.5 0 1 1 24.8 10.3" fill="none" stroke="#ff6b35" stroke-width="3" stroke-linecap="round"/><path d="M16 16L22.2 10.2" stroke="#fde68a" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="16" r="3" fill="#ff6b35"/></svg>',
    );
    await page.screenshot({
      path: "static/icon" + size + ".png",
      omitBackground: true,
    });
  }
} finally {
  await browser.close();
}
