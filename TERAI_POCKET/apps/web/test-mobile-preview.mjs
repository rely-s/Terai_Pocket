import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1100, height: 960 },
  });
  page.on("pageerror", (e) => {
    console.error(e);
    process.exitCode = 1;
  });
  page.on("requestfailed", (request) =>
    console.log(request.url(), request.failure()),
  );
  await page.goto("http://127.0.0.1:4173/preview.html");
  const phone = page.frameLocator("iframe");
  await phone
    .locator("flt-semantics-placeholder")
    .evaluate((node) => node.click(), undefined, { timeout: 20000 });
  const start = phone.getByText("Mulai demo", { exact: true }).first();
  await start.waitFor();
  await page.waitForTimeout(1100);
  const bounds = await start.boundingBox();
  console.log(bounds);
  await page.screenshot({ path: "../mobile/entry.png" });
  await page.mouse.click(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2,
  );
  await page.waitForTimeout(1400);
  console.log(
    page.frames()[1].url(),
    await phone.locator("flt-semantics").count(),
  );
  await page
    .locator("iframe")
    .screenshot({ path: "../mobile/preview-browser.png" });
  assert(page.frames()[1].url().includes("demo"));
  for (const width of [320, 430, 390]) {
    await page.locator("select").selectOption(String(width));
    await page.waitForTimeout(500);
    assert.equal(
      await page.locator("iframe").evaluate((el) => el.clientWidth),
      width,
    );
  }
  await page
    .locator("iframe")
    .screenshot({ path: "../mobile/preview-browser.png" });
  console.log("Flutter web demo opened and resized");
  const frame = await page.locator("iframe").boundingBox();
  const home = await page.locator("iframe").screenshot();
  await page.mouse.move(frame.x + 190, frame.y + 480);
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(950);
  const activity = await page.locator("iframe").screenshot();
  assert(!activity.equals(home), "The mobile dashboard should scroll");
} finally {
  await browser.close();
}
