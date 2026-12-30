import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import { Resvg } from "@resvg/resvg-js"
import { PREVIEW_SIZE } from "@galvanica/schematic/constants"
import { storedSchematic } from "@galvanica/schematic/view"
import type { ResponseInputItem } from "openai/resources/responses/responses"
import { MessageRoleEnum } from "@galvanica/chat/constants"
import { INTERNAL_ERROR } from "@galvanica/common/constants"
import type { TStoredMessage, TToolDefinition } from "../../models"
import type { TToolExecution } from "@galvanica/ai/tools/models"

export const OpenAIAdapter = (() => {
  const preview = (output: string) => {
    const { svg, ...metadata } = storedSchematic.parse(JSON.parse(output))
    const image = new Resvg(svg, { background: "white" })
    const mode = image.width >= image.height ? "width" : "height"
    const png = new Resvg(svg, { background: "white", fitTo: { mode, value: PREVIEW_SIZE } }).render().asPng()
    return [
      { type: "input_text" as const, text: JSON.stringify(metadata) },
      { type: "input_image" as const, detail: "high" as const, image_url: "data:image/png;base64," + png.toString("base64") }
    ]
  }

  const result = (call: TToolExecution): ResponseInputItem => ({
    type: "function_call_output", call_id: call.id, output: call.failed ? INTERNAL_ERROR : call.name === ToolNameEnum.ReadSchematic ? preview(call.output) : call.output
  })

  const history = (messages: TStoredMessage[]) => {
    const input: ResponseInputItem[] = []
    for (const message of messages) {
      if (message.role === MessageRoleEnum.Error) continue
      for (const call of message.executions) {
        input.push({
          type: "function_call", call_id: call.id, name: call.name, arguments: call.arguments
        }, result(call))
      }
      if (message.content) input.push({ role: message.role, content: message.content })
    }
    return input
  }

  const tool = (definition: TToolDefinition) => ({
    type: "function" as const, ...definition, strict: false
  })

  return { history, result, tool }
})()
