# Galvanica

Galvanica builds analog circuits as graphs, renders static SVG schematics and runs ngspice analyses. Every domain operation is available over authenticated HTTP. The chat uses these same endpoints.

## Local development

Use Node.js 24, npm and a dedicated MongoDB database. The backend npm dependencies include ngspice compiled to WebAssembly. Run commands at the workspace root. Put the following variables in a local `.env` or export them before startup. Supply the administrator credentials before starting the process.

```dotenv
NODE_ENV=development
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
DB_URL=mongodb://127.0.0.1:27017
DB_NAME=galvanica
ADMIN_NAME=
ADMIN_PASSWORD=
OPEN_AI_BASE_URL=https://api.openai.com/v1
OPEN_AI_KEY=
OPEN_AI_MODEL=gpt-5.4-mini
OPEN_AI_REQUEST_TIMEOUT_MS=90000
OPEN_AI_MAX_OUTPUT_TOKENS=64000
OPEN_AI_COMPACT_THRESHOLD=32000
```

The backend validates the OpenAI settings at startup. The chat uses the Responses API with streaming and sends conversation context, tool definitions and results to OpenAI. Session credentials stay on the backend.

```sh
npm install --no-package-lock
npm run dev
```

Open `http://localhost:8080`. The backend listens on `http://127.0.0.1:3001`. Run `npm run dev:backend:only` for just the API. Startup creates the configured administrator if the username is absent. Changing the password variable does not rotate existing credentials.

Use `npm run type-check` and `npm run lint` for static validation. See [init.md](init.md) for implementation conventions.

## HTTP interface

`GET /health` reports process availability. Authenticated `GET /api/v1/contracts` returns method, path, operation name and JSON Schemas derived from the shared DTOs. The input schema groups `params`, `body` and `query`. In HTTP, substitute path parameters, encode query values in the URL and send only the body object as JSON.

Keep the session cookie from `POST /auth/login`. Every write including login requires a matching `Origin` and `X-Galvanica-Request: 1`. Use the same host and port throughout. Production expects HTTPS through a trusted loopback proxy. Sessions last seven days. API responses are never cached by the PWA.

### Example workflow

The following fragments share shell variables and use `curl` and `jq`. Export `ADMIN_NAME` and `ADMIN_PASSWORD` in the shell. Use a temporary cookie jar for this session.

```sh
origin=http://127.0.0.1:3001
jar=$(mktemp)
galvanica_api() {
  local endpoint="$1"
  shift
  curl --fail-with-body --silent --show-error --cookie "$jar" --cookie-jar "$jar" \
    -H "Origin: $origin" -H "X-Galvanica-Request: 1" -H "Content-Type: application/json" \
    "$origin/api/v1/$endpoint" "$@"
}
jq -n '{username:env.ADMIN_NAME,password:env.ADMIN_PASSWORD}' | galvanica_api auth/login --data-binary @-
galvanica_api contracts | jq 'map(select(.name == "addComponent"))'
```

Create a low-pass circuit in one atomic request. Terminal names are case-sensitive. All numeric parameters use SI units.

```sh
circuit=$(galvanica_api circuit --data-binary @- <<'JSON'
{
  "name": "RC low-pass",
  "operations": [
    {"type":"addComponent","reference":"V1","component":"voltage","parameters":{"dc":0,"ac":1}},
    {"type":"addComponent","reference":"R1","component":"resistor","parameters":{"resistance":1000}},
    {"type":"addComponent","reference":"C1","component":"capacitor","parameters":{"capacitance":1e-7}},
    {"type":"addComponent","reference":"GND","component":"ground","parameters":{}},
    {"type":"connect","from":{"component":"V1","terminal":"+"},"to":{"component":"R1","terminal":"1"}},
    {"type":"connect","from":{"component":"R1","terminal":"2"},"to":{"component":"C1","terminal":"1"}},
    {"type":"connect","from":{"component":"C1","terminal":"2"},"to":{"component":"GND","terminal":"0"}},
    {"type":"connect","from":{"component":"V1","terminal":"-"},"to":{"component":"GND","terminal":"0"}}
  ]
}
JSON
)
id=$(printf '%s' "$circuit" | jq -r .id)
galvanica_api "circuit/$id/validate" -d '{"revision":1}'
galvanica_api "circuit/$id/netlist"
```

For this graph the validation mapping identifies `C1.1` as `n1` and `V1.+` as `n2`. Always check the returned nodes when changing topology. Start an AC sweep and wait for the result in the same request.

