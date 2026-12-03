import assert from 'node:assert/strict';
import test from 'node:test';
import { testClient, response } from './helpers.mjs';

// Official Forward Session and Managed Memory/Environment/Vault schemas, 2026-11-03.
for (const body of [
  {},
  { budget: null, config: { model: null } },
  { budget: { type: 'limit', max_credit_cost: '100.00' }, config: { model: 'ultimate' } },
  { config: { model: { id: 'ultimate', speed: 'high', effort: 'none', context_window: 200000 } } },
]) test(`Forward budget/model update: ${JSON.stringify(body)}`, async () => {
  const client = testClient('forward', async req => {
    assert.deepEqual(await req.json(), body);
    return response({ id: 's', ...body });
  });
  const session = await client.sessions.update('s', body);
  assert.equal(Object.hasOwn(session, 'budget'), Object.hasOwn(body, 'budget'));
  assert.deepEqual(session.budget, body.budget);
  assert.deepEqual(session.config, body.config);
});

for (const budget of [undefined, null, { type: 'limit', max_credit_cost: '100.00' }]) {
  test(`Forward create budget and metadata: ${JSON.stringify(budget)}`, async () => {
    const metadata = { business: 'kept' };
    const config = { model: { id: 'ultimate', speed: 'high' } };
    const client = testClient('forward', async req => {
      const body = await req.json();
      assert.deepEqual(body.budget, budget);
      assert.deepEqual(body.config, config);
      assert.equal(body.metadata.business, 'kept');
      assert.equal(body.metadata.__qca_sdk_created, 'true');
      return response(body);
    });
    await client.sessions.create({ identity_id: 'idn', template_id: 'tmpl', budget, config, metadata });
    assert.deepEqual(metadata, { business: 'kept' });
  });
}

test('Forward history and both SSE routes retain approval, cumulative usage and budget states', async () => {
  const events = [
    ...[['allow', 'always_allow'], ['ask', 'always_ask'], ['allow', 'auto'], ['ask', 'auto', 'indeterminate'], ['deny', 'auto', 'high_risk']].map(([decision, policy, reason], i) => ({
      id: `approval-${i}`, type: 'agent.tool_use', evaluated_permission: decision,
      evaluation: { type: policy, ...(policy === 'auto' ? { evaluated_permission: { type: decision, ...(reason ? { reason_code: reason } : {}) } } : {}) },
    })),
    { id: 'zero', type: 'session.usage', model_credits: 0, sandbox_runtime_credits: 0, total_credits: 0 },
    { id: 'usage', type: 'session.usage', model_credits: 0.68, sandbox_runtime_credits: 0.04, total_credits: 0.72 },
    { id: 'idle', type: 'session.status_idle', reason: 'outcome_evaluation' },
    { id: 'end', type: 'span.outcome_evaluation_end', iteration: 2, explanation: 'done', outcome_evaluation_start_id: 'start' },
    { id: 'clear', type: 'session.updated', budget: null },
    { id: 'set', type: 'session.updated', budget: { type: 'limit', max_credit_cost: '0.01' } },
  ];
  const client = testClient('forward', req => req.url.endsWith('/stream')
    ? new Response(events.map(e => `id: ${e.id}\ndata: ${JSON.stringify(e)}\n\n`).join(''), { headers: { 'content-type': 'text/event-stream' } })
    : response({ data: events, has_more: false }));
  assert.deepEqual((await client.sessions.events.list('s')).data, events);
  for (const stream of [await client.sessions.events.streamEvents('s'), await client.sessions.threads.events.streamEvents('s', 't')]) {
    const actual = []; for await (const event of stream) actual.push(event);
    assert.deepEqual(actual, events);
  }
});

for (const mode of ['forward', 'managed']) test(`${mode} startup script reaches create/update and response`, async () => {
  const config = { type: 'cloud', startup_script: '#!/bin/sh\necho ready\n' };
  const client = testClient(mode, async req => {
    const body = await req.json();
    assert.deepEqual(body.config, config);
    return response({ id: 'env', config });
  });
  assert.deepEqual((await client.environments.create({ name: 'test', config })).config, config);
  assert.deepEqual((await client.environments.update('env', { config })).config, config);
});

