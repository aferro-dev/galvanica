import { empty, ok, type TEndpoint } from "../../common"

export const logoutAction = {
  method: "post",
  path: "/auth/logout",
  description: "Sign out",
  params: empty,
  body: empty,
  query: empty,
  output: ok
} satisfies TEndpoint
