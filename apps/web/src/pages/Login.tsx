import { useState } from "react"
import { INTERNAL_ERROR } from "@galvanica/common/constants"
import { ErrorBoundary } from "@/components/ErrorBoundary"
import { ThemeToggle } from "@/theme/ThemeToggle"
import { Brand } from "@/dashboard/Brand"
import { zodResolver } from "@hookform/resolvers/zod"
import { registerAction, loginAction, sessionAction, credentials, registration } from "@galvanica/auth/action"
import { useAction } from "@galvanica/common/hooks"
import { useForm } from "react-hook-form"
import { GalvanicaButton, GalvanicaInput } from "@/components/galvanica"
import { client } from "@/providers/ApiProvider"

export const Login = () => {
  const [creating, setCreating] = useState(false)
  return <main className="login gridplace">
    <aside><ErrorBoundary><ThemeToggle /></ErrorBoundary></aside>
    <ErrorBoundary>
      {creating ? <RegisterForm onSwitch={() => setCreating(false)} /> : <LoginForm onSwitch={() => setCreating(true)} />}
    </ErrorBoundary>
  </main>
}

const LoginForm = ({ onSwitch }: { onSwitch: () => void }) => {
  const form = useForm({ resolver: zodResolver(credentials) })
  const login = useAction(loginAction)
  return <form className="login-card" onSubmit={form.handleSubmit(body => login.mutate({ params: {}, body, query: {} }, {
    onSuccess: () => client.invalidateQueries({ queryKey: [sessionAction.path] })
  }))}>
    <ErrorBoundary><Brand /></ErrorBoundary>
    <label>Username<GalvanicaInput autoFocus autoComplete="username" required {...form.register("username")} /></label>
    <label>Password<GalvanicaInput type="password" autoComplete="current-password" required {...form.register("password")} /></label>
    {login.isError && <p role="alert">Sign-in failed</p>}
    <GalvanicaButton type="submit" color="primary" disabled={login.isPending}>Sign in</GalvanicaButton>
    <GalvanicaButton type="button" variant="ghost" disabled={login.isPending} onClick={onSwitch}>Create account</GalvanicaButton>
  </form>
}

const RegisterForm = ({ onSwitch }: { onSwitch: () => void }) => {
  const form = useForm({ resolver: zodResolver(registration) })
  const register = useAction(registerAction)
  return <form className="login-card" onSubmit={form.handleSubmit(body => register.mutate({ params: {}, body, query: {} }, {
    onSuccess: () => client.invalidateQueries({ queryKey: [sessionAction.path] })
  }))}>
    <ErrorBoundary><Brand /></ErrorBoundary>
    <label>Username<GalvanicaInput autoFocus autoComplete="username" required aria-invalid={!!form.formState.errors.username} {...form.register("username")} /></label>
    <label>Password<GalvanicaInput type="password" autoComplete="new-password" required {...form.register("password")} /></label>
    <label>Confirm password<GalvanicaInput type="password" autoComplete="new-password" required
      aria-invalid={!!form.formState.errors.confirmPassword} aria-describedby="confirmation-error" {...form.register("confirmPassword")} /></label>
    {form.formState.errors.confirmPassword && <p id="confirmation-error" role="alert">{form.formState.errors.confirmPassword.message}</p>}
    {register.isError && <p role="alert">{INTERNAL_ERROR}</p>}
    <GalvanicaButton type="submit" color="primary" disabled={register.isPending}>Create account</GalvanicaButton>
    <GalvanicaButton type="button" variant="ghost" disabled={register.isPending} onClick={onSwitch}>Sign in</GalvanicaButton>
  </form>
}
