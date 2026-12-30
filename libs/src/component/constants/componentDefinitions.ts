import { SwitchStateEnum } from "./switchStateEnum"

export const ComponentDefinitions = (() => {
  const positive = (unit: string) => ({ unit, minimum: 1e-18, maximum: 1e15, required: true })

  const signed = (unit: string) => ({ unit, minimum: -1e15, maximum: 1e15, required: true })

  const source = (unit: string) => ({
    dc: signed(unit),
    ac: { ...positive(unit), minimum: 0, required: false },
    amplitude: { ...positive(unit), required: false },
    frequency: { ...positive("Hz"), required: false },
    pulseHigh: { ...signed(unit), required: false },
    period: { ...positive("s"), required: false },
    width: { ...positive("s"), required: false }
  })

  type TParameter = ReturnType<typeof signed>

  const pair = ["1", "2"]

  const device = (prefix: string, terminals: string[], parameters: Record<string, TParameter>, model: string, defaults: Record<string, number>, description: string) =>
    ({ prefix, terminals, parameters, model, defaults, description })

  return {
    resistor: device("R", pair, { resistance: positive("Ω") }, "ideal", { resistance: 1000 }, "A resistor limits current. Higher resistance reduces current for the same voltage."),
    inductor: device("L", pair, { inductance: positive("H") }, "ideal", { inductance: 1e-3 }, "An inductor stores energy in a magnetic field and opposes changes in current."),
    capacitor: device("C", pair, { capacitance: positive("F") }, "ideal", { capacitance: 1e-6 }, "A capacitor stores energy in an electric field and opposes changes in voltage."),
    led: device("D", ["A", "K"], {}, "red LED", {}, "A light-emitting diode emits light when forward biased."),
    diode: device("D", ["A", "K"], {}, "silicon", {}, "A silicon diode conducts primarily from anode to cathode."),
    ground: device("GND", ["0"], {}, "reference", {}, "Ground sets the circuit’s zero-volt reference."),
    voltage: device("V", ["+", "-"], source("V"), "independent", { dc: 5 }, "An independent voltage source sets the voltage across its terminals."),
    pnp: device("Q", ["C", "B", "E"], { beta: positive("1") }, "generic PNP", { beta: 100 }, "A PNP transistor uses base current to control current from emitter to collector. Beta sets the current gain."),
    button: device("PB", pair, {}, "normally open momentary pushbutton, updateComponent with empty parameters sends one click", {},
      "A pushbutton closes the circuit while pressed and opens it when released."),
    switch: device("S", pair, { closed: { unit: "", minimum: SwitchStateEnum.Off, maximum: SwitchStateEnum.On, required: true } },
      "manual SPST, closed=0 off or 1 on", { closed: SwitchStateEnum.Off }, "A manual switch connects its two terminals when on and opens the circuit when off.")
  }
})()

export type TComponentName = keyof typeof ComponentDefinitions
