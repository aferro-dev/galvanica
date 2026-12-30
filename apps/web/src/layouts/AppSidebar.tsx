import { useEffect, useRef, useState } from "react"
import { Check, Ellipsis, Folder, FolderOpen, CircuitBoard, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Plus, Trash2, UserRound, X } from "lucide-react"
import { logoutAction } from "@galvanica/auth/action"
import { renameFolderEndpoint, organizeCircuitEndpoint, createCircuitEndpoint, deleteCircuitEndpoint } from "@galvanica/circuit/action"
import { readLibraryEndpoint, readCircuitEndpoint, type TLibraryItem, type TLibrary } from "@galvanica/circuit/view"
import { ApiClient, useView } from "@galvanica/common/hooks"
import { ErrorBoundary, Recovery, useBoundaryError } from "@/components/ErrorBoundary"
import { GalvanicaInput, GalvanicaButton, GalvanicaConfirmation, GalvanicaIconButton, GalvanicaSpinner } from "@/components/galvanica"
import { ThemeToggle } from "@/theme/ThemeToggle"
import { client } from "@/providers/ApiProvider"
import { MOBILE_QUERY } from "./constants/mobileQuery"
import { SIDEBAR_KEY } from "./constants/sidebarKey"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

type TSidebarProps = {
  current: string | null
  executing: string | null
  starting: boolean
  username: string
  select: (id: string | null) => void
}

export const AppSidebar = ({ current, executing, starting, username, select }: TSidebarProps) => {
  const fail = useBoundaryError()
  const drawer = useRef<HTMLDialogElement>(null)
  const [mobile, setMobile] = useState(() => matchMedia(MOBILE_QUERY).matches)
  const [compact, setCompact] = useState(() => localStorage.getItem(SIDEBAR_KEY) === "true")
  const [creating, setCreating] = useState(false)
  const circuits = useView(readLibraryEndpoint, { body: {}, query: {}, params: {} })
  const folded = compact && !mobile
  useEffect(() => {
    const media = matchMedia(MOBILE_QUERY)
    const resize = () => setMobile(media.matches)
    media.addEventListener("change", resize)
    return () => media.removeEventListener("change", resize)
  }, [])
  const navigate = (id: string | null) => {
    drawer.current?.close()
    select(id)
  }
  const toggle = () => {
    if (mobile) return drawer.current?.close()
    setCompact(!compact)
    localStorage.setItem(SIDEBAR_KEY, String(!compact))
  }
  const create = async () => {
    setCreating(true)
    try {
      const created = await ApiClient.call(createCircuitEndpoint, {
        params: {}, query: {}, body: {}
      })
      navigate(created.id)
      await client.invalidateQueries({ queryKey: [readLibraryEndpoint.path] })
    } finally {
      setCreating(false)
    }
  }
  const sidebar = <aside className="app-sidebar" data-folded={folded}>
    <div className="sidebar-head">
      <GalvanicaButton variant="ghost" aria-label="Galvanica" onClick={() => navigate(null)}>
        <img src="/icon.svg" width="30" height="30" alt="" />
        <span>Galvanica</span>
      </GalvanicaButton>
      <GalvanicaIconButton variant="ghost" icon={mobile ? X : folded ? PanelLeftOpen : PanelLeftClose}
        aria-label={mobile ? "Close" : folded ? "Show sidebar" : "Hide sidebar"} aria-expanded={!folded} onClick={toggle} />
    </div>
    <GalvanicaButton icon={Plus} color="primary" aria-label="New circuit" disabled={executing !== null || starting || creating || !circuits.data}
      onClick={() => void create().catch(fail)}><span>New circuit</span></GalvanicaButton>
    <div className="sidebar-shortcut" inert={!folded}>
      <GalvanicaIconButton icon={CircuitBoard} variant="ghost" aria-label="Circuits" onClick={toggle} />
    </div>
    <nav className="circuit-library" aria-label="Circuits" inert={folded}>
      <h2>Circuits</h2>
      <div className="links">
        {circuits.isPending && <GalvanicaSpinner />}
        {circuits.isError && <Recovery retry={() => void circuits.refetch()} />}
        {circuits.data && <Library library={circuits.data} current={current} executing={executing} navigate={navigate} />}
      </div>
    </nav>
    <footer>
      <div className="account"><UserRound size={16} /><span>{username}</span></div>
      <ErrorBoundary><ThemeToggle /></ErrorBoundary>
      <ErrorBoundary><SignOut /></ErrorBoundary>
    </footer>
  </aside>
  if (!mobile) return sidebar
  return <>
    <GalvanicaIconButton icon={Menu} className="sidebar-trigger" aria-label="Circuits" variant="ghost" onClick={() => drawer.current?.showModal()} />
    <dialog ref={drawer} aria-label="Circuits" onClick={event => {
      if (event.target === drawer.current) drawer.current.close()
    }}>{sidebar}</dialog>
  </>
}

const SignOut = () => {
  const fail = useBoundaryError()
  const signOut = async () => {
    await ApiClient.call(logoutAction, { params: {}, body: {}, query: {} })
    client.clear()
    window.location.replace("/login")
  }
  return <GalvanicaIconButton icon={LogOut} color="destructive" aria-label="Sign out" variant="ghost" onClick={() => void signOut().catch(fail)} />
}

const DeleteCircuit = ({ id, name, onDeleted, disabled }: { name: string, disabled: boolean, id: string, onDeleted: () => void }) => {
  const fail = useBoundaryError()
  const remove = async () => {
    await ApiClient.call(deleteCircuitEndpoint, { params: { id }, body: {}, query: {} })
    onDeleted()
    await client.invalidateQueries({ queryKey: [readLibraryEndpoint.path] })
  }
  return <GalvanicaConfirmation title="Delete circuit?" subject={name} action="Delete circuit"
    icon={Trash2} disabled={disabled} onConfirm={() => remove().catch(fail)} />
}

