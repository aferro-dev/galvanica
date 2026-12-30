import { ToolNameEnum } from "@galvanica/ai/tools/constants"

export const TOOL_TITLES: Record<ToolNameEnum, string> = {
    [ToolNameEnum.ReadLibrary]: "Circuits",
    [ToolNameEnum.RenameFolder]: "Rename folder",
    [ToolNameEnum.OrganizeCircuit]: "Organize circuit",
    [ToolNameEnum.ListCircuits]: "Circuits", [ToolNameEnum.ReadCircuit]: "Circuit", [ToolNameEnum.GetNetlist]: "Netlist",
    [ToolNameEnum.CreateCircuit]: "Create circuit", [ToolNameEnum.UpdateCircuit]: "Update circuit", [ToolNameEnum.DeleteCircuit]: "Delete circuit",
    [ToolNameEnum.DuplicateCircuit]: "Duplicate circuit", [ToolNameEnum.ValidateCircuit]: "Circuit validation",
    [ToolNameEnum.EditCircuit]: "Circuit edits", [ToolNameEnum.AddComponent]: "Add component", [ToolNameEnum.UpdateComponent]: "Update component",
    [ToolNameEnum.RemoveComponent]: "Remove component", [ToolNameEnum.Connect]: "Connect terminals", [ToolNameEnum.Disconnect]: "Disconnect terminals",
    [ToolNameEnum.RunSimulation]: "Simulation", [ToolNameEnum.ReadSimulation]: "Simulation status", [ToolNameEnum.ListSimulations]: "Simulations",
    [ToolNameEnum.CancelSimulation]: "Cancel simulation", [ToolNameEnum.ReadResults]: "Simulation results", [ToolNameEnum.ListSignals]: "Signals",
    [ToolNameEnum.PlotSimulation]: "Signal plot", [ToolNameEnum.Measure]: "Measurement", [ToolNameEnum.MeasureBatch]: "Measurements",
    [ToolNameEnum.ListMeasurements]: "Available measurements", [ToolNameEnum.VerifyCircuit]: "Circuit verification",
    [ToolNameEnum.ReadVerification]: "Verification report", [ToolNameEnum.ListVerifications]: "Verifications",
    [ToolNameEnum.OptimizeCircuit]: "Optimization", [ToolNameEnum.SweepParameter]: "Parameter sweep", [ToolNameEnum.ReadOptimization]: "Search results",
    [ToolNameEnum.ApplyOptimization]: "Apply parameters", [ToolNameEnum.CancelOptimization]: "Cancel search",
    [ToolNameEnum.SetLayout]: "Set layout", [ToolNameEnum.ReadSchematic]: "Schematic", [ToolNameEnum.ExportSvg]: "Export schematic", [ToolNameEnum.ExportFalstad]: "Export Falstad"
  }
