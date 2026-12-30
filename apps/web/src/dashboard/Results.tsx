import { ErrorBoundary, Recovery, useBoundaryError } from "@/components/ErrorBoundary"
import { useEffect, useState } from "react"
import { Activity, PanelBottomClose, PanelBottomOpen, ChevronLeft, ChevronRight, History, X } from "lucide-react"
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { AnalysisEnum as A, JobEnum } from "@galvanica/simulation/constants"
import { ApiClient, useView } from "@galvanica/common/hooks"
import { plotSimulationEndpoint, listSimulationsEndpoint, readSimulationEndpoint, type TJob } from "@galvanica/simulation/view"
import type { TCircuit } from "@galvanica/circuit/view"
import { listVerificationsEndpoint } from "@galvanica/verification/view"
import { GalvanicaButton, GalvanicaIconButton, GalvanicaSpinner } from "@/components/galvanica"
import { SimulationForm } from "./SimulationForm"
import { ANALYSIS_NAMES, RUN_TIME, READOUT, CHART_HEIGHT, HISTORY_PAGE_SIZE, AXIS_FORMAT, AXIS_TICK_GAP, MILLISECONDS_PER_SECOND, HERTZ_PER_KILOHERTZ } from "./constants"

const Scale = (() => {
  const format = (value: number, unit: string) => {
    if (unit === "s" && value > 0 && value < 1) return AXIS_FORMAT.format(value * MILLISECONDS_PER_SECOND) + " ms"
    if (unit === "Hz" && value >= HERTZ_PER_KILOHERTZ) return AXIS_FORMAT.format(value / HERTZ_PER_KILOHERTZ) + " kHz"
    return AXIS_FORMAT.format(value) + " " + unit
  }
  return { format }
})()

const RunName = ({ job }: { job: TJob }) => {
  const a = job.analysis
  return <span className="run-name">
    <strong>{ANALYSIS_NAMES[a.type]}</strong>
    {a.type === A.Ac && <span>{Scale.format(a.startFrequency, "Hz")} – {Scale.format(a.stopFrequency, "Hz")}</span>}
    {a.type === A.Dc && <span>{a.source} · {a.start} → {a.stop}</span>}
    {a.type === A.Tran && <span>{Scale.format(a.stop, "s")}</span>}
    <time dateTime={job.createdAt}>{RUN_TIME.format(new Date(job.createdAt))}</time>
  </span>
}

