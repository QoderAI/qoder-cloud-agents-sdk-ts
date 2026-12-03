# Changelog

User-facing changes to this SDK are recorded here. History starts at the
existing `0.1.0` release; earlier development prereleases are not listed.

## [Unreleased]

## [0.17.0]

### Added

- Type Managed Session event `busy_mode` as `reject` or `steer`, enabling typed follow-up messages while a turn is running. Omission retains the service default, `reject`; pending tool actions must be resolved before steering.
- Type Managed Session Agent patch `name` and `description`, and document `session-agent-patch-2026-07-21` for model, system, skills, name, and description updates. Browser tools additionally require `browser-use-2026-07-14`; array fields replace saved values and omitted fields remain unchanged.
- Document direct Managed SA Key authentication through `{ authMode: 'sa', accessToken: saKey }`, without SAT exchange. Forward still requires PAT or SAT, and automatic shared SAT credentials retain their behavior.

### Fixed

- Include `max_tokens`, `max_turns`, `cancelled`, and `error` in Managed Session and Thread idle stop-reason types. Idle is not proof of task success or termination; unknown future values remain preserved at runtime and must not be treated as success.

### Breaking changes

- Managed `user.message` request content now accepts only text and image blocks. Historical response content and tool-result document/search-result content remain unchanged.
- Exhaustive switches over Managed Session or Thread stop reasons must handle the four newly declared reasons.

### Migration

- Remove document, redacted, or search-result blocks from `user.message` requests. Send documents and search results through the applicable tool-result event instead; do not submit redacted response blocks as user input.
- Handle `requires_action` using its `event_ids`, distinguish incomplete/cancelled/error turns from `end_turn`, and keep a non-success fallback for unknown future stop reasons. Session Agent patches affect subsequent turns and do not update the source Agent version; wait until idle for a clear turn boundary.

## [0.16.0]

### Added

- Type Forward Session `auto_title` on creation and update-only `config.multiagent`, including persistent null clearing without restoring Template inheritance.
- Add independent Forward Template A2A publication models and `templates.getAgentCard()` for authenticated 0.3/1.0 discovery. Protocol selection uses `A2A-Version`; PAT Identity scope uses query parameters. Unknown Card fields are retained; invocation URLs are never followed automatically.
- Add typed Forward OSS Environment configs, storage and buckets with separate required new write credentials, optional update credentials, and secret-free response declarations. Config and bucket arrays replace saved values; mount removals affect only new Sessions. OSS storage requires `oss-bucket-2026-09-23` beta.
- Add Managed `always_deny` for built-in defaults, per-tool configs and the top-level MCP default policy, ImageGen/ImageSearch/VideoGen/DeliverArtifacts config request and response interfaces, and the type-only Browser toolset across Agent and Session snapshot unions. Browser requests use the existing `browser-use-2026-07-14` beta header mechanism.

### Fixed

- Accept masked OSS bucket credentials in typed Forward Environment updates, so callers can edit and resend read configurations without supplying secrets again. New bucket creation still requires complete write credentials.
- Send Managed `environments.work.heartbeat()` `expected_last_heartbeat` and `desired_ttl_seconds` as query parameters. Earlier releases put them in the JSON body, which the service ignores, so lease preconditions and requested TTLs had no effect.
- Accept `"latest"` and positive integer strings for child Agent `version` in Managed Agent multiagent rosters, and type saved roster versions as `number | "latest"` in Agent responses. Session and Deployment Agent references keep numeric versions.

### Breaking changes

- Managed built-in per-tool config request and response declarations now require `name`. Legacy optional `type` is retained but cannot select a tool on its own; canonical service names and existing lowercase/snake aliases are accepted. Bash invocation input syntax is unchanged.
- `ManagedAgentsMultiagentAgentUnion` now uses `ManagedAgentsMultiagentAgentReference`, whose `version` is `number | "latest"`, and roster requests use `ManagedAgentsMultiagentAgentParams`.
- Managed MCP response `configs` and `default_config`, plus their nested `enabled` and `permission_policy` fields, are now optional and nullable. Callers that previously iterated or dereferenced them directly must narrow these values to compile.

### Migration

- Configure the default MCP policy on `tools[].permission_policy`, not `tools[].default_config.permission_policy`; unlisted MCP tools use the top-level policy. Check optional media-config response fields and A2A `enabled` before reading them.
- Iterate MCP configs with `for (const config of tool.configs ?? [])`. Use `if (tool.default_config)` before accessing default metadata, `if (config.permission_policy)` or `if (tool.default_config?.permission_policy)` before reading a nested policy's `type`, and `if (config.enabled != null)` (likewise for default `enabled`) before treating it as a boolean. Check `tool.permission_policy` for the effective default; do not fall back to legacy `default_config.permission_policy` when the top-level policy is absent.
- Add `name` to each Managed built-in config, for example replace `{ type: 'bash', enabled: true }` with `{ name: 'Bash', enabled: true }`. Media configs need no prompt or other invocation parameters. Browser entries must contain only `{ type: 'browser_toolset_20260714' }`.
- Check for `"latest"` before treating a saved roster `version` as a number. Code that only builds roster requests needs no change.

