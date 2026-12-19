import { chromium, test, expect } from "@playwright/test";
import { cp, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

test("native action popup needle responds to wheel and settles", async ({}, info) => {
  const ext = info.outputPath("speed");
  await cp(path.resolve("dist"), ext, { recursive: true });
  const manifest = path.join(ext, "manifest.json");
  const config = JSON.parse(await readFile(manifest, "utf8"));
  config.host_permissions = ["https://example.org/*"];
  await writeFile(manifest, JSON.stringify(config));
  // Observe the actual final needle rotation in this disposable fixture only.
  const popup = path.join(ext, "popup.js");
  await writeFile(
    popup,
    `
 let angle=0;
 const rotate=CanvasRenderingContext2D.prototype.rotate;
 CanvasRenderingContext2D.prototype.rotate=function(a){angle=a;return rotate.call(this,a)};
 chrome.runtime.onMessage.addListener((msg,_,reply)=>{
   if(msg.op==="probe")reply({angle,reading:document.getElementById("distance").textContent,status:document.getElementById("status").textContent});
 });
 ` + (await readFile(popup, "utf8")),
  );
  const ctx = await chromium.launchPersistentContext("", {
    channel: "chromium",
    executablePath: process.env.SCROLL_BROWSER,
    headless: true,
    args: ["--disable-extensions-except=" + ext, "--load-extension=" + ext],
  });
  try {
    const worker =
      ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent("serviceworker"));
    const page = ctx.pages()[0];
    await expect
      .poll(() =>
        worker.evaluate(
          async () =>
            (await chrome.scripting.getRegisteredContentScripts()).length,
        ),
      )
      .toBe(1);
    await page.route("https://example.org/**", (r) =>
      r.fulfill({
        contentType: "text/html",
        body: '<!doctype html><body style="height:100000px">scroll',
      }),
    );
    await page.goto("https://example.org/");
    await page.waitForTimeout(500);
    await worker.evaluate(() => chrome.action.openPopup());
    const probe = () =>
      worker.evaluate(() => chrome.runtime.sendMessage({ op: "probe" }));
    await page.waitForTimeout(3000);
    const resting = await probe();
    console.log(
      "idle",
      resting,
      "page focus",
      await page.evaluate(() => document.hasFocus()),
    );
    expect(resting.angle).toBeCloseTo((150 * Math.PI) / 180, 2);
    await page.mouse.move(120, 320);
    for (let i = 0; i < 9; i++) {
      await page.mouse.wheel(0, 260);
      await page.waitForTimeout(55);
    }
    const moving = await probe();
    console.log("scroll", moving, "offset", await page.evaluate(() => scrollY));
    expect(moving.angle).toBeGreaterThan(resting.angle + 0.1);
    await expect
      .poll(async () => (await probe()).angle)
      .toBeCloseTo(resting.angle, 2);
    await expect.poll(async () => (await probe()).reading).toBe("0.61 m");
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    for (let i = 0; i < 8; i++) {
      await page.mouse.wheel(0, -120);
      await page.waitForTimeout(55);
    }
    expect((await probe()).angle).toBeGreaterThan(resting.angle + 0.1);
    await expect.poll(async () => (await probe()).reading).toBe("0.87 m");
  } finally {
    await ctx.close();
  }
});
