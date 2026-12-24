import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const CF_BASE = process.env.CF_URL || "https://reginaldalfret-portfolio.truprove-reginaldalfret.workers.dev";
const VERCEL_BASE = process.env.VERCEL_URL || "https://reginaldalfret.tech";
const TRIALS = Number(process.env.TRIALS || 30);

const ROUTES = [
  "/",
  "/about",
  "/lab",
  "/projects/301-super-ai-agents",
  "/projects/ai-crop-recommendation",
  "/projects/tor-unveil",
  "/stacks/nuxt",
];

function probe(url) {
  const out = execFileSync(
    "curl.exe",
    [
      "-s",
      "-o",
      "NUL",
      "-w",
      "%{http_code}|%{time_namelookup}|%{time_connect}|%{time_appconnect}|%{time_starttransfer}|%{time_total}|%{size_download}",
      "-H",
      "Accept-Encoding: gzip, br",
      url,
    ],
    { encoding: "utf8" }
  ).trim();
  const [code, dns, tcp, tls, ttfb, total, size] = out.split("|");
  return {
    status: Number(code),
    dnsMs: Math.round(Number(dns) * 1000),
    tcpMs: Math.round(Number(tcp) * 1000),
    tlsMs: Math.round(Number(tls) * 1000),
    ttfbMs: Math.round(Number(ttfb) * 1000),
    totalMs: Math.round(Number(total) * 1000),
    bytes: Number(size),
  };
}

function headers(url) {
  const raw = execFileSync("curl.exe", ["-sI", "-H", "Accept-Encoding: gzip, br", url], {
    encoding: "utf8",
  });
  const map = {};
  for (const line of raw.split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx > 0) {
      map[line.slice(0, idx).trim().toLowerCase()] = line.slice(idx + 1).trim();
    }
  }
  return {
    cacheControl: map["cache-control"] || null,
    cfCacheStatus: map["cf-cache-status"] || null,
    xVercelCache: map["x-vercel-cache"] || null,
    cfRay: map["cf-ray"] || null,
    xVercelId: map["x-vercel-id"] || null,
    server: map["server"] || null,
    xVinextCache: map["x-vinext-cache"] || null,
  };
}

function stats(arr) {
  const s = [...arr].sort((a, b) => a - b);
  const pick = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  return {
    min: s[0],
    p50: pick(0.5),
    p75: pick(0.75),
    p95: pick(0.95),
    max: s[s.length - 1],
    avg: Math.round(s.reduce((a, b) => a + b, 0) / s.length),
  };
}

const results = {
  timestamp: new Date().toISOString(),
  cfBase: CF_BASE,
  vercelBase: VERCEL_BASE,
  trialsPerRoute: TRIALS,
  routes: {},
};

for (const route of ROUTES) {
  const cfUrl = CF_BASE + route;
  const vUrl = VERCEL_BASE + route;

  // Cold samples
  const cfCold = probe(cfUrl);
  const vCold = probe(vUrl);

  // Warm-up (2 requests each)
  probe(cfUrl);
  probe(vUrl);
  probe(cfUrl);
  probe(vUrl);

  // Alternating warm trials
  const cfSamples = [];
  const vSamples = [];
  for (let i = 0; i < TRIALS; i++) {
    if (i % 2 === 0) {
      cfSamples.push(probe(cfUrl));
      vSamples.push(probe(vUrl));
    } else {
      vSamples.push(probe(vUrl));
      cfSamples.push(probe(cfUrl));
    }
  }

  results.routes[route] = {
    cfHeaders: headers(cfUrl),
    vercelHeaders: headers(vUrl),
    cfCold,
    vercelCold: vCold,
    cfWarmTtfbMs: stats(cfSamples.map((x) => x.ttfbMs)),
    vercelWarmTtfbMs: stats(vSamples.map((x) => x.ttfbMs)),
    cfWarmTotalMs: stats(cfSamples.map((x) => x.totalMs)),
    vercelWarmTotalMs: stats(vSamples.map((x) => x.totalMs)),
    cfAllOk: cfSamples.every((x) => x.status === 200),
    vercelAllOk: vSamples.every((x) => x.status === 200),
    cfBytes: cfSamples[0].bytes,
    vercelBytes: vSamples[0].bytes,
  };

  console.log(
    `${route.padEnd(34)} CF p50=${results.routes[route].cfWarmTtfbMs.p50}ms p95=${results.routes[route].cfWarmTtfbMs.p95}ms | Vercel p50=${results.routes[route].vercelWarmTtfbMs.p50}ms p95=${results.routes[route].vercelWarmTtfbMs.p95}ms | cf-cache=${results.routes[route].cfHeaders.xVinextCache || results.routes[route].cfHeaders.cfCacheStatus}`
  );
}

const outFile = path.resolve("docs/cloudflare/benchmark-cf-vs-vercel.json");
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(results, null, 2) + "\n");
console.log("Saved:", outFile);
