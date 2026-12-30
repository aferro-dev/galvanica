import { ToolFields } from "../toolFields"
import { useMemo, useState } from "react"
import { Ban, CheckCircle2, ChevronDown, CircleAlert } from "lucide-react"
import { PHASE_LABELS, RUN_TIME } from "@/dashboard/constants"
import { ReplyEnum } from "@galvanica/chat/constants"
import type { TToolResult } from "@galvanica/chat/view"
import { GalvanicaButton, GalvanicaSpinner } from "@/components/galvanica"

const indicators = {
  [ReplyEnum.Running]: GalvanicaSpinner,
  [ReplyEnum.Completed]: CheckCircle2,
  [ReplyEnum.Failed]: CircleAlert,
  [ReplyEnum.Stopped]: Ban
}

export const ToolResult = ({ tool }: { tool: TToolResult }) => {
  const [open, setOpen] = useState(false)
  const input = useMemo(() => ToolFields.visible(tool.input), [tool.input])
  const output = useMemo(() => ToolFields.visible(tool.output), [tool.output])
  const Indicator = indicators[tool.status]
  if (tool.status === ReplyEnum.Failed || tool.status === ReplyEnum.Stopped) {
    return <div className="tool-status"><Indicator aria-hidden="true" size={16} />{tool.title}</div>
  }
  if (!input.length && !output.length && !tool.image) {
    return <div className="tool-status">
      <Indicator aria-hidden="true" size={16} />{tool.title}
      {tool.phase && <span role="status">{PHASE_LABELS[tool.phase]}</span>}
      {tool.summary && <span>{tool.summary}</span>}
    </div>
  }
  return <section className={`tool-result ${tool.status}`}>
    <GalvanicaButton variant="ghost" aria-expanded={open} onClick={() => setOpen(!open)}>
      <Indicator aria-hidden="true" />
      <span>{tool.title}</span>
      {tool.phase ? <span className="tool-phase" role="status">{PHASE_LABELS[tool.phase]}</span> : <span className="sr-only">{tool.status}</span>}
      <ChevronDown aria-hidden="true" />
    </GalvanicaButton>
    {tool.summary && <p>{tool.summary}</p>}
    {open && <div className="tool-details">
      {input.length > 0 && <><h3>Input</h3><Fields rows={input} /></>}
      {(output.length > 0 || tool.image) && <h3>Result</h3>}
      {tool.image && <img alt={tool.title} src={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(tool.image)} />}
      {output.length > 0 && <Fields rows={output} />}
    </div>}
  </section>
}

const Fields = ({ rows }: { rows: ReturnType<typeof ToolFields.visible> }) =>
  <dl>{rows.map(({ label, value, isDate }, i) => <div key={i}>
    <dt>{label}</dt>
    <dd>{isDate ? <time dateTime={value}>{RUN_TIME.format(new Date(value))}</time> : value}</dd>
  </div>)}</dl>
