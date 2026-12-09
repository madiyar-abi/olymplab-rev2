import { chromium } from "@playwright/test";
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 1000 }, colorScheme: "dark" });
for (const [u, f] of process.argv.slice(2).map((a) => a.split("="))) { await p.goto("http://localhost:3123" + u); await p.waitForTimeout(800); await p.screenshot({ path: "/private/tmp/claude-503/s/217892528035/scratchpad/" + f }); }
await b.close();
