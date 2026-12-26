import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
const b = await chromium.launch();
try {
  const ctx = await b.newContext(),
    p = await ctx.newPage();
  const base = process.env.URL || "http://127.0.0.1:3001/";
  p.on("pageerror", (e) => {
    console.log(e.message);
    process.exitCode = 1;
  });
  await p.goto(base);
  await p.waitForTimeout(900);
  const hero = p.locator(".hero").first();
  await hero.hover({ position: { x: 42, y: 48 } });
  await p.waitForFunction(
    () => document.querySelector(".hero[data-lit]") !== null,
  );
  await p.waitForTimeout(180);
  assert.notEqual(
    await hero.evaluate((el) => getComputedStyle(el).transform),
    "none",
  );
  await p.mouse.move(1, 1);
  assert.equal(await hero.locator(".scenePlay").count(), 0);
  await p.waitForTimeout(750);
  const distances = await hero
    .locator(".landscape > *")
    .evaluateAll((nodes) =>
      nodes.map((el) => parseFloat(getComputedStyle(el).translate)),
    );
  assert(
    distances[0] < 0 &&
      distances[1] < 0 &&
      distances[2] > 0 &&
      distances[3] < distances[0],
  );

  await p.mouse.move(1, 1);
  await p.evaluate(() => window.scrollTo(0, 180));
  await p.waitForFunction(
    () =>
      parseFloat(
        getComputedStyle(document.querySelector(".hero")).getPropertyValue(
          "--sky",
        ),
      ) > 0,
  );
  const speeds = await hero.evaluate((el) =>
    ["--sky", "--hills"].map((name) =>
      parseFloat(getComputedStyle(el).getPropertyValue(name)),
    ),
  );
  assert(speeds[0] >= 50 && speeds[1] > 0);
  await p.waitForTimeout(450);
  const scene = await hero.evaluate((el) => [
    getComputedStyle(el.querySelector(".sun")).transform,
    getComputedStyle(el.querySelector(".foothills")).transform,
  ]);
  assert.notEqual(scene[0], scene[1]);
  assert.notEqual(scene[0], "none");
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p.waitForFunction(
    () =>
      document
        .getAnimations()
        .some(
          (a) =>
            a.effect?.target?.matches(".card,progress") &&
            a.effect.getKeyframes().some((k) => k.translate?.includes("36px")),
        ),
    null,
    { timeout: 4000 },
  );
  await p.waitForTimeout(900);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForFunction(
    () =>
      document
        .getAnimations()
        .some(
          (a) =>
            a.effect?.target?.matches(".card") &&
            a.effect.getKeyframes().some((k) => k.translate?.includes("-22px")),
        ),
    null,
    { timeout: 4000 },
  );
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.locator('[data-motion="off"]').waitFor();
  assert.equal(
    await hero
      .locator(".sun")
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await p.evaluate(() => window.scrollTo(0, 0));
  assert.equal(
    await hero.evaluate(
      (el) => getComputedStyle(el.querySelector(".sun")).transform,
    ),
    "none",
  );
  await hero.hover();
  assert.equal(
    await hero.evaluate((el) => getComputedStyle(el).transform),
    "none",
  );
  await p.goto(base + "#pocket");
  assert.equal(
    await p
      .locator(".featureView")
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await p.goto(base + "?motion=on#ringkasan");
  await p.locator('[data-motion="on"] .sun').waitFor();
  await p.waitForTimeout(1100);
  const shot = async () => hero.screenshot({ animations: "allow" });
  const before = await shot();
  await p.waitForTimeout(1300);
  const after = await shot();
  assert(
    !after.equals(before),
    "Artwork must visibly move even without interaction when explicitly enabled",
  );
  await p.reload();
  await p.locator('[data-motion="on"] .sun').waitFor();
  await p.goto(base + "#pengaturan");
  const motion = p.getByRole("combobox", { name: /Animasi dan paralaks/ });
  await motion.selectOption("Nonaktif");
  await p.locator('[data-motion="off"]').waitFor();
  await motion.selectOption("Ikuti perangkat");
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.locator('[data-motion="on"]').waitFor();
  await p.mouse.move(1, 1);
  for (const width of [1440, 1024, 900, 820, 701, 390, 320]) {
    await p.setViewportSize({ width, height: 900 });
    for (const path of [
      "ringkasan",
      "ai",
      "manual",
      "transaksi",
      "pocket",
      "anggaran",
      "target",
      "simulasi",
      "laporan",
      "pengaturan",
      "beranda",
      "fitur",
      "harga",
      "masuk",
      "daftar",
      "mulai",
    ]) {
      await p.goto(base + "#" + path);
      await p.waitForTimeout(120);
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      ) {
        console.log("overflow", width, path);
        process.exitCode = 1;
      }
      if (path === "ringkasan" && [1440, 820, 390, 320].includes(width)) {
        await p.waitForTimeout(920);
        await p.screenshot({
          path: "preview-" + width + ".png",
          fullPage: true,
        });
        await p
          .getByText("Rp80.000", { exact: false })
          .first()
          .waitFor({ timeout: 3000 });
      }
      if (width === 1440 && ["ringkasan", "ai", "beranda"].includes(path)) {
        await p.waitForTimeout(900);
        const a = await new AxeBuilder({ page: p }).analyze();
        if (a.violations.length) process.exitCode = 1;
        for (const v of a.violations)
          console.log(path, v.id, v.nodes[0].target);
      }
    }
  }
  p.setDefaultTimeout(3000);
  const click = async (name) =>
    p.getByRole("button", { name, exact: true }).click();
  await p.goto(base + "#simulasi");
  await p.getByText(/Rp55.000/).waitFor();
  await click("100 rb");
  await p.getByText(/Rp70.000/).waitFor();
  await p.getByRole("slider").press("ArrowRight");
  await p.getByText(/Rp69.000/).waitFor();
  await p.goto(base + "#ringkasan");
  await p.locator(".line").first().click();
  await p.getByRole("dialog").waitFor();
  await p.keyboard.press("Escape");
  await p.locator(".legendRow").filter({ hasText: "Makanan" }).click();
  await p.getByRole("searchbox").waitFor();
  assert.equal(await p.locator(".line").count(), 4);
  await p.getByRole("combobox", { name: /Kategori/ }).selectOption("Semua");
  await p.goto(base + "#ai");
  const ask = async (text, expected) => {
    const field = p.getByLabel("Pesan untuk Terai");
    await field.fill(text);
    await field.press("Enter");
    await p.getByRole("log").getByText(expected).last().waitFor();
    assert.equal(await p.locator("fieldset").count(), 0);
  };
  await ask("Halo Terai!", /Halo, Rani! Aku bisa/);
  await ask(
    "Berapa sisa uang saya sekarang?",
    /Saldo saat ditanya Rp1.800.000/,
  );
  await ask("Berapa pengeluaran makanan bulan ini?", /Rp275.000/);
  await ask("Berapa pemasukan saya?", /Rp2.000.000/);
  await ask("Hari ini boleh belanja berapa?", /Rp80.000/);
  await ask("tadi beli kopi", /Berapa nominalnya/);
  await p.getByLabel("Pesan untuk Terai").fill("lima belas ribu tunai");
  await click("Kirim");
  assert.equal(await p.getByLabel("Nominal (Rp)").inputValue(), "15000");
  await click("Batal");
  await click("Cek saldo");
  await p
    .getByText(/Saldo saat ditanya Rp1.800.000/)
    .last()
    .waitFor();
  await p.evaluate(() => {
    window.SpeechRecognition = class {
      processLocally = false;
      static async available() {
        return "available";
      }
      start() {
        if (!this.processLocally || this.lang !== "id-ID") throw Error();
        this.onresult({ results: [[{ transcript: "Makan Rp25.000 tunai" }]] });
      }
      abort() {}
    };
  });
  await click("Dikte Bahasa Indonesia");
  const message = p.getByLabel("Pesan untuk Terai");
  assert.equal(await message.inputValue(), "Makan Rp25.000 tunai");
  assert.equal(await p.locator("fieldset").count(), 0);
  await message.press("Enter");
  await p.getByLabel("Nominal (Rp)").waitFor();
  assert.equal(await p.getByLabel("Nominal (Rp)").inputValue(), "25000");
  await click("Batal");
  await p.evaluate(() => {
    window.SpeechRecognition = class {};
  });
  await click("Dikte Bahasa Indonesia");
  await p.getByText(/Dikte lokal Bahasa Indonesia belum/).waitFor();
  await click("Contoh transaksi");
  assert.equal(await p.locator("fieldset").count(), 2);
  await click("Batal");
  await p.goto(base + "#ringkasan");
  await p.getByText("Rp1.800.000").first().waitFor();
  await click("Sembunyikan saldo");
  assert(!(await p.getByText("Rp1.800.000").count()));
  await click("Tampilkan saldo");
  await p.goto(base + "#ai");
  await click("Contoh transaksi");
  await p.getByLabel("Nominal (Rp)").first().fill("20000");
  await click("Konfirmasi & simpan");
  await p.getByText(/2 transaksi demo/).waitFor();
  await p
    .getByLabel("Pesan untuk Terai")
    .fill("makan dua puluh lima ribu tunai");
  await click("Kirim");
  assert.equal(await p.getByLabel("Nominal (Rp)").inputValue(), "25000");
  await click("Batal");
  await p.goto(base + "#transaksi");
  await p.getByRole("searchbox").fill("bensin");
  assert.equal(await p.locator(".line").count(), 2);
  await p.goto(base + "#ringkasan");
  await p.getByText("Rp1.750.000").first().waitFor();
  await p.goto(base + "#pengaturan");
  await p.getByLabel("Kondisi demo").selectOption("Offline");
  await p.goto(base + "#manual");
  await p.getByLabel("Nama", { exact: true }).fill("Parkir");
  await p.getByLabel("Nominal (Rp)").fill("2000");
  await click("Konfirmasi & simpan");
  await p.getByText(/Gagal menyimpan/).waitFor();
  await click("Pulihkan");
  await click("Konfirmasi & simpan");
  await p.locator(".line").getByText("Parkir").waitFor();
  await p.goto(base + "#ai");
  await click("Pengeluaran");
  await p.getByText(/1–25 Des 2026 · Rp1.302.000/).waitFor();
  console.log("flows passed");
} finally {
  await b.close();
}
