import type { TComponentName } from "@galvanica/component/constants"

export const BRANCH_PREFIX: Partial<Record<TComponentName, string>> = {
  voltage: "v", inductor: "l"
}
