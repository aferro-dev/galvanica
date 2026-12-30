import type { ObjectId } from "mongodb"
import type { z } from "zod"
import { ToolNameEnum } from "@galvanica/ai/tools/constants"
import { RUN_SIMULATION_TOOL } from "./runSimulation/definition"
import { CANCEL_SIMULATION_TOOL } from "./cancelSimulation/definition"
import { PLOT_SIMULATION_TOOL } from "./plotSimulation/definition"
import { LIST_SIMULATIONS_TOOL } from "./listSimulations/definition"
import { READ_SIMULATION_TOOL } from "./readSimulation/definition"
import { READ_RESULTS_TOOL } from "./readResults/definition"
import { LIST_SIGNALS_TOOL } from "./listSignals/definition"
import { VERIFY_CIRCUIT_TOOL } from "./verifyCircuit/definition"
import { LIST_VERIFICATIONS_TOOL } from "./listVerifications/definition"
import { READ_VERIFICATION_TOOL } from "./readVerification/definition"
import { READ_LIBRARY_TOOL } from "./readLibrary/definition"
import { RENAME_FOLDER_TOOL } from "./renameFolder/definition"
import { ORGANIZE_CIRCUIT_TOOL } from "./organizeCircuit/definition"
import { SET_LAYOUT_TOOL } from "./setLayout/definition"
import { READ_SCHEMATIC_TOOL } from "./readSchematic/definition"
import { EXPORT_FALSTAD_TOOL } from "./exportFalstad/definition"
import { EXPORT_SVG_TOOL } from "./exportSvg/definition"
import { SWEEP_PARAMETER_TOOL } from "./sweepParameter/definition"
import { OPTIMIZE_CIRCUIT_TOOL } from "./optimizeCircuit/definition"
import { CANCEL_OPTIMIZATION_TOOL } from "./cancelOptimization/definition"
import { APPLY_OPTIMIZATION_TOOL } from "./applyOptimization/definition"
import { READ_OPTIMIZATION_TOOL } from "./readOptimization/definition"
import { MEASURE_TOOL } from "./measure/definition"
import { MEASURE_BATCH_TOOL } from "./measureBatch/definition"
import { LIST_MEASUREMENTS_TOOL } from "./listMeasurements/definition"
import { CREATE_CIRCUIT_TOOL } from "./createCircuit/definition"
import { UPDATE_CIRCUIT_TOOL } from "./updateCircuit/definition"
import { DELETE_CIRCUIT_TOOL } from "./deleteCircuit/definition"
import { DUPLICATE_CIRCUIT_TOOL } from "./duplicateCircuit/definition"
import { VALIDATE_CIRCUIT_TOOL } from "./validateCircuit/definition"
import { EDIT_CIRCUIT_TOOL } from "./editCircuit/definition"
import { ADD_COMPONENT_TOOL } from "./addComponent/definition"
import { UPDATE_COMPONENT_TOOL } from "./updateComponent/definition"
import { REMOVE_COMPONENT_TOOL } from "./removeComponent/definition"
import { CONNECT_TOOL } from "./connect/definition"
import { DISCONNECT_TOOL } from "./disconnect/definition"
import { LIST_CIRCUITS_TOOL } from "./listCircuits/definition"
import { READ_CIRCUIT_TOOL } from "./readCircuit/definition"
import { GET_NETLIST_TOOL } from "./getNetlist/definition"

