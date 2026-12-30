# Galvanica workspace blueprint

## Structure and startup

The root npm workspace coordinates `apps/backend`, `apps/web` and `libs`. Root TypeScript maps `@galvanica/*` to shared modules, `@/*` to web sources and `cn` to the class utility. Vite mirrors these aliases. The backend uses CommonJS with `tsconfig-paths` in development and `tsc-alias` for compiled output. The web app uses Vite, React and Tailwind through PostCSS.

The backend reads environment settings at startup, connects to MongoDB, initializes indexes and the administrator, then mounts HTTP routes. Register feature DAL factories in `initDB.ts`. Keep database access inside each feature's DAL. The Express application handles same-origin request protection, JSON limits, session validation and structured errors. The SPA fallback applies only outside the API in production.

## Shared contracts

1. Define each domain enum in `constants`. Keep DTOs in `action` and `view`, infer types from Zod and use strict request objects.
2. Describe each operation with `endpoint(method, path, description, params, body, query, output)`. Paths are relative to `/api/v1`. Use `empty` for unused sections.
3. Export view and action registries from their domain. Include every circuit operation in `common/registry`. The HTTP contract listing and model tool schemas are derived from these registries.
4. Use `common/hooks` for typed reads and mutations. Keep HTTP path encoding in `addParams`. Avoid separate response definitions in the frontend.
5. Keep application-specific integrations, database types and rendering outside shared modules.

## Adding an operation

Create one endpoint middleware with `validateAndParse`. Register the method and descriptor path in the owning router behind session validation. Pass the session owner into all data access. Model legitimate absent states explicitly. Report domain failures with `AppError` and stable codes. Include the current revision when modifying a graph and condition the database update on that revision.

For a new component, specify its pins, SI constraints and model in the shared component specification, implement cross-parameter rules, add the trusted compiler mapping and extend schematic rendering. Use the graph's node mapping for both outputs. A new measurement needs a metric enum member and a deterministic calculation with explicit units and invalid-data behavior. Both optimization and verification reuse the same measurement service.

## Simulation

The backend runs ngspice WebAssembly inside a Node.js worker per job. Each analysis receives a fresh module and an in-memory filesystem. Optimization reuses the worker across sequential candidates. The parent enforces timeout and cancellation and terminates the worker when the job ends. Keep the simulator dependency in the backend workspace.

## Chat

The orchestrator owns the conversation, reply lifecycle and cancellation. The provider adapter translates persisted messages and tool results to the model protocol. The shared tool adapter validates arguments, substitutes the registered HTTP path, forwards the active session to the fixed local API and checks the response DTO. It polls asynchronous jobs through the same HTTP interface. Operation definitions come directly from the registry. Never add duplicate business logic to the model layer.

## Web

Use shared primitives through `components/galvanica`. Keep API providers at the root, query selection in the URL and domain views under `dashboard`. Use React Hook Form with the shared DTO resolver. Invalidate affected queries after writes and completed replies. The service worker caches public shell assets only. Keep the interface limited to controls, conversation, schematics and results.

## Review checklist

- Check type safety at the workspace root and each application, then run lint.
- Exercise the HTTP contract directly without a provider, including bad inputs, unauthorized access, stale revisions and failure states.
- Compare a known circuit with its analytic solution. Verify the netlist, graph, schematic, measured units and stored revision agree.
- Exercise tool calls using the same operations and check streamed replies and cancellation.
- Follow `AGENTS.md` for project restrictions and naming.
