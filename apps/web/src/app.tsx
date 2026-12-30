import { ErrorBoundary } from "@/components/ErrorBoundary"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { sessionAction } from "@galvanica/auth/action"
import { useView } from "@galvanica/common/hooks"
import { Login } from "./pages/Login"
import { Workspace } from "./dashboard/Workspace"
import { ApiProvider } from "./providers/ApiProvider"
import "./styles/globals.css"

const Session = () => {
  const session = useView(sessionAction, { params: {}, body: {}, query: {} })
  if (session.isPending) return <main className="gridplace"><img src="/icon.svg" width="48" alt="Galvanica" /></main>
  return <Routes>
    <Route path="/login" element={session.data ? <Navigate to="/" replace /> : <ErrorBoundary className="page-recovery"><Login /></ErrorBoundary>} />
    <Route path="*" element={session.data ? <ErrorBoundary className="page-recovery"><Workspace username={session.data.user.username} chatEnabled={session.data.chatEnabled} /></ErrorBoundary> : <Navigate to="/login" replace />} />
  </Routes>
}
export const App = () => {
  return <ApiProvider><BrowserRouter><ErrorBoundary className="page-recovery"><Session /></ErrorBoundary></BrowserRouter></ApiProvider>
}