## [0.15.0]

### Added

- Bind a Managed Session to a BYOC MCP tunnel with `tunnel_id` at creation. On Forward, set the tunnel on a Template for its sessions to inherit. Managed Deployments also accept and return the binding. Template and Deployment updates can replace or clear it.

- Add typed Forward Session budgets across create/update responses and events, including omission, explicit null clearing and decimal-string limits.
- Add Forward Session `config.model` overrides and model `speed` configuration, plus optional approval evaluation details, Outcome/status event fields and cumulative top-level Credits on `session.usage`.
- Add `startup_script` to Forward/Managed Environment models and Managed cloud/self-hosted parameters. It runs on sandbox start/resume; the external worker controls self-hosted execution.
- Add Managed Memory `version`, version `redacted`, and Vault creation-response `credentials` fields. Vault creation still does not accept credentials in its request.

### Fixed

- Decode Forward `evaluated_permission` through a string declaration and make event-specific payload fields optional instead of requiring fields from every event variant.
- Align Managed Thread/coordinator exported model helper types with string effort and context windows. Add Memory version `updated`, retaining `modified` through a deprecated compatibility type.

### Breaking changes

- Forward `SessionEvent.evaluated_permission` is now `string | undefined`, and event-specific fields may be absent. The two Managed nested-model helper types now use string effort.

### Migration

- Compare `event.evaluated_permission` directly to `"allow"`, `"ask"` or `"deny"`; automatic approval details are under `event.evaluation?.evaluated_permission`. Check optional event fields before reading them.
- Omit `budget` to keep the default/current limit; pass `null` to clear it. Omit the model on create to inherit; update `config.model` to `null` to restore inheritance.
- Use the new `updated` Memory operation for current responses. Legacy Managed nested-model `speed` remains deprecated. Treat `session.usage` as cumulative snapshots rather than adding successive events.

### Changed

- Remove resource-specific sections and inventories from the README to keep it focused on SDK setup and shared client behavior.

## [0.14.0]

### Added

- Add automatic Thread SSE resumption for Forward and Managed, preserving the latest event cursor and request options across retryable disconnects; thread termination stops the subscription while idle events keep it open.
- Add a typed `Last-Event-ID` parameter to Managed Thread streams.

## [0.13.0]

### Added

- Automatically mark direct Forward and Managed Session creation with `__qca_sdk_created`, `__qca_sdk_language`, and the actual `__qca_sdk_version`, preserving caller metadata.
- Add Forward Dreams (create, list, retrieve, cancel, archive), channel pairing list/retrieve/update, and Managed OAuth start with typed requests and responses.
- Add Identity automatic memory-store control, mount access and cursor pagination, sparse managed-capability overrides, and full tools-array replacement.
- Support string Template references and Advisor model entries in Forward Multiagent rosters, Schedule file resources, and optional Run input snapshots.
- Add typed Managed OSS bucket storage with separate write credentials/read views, and Memory Store ID cursor parameters.

### Fixed

- Align Forward Outcome rubric objects and Managed Agent/Dream model configuration with the official API. Dream model defaults to `auto` when omitted; object configuration supports `effort` and `context_window`.

### Breaking changes

- Session creation rejects conflicting values for the three reserved SDK metadata keys before sending; matching string values remain accepted. Missing or null metadata now contains the markers, which count toward API metadata limits.
- Forward event `rubric` is a text/content or file/file_id object instead of a string.
- Managed Agent `effort` is a level string instead of an object; Agent and Dream model configuration no longer declares the unsupported `speed` field.
- Identity mount `list` now takes query params before request options and returns `PagePromise<MemoryStoreMount>`; move existing third-argument request options to the fourth argument.

### Migration

- Rename business fields that collide with the three `__qca_sdk_` keys and leave space for automatic markers. See “SDK-created Session metadata” in the README.
- Send `rubric: {type: 'text', content: '...'}` and `model: {id: 'ultimate', effort: 'high'}`; remove Managed `speed` fields. See the README's “Official contract alignment” section.

## [0.12.0]

### Added

