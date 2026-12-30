# Repository Guidelines

## Project Structure & Module Organization

This is a Node.js monorepo using npm workspaces.

- `apps/web`: React app (Vite) source in `apps/web/src`, static assets in `apps/web/public`.
- `apps/backend`: Express API in `apps/backend/src`, organized by domain in `apps/backend/src/app`.
- `libs`: Shared TypeScript contracts, hooks, and utilities in `libs/src`.

## Build, Test, and Development Commands

Run from the repo root unless noted.

- `npm run dev`: Start web and backend concurrently.
- `npm run dev:web`: Start the web app only.
- `npm run dev:backend`: Start web and backend concurrently.
- `npm run dev:backend:only`: Start the backend alone.
- `npm run build:web`: Build the web app.
- `npm run build:backend`: Compile backend TypeScript.
- `npm run type-check`: TypeScript type check across workspaces.
- `npm run lint`: Validate naming and shared control usage.

## Coding Style & Naming Conventions

### Shared UI

- Always use shadcn primitives as the foundation for app controls. Install or restore originals with `npx shadcn add` using the web app's `components.json`. Never hand-edit, format, or customize files in `apps/web/src/components/ui`. Preserve the exact CLI output and keep dependency and lockfile changes separate.
- Only the generated primitives and the wrappers in `apps/web/src/components/galvanica` may import from `components/ui`. Use the corresponding `Galvanica` wrapper everywhere else. Create a typed wrapper there before using a new primitive. Keep shared styling, defaults, and behavior in these wrappers.
- Use `GalvanicaButton` for text actions and `GalvanicaIconButton` for icon-only actions. Pass a Lucide component via `icon`, a typed `color` and `variant` when needed, and an accessible `aria-label` for every icon-only button. Use `asChild` for links. Use the neutral outline default for row actions and `color="destructive"` for deletion. Never add raw buttons, duplicate button components, or recreate button colors, sizes, and floating placement in individual pages.
- Bottom-right creation actions must use `GalvanicaIconButton` with `floating`, `icon={Plus}`, and an accessible name. Never show text inside these buttons.
- Never add an edit button to a row. Activate editing by clicking the row or pressing Enter or Space. Use `GalvanicaTableRow` with `onActivate` for tables. Keep nested controls independent so selection, deletion, and other actions never trigger editing.

### Application code

- Language: TypeScript across apps and libs.
- Use arrow functions only. Keep operations and private helpers in a coherent named IIFE. Each domain has at most one service. Do not invent extra domains for prompts or message formatting. Keep React components, hooks, middleware and DAL factories as explicit entry points.
- Backend code must only throw AppError. Wrap unknown causes with AppErrors.from before rethrowing.
- Log every AppError on the backend at creation, including errors caught internally. Correlate middleware logs by error ID. Report browser exceptions to the backend with sanitized diagnostic metadata only. Never log credentials, request bodies, raw upstream errors or URL query strings.
- Replace magic numbers and strings with named constants in the owning feature constants directory. Include units in names.
- Never add arbitrary limits, retries, truncation, timeouts, hidden filtering or fallback behavior unless the user specifies what to control and how. Preserve complete messages, history, tool calls and results. Keep external input contracts, authorization and circuit invariants.
- Stop the entire assistant turn on the first failed tool, including pending calls. Keep failed execution diagnostics on the server only. Only a new user message may start another turn.
- Use BullMQ for deferred circuit work. Use completion events instead of polling or sleeps. Each AI operation has its own schema and tool definition derived from the shared DTO. Keep HTTP envelopes internal.
- Every form must use React Hook Form `useForm` and its field and submission APIs. Use `Controller` for custom inputs and `useFieldArray` for dynamic rows. API-backed forms must use shared DTOs with `zodResolver`. Do not manage form values with React state or handwritten validation.
- Indentation appears to be 2 spaces in existing files; follow local file style.
- React components are typically `PascalCase` (e.g., `AppSidebar.tsx`), utilities are `camelCase` (e.g., `sessionPolicy.ts`).
- **TypeScript naming**: `type` aliases must be prefixed with `T` (e.g., `TUserDBDocument`); `interface` declarations must be prefixed with `I` (e.g., `IAuthService`); `enum` declarations must be suffixed with `Enum` (e.g., `RoleEnum`). This is enforced by the `@typescript-eslint/naming-convention` ESLint rule in `eslint.config.mjs`.
- **Domain constants**: enums and constants must live under `<feature>/constants`. Each constant or enum must have its own dedicated file. Reserve `index.ts` exclusively for re-exports. DTOs must stay in the corresponding `view` or `action` file. Do not define string-array enums with `z.enum([...])`; define a TypeScript `enum` in `<feature>/constants` first, then use `z.nativeEnum(...)` in the DTO layer.
- Never display internal IDs or technical metadata anywhere in the frontend, including chat messages, tool inputs, results and summaries. Use meaningful names and circuit references instead.
- Always display dates and times in a human-readable format in the user's local time zone. Never display raw ISO timestamps or epoch values.
- All user-visible app UI text must be in English. Never introduce Italian UI strings.
- Do not add comments to code. No inline comments, no JSDoc, no block comments.
- Never add user-visible text to the frontend unless the user explicitly requests it. This includes explanations, instructions, helper text, notices, tooltips, labels, placeholders, and messages. A request to implement or change functionality does not authorize adding text. Do not add text on your own initiative.
- UI fragments that render JSX must be React components, not local `render*` helper functions. Do not create functions like `renderCircuitFallback`; extract `PascalCase` React components instead.
- Frontend code must use response types derived directly from shared DTOs. Do not redefine backend response shapes in frontend types. Backend responses must arrive ready for rendering: do not use frontend type guards, missing-value fallbacks, default values, sorting, aggregation, or data-shape transformations that can hide invalid API data.
- Trust typed internal data and validated API data to be coherent. Do not add defensive runtime value checks, repeated validation, fallback values, or silent filtering to accommodate inconsistent data. Access required values directly so broken invariants surface as errors. Model legitimate optional or nullable domain states explicitly. Keep input validation at external boundaries and enforce authorization and business rules there.
- Do not modify lock files.
- Agents must never run Prettier, directly or indirectly, for any reason. Do not invoke Prettier commands, formatting scripts that include Prettier, or hooks that execute Prettier.
- Agents must never run build commands for any workspace or package.