const FolderForm = ({ close, folder }: { close: () => void, folder: TLibrary["folders"][number] }) => {
  const fail = useBoundaryError()
  const form = useForm({ resolver: zodResolver(renameFolderEndpoint.body), defaultValues: { previousName: folder.name, name: folder.name } })
  const save = form.handleSubmit(async body => {
    await ApiClient.call(renameFolderEndpoint, { body, params: {}, query: {} })
    await client.invalidateQueries({ queryKey: [readLibraryEndpoint.path] })
    close()
  })
  return <form className="library-form" onSubmit={event => void save(event).catch(fail)} onKeyDown={event => { if (event.key === "Escape") close() }}>
    <GalvanicaInput autoFocus required aria-label="Folder name" {...form.register("name")} />
    <GalvanicaIconButton icon={Check} aria-label="Save folder" type="submit" disabled={form.formState.isSubmitting} />
    <GalvanicaIconButton icon={X} aria-label="Cancel" type="button" variant="ghost" onClick={close} />
  </form>
}

type TLibraryProps = Pick<TSidebarProps, "current" | "executing"> & {
  library: TLibrary, navigate: (id: string | null) => void
}

const Library = (props: TLibraryProps) => <>
  {props.library.folders.map(folder => <ErrorBoundary key={folder.name}>
    <FolderGroup {...props} folder={folder} />
  </ErrorBoundary>)}
  {props.library.items.map(item => <ErrorBoundary key={item.id}><CircuitLink {...props} item={item} /></ErrorBoundary>)}
</>

const FolderGroup = ({ folder, ...props }: TLibraryProps & { folder: TLibrary["folders"][number] }) => {
  const [open, setOpen] = useState(true)
  const [editing, setEditing] = useState(false)
  const disabled = props.executing !== null
  return <section className="folder-group">
    {editing && !disabled ? <FolderForm folder={folder} close={() => setEditing(false)} /> : <div className="circuit-link folder-heading">
    <GalvanicaButton icon={open ? FolderOpen : Folder} variant="ghost" aria-expanded={open} onClick={() => setOpen(!open)}>
      <span>{folder.name}</span>
    </GalvanicaButton>
      <GalvanicaIconButton icon={Ellipsis} variant="ghost" size="icon-sm" aria-label="Folder options"
        disabled={disabled} onClick={() => setEditing(true)} />
    </div>}
    {open && folder.items.map(item => <ErrorBoundary key={item.id}><CircuitLink {...props} item={item} /></ErrorBoundary>)}
  </section>
}

const CircuitLink = ({ item, current, executing, navigate, library }: TLibraryProps & { item: TLibraryItem }) => {
  const [editing, setEditing] = useState(false)
  const disabled = executing !== null
  if (editing && !disabled) return <Organize item={item} library={library} close={() => setEditing(false)} />
  return <div className="circuit-link" data-current={current === item.id}>
    <GalvanicaButton icon={CircuitBoard} variant="ghost" aria-current={current === item.id ? "page" : undefined}
      onClick={() => navigate(item.id)}><span>{item.name}</span></GalvanicaButton>
    <GalvanicaIconButton icon={Ellipsis} variant="ghost" size="icon-sm" aria-label="Circuit options" disabled={disabled}
      onClick={() => setEditing(true)} />
    {!disabled && <DeleteCircuit name={item.name} disabled={disabled} id={item.id} onDeleted={() => { if (current === item.id) navigate(null) }} />}
  </div>
}

const Organize = ({ item, library, close }: { item: TLibraryItem, library: TLibrary, close: () => void }) => {
  const fail = useBoundaryError()
  const form = useForm({ resolver: zodResolver(organizeCircuitEndpoint.body),
    defaultValues: { name: item.name, folder: item.folder } })
  const save = form.handleSubmit(async body => {
    await ApiClient.call(organizeCircuitEndpoint, { params: { id: item.id }, body, query: {} })
    await Promise.all([readLibraryEndpoint, readCircuitEndpoint].map(view =>
      client.invalidateQueries({ queryKey: [view.path] })))
    close()
  })
  return <form onSubmit={event => void save(event).catch(fail)} onKeyDown={event => { if (event.key === "Escape") close() }}>
    <div className="library-form">
      <GalvanicaInput autoFocus required aria-label="Circuit name" {...form.register("name")} />
      <GalvanicaIconButton icon={Check} aria-label="Save circuit" type="submit" disabled={form.formState.isSubmitting} />
      <GalvanicaIconButton icon={X} aria-label="Cancel" type="button" variant="ghost" onClick={close} />
    </div>
    <Controller control={form.control} name="folder" render={({ field }) => <div className="folder-options">
      <GalvanicaInput aria-label="Folder name" name={field.name} ref={field.ref} onBlur={field.onBlur}
        value={field.value ?? ""} onChange={event => field.onChange(event.target.value || null)} />
      <GalvanicaButton type="button" variant={field.value === null ? "secondary" : "ghost"} icon={CircuitBoard}
        onClick={() => field.onChange(null)}>Circuits</GalvanicaButton>
      {library.folders.map(folder => <GalvanicaButton key={folder.name} type="button" icon={Folder}
        variant={field.value === folder.name ? "secondary" : "ghost"} onClick={() => field.onChange(folder.name)}>
        <span>{folder.name}</span>
      </GalvanicaButton>)}
    </div>} />
  </form>
}
