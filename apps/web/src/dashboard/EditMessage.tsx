import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowUp, X } from "lucide-react"
import { editPrompt, type TEditPrompt } from "@galvanica/chat/action"
import { INTERNAL_ERROR } from "@galvanica/common/constants"
import { GalvanicaIconButton, GalvanicaSpinner, GalvanicaTextarea } from "@/components/galvanica"

export const EditMessage = ({ initial, cancel, save }: {
  initial: TEditPrompt, cancel: () => void, save: (body: TEditPrompt) => Promise<void>
}) => {
  const { register, handleSubmit, formState, setError } = useForm({
    resolver: zodResolver(editPrompt), defaultValues: initial, mode: "onChange"
  })
  const submit = handleSubmit(async body => {
    try {
      await save(body)
    } catch {
      setError("root", { message: INTERNAL_ERROR })
    }
  })
  return <form className="edit-message" onSubmit={submit}>
    <GalvanicaTextarea autoFocus aria-label="Edit message" {...register("content")} disabled={formState.isSubmitting}
      onKeyDown={event => {
        if (formState.isSubmitting || event.nativeEvent.isComposing) return
        if (event.key === "Escape") cancel()
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault()
          event.currentTarget.form?.requestSubmit()
        }
      }} />
    <div className="actions">
      {formState.errors.root && <span role="alert">{formState.errors.root.message}</span>}
      <GalvanicaIconButton type="button" icon={X} variant="ghost" aria-label="Cancel" disabled={formState.isSubmitting} onClick={cancel} />
      <GalvanicaIconButton type="submit" icon={ArrowUp} color="primary" aria-label="Save and regenerate"
        disabled={formState.isSubmitting || !formState.isValid} />
      {formState.isSubmitting && <GalvanicaSpinner />}
    </div>
  </form>
}
