/**
 * The range arithmetic behind `pnpm run verify:dsh-llm-compat`.
 *
 * This DSH 0.3 compatibility branch declares the measured `^0.3.0-rc.4` line.
 * The helper must still reject unsupported release lines and evaluate all
 * clauses it accepts, because the gate decides which dsh-llm lines get measured.
 */

import { describe, expect, it } from 'vitest'
import {
  compareVersions,
  newestPerLine,
  parseCaretRange,
  rangeLines,
  satisfiesCaretRange,
} from '../scripts/dsh-llm-range.mts'

describe('parseCaretRange', () => {
  it('parses the range this compatibility branch declares', () => {
    expect(parseCaretRange('^0.3.0-rc.4')).toEqual([
      { major: 0, minor: 3, patch: 0, prerelease: 'rc.4' },
    ])
  })

  it('keeps every explicit union clause in declaration order', () => {
    expect(parseCaretRange('^0.3.0-rc.4 || ^0.4.0-rc.1')).toEqual([
      { major: 0, minor: 3, patch: 0, prerelease: 'rc.4' },
      { major: 0, minor: 4, patch: 0, prerelease: 'rc.1' },
    ])
  })

  it('throws on a shape it cannot evaluate rather than guessing a meaning', () => {
    // Each of these would need an operator this module does not implement.
    for (const range of ['>=0.3.0-rc.4', '~0.3.0-rc.4', '0.3.x', '*', '^0.3', '']) {
      expect(() => parseCaretRange(range), range).toThrow()
    }
  })
})

describe('satisfiesCaretRange', () => {
  const range = '^0.3.0-rc.4'

  it('admits the measured prerelease and later releases on the same 0.3 line', () => {
    // Caret on 0.x pins the MINOR: 0.3.0-rc.4 is the lower bound, 0.4.0 is
    // outside the range, and earlier 0.3 prereleases are not claimed.
    for (const version of ['0.3.0-rc.4', '0.3.0-rc.5', '0.3.0-rc.10', '0.3.0', '0.3.7']) {
      expect(satisfiesCaretRange(range, version), version).toBe(true)
    }
    for (const version of ['0.2.0', '0.3.0-rc.3', '0.4.0', '1.0.0']) {
      expect(satisfiesCaretRange(range, version), version).toBe(false)
    }
  })

  it('agrees with the loader about prereleases below the exclusive upper bound', () => {
    // `^0.3.0-rc.4` is `>=0.3.0-rc.4 <0.4.0`, and 0.4.0-rc.1 ranks BELOW 0.4.0.
    // The DSH loader evaluates with `semver.satisfies(..., { includePrerelease: true })`.
    expect(satisfiesCaretRange(range, '0.4.0-rc.1')).toBe(true)
    expect(compareVersions('0.3.0-rc.4', '0.3.0')).toBeLessThan(0)
  })

  it('ranks a release above its own prereleases', () => {
    expect(satisfiesCaretRange('^0.3.0-rc.4', '0.3.0')).toBe(true)
    expect(compareVersions('0.3.0', '0.3.0-rc.4')).toBeGreaterThan(0)
    expect(compareVersions('0.3.0-rc.4', '0.3.0-rc.10')).toBeLessThan(0)
    expect(compareVersions('0.3.1-alpha.1', '0.3.0-rc.9')).toBeGreaterThan(0)
  })

  it('treats a 0.0 caret as a patch bump', () => {
    expect(satisfiesCaretRange('^0.0.3', '0.0.3')).toBe(true)
    expect(satisfiesCaretRange('^0.0.3', '0.0.4')).toBe(false)
    expect(satisfiesCaretRange('^1.2.3', '1.9.0')).toBe(true)
    expect(satisfiesCaretRange('^1.2.3', '2.0.0')).toBe(false)
  })

  it('throws for a version it cannot parse', () => {
    expect(() => satisfiesCaretRange('^0.3.0-rc.4', 'not-a-version')).toThrow()
  })
})

describe('rangeLines', () => {
  it('names one line per clause, deduplicated and in declaration order', () => {
    expect(rangeLines('^0.3.0-rc.4')).toEqual(['0.3'])
    expect(rangeLines('^0.4.0-rc.1 || ^0.3.0-rc.4 || ^0.4.0')).toEqual(['0.4', '0.3'])
  })
})

describe('newestPerLine', () => {
  const published = ['0.2.0-rc.1', '0.3.0-rc.3', '0.3.0-rc.4', '0.3.0', '0.3.2', '0.4.0-rc.1']

  it('measures every claimed line, not just the newest overall', () => {
    expect(newestPerLine('^0.3.0-rc.4', published)).toEqual(['0.3.2'])
    expect(newestPerLine('^0.3.0-rc.4 || ^0.2.0-rc.1', published)).toEqual(['0.3.2', '0.2.0-rc.1'])
  })

  it('throws when a claimed line has no published version', () => {
    expect(() => newestPerLine('^0.9.0-rc.1', published)).toThrow(/0\.9/)
  })
})
