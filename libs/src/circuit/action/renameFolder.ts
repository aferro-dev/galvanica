import { z } from "zod"
import { empty, type TEndpoint } from "../../common"
import { folder, name } from "../view"

export const renameFolderBody = z.strictObject({ previousName: name, name })

export const renameFolderEndpoint = {
  method: "patch",
  path: "/circuit/folder/rename",
  description: "Rename a circuit folder",
  params: empty,
  body: renameFolderBody,
  query: empty,
  output: folder
} satisfies TEndpoint
