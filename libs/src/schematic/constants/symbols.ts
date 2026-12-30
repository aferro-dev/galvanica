import type { TComponentName } from "../../component/constants"

export const SYMBOLS = (() => {
  const pair = [[-40, 0], [40, 0]]
  const transistor = [[20, -40], [-40, 0], [20, 40]]
  const base = "M-40 0H-6M-6 -18V18M20 -40V-22L-6 -8M-6 8L20 22V40"
  const circle = "M-40 0H-18A18 18 0 1 1 18 0A18 18 0 1 1 -18 0M18 0H40"
  const diode = "M-40 0H-12V-14L12 0L-12 14V0M12 0H40"
  const symbol = (path: string, pins = pair) => ({ path, pins })
  const contacts = "M-40 0H-18M-18 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M18 0H40M18 0a3 3 0 1 0 -6 0a3 3 0 1 0 6 0"
  const shapes: Record<TComponentName, ReturnType<typeof symbol>> = {
    resistor: symbol("M-40 0H-24L-20 -9L-12 9L-4 -9L4 9L12 -9L20 9L24 0H40"),
    capacitor: symbol("M-40 0H-5M-5 -17V17M5 -17V17M5 0H40"),
    inductor: symbol("M-40 0H-24a6 9 0 0 1 12 0a6 9 0 0 1 12 0a6 9 0 0 1 12 0a6 9 0 0 1 12 0H40"),
    voltage: symbol(circle + "M-13 0H-3M-8 -5V5M3 0H13"),
    ground: symbol("M0 -40V-8M-18 -8H18M-12 -1H12M-5 6H5", [[0, -40]]),
    led: symbol(diode + "M12 -14V14M-3 -18L9 -30H3M9 -30V-24M9 -18L21 -30H15M21 -30V-24"),
    diode: symbol(diode + "M12 -14V14"),
    pnp: symbol(base + "M12 12L0 11L7 21Z", transistor),
    button: symbol(contacts + "M-18 -9H18M0 -9V-21M-8 -21H8"),
    switch: symbol(contacts + "M-12 0L12 -16")
  }
  return { ...shapes, pressedButton: symbol(contacts + "M-15 0H15M0 0V-12M-8 -12H8"), closedSwitch: symbol(contacts + "M-12 0H12") }
})()
