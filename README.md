# Advanced Nuclear Tracker

[![CI](https://github.com/benjaminsinger18-arch/nuclear-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/benjaminsinger18-arch/nuclear-tracker/actions/workflows/ci.yml) [![Nuclear data refresh](https://github.com/benjaminsinger18-arch/nuclear-tracker/actions/workflows/nuclear-data.yml/badge.svg)](https://github.com/benjaminsinger18-arch/nuclear-tracker/actions/workflows/nuclear-data.yml)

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

## Pipeline and data quality

- Sources: SEC XBRL company facts and submissions, USAspending.gov, Yahoo price. 12 tickers. 10-K/10-Q facts (amendments included) since 2023.
- Nightly: GitHub Action, 09:00 UTC. `npm run nuclear:build` writes `facts.json`, `npm test` runs, commit only if the file changed. Push to main redeploys on Vercel.
- Restatements: one value per period, latest filing wins.
- Tests: 45 (Vitest). TTM math, tag fallbacks, ticker/concept sync between script, company list and data.
- Data quality: refreshed within 14 days. Freshest balance sheet within 200 days, every company within 400. No non-finite values, ISO dates, filed after period end. Cash > 0 and < $100B, runway 0-600 months, price and shares > 0.
- Failure: any SEC or USAspending error stops the job. Failed tests stop the commit. Site keeps the last good `facts.json`. No price, nightly or live = no market cap. Dead live feed = panel left off.
- CI on every push and PR: typecheck, tests, production build.

Definitions (`src/lib/nuclear.ts`):

- **Cash**: latest balance-sheet cash and equivalents, plus short- and long-term marketable investments on the same date. Falls back to cash incl. restricted cash when plain cash is missing or under half of it.
- **Burn**: last 12 months operating cash outflow plus capex. TTM = last fiscal year + this year to date - same period last year. Newly listed: year to date, annualized. Flows ending 120+ days before the cash date are dropped.
- **Runway**: cash / annual burn x 12, in months. Only when burn > 0.

## Run it

```bash
npm install
npm run dev            # http://localhost:3000
npm run typecheck
npm test               # 45 tests, incl. data-quality checks on facts.json
npm run nuclear:build  # rebuild src/data/nuclear/facts.json from SEC and federal award data
```

Optional env vars: `EIA_API_KEY` (free key from eia.gov, enables the EIA generation and outage feeds) and `SEC_USER_AGENT` (contact string for SEC requests). Feeds without a key are left off the page.

Split out of [Filing Analyzer](https://github.com/benjaminsinger18-arch/filing-analyzer), which does the per-company filing analysis linked from each row.

## License

MIT
