import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WORKER_BASE = process.env.WORKER_URL || "http://localhost:4173";
const VERCEL_BASE = process.env.VERCEL_URL || "https://reginaldalfret.tech";
const REPORT_OUT = path.resolve("docs/cloudflare/playwright-qualification-results.json");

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

async function measureRoute(page, baseUrl, route) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  const onConsole = (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  };
  const onPageError = (err) => pageErrors.push(err.message);
  const onReqFailed = (req) => {
    const url = req.url();
    // Ignore third-party analytics/fonts errors in automated checks if blocked
    if (url.startsWith(baseUrl)) {
      failedRequests.push({ url, failure: req.failure()?.errorText || "failed" });
    }
  };

  page.on("console", onConsole);
  page.on("pageerror", onPageError);
  page.on("requestfailed", onReqFailed);

  const start = Date.now();
  const res = await page.goto(baseUrl + route, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForTimeout(400);
  const wallMs = Date.now() - start;

  const status = res?.status() ?? 0;
  const perf = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    const fcp = performance.getEntriesByName("first-contentful-paint")[0];
    const title = document.title;
    const desc = document.querySelector('meta[name="description"]')?.getAttribute("content") || "";
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "";
    const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute("content") || "";
    const twitterCard = document.querySelector('meta[name="twitter:card"]')?.getAttribute("content") || "";
    const jsonLdCount = document.querySelectorAll('script[type="application/ld+json"]').length;
    const h1 = document.querySelector("h1")?.textContent?.trim() || "";
    return {
      ttfbMs: nav ? Math.round(nav.responseStart - nav.requestStart) : null,
      dclMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
      loadMs: nav ? Math.round(nav.loadEventEnd) : null,
      fcpMs: fcp ? Math.round(fcp.startTime) : null,
      transferBytes: nav ? nav.transferSize : null,
      seo: { title, descLen: desc.length, canonical, ogTitle, twitterCard, jsonLdCount, h1 },
    };
  });

  page.off("console", onConsole);
  page.off("pageerror", onPageError);
  page.off("requestfailed", onReqFailed);

  return {
    route,
    status,
    wallMs,
    ...perf,
    consoleErrors,
    pageErrors,
    failedRequests,
  };
}

async function run() {
  let browser;
  try {
    browser = await chromium.launch({ channel: "msedge", headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }

  const results = {
    timestamp: new Date().toISOString(),
    workerBase: WORKER_BASE,
    vercelBase: VERCEL_BASE,
    workerAppRoutes: [],
    vercelAppRoutes: [],
    workerStackRoutes: [],
    labInteraction: null,
    viewports: [],
  };

  // 1. Worker App Router routes (desktop)
  const ctxWorker = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pageWorker = await ctxWorker.newPage();
  for (const r of APP_ROUTES) {
    results.workerAppRoutes.push(await measureRoute(pageWorker, WORKER_BASE, r));
  }

  // 2. Worker /lab interaction test
  await pageWorker.goto(WORKER_BASE + "/lab", { waitUntil: "domcontentloaded", timeout: 30000 });
  await pageWorker.waitForTimeout(800);
  const labInfo = await pageWorker.evaluate(() => {
    const text = document.body.innerText;
    const iframes = document.querySelectorAll("iframe").length;
    const stackMentions = [
      "Next.js", "Nuxt", "Django", "Spring Boot", "Laravel", "Rails",
      "Angular", "Blazor", "Buffalo", "Leptos", "Jaspr", "Vapor",
    ].filter((name) => text.includes(name));
    return { iframes, stackMentionCount: stackMentions.length, stackMentions };
  });
  results.labInteraction = labInfo;

  // 3. Worker all 11 /stacks/* routes
  for (const s of STACK_ROUTES) {
    const res = await measureRoute(pageWorker, WORKER_BASE, s);
    results.workerStackRoutes.push({
      route: s,
      status: res.status,
      wallMs: res.wallMs,
      title: res.seo.title,
      consoleErrors: res.consoleErrors,
      pageErrors: res.pageErrors,
      failedRequests: res.failedRequests,
    });
  }
  await ctxWorker.close();

  // 4. Multi-viewport check (mobile, tablet, desktop) on Worker /
  for (const vp of [
    { name: "mobile", width: 390, height: 844 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "desktop", width: 1440, height: 900 },
  ]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const p = await ctx.newPage();
    await p.goto(WORKER_BASE + "/", { waitUntil: "domcontentloaded", timeout: 30000 });
    await p.waitForTimeout(400);
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    results.viewports.push({ ...vp, horizontalOverflow: overflow });
    await ctx.close();
  }

  // 5. Vercel production baseline comparison (App Router routes)
  const ctxVercel = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pageVercel = await ctxVercel.newPage();
  for (const r of APP_ROUTES) {
    try {
      results.vercelAppRoutes.push(await measureRoute(pageVercel, VERCEL_BASE, r));
    } catch (e) {
      results.vercelAppRoutes.push({ route: r, error: e.message });
    }
  }
  await ctxVercel.close();

  await browser.close();
  fs.mkdirSync(path.dirname(REPORT_OUT), { recursive: true });
  fs.writeFileSync(REPORT_OUT, JSON.stringify(results, null, 2) + "\n");

  const workerOk = results.workerAppRoutes.every((r) => r.status === 200 && r.pageErrors.length === 0);
  const stacksOk = results.workerStackRoutes.every((r) => r.status === 200 && r.pageErrors.length === 0);
  console.log("WORKER APP ROUTES OK:", workerOk);
  console.log("WORKER STACK ROUTES OK:", stacksOk);
  console.log("LAB STACKS FOUND:", results.labInteraction.stackMentionCount, "/ 12");
  console.log("VIEWPORTS:", JSON.stringify(results.viewports));
  console.log("SAVED REPORT:", REPORT_OUT);
  if (!workerOk || !stacksOk) process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
