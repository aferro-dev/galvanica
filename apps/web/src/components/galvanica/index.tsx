import { Slot } from "radix-ui"
import { useId, useRef, useState, type ComponentProps } from "react"
import type { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "cn"

type TButtonProps = Omit<ComponentProps<typeof Button>, "color"> & {
  color?: "neutral" | "primary" | "destructive"
  icon?: LucideIcon
}
export const GalvanicaButton = ({ color = "neutral", icon: Icon, children, variant = "outline", className, ...props }: TButtonProps) => {
  return <Button className={cn(className, color === "destructive" && children && "bg-destructive text-white dark:bg-destructive dark:text-black dark:hover:bg-destructive/90")} variant={color === "primary" ? "default" : color === "destructive" ? "destructive" : variant} {...props}>
    {Icon && <Icon aria-hidden />}{props.asChild ? <Slot.Slottable>{children}</Slot.Slottable> : children}
  </Button>
}
export const GalvanicaIconButton = ({ floating, className, ...props }: TButtonProps & {
  icon: LucideIcon, "aria-label": string, floating?: boolean
}) => {
  return <GalvanicaButton size="icon" className={cn(floating && "fixed bottom-6 right-6 rounded-full", className,
    props.color === "destructive" && "bg-transparent text-destructive hover:bg-destructive/10 hover:text-destructive dark:bg-transparent dark:text-destructive dark:hover:bg-destructive/10")} {...props} />
}
export const GalvanicaInput = Input
export const GalvanicaTextarea = Textarea
export { Spinner as GalvanicaSpinner } from "@/components/ui/spinner"

export const GalvanicaConfirmation = ({ title, subject, action, icon, disabled, onConfirm }: {
  title: string, subject: string, action: string, icon: LucideIcon, disabled: boolean, onConfirm: () => Promise<void>
}) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const [busy, setBusy] = useState(false)
  const confirmAction = async () => {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      dialog.current?.close()
      setBusy(false)
    }
  }
  return <>
    <GalvanicaIconButton icon={icon} color="destructive" disabled={disabled || busy} aria-label={action}
      aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} />
    <dialog ref={dialog} role="alertdialog" className="confirmation" aria-labelledby={titleId}
      aria-describedby={descriptionId} onCancel={event => { if (busy) event.preventDefault() }}>
      <h2 id={titleId}>{title}</h2>
      <p id={descriptionId}>{subject}</p>
      <div className="actions">
        <GalvanicaButton disabled={busy} onClick={() => dialog.current?.close()}>Cancel</GalvanicaButton>
        <GalvanicaButton color="destructive" disabled={disabled || busy} onClick={() => void confirmAction()}>{action}</GalvanicaButton>
      </div>
    </dialog>
  </>
}

export const GalvanicaDialog = ({ title, description, onClose, children }: {
  title: string, description: string, onClose: () => void, children: ComponentProps<"dialog">["children"]
}) => {
  const titleId = useId()
  const descriptionId = useId()
  return <dialog className="confirmation" ref={element => { element?.showModal() }}
    aria-labelledby={titleId} aria-describedby={descriptionId} onCancel={onClose}>
    <h2 id={titleId}>{title}</h2>
    <p id={descriptionId}>{description}</p>
    {children}
  </dialog>
}
