import { reportErrorAction } from "@galvanica/common/action"
import { id } from "@galvanica/common"
import { ApiClient } from "@galvanica/common/hooks"

export const BrowserErrors = (() => {
  const reported = new WeakSet<Error>()
  const report = (error: unknown, componentStack?: string | null) => {
    if (error instanceof Error) {
      if (reported.has(error)) return
      reported.add(error)
    }
    const circuit = id.safeParse(window.history.state?.usr?.circuit)
    const frames = Array.from((error instanceof Error ? error.stack : "")?.matchAll(
      /(?:https?:\/\/[^/\s]+)(\/[\w.$@/-]+)(?:\?[^\s)]*?)?:(\d+):(\d+)/g
    ) ?? [], match => match[1] + ":" + match[2] + ":" + match[3])
    const components = Array.from(componentStack?.matchAll(/^\s*at ([\w.$-]+)/gm) ?? [], match => match[1])
    const type = error instanceof Error ? error.name.replace(/[^\w.$-]/g, "") : typeof error
    const property = error instanceof Error ? error.message.match(/\(reading '([\w.$-]+)'\)/)?.[1] : undefined
    void ApiClient.call(reportErrorAction, { params: {}, query: {}, body: {
      type, property, frames, components, circuitId: circuit.success ? circuit.data : undefined
    } }).catch(() => console.error("Failed to report browser exception"))
  }
  const listen = () => {
    window.addEventListener("error", event => report(event.error))
    window.addEventListener("unhandledrejection", event => report(event.reason))
  }
  return { report, listen }
})()