export const ToolRegistry = (() => {
  const tools = {
    [ToolNameEnum.RunSimulation]: RUN_SIMULATION_TOOL,
    [ToolNameEnum.CancelSimulation]: CANCEL_SIMULATION_TOOL,
    [ToolNameEnum.PlotSimulation]: PLOT_SIMULATION_TOOL,
    [ToolNameEnum.ListSimulations]: LIST_SIMULATIONS_TOOL,
    [ToolNameEnum.ReadSimulation]: READ_SIMULATION_TOOL,
    [ToolNameEnum.ReadResults]: READ_RESULTS_TOOL,
    [ToolNameEnum.ListSignals]: LIST_SIGNALS_TOOL,
    [ToolNameEnum.VerifyCircuit]: VERIFY_CIRCUIT_TOOL,
    [ToolNameEnum.ListVerifications]: LIST_VERIFICATIONS_TOOL,
    [ToolNameEnum.ReadVerification]: READ_VERIFICATION_TOOL,
    [ToolNameEnum.ReadLibrary]: READ_LIBRARY_TOOL,
    [ToolNameEnum.RenameFolder]: RENAME_FOLDER_TOOL,
    [ToolNameEnum.OrganizeCircuit]: ORGANIZE_CIRCUIT_TOOL,
    [ToolNameEnum.SetLayout]: SET_LAYOUT_TOOL,
    [ToolNameEnum.ReadSchematic]: READ_SCHEMATIC_TOOL,
    [ToolNameEnum.ExportFalstad]: EXPORT_FALSTAD_TOOL,
    [ToolNameEnum.ExportSvg]: EXPORT_SVG_TOOL,
    [ToolNameEnum.SweepParameter]: SWEEP_PARAMETER_TOOL,
    [ToolNameEnum.OptimizeCircuit]: OPTIMIZE_CIRCUIT_TOOL,
    [ToolNameEnum.CancelOptimization]: CANCEL_OPTIMIZATION_TOOL,
    [ToolNameEnum.ApplyOptimization]: APPLY_OPTIMIZATION_TOOL,
    [ToolNameEnum.ReadOptimization]: READ_OPTIMIZATION_TOOL,
    [ToolNameEnum.Measure]: MEASURE_TOOL,
    [ToolNameEnum.MeasureBatch]: MEASURE_BATCH_TOOL,
    [ToolNameEnum.ListMeasurements]: LIST_MEASUREMENTS_TOOL,
    [ToolNameEnum.CreateCircuit]: CREATE_CIRCUIT_TOOL,
    [ToolNameEnum.UpdateCircuit]: UPDATE_CIRCUIT_TOOL,
    [ToolNameEnum.DeleteCircuit]: DELETE_CIRCUIT_TOOL,
    [ToolNameEnum.DuplicateCircuit]: DUPLICATE_CIRCUIT_TOOL,
    [ToolNameEnum.ValidateCircuit]: VALIDATE_CIRCUIT_TOOL,
    [ToolNameEnum.EditCircuit]: EDIT_CIRCUIT_TOOL,
    [ToolNameEnum.AddComponent]: ADD_COMPONENT_TOOL,
    [ToolNameEnum.UpdateComponent]: UPDATE_COMPONENT_TOOL,
    [ToolNameEnum.RemoveComponent]: REMOVE_COMPONENT_TOOL,
    [ToolNameEnum.Connect]: CONNECT_TOOL,
    [ToolNameEnum.Disconnect]: DISCONNECT_TOOL,
    [ToolNameEnum.ListCircuits]: LIST_CIRCUITS_TOOL,
    [ToolNameEnum.ReadCircuit]: READ_CIRCUIT_TOOL,
    [ToolNameEnum.GetNetlist]: GET_NETLIST_TOOL
  } satisfies { [K in ToolNameEnum]: { definition: { name: K } } }
  const definitions = Object.values(tools).map(tool => tool.definition)
  const known = (name: string): name is ToolNameEnum => Object.hasOwn(tools, name)

  type TInputs = { [K in ToolNameEnum]: z.output<(typeof tools)[K]["schema"]> }
  type TOutputs = { [K in ToolNameEnum]: z.output<(typeof tools)[K]["output"]> }
  const handlers: { [K in ToolNameEnum]: {
    schema: z.ZodType<TInputs[K]>
    execute: (owner: ObjectId, input: TInputs[K], signal: AbortSignal) => Promise<TOutputs[K]>
  } } = tools

  const parseCall = <K extends ToolNameEnum>(name: K, args: string) => {
    const tool = handlers[name]
    const input = tool.schema.parse(JSON.parse(args))
    return (owner: ObjectId, signal: AbortSignal) => tool.execute(owner, input, signal)
  }

  return { tools, definitions, known, parseCall }
})()
