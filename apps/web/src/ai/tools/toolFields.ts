import type { TToolResult } from "@galvanica/chat/view"
import { TOOL_METADATA } from "./constants/toolMetadata"

type TField = { label: string, value: string, isDate: boolean }

export const ToolFields = (() => {
  const rows = (data: TToolResult["output"], label: string, key: string): TField[] => {
    if (Array.isArray(data)) return data.flatMap((entry, i) => rows(entry, label + " " + (i + 1), key))
    if (data === null || typeof data !== "object") {
      return [{ label, value: String(data), isDate: key === "createdAt" || key === "updatedAt" }]
    }
    if ("component" in data && "terminal" in data) {
      return [{ label, value: `${data.component}.${data.terminal}`, isDate: false }]
    }
    if ("from" in data && "to" in data && typeof data.from === "object" && typeof data.to === "object") {
      const from = rows(data.from, label, "from")[0]
      const to = rows(data.to, label, "to")[0]
      return [{ label, value: from.value + " ↔ " + to.value, isDate: false }]
    }
    return Object.entries(data).flatMap(([name, value]) => {
      if (name === "id" || name.endsWith("Id") || TOOL_METADATA.has(name)) return []
      const title = name.replace(/([a-z])([A-Z])/g, "$1 $2")
      return rows(value, label ? label + " · " + title : title, name)
    })
  }
  const visible = (data: TToolResult["output"]) => data === null ? [] : rows(data, "", "")
  return { visible }
})()