- Forward resource search for Environments, Skills, Vaults, and Files, with PAT Identity scope in the query.
- Managed resource search for Agents, Sessions, Deployments, Environments, Skills, Vaults, Files, and Memory Stores, including typed metadata and resource filters.
- Automatic Search beta headers and POST body cursor pagination that preserves filters and request options across pages.

## [0.11.0] - 2026-10-27

### Changed

- Clarify that the Forward Decision API is in Beta and its behavior may change in future updates.

### Breaking changes

- Align Beta Forward Decision responses with the updated API: remove `usage`, the `refusal` answer type/field, and internal context fields (`policy_version`, `token_estimator`, `estimated_input_tokens`, `max_input_tokens`, `snapshot_at`, `scan_limited`, `truncated`, `truncation_reasons`).

## [0.10.0]

### Added

- Add Forward Decisions for synchronous evaluation of explicit state or accessible Session history, with choice and score questions, idempotent creation, retrieval, cursor pagination, and typed context truncation/token-estimate metadata.

## [0.9.0] - 2026-10-26

### Added

- Add Forward Webhook endpoint creation, listing, retrieval, partial update, deletion, enable/disable and synthetic test delivery.
- Add raw-body webhook signature verification with HMAC-SHA256, multiple v1 signatures and a 300-second timestamp window; include receiver examples and offline contracts.

## [0.8.0]

### Fixed

- Align existing Managed Session and Deployment resource types with generic HTTP(S) `git_repository`, including write-only credentials, branch/commit checkout, and optional GitHub authorization for public repositories.
- Add Forward Template `max_tool_rounds`, Batch `ignore_idle_window` / `queue_reason`, and Session list `search`; preserve omitted, null, false, and zero values according to each API contract.
- Expose Forward Session outcome evaluations and Thread statistics/Credits, Schedule and Run source/input-version metadata, and trigger time boundaries.
- Support Forward MemoryStore creation with a native `mount` (Identity, Template, and optional access), preserving the create request's idempotency key for retries.
- Expose self-hosted Environment setup scripts, Forward Environment binding metadata, Managed MemoryStore status/count/size, and Dream output file paths.
- Decode flat `agent.artifact_delivered` fields and diagnostic `session.error.error.qoder_error_code` in Managed event history, Session SSE, and Thread SSE. No additional API endpoints are introduced.

### Migration

- Omitting `max_tool_rounds` on update preserves the configured limit; null clears it. `ignore_idle_window` accepts a boolean, with false as the server default.
- Treat an absent Schedule Run input version or Thread usage as unknown, not zero. Use `retry_status` rather than `qoder_error_code` to decide whether execution can retry.
- Handle null `Skill.latest_version` and optional legacy Managed Thread `usage` in TypeScript consumers.

## [0.7.0]

### Fixed

- Align Managed Session budgets with the official decimal-string `max_credit_cost` contract, shared by Deployment budgets. The limit covers cumulative model and sandbox Credits; reaching it rejects the next user message without interrupting the current turn.
- Expose Managed and Forward Session `model_credits`, `sandbox_runtime_credits`, and `total_credits`; decode top-level `session.usage` Credits and per-call `model_usage.credits` / compaction `usage.credits`. Session usage may be absent. Legacy response token/list-cost fields remain available.
- Route Identity ownership through query parameters on existing Forward Environment, Skill/Version, Vault/Credential, and File operations, including multipart uploads and content downloads.
- Allow existing channel pairing creation with either a code or `channel_pairing_id`, and expose pairing scope details. No additional API endpoints are introduced.

### Migration

- **Breaking budget field change:** Replace `{ type: "limit", max_list_cost: {...} }` with `{ type: "limit", max_credit_cost: "100.00" }`. Amounts are positive decimal strings, not currency objects. Omitting a budget update preserves the limit; explicit null removes it.
- Consume the three top-level Credits fields from `session.usage` events. Replace cumulative snapshots rather than adding them; compaction Credits are already included in Session totals.
- Set `identity_id` in resource params; for methods without params, set it in the existing request-options argument. Use this only with a PAT. With a SAT, omit `identity_id`; the server infers ownership from the token and rejects explicit values (including an empty string).
- Channel pairing requests must provide exactly one of `code` or `channel_pairing_id`; existing code-based calls remain supported.

## [0.6.0]

### Added

- Forward Drive Beta: typed directory listing, upload/download signed URLs, entry deletion and Drive clearing, with required Identity scope, independent cursor pagination, service ordering and canonical directory query encoding.
- Template `managed_tool_config.enabled_tools` in create/update requests and responses, including omission, empty-list and null semantics. Runnable Drive examples keep storage requests separate from QCA authentication; opt-in CN/Global lifecycle tests cover PAT, admin SAT and Identity SAT.

## [0.5.0]

### Added

