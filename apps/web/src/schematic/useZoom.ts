import { useState } from "react"
import { ZOOM } from "./constants"

type TPoint = { x: number, y: number }

export const useZoom = () => useState(() => {
  const origin = { x: 0, y: 0 }
  const fitted = { ...origin, scale: 1 }
  let current = fitted
  let target = fitted
  let frame: number | undefined
  let previousTime = 0
  let remainingMs = 0
  let drawing: SVGSVGElement
  const pointers = new Map<number, TPoint>()

  const paint = (view: typeof fitted) => {
    current = view
    drawing.style.transform = `translate(${view.x * 100}%, ${view.y * 100}%) scale(${view.scale})`
  }
  const stop = () => {
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = undefined
    target = current
  }
  const tick = (now: number) => {
    const elapsed = Math.max(0, now - previousTime)
    previousTime = now
    if (elapsed >= remainingMs) {
      frame = undefined
      return paint(target)
    }
    const remaining = (1 - elapsed / remainingMs) ** 3
    remainingMs -= elapsed
    paint({
      x: target.x + (current.x - target.x) * remaining,
      y: target.y + (current.y - target.y) * remaining,
      scale: target.scale + (current.scale - target.scale) * remaining
    })
    frame = requestAnimationFrame(tick)
  }
  const animate = (next: typeof fitted) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stop()
      target = next
      return paint(next)
    }
    target = next
    remainingMs = ZOOM.durationMs
    if (frame !== undefined) return
    previousTime = performance.now()
    frame = requestAnimationFrame(tick)
  }
  const transform = (factor: number, from = origin, to = from) => {
    const scale = Math.min(ZOOM.maximum, Math.max(ZOOM.minimum, target.scale * factor))
    const ratio = scale / target.scale
    return { scale, x: to.x + (target.x - from.x) * ratio, y: to.y + (target.y - from.y) * ratio }
  }

  const attach = (svg: SVGSVGElement | null) => {
    if (!svg) return
    drawing = svg
    paint(current)
    const canvas = svg.parentElement!
    const point = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: (event.clientX - rect.left) / rect.width - 0.5, y: (event.clientY - rect.top) / rect.height - 0.5 }
    }
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      if (pointers.size) return
      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? ZOOM.lineHeightPx
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? canvas.clientHeight : 1
      const delta = -event.deltaY * unit / ZOOM.wheelStepPx
      animate(transform(event.ctrlKey ? Math.exp(delta) : ZOOM.step ** delta, point(event)))
    }
    const down = (event: PointerEvent) => {
      if (event.button !== 0) return
      stop()
      pointers.set(event.pointerId, point(event))
      if (pointers.size > 1) {
        for (const id of pointers.keys()) canvas.setPointerCapture(id)
      } else if (event.target === canvas || event.target === svg) canvas.setPointerCapture(event.pointerId)
    }
    const gesture = () => {
      const [a, b] = pointers.values()
      if (!b) return { center: a, distance: 0 }
      return {
        center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        distance: Math.hypot((a.x - b.x) * canvas.clientWidth, (a.y - b.y) * canvas.clientHeight)
      }
    }
    const move = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId)) return
      const before = gesture()
      pointers.set(event.pointerId, point(event))
      if (!canvas.hasPointerCapture(event.pointerId)) return
      const after = gesture()
      target = transform(before.distance ? after.distance / before.distance : 1, before.center, after.center)
      paint(target)
    }
    const up = (event: PointerEvent) => { pointers.delete(event.pointerId) }
    canvas.addEventListener("wheel", wheel, { passive: false })
    canvas.addEventListener("pointerdown", down)
    canvas.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
    return () => {
      stop()
      pointers.clear()
      canvas.removeEventListener("wheel", wheel)
      canvas.removeEventListener("pointerdown", down)
      canvas.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
    }
  }
  return {
    attach,
    zoomIn: () => animate(transform(ZOOM.step)),
    zoomOut: () => animate(transform(1 / ZOOM.step)),
    fit: () => animate(fitted)
  }
})[0]