```sh
run=$(jq -n --arg id "$id" '{circuitId:$id,revision:1,analysis:{type:"ac",startFrequency:1,stopFrequency:100000,pointsPerDecade:60}}')
sid=$(galvanica_api simulation -H "Prefer: wait" -d "$run" | jq -r .id)
galvanica_api "simulation/$sid/signals"
target='{"metric":"cutoffFrequency","signal":"v(n1)","reference":"v(n2)","value":1000,"tolerance":1}'
galvanica_api measurement -d "$(printf '%s' "$target" | jq --arg sid "$sid" 'del(.value,.tolerance)+{simulationId:$sid}')"
```

Find a resistance for a 1 kHz cutoff, apply the candidate only if it meets the target and verify with a fresh simulation.

```sh
search=$(printf '%s' "$run" | jq --argjson target "$target" '.+{iterations:60,target:$target,parameters:[{component:"R1",parameter:"resistance",minimum:500,maximum:3000}]}')
best=$(galvanica_api optimization -H "Prefer: wait" -d "$search")
oid=$(printf "%s" "$best" | jq -r .id)
if printf '%s' "$best" | jq -e '.satisfied'; then
  updated=$(galvanica_api "optimization/$oid/apply" -d '{"revision":1}')
  revision=$(printf '%s' "$updated" | jq .revision)
  sid=$(galvanica_api simulation -H "Prefer: wait" -d "$(printf '%s' "$run" | jq --argjson r "$revision" '.revision=$r')" | jq -r .id)
  galvanica_api verification -d "$(jq -n --arg sid "$sid" --argjson t "$target" '{simulationId:$sid,targets:[$t]}')"
  galvanica_api "schematic/$id/svg" -o circuit.svg
fi
galvanica_api auth/logout -d '{}'
unlink "$jar"
```

### Domain conventions

| Resource under `/api/v1` | Behavior |
| --- | --- |
| `circuit` | Create, retrieve, replace, duplicate, delete, validate, restore and compile graphs. Incomplete graphs may be saved. |
| `circuit/:id/operations` | Submit a revision and ordered operations. Single component and wire routes use the same edit service. A stale revision rejects the edit. All HTTP errors return 500 with only `{"message":"Internal error"}`. |
| `simulation` | Start, cancel and inspect operating point, DC, AC and transient jobs. Read raw vectors at `/:id/results` and reduced display samples at `/:id/plot`. |
| `measurement` | Evaluate one or multiple measurements against stored samples. |
| `optimization` | Run a linear sweep or bounded coordinate search. Results retain the ordered parameter values, measured value and absolute error. Apply is explicit. |
| `verification` | Compare a simulation with one or more absolute targets and tolerances. An unavailable metric is inconclusive. |
| `schematic` | Read the current SVG as JSON or download it at `/:circuitId/svg`. |
| `chat` | Persist conversations, send messages, read or stop replies. Request `text/event-stream` on the reply route for cumulative snapshots. |

All lists with pagination accept `limit` and `offset`. Each simulation and verification references a specific circuit revision. Historical reports remain historical after edits. Circuit deletion removes the graph and its revisions. Simulation, optimization, verification and conversation records have independent lifetimes.

Independent sources require `dc`. Supply `ac` for small-signal magnitude, both `amplitude` and `frequency` for sine, or `pulseHigh`, `period` and `width` for pulse. Current directions follow the listed terminal order. The generic op-amp limits output to its supply rails and uses finite open-loop gain. Semiconductor models are illustrative.

Use `at` for a nearest-sample point measurement or `start` and `stop` for an interval. AC magnitudes use complex samples. Gain is a linear ratio and phase is in degrees. Cutoff uses the first crossing of peak magnitude divided by √2 within the selected band, with log-frequency interpolation. Bandwidth requires both edges. RMS and mean use trapezoidal integration. Ripple is peak-to-peak. Clipping and saturation report whether samples touch the supplied limits. Power multiplies voltage by the selected signed current. Read `signals` to discover available branch currents.

Errors include `code` and `message` with optional validation details. Check job status even after a successful HTTP response. A completed search can have no measurable candidate. A verified result applies only to the specified metrics, models, sweep range and sampled conditions.

## Job processing

Start Redis before the API. BullMQ queues simulation and parameter search jobs using REDIS_HOST and REDIS_PORT. Use one backend process per database. Send `Prefer: wait` to receive the completed job in the HTTP response. Without this header the API returns the job immediately. Parameter search does not guarantee a global optimum.
