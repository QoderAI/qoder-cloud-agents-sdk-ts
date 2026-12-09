[**qca-sdk**](../../README.md)

***

[qca-sdk](../../README.md) / [managed](../README.md) / SessionUpdateParams

# Interface: SessionUpdateParams

## Properties

### agent?

> `optional` **agent?**: [`ManagedAgentsSessionAgentUpdateParam`](ManagedAgentsSessionAgentUpdateParam.md) \| `null`

Mid-session agent configuration update. Updating model, system, skills, name,
or description requires `session-agent-patch-2026-07-21` in `betas`.
Tools, MCP servers, and skills replace their arrays; omit fields to preserve.
Wait until idle for a clear turn boundary. Browser tools additionally require
`browser-use-2026-07-14`. Updates do not change the source Agent version.

***

### betas?

> `optional` **betas?**: `string`[]

Optional header to specify the beta version(s) you want to use.

***

### budget?

> `optional` **budget?**: [`ManagedAgentsBudgetLimitParam`](ManagedAgentsBudgetLimitParam.md) \| `null`

A total model and sandbox credit limit. Reaching it rejects the next user
message without interrupting the running turn.

***

### environment\_variables?

> `optional` **environment\_variables?**: `Record`\<`string`, `string`\> \| `null`

***

### metadata?

> `optional` **metadata?**: `Record`\<`string`, `unknown`\> \| `null`

Metadata patch. Set a key to a string to upsert it, or to null to delete it.
Omit the field to preserve.

***

### title?

> `optional` **title?**: `string` \| `null`

Human-readable session title.

***

### vault\_ids?

> `optional` **vault\_ids?**: `string`[] \| `null`

Vault IDs (`vlt_*`) to attach to the session. Not yet supported; requests
setting this field are rejected. Reserved for future use.

***

### workspace\_id?

> `optional` **workspace\_id?**: `string`