- Forward admin and Identity SAT issuance and Forward SAT revocation, using explicit per-call SA Key authentication, typed issuance/revocation metadata, and no automatic retries. Existing platform credentials and PAT/SAT business authentication remain unchanged.
- Forward Realtime Beta Conversation creation with required idempotency keys, independently paginated History, and Node-only authenticated WebSocket connections supporting text, PCM16, work events, playback receipts, interruption and acknowledged graceful close. Connections preserve pre-ready and unknown events, bound queues, support cancellation and separate deadlines, and never automatically reconnect or replay input.
- Realtime SA access requires a Forward-issued bound SAT and a Realtime-enabled Template; a platform SAT from `ServiceAccountCredential` alone does not establish the required Forward binding.

## [0.4.0] - 2026-10-12

### Added

- Read-only SA Key and SAT authentication examples, plus explicit PAT/SA selection for existing business examples without duplicating scenarios.
- Shared PAT and Service Account authentication for Forward and Managed, including explicit SA mode, direct SAT access, and lazy SA Key exchange with an instance-owned cache, early renewal, concurrent request sharing, and failure cooldown.
- Separate CN/Global SA authentication smoke checks for both API surfaces, covering automatic exchange and direct SAT use, plus opt-in write/read, Session SSE and cleanup verification.

### Changed

- Support `QODER_ACCESS_TOKEN` for the selected mode. SA never falls back to `QODER_PAT`; ordinary clients never implicitly read `QODER_SA_KEY`.
- Add `accessToken` and `authMode`; client copies retain authentication mode and source. Legacy `pat` plus a custom credential retains provider precedence.

### Migration

- For an existing SAT, select SA mode and supply the neutral token option. For automatic exchange, construct a Service Account credential with explicit region and scopes; do not combine it with a static token. Existing PAT calls require no new mode argument.

### Fixed

- Example failure logs retain error names, HTTP status, error codes and request IDs without dumping authenticated request objects.

## [0.3.0]

### Added

- Forward Vault Credential updates for secret rotation and metadata merge patches, with automatic retries disabled for write-only updates.
- Forward Usage aggregation by Identity and Template using hourly `start_at` / `end_at` windows in Asia/Shanghai, with fractional `active_seconds` and multi-ID filters. Legacy timestamp parameters are not exposed.
- Managed Session cancellation with the lightweight acknowledgement for both active and idle sessions, plus deployment-scoped Run listing and retrieval.

### Changed

- Forward Credential responses now expose `archived_at` and environment-variable `secret_name`. `auth.mcp_server_url` is optional because environment-variable credentials do not have an MCP URL; check for its presence before using it.

## [0.2.0] - 2026-09-24

### Added

- Add `client.withOptions()` to derive a Forward or Managed client with selected configuration overrides while preserving its concrete type and unspecified options. Supplied headers, query defaults, and middleware replace their corresponding client-level option, matching Anthropic's TypeScript SDK.
- Forward and Managed ordinary JSON object responses now expose a typed, non-enumerable `_request_id` for troubleshooting, matching Anthropic's TypeScript SDK. Existing `withResponse().request_id` access remains available for all response types.

### Changed

- Align `Retry-After` handling with Anthropic's TypeScript SDK: positive delays up to `2 ** 31 - 1` milliseconds are honored; zero, negative, invalid, and over-limit values use exponential backoff. A zero or unparseable `retry-after-ms` falls through to `retry-after`. Retry eligibility remains unchanged.
- **Breaking:** `APIConnectionError`, `APIConnectionTimeoutError`, and `APIUserAbortError` now inherit from `APIError`, matching Anthropic's TypeScript SDK. An `APIError` catch now includes network failures, timeouts, and cancellation; guard optional `status`/`headers` and handle `APIUserAbortError` first if cancellation needs separate treatment. Existing `(message, { cause })` constructors and HTTP error metadata are preserved. HTTP-specific subclasses retain typed status codes and headers, and connection retries and cancellation behavior remain unchanged.
- **Breaking:** Forward and Managed `Page.getNextPage()` now throws `QoderError` at the last page and returns `Promise<Page<T>>` instead of a nullable page, matching Anthropic's TypeScript SDK. Check `hasNextPage()` before advancing manually, or use async iteration, which still stops normally.
- Forward and Managed request timeouts now cover each underlying `fetch` call until a response arrives, matching Anthropic's TypeScript SDK. Credential resolution, middleware, and response-body/SSE reads no longer consume this timeout. Use an `AbortSignal` to enforce a total deadline or cancel a stream after it starts.

## [0.1.0]

### Added

- Forward and Managed: typed TypeScript and JavaScript clients.
- Provide CommonJS, ES modules, and TypeScript declarations on Node.js 20.12 and newer.
