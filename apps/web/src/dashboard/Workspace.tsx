import { AppSidebar } from "@/layouts/AppSidebar"
import { ErrorBoundary, Recovery } from "@/components/ErrorBoundary"
import { Brand } from "./Brand"
import { CircuitBoard, MessagesSquare, PanelRightClose, PanelRightOpen } from "lucide-react"
import { useState } from "react"
import { Navigate, useLocation, useNavigate } from "react-router-dom"
import { Download, FileText, Minus, Plus, Scan } from "lucide-react"
import { Http } from "@galvanica/common"
import { API_PREFIX } from "@galvanica/common/constants"
import { exportFalstadEndpoint, exportSvgEndpoint } from "@galvanica/schematic/view"
import { readCircuitEndpoint } from "@galvanica/circuit/view"
import { useZoom } from "@/schematic/useZoom"
import { Editor } from "@/schematic/Editor"
import { useView } from "@galvanica/common/hooks"
import { GalvanicaButton, GalvanicaIconButton, GalvanicaSpinner } from "@/components/galvanica"
import { Results } from "./Results"
import { Chat } from "./Chat"

export const Workspace = ({ username, chatEnabled }: { username: string, chatEnabled: boolean }) => {
  const navigate = useNavigate()
  const { state, search } = useLocation()
  const legacyCircuit = new URLSearchParams(search).get("circuit")
  const id: string | null = state?.circuit ?? null
  const [executing, setExecuting] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [showCircuit, setShowCircuit] = useState(false)
  const active = Boolean(id || starting)
  const readOnly = starting || (id !== null && executing === id)
  const select = (next: string | null) => {
    setCollapsed(false)
    setShowCircuit(Boolean(next))
    void navigate("/", { state: { circuit: next } })
  }
  if (legacyCircuit) return <Navigate to="/" replace state={{ circuit: legacyCircuit }} />
  return <main className="workspace" data-active={active} data-collapsed={collapsed} data-preview={Boolean(id && showCircuit)}>
    <ErrorBoundary><AppSidebar username={username} current={id} executing={executing} starting={starting} select={select} /></ErrorBoundary>
    <div className="work-area">
      {id && <GalvanicaIconButton className="mobile switch-view" variant="ghost" icon={showCircuit ? MessagesSquare : CircuitBoard}
        aria-label={showCircuit ? "Chat" : "Circuit"} onClick={() => setShowCircuit(!showCircuit)} />}
      {active && <GalvanicaIconButton className="chat-toggle" variant="ghost" icon={collapsed ? PanelRightOpen : PanelRightClose}
        aria-label={collapsed ? "Show chat" : "Hide chat"} onClick={() => setCollapsed(!collapsed)} />}
    <div className="stage">
      {active && <div className="board" aria-busy={readOnly}>
        {id ? <ErrorBoundary key={id}><Circuit id={id} readOnly={readOnly} /></ErrorBoundary> : <div className="canvas gridplace"><ErrorBoundary><Brand /></ErrorBoundary></div>}
      </div>}
      <ErrorBoundary className="conversation" resetKey={id}>
        <Chat circuitId={id} enabled={chatEnabled} active={active} onStarting={setStarting} onExecuting={setExecuting} />
      </ErrorBoundary>
    </div>
    </div>
  </main>
}

const Circuit = ({ id, readOnly }: { id: string, readOnly: boolean }) => {
  const graph = useView(readCircuitEndpoint, { params: { id }, body: {}, query: {} })
  const zoom = useZoom()
  const [resultsVisible, setResultsVisible] = useState(true)
  if (graph.isError) return <Recovery retry={() => void graph.refetch()} />
  if (graph.isPending) return <div className="canvas gridplace"><GalvanicaSpinner /></div>
  return <article>
    <ErrorBoundary className="canvas gridplace" resetKey={graph.data.updatedAt}>
      <Editor key={graph.data.updatedAt + String(readOnly)} readOnly={readOnly} graph={graph.data} drawingRef={zoom.attach}>
        <div className="tabs">
        <GalvanicaIconButton aria-label="Zoom out" variant="ghost" icon={Minus} onClick={zoom.zoomOut} />
        <GalvanicaIconButton aria-label="Fit" variant="ghost" icon={Scan} onClick={zoom.fit} />
        <GalvanicaIconButton aria-label="Zoom in" variant="ghost" icon={Plus} onClick={zoom.zoomIn} />
        <GalvanicaButton aria-label="Export Falstad" variant="ghost" icon={FileText} asChild>
          <a download={graph.data.name + ".txt"} href={API_PREFIX + Http.addParams(exportFalstadEndpoint.path, { circuitId: id })}>Falstad</a>
        </GalvanicaButton>
        <GalvanicaIconButton aria-label="Download" variant="ghost" icon={Download} asChild>
          <a download={graph.data.name + ".svg"} href={API_PREFIX + Http.addParams(exportSvgEndpoint.path, { circuitId: id })} />
        </GalvanicaIconButton>
      </div>
      </Editor>
    </ErrorBoundary>
    <ErrorBoundary key={graph.data.updatedAt}><Results readOnly={readOnly} graph={graph.data} visible={resultsVisible} onVisibleChange={setResultsVisible} /></ErrorBoundary>
  </article>
}
