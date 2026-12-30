import { BrowserErrors } from "@/lib/browserErrors"
import { ErrorBoundary } from "@/components/ErrorBoundary"
import { DARK_QUERY, THEME_KEY, ThemeEnum } from "./theme/constants"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./app"

BrowserErrors.listen()

try {
  const preference = localStorage.getItem(THEME_KEY)
  document.documentElement.classList.toggle(ThemeEnum.Dark, preference ? preference === ThemeEnum.Dark : matchMedia(DARK_QUERY).matches)
} catch {
  document.documentElement.classList.toggle(ThemeEnum.Dark, matchMedia(DARK_QUERY).matches)
}

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => void navigator.serviceWorker.register("/sw.js"))
}
createRoot(document.getElementById("root")!).render(<StrictMode><ErrorBoundary root><ErrorBoundary className="page-recovery"><App /></ErrorBoundary></ErrorBoundary></StrictMode>)
