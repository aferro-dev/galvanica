import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Play } from "lucide-react"
import type { TCircuit } from "@galvanica/circuit/view"
import { AnalysisEnum as A } from "@galvanica/simulation/constants"
import { analysisForm, type TAnalysis } from "@galvanica/simulation/view"
import { runSimulationEndpoint } from "@galvanica/simulation/action"
import { ApiClient } from "@galvanica/common/hooks"
import { GalvanicaInput, GalvanicaButton, GalvanicaSpinner } from "@/components/galvanica"
import { Recovery } from "@/components/ErrorBoundary"
import { BrowserErrors } from "@/lib/browserErrors"
import { ANALYSIS_NAMES } from "./constants"

export const SimulationForm = ({ graph, initial, onRun }: {
  graph: TCircuit, initial?: TAnalysis, onRun: () => Promise<void>
}) => {
  const { control, register, watch, handleSubmit, reset, setValue, setError, clearErrors, formState } = useForm<TAnalysis>({
    resolver: zodResolver(analysisForm), mode: "onChange", defaultValues: initial
  })
  const type = watch("type")
  const source = watch("source")
  const run = handleSubmit(async analysis => {
    try {
      await ApiClient.call(runSimulationEndpoint, {
        params: {}, body: { circuitId: graph.id, analysis }, query: {}
      })
      await onRun()
    } catch (error) {
      BrowserErrors.report(error)
      setError("root", {})
    }
  })
  return <form className="simulation-form" onSubmit={run}>
    <div className="analysis-options">
      {Object.values(A).map(kind => <GalvanicaButton key={kind} type="button" size="sm"
        aria-pressed={kind === type} variant={kind === type ? "secondary" : "outline"}
        disabled={formState.isSubmitting}
        onClick={() => { reset(kind === initial?.type ? initial : {}); setValue("type", kind, { shouldValidate: true }) }}>
        {ANALYSIS_NAMES[kind]}
      </GalvanicaButton>)}
    </div>
    {type === A.Ac && <>
      <label>Start (Hz)<GalvanicaInput type="number" step="any" required {...register("startFrequency", { valueAsNumber: true })} /></label>
      <label>Stop (Hz)<GalvanicaInput type="number" step="any" required {...register("stopFrequency", { valueAsNumber: true })} /></label>
      <label>Points per decade<GalvanicaInput type="number" min={1} required {...register("pointsPerDecade", { valueAsNumber: true })} /></label>
    </>}
    {type === A.Dc && <Controller control={control} name="source" render={({ field }) =>
      <div className="analysis-options">
        {graph.components.map(part => part.component === "voltage" &&
          <GalvanicaButton type="button" key={part.reference} size="sm" aria-pressed={part.reference === field.value}
            variant={part.reference === field.value ? "secondary" : "outline"} onClick={() => field.onChange(part.reference)}>
            {part.reference} (V)
          </GalvanicaButton>)}
      </div>
    } />}
    {type === A.Dc && source && <label>Start<GalvanicaInput type="number" step="any" required {...register("start", { valueAsNumber: true })} /></label>}
    {(type === A.Tran || type === A.Dc && source) && <>
      <label>{type === A.Tran ? "Stop (s)" : "Stop"}<GalvanicaInput type="number" step="any" required {...register("stop", { valueAsNumber: true })} /></label>
      <label>{type === A.Tran ? "Step (s)" : "Step"}<GalvanicaInput type="number" step="any" required {...register("step", { valueAsNumber: true })} /></label>
    </>}
    {type && <GalvanicaButton type="submit" color="primary" icon={Play} disabled={!formState.isValid || formState.isSubmitting}>
      {formState.isSubmitting && <GalvanicaSpinner />}Run {ANALYSIS_NAMES[type]}
    </GalvanicaButton>}
    {formState.errors.root && <Recovery retry={() => clearErrors()} />}
  </form>
}
