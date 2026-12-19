import { describe, expect, it } from 'vitest'
import { anchoredCoordinates } from '../src/client/use-anchored-position.ts'

describe('anchoredCoordinates', () => {
  const panel = { width: 320, height: 200 }
  const viewport = { width: 1280, height: 800 }

  it('hangs the panel below the trigger by default', () => {
    expect(anchoredCoordinates({ left: 120, top: 40, bottom: 72 }, panel, viewport, {
      gap: 6,
      margin: 12,
    })).toEqual({ left: 120, top: 78 })
  })

  it('supports placement above the trigger', () => {
    expect(anchoredCoordinates({ left: 120, top: 400, bottom: 432 }, panel, viewport, {
      side: 'top',
      gap: 6,
      margin: 12,
    })).toEqual({ left: 120, top: 194 })
  })

  it('clamps the panel inside the right and bottom viewport margins', () => {
    expect(anchoredCoordinates({ left: 1200, top: 700, bottom: 760 }, panel, viewport, {
      gap: 6,
      margin: 12,
    })).toEqual({ left: 948, top: 588 })
  })

  it('clamps the panel inside the left and top viewport margins', () => {
    expect(anchoredCoordinates({ left: -30, top: -100, bottom: -60 }, panel, viewport, {
      side: 'top',
      gap: 6,
      margin: 12,
    })).toEqual({ left: 12, top: 12 })
  })

  it('leaves an unmeasured panel unclamped on the zero-sized axis', () => {
    expect(anchoredCoordinates({ left: 1270, top: 40, bottom: 72 }, { width: 0, height: 0 }, viewport, {
      gap: 6,
      margin: 12,
    })).toEqual({ left: 1270, top: 78 })
  })
})