export const Results = ({ graph, visible, onVisibleChange, readOnly }: { readOnly: boolean, graph: TCircuit, visible: boolean, onVisibleChange: (visible: boolean) => void }) => {
  const fail = useBoundaryError()
  const [offset, setOffset] = useState(0)
  const [history, setHistory] = useState(false)
  const [configuring, setConfigure] = useState(false)
  const configure = configuring && !readOnly
  const [selected, setSelected] = useState<string>()
  const args = { params: {}, body: {}, query: { circuitId: graph.id } }
  const simulations = useView(listSimulationsEndpoint, args)
  const archive = useView(listSimulationsEndpoint, { ...args, query: { ...args.query, offset, limit: HISTORY_PAGE_SIZE } }, history)
  const reports = useView(listVerificationsEndpoint, args)
  const latest = simulations.data?.items[0]
  const current = useView(readSimulationEndpoint, { params: { id: selected! }, body: {}, query: {} }, !!selected)
  const job = selected ? current.data : latest
  useEffect(() => {
    if (job?.status !== JobEnum.Running) return
    let active = true
    void ApiClient.call(readSimulationEndpoint, { params: { id: job.id }, body: {}, query: {} }, true)
      .then(() => { if (active) void (selected ? current.refetch() : simulations.refetch()) })
      .catch(error => { if (active) { void simulations.refetch(); fail(error) } })
    return () => { active = false }
  }, [job?.id, job?.status, selected])
  const onRun = async () => {
    await simulations.refetch()
    setSelected(undefined)
    setConfigure(false)
  }
  return <section className="results" data-expanded={visible}>
    <div className="run-bar">
      {visible && job && !configure && !history && <RunName job={job} />}
      {job && !configure && !history && job.status !== JobEnum.Completed &&
        <span className="run-status" role="status" data-busy={job.status === JobEnum.Running} data-failed={job.status === JobEnum.Failed}>
          {job.status === JobEnum.Running && <GalvanicaSpinner />}{job.status}
        </span>}
      <div className="actions">
        <GalvanicaButton icon={visible && configure ? X : Activity} size="sm" color={visible && configure ? "neutral" : "primary"}
          disabled={readOnly} aria-expanded={visible && configure} onClick={() => { onVisibleChange(true); setConfigure(!visible || !configure); setHistory(false) }}>
          Simulate
        </GalvanicaButton>
        {latest && <GalvanicaButton icon={History} variant="ghost" size="sm" aria-expanded={visible && history}
          onClick={() => { onVisibleChange(true); setOffset(0); setHistory(!visible || !history); setConfigure(false) }}>History</GalvanicaButton>}
        <GalvanicaIconButton icon={visible ? PanelBottomClose : PanelBottomOpen} aria-expanded={visible}
          aria-label={visible ? "Hide simulation" : "Show simulation"} variant="ghost" onClick={() => onVisibleChange(!visible)} />
      </div>
    </div>
    <div hidden={!visible}>
      {configure && <ErrorBoundary><SimulationForm graph={graph} initial={job?.analysis} onRun={onRun} /></ErrorBoundary>}
      {simulations.isError && <Recovery retry={() => void simulations.refetch()} />}
      {selected && current.isError && <Recovery retry={() => void current.refetch()} />}
      {history && <div className="run-history">
        {archive.isError && <Recovery retry={() => void archive.refetch()} />}
        {archive.data?.items.map(item => <GalvanicaButton key={item.id} variant={item.id === job?.id ? "secondary" : "ghost"}
          onClick={() => { setSelected(item.id); setHistory(false) }}>
          <RunName job={item} />{item.status !== JobEnum.Completed && item.status}
        </GalvanicaButton>)}
        {archive.data && archive.data.total > HISTORY_PAGE_SIZE && <div className="actions">
          <GalvanicaIconButton aria-label="Previous" icon={ChevronLeft} disabled={!offset} onClick={() => setOffset(offset - HISTORY_PAGE_SIZE)} />
          <GalvanicaIconButton aria-label="Next" icon={ChevronRight} disabled={offset + HISTORY_PAGE_SIZE >= archive.data.total} onClick={() => setOffset(offset + HISTORY_PAGE_SIZE)} />
        </div>}
      </div>}
      {!history && !configure && job && <>
        {job.status === JobEnum.Completed && <ErrorBoundary key={job.id}><Plot job={job} /></ErrorBoundary>}
        {reports.isError && <Recovery retry={() => void reports.refetch()} />}
        {reports.data?.items.map(report => report.simulationId === job.id &&
          <ErrorBoundary key={report.id}><div>{report.checks.map((check, i) => <div className="check" key={i}>
            <span>{check.target.metric}</span>
            {check.reading && <strong>{READOUT.format(check.reading.value)} {check.reading.unit}</strong>}
            <span>{check.status}</span>
          </div>)}</div></ErrorBoundary>)}
      </>}
    </div>
  </section>
}

const Plot = ({ job }: { job: TJob }) => {
  const { data, isError, refetch } = useView(plotSimulationEndpoint, { params: { id: job.id }, body: {}, query: {} })
  const [index, setIndex] = useState(0)
  if (isError) return <Recovery retry={() => void refetch()} />
  if (!data) return <GalvanicaSpinner />
  if (job.analysis.type === A.Op) return <dl className="readings">
    {data.traces.map(item => <div key={item.name}>
      <dt>{item.unit === "V" ? "Voltage" : "Current"} · {item.label}</dt>
      <dd>{READOUT.format(item.last)} {item.unit}</dd>
    </div>)}
  </dl>
  const trace = data.traces[index]
  return <div className="plot">
    <div className="signal-list">
      {data.traces.map((item, i) =>
        <GalvanicaButton key={item.name} variant={index === i ? "secondary" : "ghost"} size="sm"
          aria-pressed={index === i} onClick={() => setIndex(i)}>
          <span>{item.unit}</span>{item.label}
        </GalvanicaButton>)}
    </div>
    <ErrorBoundary resetKey={index}><ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <LineChart data={trace.points} margin={{ left: 8, right: 26, top: 10 }}>
        <CartesianGrid vertical={false} stroke="var(--edge)" />
        <XAxis type="number" domain={["dataMin", "dataMax"]} scale={job.analysis.type === A.Ac ? "log" : "linear"}
          dataKey="x" minTickGap={AXIS_TICK_GAP} tickFormatter={v => Scale.format(v, data.axis.unit)} />
        <YAxis tickFormatter={v => READOUT.format(v) + " " + trace.unit} />
        <Tooltip formatter={v => [READOUT.format(Number(v)) + " " + trace.unit, trace.label]}
          labelFormatter={v => READOUT.format(Number(v)) + " " + data.axis.unit} />
        <Line isAnimationActive={false} dataKey="y" name={trace.label} stroke="var(--color-primary)" strokeWidth={2} dot={trace.points.length === 1} />
      </LineChart>
    </ResponsiveContainer></ErrorBoundary>
  </div>
}
