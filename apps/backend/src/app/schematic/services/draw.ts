import type { TCircuit } from "@galvanica/circuit/view"
import { Geometry } from "@galvanica/schematic/geometry"

export const DrawSchematic = (graph: TCircuit) => {
  const { parts, wires, pins, x, y, width, height } = Geometry.scene(graph)
  const paths = wires.map(w => `<path d="${w.path}"/>`).join("")
  const symbols = parts.map(p => `${p.light.map(ring =>
    `<circle cx="${p.x}" cy="${p.y}" r="${ring.radius}" fill="#ff3425" opacity="${ring.opacity}" stroke="none"/>`).join("")}
    <path${p.light.length ? ' stroke="#d82014" stroke-width="2.5"' : ""} transform="translate(${p.x} ${p.y}) rotate(${p.rotation})" d="${p.path}"/>
    <text x="${p.tx}" y="${p.ty}" text-anchor="${p.anchor}" fill="#173832" stroke="none">${p.reference}<tspan x="${p.tx}" dy="16">${p.label}</tspan></text>`).join("")
  const nodes = pins.map(p => `<circle cx="${p.x}" cy="${p.y}" r="3" fill="#087965"/>`).join("")
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${x} ${y} ${width} ${height}" font-family="DejaVu Sans" font-size="13" fill="none" stroke="#087965" stroke-width="2" stroke-linejoin="round">${paths}${symbols}${nodes}</svg>`
  return { ...graph.layout, circuitId: graph.id, svg, pins }
}
