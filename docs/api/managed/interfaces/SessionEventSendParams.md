[**qca-sdk**](../../README.md)

***

[qca-sdk](../../README.md) / [managed](../README.md) / SessionEventSendParams

# Interface: SessionEventSendParams

## Properties

### betas?

> `optional` **betas?**: `string`[]

Optional header to specify the beta version(s) you want to use.

***

### busy\_mode?

> `optional` **busy\_mode?**: `"reject"` \| `"steer"`

***

### events

> **events**: [`ManagedAgentsEventParamsUnion`](../type-aliases/ManagedAgentsEventParamsUnion.md)[]

Events to send to the `session`. Use `busy_mode: 'steer'` for follow-up user
messages while running; resolve pending tool actions first. Omit busy_mode
to use the service default, 'reject'.

***

### workspace\_id?

> `optional` **workspace\_id?**: `string`