## Circuit API guidelines

- Preserve Galvanica's npm workspaces and the `@galvanica/*` alias. Use `@/` for web sources and `cn` for the shared class utility.
- Implement circuit operations as authenticated HTTP endpoints before exposing them through the assistant. The web client, external clients, and AI tools must have equal access to the same domain operations.
- Keep shared Zod contracts in `libs`. Derive request and response types, JSON Schema, and the tool definitions from these contracts. Add every circuit operation to the shared registry.
- Declare each Express middleware separately in the route, in order. Use `verifySession` on protected routes, then `validateAndParse` with the relevant DTO schemas, then the named endpoint middleware. Validation calls `next()`. The endpoint middleware sends the response directly. Use one middleware per use case, services for domain work, and DAL factories for database queries. Scope every operation to the authenticated owner.
- Return only HTTP 500 and `{"message":"Internal error"}` for every backend error, including authentication, validation and missing routes. Never expose diagnostics to the frontend unless explicitly requested by the user. Apply this to streams, saved chats, tool results and background jobs too. Never send error codes, exception text, validation issues, stack traces or upstream error bodies in headers, payloads or events. If headers have already been sent, end the stream with a generic failed state or close it. Stop all pending indicators on failure. Reconnecting must only read the existing reply and must never resubmit a message. Keep domain outcomes distinct from exceptions.
- Give each middleware its own explicit try/catch. Call `console.error` with an operation-specific English message and `errorContext(req, error)`, then forward the original error with `next(error)`. Never log request bodies, tokens, cookies or credentials.
- Keep provider-specific translation inside the provider adapter. Tools must call the HTTP API with the active session. Never send session credentials to a provider. Never grant the model direct access to database collections, files, shell commands, or the simulator.
- Use numeric SI parameters and explicit component terminals. Generate schematics and netlists from the same graph. Compile only supported primitives and analysis directives. Never accept executable SPICE input.
- Keep only the latest state of each circuit. Do not introduce revision numbers or circuit history. Only the verification service assigns a verification verdict from measured values and explicit tolerances.
- Keep the PWA minimal. Never display implementation details, provider names, debug logs, stack traces, framework descriptions, or references to other projects.

## Testing Guidelines

- Do not add or leave tests, test fixtures, or test scripts in the repository unless the user explicitly requests them.

## Contribution Guidelines

- Leave version control and deployment to the repository owner. Use Conventional Commits (e.g., `feat: ...`, `fix: ...`) for suggested commit titles.
- PRs should include a concise summary, related issue link if applicable, and screenshots for UI changes.

## Configuration & Environment

- Backend uses `dotenv`; keep secrets in `.env` and document required keys when adding new ones.
- TypeScript path aliases are resolved in backend builds via `tsc-alias`.
