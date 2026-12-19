/**
 * Keep a fixed-position floating element anchored to a trigger.
 *
 * DSH 0.3 no longer exports `useAnchoredPosition` from
 * `@deepseek-ai/dsh-client-ui-primitives/client`. The quota badge still needs
 * the same small viewport-clamped measurement, so the plugin owns it locally
 * instead of reaching into a removed host export. It re-runs on scroll
 * (capture phase, including nested scrollers), resize, and panel size changes.
 */

import { useEffect, useLayoutEffect, useState } from 'react'
import type { CSSProperties, RefObject } from 'react'

export interface AnchoredPositionOptions {
  /** Whether the floating element is mounted and should track its anchor. */
  open: boolean
  /** The trigger the panel is placed from. */
  anchorRef: RefObject<HTMLElement | null>
  /** The floating element, measured so the clamp uses real dimensions. */
  panelRef: RefObject<HTMLElement | null>
  /** Anchor edge the panel hangs from: below it by default, or above it. */
  side?: 'top' | 'bottom'
  /** Distance kept between the named anchor edge and the panel. */
  gap: number
  /** Distance kept between the panel and each viewport edge. */
  margin: number
}

/** Viewport-relative geometry needed from the trigger. */
export interface AnchoredRect {
  left: number
  top: number
  bottom: number
}

/** Rendered size of the floating panel. */
export interface PanelSize {
  width: number
  height: number
}

/** Viewport size used to clamp the floating panel. */
export interface ViewportSize {
  width: number
  height: number
}

/**
 * Compute fixed-position coordinates for a panel anchored to a trigger.
 * Pure geometry, exported so edge clamping is unit-testable without a DOM.
 * @param rect - trigger's viewport rectangle.
 * @param panel - floating panel's rendered size; zero means not measured yet.
 * @param viewport - visible viewport size.
 * @param options - placement side, gap from anchor, and viewport margin.
 * @returns clamped viewport coordinates.
 */
export function anchoredCoordinates(
  rect: AnchoredRect,
  panel: PanelSize,
  viewport: ViewportSize,
  options: Pick<AnchoredPositionOptions, 'side' | 'gap' | 'margin'>,
): { left: number; top: number } {
  const { side = 'bottom', gap, margin } = options
  let left = rect.left
  let top = side === 'top' ? rect.top - gap - panel.height : rect.bottom + gap
  if (panel.width > 0) left = Math.min(Math.max(left, margin), viewport.width - panel.width - margin)
  if (panel.height > 0) top = Math.min(Math.max(top, margin), viewport.height - panel.height - margin)
  return { left, top }
}

// useLayoutEffect has no server counterpart; renderToStaticMarkup (used by the
// client tests and any host-side render) must not emit its SSR warning.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * Track an anchor and return the panel's fixed coordinates.
 * @param options - open state, the two refs, placement side, gap, and margin.
 * @returns `{ left, top }` for the panel, or `null` before the first measurement.
 */
export function useAnchoredPosition(options: AnchoredPositionOptions): CSSProperties | null {
  const { open, anchorRef, panelRef, side = 'bottom', gap, margin } = options
  const [position, setPosition] = useState<CSSProperties | null>(null)

  useIsomorphicLayoutEffect(() => {
    if (!open) {
      setPosition(null)
      return
    }
    const place = (): void => {
      // Geometry comes from real layout; jsdom reports zero-sized panels.
      const rect = anchorRef.current?.getBoundingClientRect()
      if (rect === undefined) return
      const panel = panelRef.current
      const width = panel?.offsetWidth ?? 0
      const height = panel?.offsetHeight ?? 0
      setPosition(anchoredCoordinates(
        rect,
        { width, height },
        { width: window.innerWidth, height: window.innerHeight },
        { side, gap, margin },
      ))
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    const panel = panelRef.current
    let observer: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined' && panel !== null) {
      observer = new ResizeObserver(place)
      observer.observe(panel)
    }
    return () => {
      observer?.disconnect()
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [open, anchorRef, panelRef, side, gap, margin])

  return position
}
