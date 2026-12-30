import { empty, type TEndpoint } from "../../common"
import { library } from "./schemas"

export const readLibraryEndpoint = {
  method: "get",
  path: "/circuit/library",
  description: "List circuits grouped by folder",
  params: empty,
  body: empty,
  query: empty,
  output: library
} satisfies TEndpoint
