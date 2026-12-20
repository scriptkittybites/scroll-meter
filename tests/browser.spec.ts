import { test, expect, chromium, type BrowserContext } from "@playwright/test";
import path from "node:path";
import { mkdtemp, cp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
const executablePath = process.env.SCROLL_BROWSER;
test("unmodified build starts without host access or collectors", async ({}, info) => {
  const ext = path.resolve("dist");
  const ctx = await chromium.launchPersistentContext("", {
    channel: "chromium",
    executablePath,
    headless: true,
    args: ["--disable-extensions-except=" + ext, "--load-extension=" + ext],
  });
  try {
    const worker =
      ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent("serviceworker"));
    const popup = ctx.pages()[0];
    await popup.goto(
      "chrome-extension://" + new URL(worker.url()).host + "/popup.html",
    );
    await expect(popup.locator("#all")).toBeVisible();
    await expect(popup.locator("#distance")).toHaveText("0 m");
    for (const cmd of [
      { op: "clear" },
      { op: "clear", protocol: 999 },
      { op: "travel", protocol: 1 },
      { op: "unknown", protocol: 1 },
    ]) {
      expect(
        await popup.evaluate((c) => chrome.runtime.sendMessage(c), cmd),
      ).toEqual({ denied: true });
    }
    await expect(popup.locator("#pause")).toHaveText("Pause");
    await popup.emulateMedia({ reducedMotion: "reduce" });
    await popup.addInitScript(() => {
      const original = chrome.runtime.sendMessage.bind(chrome.runtime);
      Object.assign(chrome.runtime, {
        sendMessage: async (msg: { op: string }) => {
          const r = await original(msg);
          if (msg.op === "read" && r.state) r.state.px = (37.19 * 96) / 0.0254;
          return r;
        },
      });
    });
    await popup.reload();
    await popup.getByRole("button", { name: "Lifetime", exact: true }).click();
    await expect(popup.locator("#distance")).toHaveText("37.1 m");
    await popup.getByRole("button", { name: "Today", exact: true }).click();
    expect(
      await popup.evaluate(
        async () => (await chrome.permissions.getAll()).origins,
      ),
    ).toEqual([]);
    expect(
      await popup.evaluate(() =>
        chrome.scripting.getRegisteredContentScripts(),
      ),
    ).toEqual([]);
    await popup
      .locator("body")
      .screenshot({ path: info.outputPath("onboarding.png") });
  } finally {
    await ctx.close();
  }
});
test("local trail", async ({}, info) => {
  test.setTimeout(90000);
  const profile = await mkdtemp(path.join(tmpdir(), "meter-"));
  const ext = info.outputPath("fixture");
  await cp(path.resolve("dist"), ext, { recursive: true });
  const manifest = path.join(ext, "manifest.json");
  const config = JSON.parse(await readFile(manifest, "utf8"));
  config.host_permissions = ["https://example.org/*"];
  await writeFile(manifest, JSON.stringify(config));
  async function launch() {
    const context = await chromium.launchPersistentContext(profile, {
      channel: "chromium",
      executablePath,
      headless: true,
      viewport: { width: 900, height: 650 },
      args: ["--disable-extensions-except=" + ext, "--load-extension=" + ext],
    });
    context.on("weberror", (err) => console.log(err.error()));
    await context.route("https://example.org/**", (r) =>
      r.fulfill({
        contentType: "text/html",
        body: '<!doctype html><title>Secret title</title><style>body{height:6000000px}#box{position:fixed;overflow:auto;height:100px;width:100px}</style><div id="box"><div style="height:9999px">private string</div></div>',
      }),
    );
    return context;
  }
  let ctx: BrowserContext = await launch();
  try {
    const worker =
      ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent("serviceworker"));
    const url =
      new URL(worker.url()).origin.replace(
        "null",
        "chrome-extension://" + new URL(worker.url()).host,
      ) + "/popup.html";
    const popup = ctx.pages()[0];
    await popup.goto(url);
    await expect(popup.locator("#distance")).toHaveText("0 m");
    await popup.locator("body").screenshot({ path: "test-results/trail.png" });
    await expect(popup.locator("#revoke")).toBeVisible({ timeout: 4000 });
    await popup.click("#settings");
    await expect(popup.locator("#milestone-form")).toBeHidden();
    await expect(popup.getByRole("button", { name: /^Remove / })).toHaveCount(
      0,
    );
    await expect(popup.locator(".milestone-pill")).toHaveText([
      "100 m",
      "1 km",
      "5 km",
      "10 km",
      "25 km",
      "50 km",
      "100 km",
    ]);
    await popup.click("#edit-milestones");
    await expect(popup.locator("#edit-milestones")).toHaveText("Done");
    await expect(popup.locator("#milestone-form")).toBeVisible();
    await expect(popup.locator("#restore")).toBeDisabled();
    await popup.getByRole("button", { name: "Edit 5 km" }).click();
    await popup.getByLabel("Edit 5 km").fill("6000");
    await popup.getByRole("button", { name: "Save", exact: true }).click();
    await expect(popup.locator(".target-value-btn")).toHaveText([
      "100 m ✎",
      "1 km ✎",
      "6 km ✎",
      "10 km ✎",
      "25 km ✎",
      "50 km ✎",
      "100 km ✎",
    ]);
    await popup.getByRole("button", { name: "Remove 10 km" }).click();
    await expect(popup.locator(".target-value-btn")).toHaveText([
      "100 m ✎",
      "1 km ✎",
      "6 km ✎",
      "25 km ✎",
      "50 km ✎",
      "100 km ✎",
    ]);
    await expect(popup.locator("#restore")).toBeEnabled();
    await popup.click("#restore");
    await expect(popup.locator(".target-value-btn")).toHaveText([
      "100 m ✎",
      "1 km ✎",
      "5 km ✎",
      "6 km ✎",
      "10 km ✎",
      "25 km ✎",
      "50 km ✎",
      "100 km ✎",
    ]);
    await expect(popup.locator("#restore")).toBeDisabled();
    await popup.getByRole("button", { name: "Remove 6 km" }).click();
    await popup.fill("#target", "1");
    await popup.click("form button");
    await popup.click("#edit-milestones");
    await expect(popup.locator("#edit-milestones")).toHaveText("Edit");
    await expect(popup.getByRole("button", { name: /^Remove / })).toHaveCount(
      0,
    );
    await expect(popup.locator(".milestone-pill")).toHaveText([
      "1 m",
      "100 m",
      "1 km",
      "5 km",
      "10 km",
      "25 km",
      "50 km",
      "100 km",
    ]);
    await popup.click("#settings");
    const page = await ctx.newPage();
    await page.goto("https://example.org/private");
    await page.bringToFront();
    await page.waitForTimeout(400);
    const scroll = async (y: number) => {
      await page.evaluate((n) => scrollTo(0, n), y);
      await page.waitForTimeout(90);
    };
    const overlay = page.locator('[inert][aria-hidden="true"]');
    await scroll(10000);
    await expect(overlay).toHaveCount(1);
    await expect(overlay).toHaveCSS("pointer-events", "none");
    const inspector = await ctx.newCDPSession(page);
    const tree = await inspector.send("DOM.getDocument", {
      depth: -1,
      pierce: true,
    });
    expect(JSON.stringify(tree)).toContain("Congratulations!");
    const textNodes = (node: typeof tree.root): string =>
      node.nodeValue +
      [...(node.children ?? []), ...(node.shadowRoots ?? [])]
        .map(textNodes)
        .join("");
    expect(textNodes(tree.root)).toContain("You’ve scrolled 1 meter in total.");
    await page.waitForTimeout(1450);
    await page.screenshot({ path: info.outputPath("celebration.png") });
    expect(
      await overlay.evaluate(
        (host) => host.shadowRoot === null && host.textContent === "",
      ),
    ).toBe(true);
    await inspector.detach();
    await page.waitForTimeout(2050);
    await expect(overlay).toHaveCount(1);
    await expect(overlay).toHaveCount(0, { timeout: 3000 });
    await expect(popup.locator("#distance")).toHaveText("2.64 m");
    await scroll(5000);
    for (const y of [200, 700]) {
      await page.locator("#box").evaluate((b, n) => (b.scrollTop = n), y);
      await page.waitForTimeout(100);
    }
    await expect(popup.locator("#distance")).toHaveText("4.1 m");
    const data = await popup.evaluate(async () => {
      const db = await new Promise<IDBDatabase>((resolve) => {
        const req = indexedDB.open("trail");
        req.onsuccess = () => resolve(req.result);
      });
      const tx = db.transaction(["totals", "receipts"]);
      const records = await Promise.all(
        ["totals", "receipts"].flatMap((name) => {
          const store = tx.objectStore(name);
          return [store.getAll(), store.getAllKeys()].map(
            (req) =>
              new Promise(
                (resolve) => (req.onsuccess = () => resolve(req.result)),
              ),
          );
        }),
      );
      db.close();
      return JSON.stringify(records);
    });
    expect(data).not.toMatch(/example\.org|private|Secret title/);
    expect(data).toContain('"px":15500');
    await popup.bringToFront();
    for (const title of ["7 days", "30 days", "Lifetime", "Today"]) {
      await popup.getByRole("button", { name: title, exact: true }).click();
      await expect(popup.locator("#distance")).toHaveText("4.1 m");
    }
    await popup.click("#pause");
    await expect(popup.locator("#pause")).toHaveText("Resume");
    await page.bringToFront();
    await scroll(20000);
    await page.waitForTimeout(1100);
    await expect(popup.locator("#distance")).toHaveText("4.1 m");
    await popup.bringToFront();
    await popup.click("#pause");
    await expect(popup.locator("#pause")).toHaveText("Pause");
    await page.bringToFront();
    await page.waitForTimeout(300);
    await scroll(4000000);
    await expect(popup.locator("#count")).toContainText("3");
    await expect(overlay).toHaveCount(0);
    await popup.bringToFront();
    await popup.locator("body").screenshot({ path: "test-results/meadow.png" });
    await popup.click("#settings");
    await popup.click("#preview");
    await expect(popup.locator("[inert]")).toHaveCount(1);
    await popup.emulateMedia({ reducedMotion: "reduce" });
    await expect(popup.locator("[inert]")).toHaveCount(0);
    await expect(popup.locator("#preview")).toBeDisabled();
    await popup.click("#imperial");
    await expect(popup.locator("#distance")).toContainText("mi");
    await expect(popup.locator("#target")).toHaveAttribute(
      "placeholder",
      "Miles",
    );
    await ctx.close();
    ctx = await launch();
    const restored = ctx.pages()[0];
    await restored.goto(url);
    await expect(restored.locator("#count")).toContainText("3");
    await expect(restored.locator("#distance")).toContainText("mi");
    await restored.click("#settings");
    await restored.click("#metric");
    await expect(restored.locator("#distance")).toContainText("km");
    await expect(restored.locator("#count")).toContainText("3");
    restored.on("dialog", (d) => d.accept());
    await restored.click("#clear");
    await expect(restored.locator("#pause")).toHaveText("Resume");
    await expect(restored.locator("#distance")).toHaveText("0 m");
  } finally {
    await ctx.close();
  }
});
