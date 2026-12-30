import { getNetlistEndpoint } from "@galvanica/circuit/view"
import { useView } from "@galvanica/common/hooks"
import { Recovery } from "@/components/ErrorBoundary"

export const Netlist = ({ id }: { id: string }) => {
  const result = useView(getNetlistEndpoint, { params: { id }, body: {}, query: {} })
  if (result.isError) return <Recovery retry={result.refetch} />
  return <pre>{result.data?.netlist}</pre>
}
