import { useEffect, useState } from "react"
import { Sun, Moon } from "lucide-react"
import { GalvanicaIconButton } from "@/components/galvanica"
import { DARK_QUERY, THEME_KEY, ThemeEnum } from "./constants"

export const ThemeToggle = () => {
  const [dark, setDark] = useState(document.documentElement.classList.contains(ThemeEnum.Dark))
  useEffect(() => {
    const media = matchMedia(DARK_QUERY)
    const sync = () => {
      const preference = localStorage.getItem(THEME_KEY)
      setDark(preference ? preference === ThemeEnum.Dark : media.matches)
    }
    media.addEventListener("change", sync)
    window.addEventListener("storage", sync)
    return () => {
      media.removeEventListener("change", sync)
      window.removeEventListener("storage", sync)
    }
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle(ThemeEnum.Dark, dark)
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(document.documentElement).getPropertyValue("--page"))
  }, [dark])
  return <GalvanicaIconButton variant="ghost" icon={dark ? Sun : Moon} aria-label={dark ? "Light mode" : "Dark mode"}
    onClick={() => {
      setDark(!dark)
      try {
        localStorage.setItem(THEME_KEY, dark ? ThemeEnum.Light : ThemeEnum.Dark)
      } catch {
        return
      }
    }} />
}
