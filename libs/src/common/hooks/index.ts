import { API_PREFIX, REQUEST_HEADER, REQUEST_VALUE, WAIT_HEADER, WAIT_FOR_JOB } from "../constants"
import axios from "axios"
import { useQuery, useMutation } from "@tanstack/react-query"
import type { z } from "zod"
import { Http, type TEndpoint, type TInput } from ".."

export const ApiClient = (() => {
  const call = async <E extends TEndpoint>(endpoint: E, input: z.input<TInput<E>>, wait = false): Promise<z.output<E["output"]>> => {
    const { params, query, body } = Http.input(endpoint).parse(input)
    const { data } = await axios.request({
      url: API_PREFIX + Http.addParams(endpoint.path, params), method: endpoint.method, params: query,
      headers: { [REQUEST_HEADER]: REQUEST_VALUE, ...(wait && { [WAIT_HEADER]: WAIT_FOR_JOB }) }, data: endpoint.method === "get" ? undefined : body
    })
    return endpoint.output.parse(data) as z.output<E["output"]>
  }

  return { call }
})()

export const useView = <E extends TEndpoint>(endpoint: E, input: z.input<TInput<E>>, enabled = true) => {
  return useQuery({ queryKey: [endpoint.path, input], queryFn: () => ApiClient.call(endpoint, input), enabled })
}
export const useAction = <E extends TEndpoint>(endpoint: E) => {
  return useMutation({ mutationFn: (input: z.input<TInput<E>>) => ApiClient.call(endpoint, input) })
}
