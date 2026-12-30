import { BrowserErrors } from "@/lib/browserErrors"
import type { ErrorInfo } from "react"
import { Component, useState, type ReactNode } from "react"
import { CircleAlert, RefreshCw } from "lucide-react"
import { INTERNAL_ERROR } from "@galvanica/common/constants"
import { GalvanicaIconButton } from "@/components/galvanica"

type TBoundaryProps = {
  children: ReactNode
  resetKey?: string | number | null
  className?: string
  root?: boolean
}

export const Recovery = ({ retry, className }: { retry: () => void, className?: string }) =>
  <div className={className}>
    <div className="recovery" role="alert">
      <CircleAlert size={16} aria-hidden />
      <span>{INTERNAL_ERROR}</span>
      <GalvanicaIconButton icon={RefreshCw} variant="ghost" size="icon-sm" aria-label="Retry" onClick={retry} />
    </div>
  </div>

export class ErrorBoundary extends Component<TBoundaryProps> {
  state = { failed: false }

  static getDerivedStateFromError = () => ({ failed: true })

  componentDidCatch = (error: Error, info: ErrorInfo) => {
    BrowserErrors.report(error, info.componentStack)
  }

  componentDidUpdate = (previous: TBoundaryProps) => {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) this.reset()
  }

  reset = () => this.setState({ failed: false })

  render = () => {
    if (!this.state.failed) return this.props.children
    if (this.props.root) return <main className="gridplace">
      <a className="boot-recovery" href={window.location.href}>
        <img src="/icon.svg" width="48" alt="Galvanica" />
        <span role="alert">{INTERNAL_ERROR}</span>
      </a>
    </main>
    return <Recovery retry={this.reset} className={this.props.className} />
  }
}


export const useBoundaryError = () => {
  const [failure, setFailure] = useState<{ error: unknown }>()
  if (failure) throw failure.error
  return (error: unknown) => setFailure({ error })
}
