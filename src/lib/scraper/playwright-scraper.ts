import { chromium, type Browser } from "playwright";

export type ScrapedLead = {
  name: string;
  email: string | null;
  website: string | null;
};

let browser: Browser | null = null;

async function getBrowser() {
  if (!browser) {
    browser = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
  }
  return browser;
}

/**
 * Scrapes public search results for local businesses.
 * Uses DuckDuckGo HTML results; selectors may need updates if markup changes.
 */
export async function scrapeLeadsFromWeb(opts: { keyword: string; location: string; maxResults: number }) {
  const query = encodeURIComponent(`${opts.keyword} ${opts.location} business contact email`);
  const url = `https://html.duckduckgo.com/html/?q=${query}`;

  const b = await getBrowser();
  const page = await b.newPage({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  });

  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
    const results = await page.evaluate((max) => {
      const out: { title: string; href: string; snippet: string }[] = [];
      const rows = Array.from(document.querySelectorAll(".result"));
      for (const row of rows) {
        const a = row.querySelector(".result__a") as HTMLAnchorElement | null;
        const snippet = row.querySelector(".result__snippet")?.textContent ?? "";
        if (!a) continue;
        const title = a.textContent?.trim() ?? "";
        const href = a.href;
        if (!title || !href) continue;
        out.push({ title, href, snippet });
        if (out.length >= max) break;
      }
      return out;
    }, opts.maxResults);

    const leads: ScrapedLead[] = results.map((r) => {
      const emailMatch = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.exec(`${r.snippet} ${r.title}`);
      let website: string | null = null;
      try {
        const u = new URL(r.href);
        if (u.hostname && !u.hostname.includes("duckduckgo")) website = `${u.protocol}//${u.hostname}`;
      } catch {
        website = null;
      }
      return {
        name: r.title.slice(0, 200),
        email: emailMatch ? emailMatch[0]!.toLowerCase() : null,
        website,
      };
    });

    return { leads };
  } finally {
    await page.close();
  }
}

export async function closeScraperBrowser() {
  if (browser) {
    await browser.close();
    browser = null;
  }
}