// Official Agent schema retrieved 2026-11-20: a saved child version can be "latest".
test('Managed Agent roster keeps "latest" child versions in requests and responses', async () => {
  const multiagent = { type: 'coordinator', agents: [{ type: 'agent', id: 'agent_latest', version: 'latest' }, { type: 'agent', id: 'agent_text', version: '3' }] };
  const client = testClient('managed', async req => {
    assert.deepEqual((await req.json()).multiagent, multiagent);
    return response({ id: 'agent_parent', multiagent: { type: 'coordinator', agents: [{ type: 'agent', id: 'agent_latest', version: 'latest' }, { type: 'agent', id: 'agent_text', version: 3 }] } });
  });
  const agent = await client.agents.create({ name: 'coordinator', model: 'auto', multiagent });
  assert.deepEqual(agent.multiagent.agents.map(entry => entry.version), ['latest', 3]);
});

for (const busy_mode of [undefined, 'reject', 'steer']) test(`Managed follow-up busy mode: ${busy_mode ?? 'omitted'}`, async () => {
  const events = [{ type: 'user.message', content: [{ type: 'text', text: 'Check login first' }] }];
  const body = { events, ...(busy_mode === undefined ? {} : { busy_mode }) };
  const client = testClient('managed', async request => {
    assert.equal(request.method, 'POST');
    assert.equal(new URL(request.url).pathname, '/api/v1/cloud/sessions/sess/events');
    assert.equal(new URL(request.url).search, '');
    assert.equal(request.headers.get('qoder-workspace-id'), 'workspace');
    assert.deepEqual(await request.json(), body);
    return response({ data: [] });
  });
  await client.sessions.events.send('sess', { ...body, workspace_id: 'workspace' });
});

for (const agent of [
  { name: 'helper', description: 'Updated snapshot', model: { id: 'auto', effort: 'high' }, system: 'Be concise', skills: [], tools: [{ type: 'browser_toolset_20260714' }], mcp_servers: [] },
  { description: 'Updated snapshot' },
  { tools: [], mcp_servers: [] },
]) test(`Managed Session agent patch preserves omission and replacement: ${JSON.stringify(agent)}`, async () => {
  const betas = agent.tools?.some(tool => tool.type === 'browser_toolset_20260714')
    ? ['session-agent-patch-2026-07-21', 'browser-use-2026-07-14']
    : Object.hasOwn(agent, 'name') || Object.hasOwn(agent, 'description') ? ['session-agent-patch-2026-07-21'] : [];
  const client = testClient('managed', async request => {
    assert.equal(request.method, 'POST');
    assert.equal(new URL(request.url).pathname, '/api/v1/cloud/sessions/sess');
    assert.equal(request.headers.get('qoder-workspace-id'), 'workspace');
    assert.equal(request.headers.get('x-qoder-beta'), betas.length ? betas.join(',') : null);
    assert.deepEqual(await request.json(), { agent });
    return response({ id: 'sess', agent: { ...agent, version: 1 } });
  });
  const saved = await client.sessions.update('sess', { agent, workspace_id: 'workspace', ...(betas.length ? { betas } : {}) });
  assert.deepEqual(saved.agent, { ...agent, version: 1 });
});

test('Managed Session and Thread history/SSE retain all known and future idle reasons', async () => {
  const reasons = ['end_turn', 'requires_action', 'max_tokens', 'max_turns', 'cancelled', 'error', 'retries_exhausted', 'budget_reached', 'future_reason'];
  const events = reasons.flatMap(reason => ['session.status_idle', 'session.thread_status_idle'].map(type => ({
    id: `${type}-${reason}`, type, processed_at: '2026-12-03T00:00:00Z',
    ...(type === 'session.thread_status_idle' ? { session_thread_id: 'thread', agent_name: 'helper' } : {}),
    stop_reason: { type: reason, ...(reason === 'requires_action' ? { event_ids: ['tool'] } : {}) },
  })));
  const client = testClient('managed', request => new URL(request.url).pathname.endsWith('/stream')
    ? new Response(events.map(event => `id: ${event.id}\ndata: ${JSON.stringify(event)}\n\n`).join(''), { headers: { 'content-type': 'text/event-stream' } })
    : response({ data: events, has_more: false }));
  assert.deepEqual((await client.sessions.events.list('sess')).data, events);
  assert.deepEqual((await client.sessions.threads.events.list('thread', { session_id: 'sess' })).data, events);
  for (const stream of [await client.sessions.events.streamEvents('sess'), await client.sessions.threads.events.streamEvents('thread', { session_id: 'sess' })]) {
    const received = [];
    for await (const event of stream) received.push(event);
    assert.deepEqual(received, events);
  }
});
