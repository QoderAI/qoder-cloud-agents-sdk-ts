[**qca-sdk**](../../README.md)

***

[qca-sdk](../../README.md) / [managed](../README.md) / ManagedAgentsSessionAgentUpdateParam

# Interface: ManagedAgentsSessionAgentUpdateParam

Mid-session agent configuration update. Updating model, system, skills, name,
or description requires `session-agent-patch-2026-07-21` in `betas`.
Tools, MCP servers, and skills replace their arrays; omit fields to preserve.
Updates affect subsequent turns, not the source Agent or its version.

## Properties

### description?

> `optional` **description?**: `string`

***

### mcp\_servers?

> `optional` **mcp\_servers?**: [`ManagedAgentsURLMCPServerParams`](ManagedAgentsURLMCPServerParams.md)[] \| `null`

Replacement MCP server list. Full replacement: the provided array becomes the
new value. Send an empty array to clear; omit to preserve.

***

### model?

> `optional` **model?**: [`ManagedAgentsModelConfigParams`](../type-aliases/ManagedAgentsModelConfigParams.md) \| `null`

***

### name?

> `optional` **name?**: `string`

***

### skills?

> `optional` **skills?**: [`ManagedAgentsSkillParamsUnion`](../type-aliases/ManagedAgentsSkillParamsUnion.md)[] \| `null`

***

### system?

> `optional` **system?**: `string` \| `null`

***

### tools?

> `optional` **tools?**: [`ManagedAgentsSessionAgentUpdateToolUnionParam`](../type-aliases/ManagedAgentsSessionAgentUpdateToolUnionParam.md)[] \| `null`

Replacement tool list. Full replacement: the provided array becomes the new
value. Send an empty array to clear; omit to preserve.
