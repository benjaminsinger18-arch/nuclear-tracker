import { describe, expect, it } from 'vitest'
import facts from '@/data/nuclear/facts.json'
import { snapshot, type Facts } from '../nuclear'

// Data-quality checks on the committed facts.json. Run in CI and in the nightly refresh (before the commit),
// so a bad or stale pull never ships. Windows are generous: filings are quarterly and the job runs daily.
const DAY = 86_400_000
const ISO = /^\d{4}-\d{2}-\d{2}$/
const age = (date: string, from = Date.now()) => (from - Date.parse(date)) / DAY

/** Nightly job runs every day; two weeks without a refresh means it is broken. */
const MAX_FETCH_AGE_DAYS = 14
/** Freshest balance sheet across all companies. Q3 to 10-K is up to ~6 months, so 200 days. */
const MAX_LATEST_CASH_AGE_DAYS = 200
/** Any one company: a year+ without a balance sheet means a missed filing or a broken tag. */
const MAX_COMPANY_CASH_AGE_DAYS = 400

type Company = (typeof facts.companies)[keyof typeof facts.companies]
const companies = Object.entries(facts.companies) as [string, Company][]
const fetched = Date.parse(facts.fetchedAt)

describe('facts.json data quality', () => {
  it('was refreshed recently', () => {
    expect(facts.fetchedAt).toMatch(ISO)
    expect(age(facts.fetchedAt)).toBeLessThanOrEqual(MAX_FETCH_AGE_DAYS)
    expect(age(facts.fetchedAt)).toBeGreaterThanOrEqual(-2) // not in the future (UTC vs local slack)
  })

  it('has recent balance sheets', () => {
    const asOf = companies.map(([t, c]) => [t, snapshot(c.facts as Facts).asOf] as const)
    const latest = asOf.map(([, d]) => d!).sort().at(-1)!
    expect(age(latest, fetched)).toBeLessThanOrEqual(MAX_LATEST_CASH_AGE_DAYS)
    for (const [t, d] of asOf) expect(age(d!, fetched), t).toBeLessThanOrEqual(MAX_COMPANY_CASH_AGE_DAYS)
  })

  it('has no missing or malformed key fields', () => {
    for (const [t, c] of companies) {
      expect(c.name, t).toBeTruthy()
      expect(c.cik, t).toMatch(/^\d{10}$/)
      for (const [concept, xs] of Object.entries(c.facts as Facts)) {
        for (const f of xs) {
          const where = `${t} ${concept} ${f.end}`
          expect(Number.isFinite(f.val), where).toBe(true)
          expect(f.end, where).toMatch(ISO)
          expect(f.filed, where).toMatch(ISO)
          expect(f.filed >= f.end, where).toBe(true) // filed after the period it reports
          expect(age(f.filed, fetched), where).toBeGreaterThanOrEqual(-2) // not filed in the future
        }
      }
    }
  })

  it('keeps numbers in sane ranges', () => {
    for (const [t, c] of companies) {
      const s = snapshot(c.facts as Facts)
      expect(s.liquidity!, t).toBeGreaterThan(0)
      expect(s.liquidity!, t).toBeLessThan(1e11) // under $100B
      if (s.runwayMonths != null) {
        expect(s.runwayMonths, t).toBeGreaterThan(0)
        expect(s.runwayMonths, t).toBeLessThan(600) // 50 years
      }
      if (c.shares) expect(c.shares.val, t).toBeGreaterThan(0)
      if (c.price) expect(c.price.val, t).toBeGreaterThan(0)
      expect(c.federal.total, t).toBeGreaterThanOrEqual(0)
      expect(c.federal.count, t).toBeGreaterThanOrEqual(c.federal.top.length)
    }
  })
})
