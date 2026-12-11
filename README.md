# Advanced Nuclear Tracker

Live control room for US advanced nuclear: who has the cash to build reactors, and what the grid looks like right now.

**Live:** https://nuclear-tracker.vercel.app

![Advanced Nuclear Tracker](docs/hero.png)

Every source is free.

| Panel | Source | Refresh |
| --- | --- | --- |
| US reactor fleet map (output of every reactor today) | NRC daily status via FEMA ArcGIS | hourly |
| Capacity offline, US nuclear generation | EIA API v2 (free key, `EIA_API_KEY`) | hourly |
| Uranium spot price | IMF via FRED | hourly |
| Nuclear share of electricity | Our World in Data (Ember), CC BY | hourly |
| Headlines | Google News RSS (titles and links only) | hourly |
| Stock lines, market cap | Yahoo Finance chart endpoint (unofficial) | hourly |
| Cash, burn, runway, fundraising, dilution, 8-Ks | SEC XBRL company facts and submissions | nightly |
| Federal contracts and grants | USAspending.gov | nightly |
| NRC licensing pipeline, private companies | Curated by hand, every row sourced | manual |

The page is cached and regenerated hourly (`'use cache'` + `cacheLife('hours')`). A GitHub Action (`.github/workflows/nuclear-data.yml`) rebuilds the SEC and award data every night with `npm run nuclear:build`, runs the tests, and commits `facts.json` only when it changed. A feed that fails is simply left off the page. The briefing lines are fixed rules over the numbers shown, not AI-written.

## Run it

```bash
npm install
npm run dev            # http://localhost:3000
npm test               # 41 tests
npm run nuclear:build  # rebuild src/data/nuclear/facts.json from SEC and federal award data
```

Optional env vars: `EIA_API_KEY` (free key from eia.gov, enables the EIA generation and outage feeds) and `SEC_USER_AGENT` (contact string for SEC requests). Feeds without a key are left off the page.

Split out of [Filing Analyzer](https://github.com/benjaminsinger18-arch/filing-analyzer), which does the per-company filing analysis linked from each row.

## License

MIT
