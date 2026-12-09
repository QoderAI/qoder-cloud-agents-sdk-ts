[**qca-sdk**](../../README.md)

***

[qca-sdk](../../README.md) / [managed](../README.md) / ManagedAgentsSessionStatusIdleEvent

# Interface: ManagedAgentsSessionStatusIdleEvent

Indicates the agent has paused and is awaiting user input.

## Properties

### id

> **id**: `string`

Unique identifier for this event.

***

### processed\_at

> **processed\_at**: `string`

A timestamp in RFC 3339 format

***

### stop\_reason

> **stop\_reason**: [`ManagedAgentsSessionStatusIdleEventStopReasonUnion`](../type-aliases/ManagedAgentsSessionStatusIdleEventStopReasonUnion.md)

Why execution stopped or is waiting. Idle does not imply task success or
Session termination. Tolerate unknown reason types without treating them as
success.

***

### type

> **type**: `"session.status_idle"`

Any of "session.status_idle".
