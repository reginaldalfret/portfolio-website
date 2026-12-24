import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PREVIEW_URL || "http://localhost:4175";
const SHOT_DIR = "C:/Users/ASUS/.gemini/antigravity/brain/c5e60207-6166-497a-abbb-dba7bb4eaf65";

const APP_ROUTES = [
  "/",
  "/about",
  "/lab",
  "/projects/301-super-ai-agents",
  "/projects/ai-crop-recommendation",
  "/projects/tor-unveil",
];

const STACK_ROUTES = [
  "/stacks/nuxt",
  "/stacks/django",
  "/stacks/springboot",
  "/stacks/laravel",
  "/stacks/rails",
  "/stacks/angular",
  "/stacks/blazor",
  "/stacks/buffalo",
  "/stacks/leptos",
  "/stacks/jaspr",
  "/stacks/vapor",
];

async function run() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  let browser;
  try {
    browser = await chromium.launch({ channel: "msedge", headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }

  const report = {
    base: BASE,
    appRoutes: [],
    stackRoutes: [],
    themeToggleOk: false,
    filterOk: false,
    prSearchOk: false,
    labStacksFound: 0,
    viewports: [],
    screenshots: [],
  };

  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // 1. Desktop Dark screenshot + checks
  const homeErrors = [];
  page.on("pageerror", (e) => homeErrors.push(e.message));
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForTimeout(900);
  const darkShot = path.join(SHOT_DIR, "redesign_desktop_dark.png");
  await page.screenshot({ path: darkShot, fullPage: false });
  report.screenshots.push(darkShot);

  // 2. Test Theme Toggle -> Light mode screenshot
  const toggle = page.locator('button[aria-label*="Switch to"], button[aria-label*="theme" i]').first();
  if ((await toggle.count()) > 0) {
    await toggle.click();
    await page.waitForTimeout(450);
    const hasLight = await page.evaluate(() => document.documentElement.classList.contains("light"));
    const stored = await page.evaluate(() => localStorage.getItem("ra-workstation-theme"));
    report.themeToggleOk = hasLight && stored === "light";
    const lightShot = path.join(SHOT_DIR, "redesign_desktop_light.png");
    await page.screenshot({ path: lightShot, fullPage: false });
    report.screenshots.push(lightShot);
    // Toggle back to dark
    await toggle.click();
    await page.waitForTimeout(300);
  }

  // 3. Test project filter
  const aiAgentsBtn = page.getByRole("button", { name: "AI Agents" }).first();
  if ((await aiAgentsBtn.count()) > 0) {
    await aiAgentsBtn.click();
    await page.waitForTimeout(200);
    const countFiltered = await page.locator("#projects article").count();
    await page.getByRole("button", { name: "All" }).first().click();
    await page.waitForTimeout(200);
    const countAll = await page.locator("#projects article").count();
    report.filterOk = countFiltered === 1 && countAll === 3;
  }

  // 4. Test Open Source search + empty state
  const search = page.locator('#open-source input[type="search"]').first();
  if ((await search.count()) > 0) {
    await search.fill("xyznonexistentrepo999");
    await page.waitForTimeout(200);
    const emptyVisible = await page.locator("#open-source").innerText();
    await search.fill("");
    report.prSearchOk = emptyVisible.includes("No matching merged pull requests");
  }

  // 5. All App Router routes
  for (const r of APP_ROUTES) {
    const errs = [];
    const onErr = (e) => errs.push(e.message);
    page.on("pageerror", onErr);
    const res = await page.goto(BASE + r, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(350);
    const status = res?.status() ?? 0;
    const h1 = await page.locator("h1").first().textContent().catch(() => "");
    report.appRoutes.push({ route: r, status, h1: (h1 || "").trim(), pageErrors: errs });
    page.off("pageerror", onErr);
    if (r === "/lab") {
      const text = await page.evaluate(() => document.body.innerText);
      report.labStacksFound = [
        "Next.js", "Nuxt", "Django", "Spring Boot", "Laravel", "Rails",
        "Angular", "Blazor", "Buffalo", "Leptos", "Jaspr", "Vapor",
      ].filter((s) => text.includes(s)).length;
      const labShot = path.join(SHOT_DIR, "redesign_lab_dark.png");
      await page.screenshot({ path: labShot, fullPage: false });
      report.screenshots.push(labShot);
    }
  }

  // 6. All 11 /stacks/* routes (verify 200 + zero page errors)
  for (const s of STACK_ROUTES) {
    const errs = [];
    const onErr = (e) => errs.push(e.message);
    page.on("pageerror", onErr);
    const res = await page.goto(BASE + s, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(200);
    report.stackRoutes.push({ route: s, status: res?.status() ?? 0, pageErrors: errs });
    page.off("pageerror", onErr);
  }
  await ctx.close();

  // 7. Tablet & Mobile viewports + screenshots
  for (const vp of [
    { name: "tablet", width: 768, height: 1024, shot: "redesign_tablet_dark.png" },
    { name: "mobile", width: 390, height: 844, shot: "redesign_mobile_dark.png" },
    { name: "desktop", width: 1440, height: 900, shot: null },
  ]) {
    const c = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const p = await c.newPage();
    await p.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 30000 });
    await p.waitForTimeout(600);
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    report.viewports.push({ name: vp.name, width: vp.width, height: vp.height, horizontalOverflow: overflow });
    if (vp.shot) {
      const sp = path.join(SHOT_DIR, vp.shot);
      await p.screenshot({ path: sp, fullPage: false });
      report.screenshots.push(sp);
    }
    await c.close();
  }

  await browser.close();

  const outPath = path.resolve("docs/redesign/playwright-redesign-results.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + "\n");

  console.log("APP ROUTES OK:", report.appRoutes.every((r) => r.status === 200 && r.pageErrors.length === 0));
  console.log("STACK ROUTES OK:", report.stackRoutes.every((r) => r.status === 200 && r.pageErrors.length === 0));
  console.log("THEME TOGGLE OK:", report.themeToggleOk);
  console.log("PROJECT FILTER OK:", report.filterOk);
  console.log("PR SEARCH OK:", report.prSearchOk);
  console.log("LAB STACKS:", report.labStacksFound, "/ 12");
  console.log("VIEWPORTS:", JSON.stringify(report.viewports));
  console.log("SCREENSHOTS:", JSON.stringify(report.screenshots));
  if (
    !report.appRoutes.every((r) => r.status === 200 && r.pageErrors.length === 0) ||
    !report.stackRoutes.every((r) => r.status === 200 && r.pageErrors.length === 0) ||
    !report.themeToggleOk ||
    !report.filterOk ||
    !report.prSearchOk
  ) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
