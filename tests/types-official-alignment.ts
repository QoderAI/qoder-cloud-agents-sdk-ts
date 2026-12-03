import type * as F from '../src/forward/types.js';
import type * as M from '../src/managed/types.js';
const text: F.SessionEventParam = {type:'user.define_outcome',rubric:{type:'text',content:'report exists'}};
const file: F.SessionEventParam = {type:'user.define_outcome',rubric:{type:'file',file_id:'file_test'}};
const defaultDream: M.DreamCreateParams = {inputs:[{type:'memory_store',memory_store_id:'memstore_test'}]};
const tunedDream: M.DreamCreateParams = {...defaultDream,model:{id:'auto',effort:'none',context_window:400000}};
const agent: M.ManagedAgentsModelConfigParams = {id:'ultimate',effort:'high'};
// @ts-expect-error rubric must be an object.
const invalidRubric: F.SessionEventParam = {type:'user.define_outcome',rubric:'text'};
// @ts-expect-error Managed models do not accept speed.
const invalidModel: M.ManagedAgentsModelConfigParams = {id:'ultimate',speed:'fast'};
// @ts-expect-error Dream model does not accept speed.
const invalidDream: M.DreamModelConfigParam = {id:'auto',speed:'fast'};
void [text,file,defaultDream,tunedDream,agent,invalidRubric,invalidModel,invalidDream];
const overrides: F.IdentityConfigSpecParam = {tools: [], managed_tool_config: {schedule:{enabled:false}, drive:null}, system:null};
const clear: F.IdentityConfigSpecParam = {tools:null,model:null,files:null};
const multi: F.MultiagentConfigParam = {type:'roster',agents:['tmpl',{type:'advisor',model:'ultimate'},{type:'self'}]};
const forwardDream: F.DreamCreateParams = {inputs:[{type:'identity_template',identity_id:'idn',template_id:'tmpl'},{type:'sessions',session_ids:['sess']}],model:null};
const pairing: F.ChannelPairingUpdateParams = {template_id:'tmpl'};
// @ts-expect-error An update must change at least one binding.
const emptyPairing: F.ChannelPairingUpdateParams = {};
const bucket: M.BucketStorageParam = {buckets:[{name:'assets',provider:'aliyun-oss',region:'cn-hangzhou',bucket:'example',credential:{type:'ram_role',role_arn:'role'}}]};
const read: M.OSSBucketCredential = {type:'access_key',access_key_id:'masked'};
// @ts-expect-error Secrets are not part of the credential read view.
const leaked: M.OSSBucketCredential = {type:'access_key',access_key_secret:'secret'};
void [overrides,clear,multi,forwardDream,pairing,emptyPairing,bucket,read,leaked];

// Official schemas retrieved 2026-11-03. These checks require declared types,
// since unknown-field preservation alone cannot ensure usable typed responses.
const forwardBudget: F.SessionBudget = {type:'limit',max_credit_cost:'100.00'};
const sessionCreate: F.SessionCreateParams = {identity_id:'idn',template_id:'tmpl',budget:forwardBudget,config:{model:{id:'ultimate',speed:'high'}}};
const sessionClear: F.SessionUpdateParams = {budget:null,config:{model:null}};
const modelRead: F.ModelConfigObject = {id:'ultimate',speed:'high'};
const speedRead: string | undefined = modelRead.speed;
// @ts-expect-error Budget amounts must be decimal strings.
const badBudget: F.SessionBudget = {type:'limit',max_credit_cost:100};
// @ts-expect-error Null is only allowed when updating the Session model.
const badCreateModel: F.SessionNewParamsConfigParam = {model:null};
const approval: F.SessionEvent = {id:'e',type:'agent.tool_use',processed_at:'2026-11-03T00:00:00Z',evaluated_permission:'deny',evaluation:{type:'auto',evaluated_permission:{type:'deny',reason_code:'high_risk'}}};
const permission: string | undefined = approval.evaluated_permission;
const approvalReason: string | undefined = approval.evaluation?.evaluated_permission?.reason_code;
const usageEvent: F.SessionEvent = {id:'e',type:'session.usage',processed_at:'2026-11-03T00:00:00Z',model_credits:0.68,sandbox_runtime_credits:0.04,total_credits:0.72};
const credits: number | undefined = usageEvent.total_credits;
const outcomeIteration: number | undefined = usageEvent.iteration;
const budgetEvent: F.SessionEvent = {...usageEvent,budget:null};
const startupForward: Pick<F.EnvironmentConfig,'startup_script'> = {startup_script:'echo ready'};
const startupManaged: M.CloudConfigParams = {type:'cloud',startup_script:'echo ready'};
const startupSelfHosted: M.SelfHostedConfigParams = {type:'self_hosted',startup_script:'echo ready'};
const nestedThreadModel: M.ManagedAgentsSessionThreadAgentUnionModel = {id:'ultimate',effort:'none',context_window:200000,effective_context_window:180000};
const nestedCoordinatorModel: M.ManagedAgentsSessionMultiagentCoordinatorAgentUnionModel = nestedThreadModel;
const memoryVersion: Pick<M.ManagedAgentsMemory,'version'> = {version:2};
const redactedVersion: Pick<M.ManagedAgentsMemoryVersion,'operation'|'redacted'> = {operation:'updated',redacted:true};
const vaultCredentials: Pick<M.ManagedAgentsVault,'credentials'> = {credentials:[]};
void [forwardBudget,sessionCreate,sessionClear,modelRead,speedRead,badBudget,badCreateModel,approval,permission,approvalReason,usageEvent,credits,outcomeIteration,budgetEvent,startupForward,startupManaged,startupSelfHosted,nestedThreadModel,nestedCoordinatorModel,memoryVersion,redactedVersion,vaultCredentials];

declare const managedCreateWithTunnel: M.SessionCreateParams;
declare const templateWithTunnel: F.Template;
const sessionTunnel: string | undefined = managedCreateWithTunnel.tunnel_id;
const templateTunnel: string | undefined = templateWithTunnel.tunnel_id;
// @ts-expect-error A tunnel ID must be a string.
const invalidTunnel: Pick<F.TemplateCreateParams, 'tunnel_id'> = { tunnel_id: 123 };
const clearTunnel: Pick<F.TemplateUpdateParams, 'tunnel_id'> = { tunnel_id: null };
void [sessionTunnel, templateTunnel, invalidTunnel, clearTunnel];
declare const deploymentWithTunnel: M.ManagedAgentsDeployment;
const deploymentTunnel: string | undefined = deploymentWithTunnel.tunnel_id;
// @ts-expect-error Only updates can clear a deployment tunnel.
const invalidDeploymentTunnel: Pick<M.DeploymentCreateParams, 'tunnel_id'> = { tunnel_id: null };
const clearDeploymentTunnel: Pick<M.DeploymentUpdateParams, 'tunnel_id'> = { tunnel_id: null };
void [deploymentTunnel, invalidDeploymentTunnel, clearDeploymentTunnel];

// Official Agent schema retrieved 2026-11-20: roster child versions accept "latest".
const latestRoster: M.ManagedAgentsMultiagentParams = { type: 'coordinator', agents: [
  { type: 'agent', id: 'agent_latest', version: 'latest' },
  { type: 'agent', id: 'agent_pinned', version: 3 },
  { type: 'agent', id: 'agent_text', version: '3' },
  { type: 'self' },
] };
declare const agentWithRoster: M.ManagedAgentsAgent;
const savedVersions: Array<number | 'latest'> = (agentWithRoster.multiagent?.agents ?? []).flatMap(entry => entry.type === 'agent' ? [entry.version] : []);
// @ts-expect-error Session Agent references still pin numeric versions.
const sessionLatest: M.SessionCreateParams = { agent: { type: 'agent', id: 'agent_latest', version: 'latest' }, environment_id: 'env' };
void [latestRoster, savedVersions, sessionLatest];

const managedFollowUp: M.SessionEventSendParams = { busy_mode: 'steer', events: [{ type: 'user.message', content: [{ type: 'text', text: 'Check login first' }] }] };
const rejectBusy: M.SessionEventSendParams = { busy_mode: 'reject', events: [] };
const patchSessionAgent: M.SessionUpdateParams = { agent: { name: 'helper', description: 'Updated session snapshot', model: 'auto', system: 'Be concise', skills: [], tools: [], mcp_servers: [] }, betas: ['session-agent-patch-2026-07-21', 'browser-use-2026-07-14'] };
const partialSessionAgent: M.ManagedAgentsSessionAgentUpdateParam = { description: 'Updated snapshot' };
// @ts-expect-error Session Agent name and description patches are strings, not null.
const invalidSessionAgentName: M.ManagedAgentsSessionAgentUpdateParam = { name: null, description: null };
const knownStopReasons: Array<M.ManagedAgentsSessionStatusIdleEventStopReasonUnion> = [
  { type: 'end_turn' }, { type: 'requires_action', event_ids: ['tool'] },
  { type: 'max_tokens' }, { type: 'max_turns' }, { type: 'cancelled' },
  { type: 'error' }, { type: 'retries_exhausted' }, { type: 'budget_reached' },
];
const threadStopReasons: Array<M.ManagedAgentsSessionThreadStatusIdleEventStopReasonUnion> = knownStopReasons;
const pendingToolIDs: Array<string> = knownStopReasons.flatMap(reason => reason.type === 'requires_action' ? reason.event_ids : []);
const messageImage: M.ManagedAgentsUserMessageEventParamsContentUnion = { type: 'image', source: { type: 'url', url: 'https://example.com/image.png' } };
declare const toolDocument: M.ManagedAgentsDocumentBlockParam;
declare const toolSearch: M.ManagedAgentsSearchResultBlockParam;
const customToolContent: Array<M.ManagedAgentsUserCustomToolResultEventParamsContentUnion> = [toolDocument, toolSearch];
const toolContent: Array<M.ManagedAgentsUserToolResultEventParamsContentUnion> = [toolDocument, toolSearch];
declare const historyDocument: M.ManagedAgentsDocumentBlock;
declare const historyRedacted: M.ManagedAgentsRedactedBlock;
const historyContent: Array<M.ManagedAgentsUserMessageEventContentUnion> = [historyDocument, historyRedacted];
// @ts-expect-error Busy mode is reject or steer.
const invalidBusyMode: M.SessionEventSendParams = { busy_mode: 'queue', events: [] };
// @ts-expect-error User messages do not accept document blocks; tool results still do.
const invalidMessageDocument: M.ManagedAgentsUserMessageEventParamsContentUnion = toolDocument;
// @ts-expect-error Redacted blocks are response-only for user messages.
const invalidMessageRedacted: M.ManagedAgentsUserMessageEventParamsContentUnion = { type: 'redacted' };
// @ts-expect-error Search results belong in tool results, not user messages.
const invalidMessageSearch: M.ManagedAgentsUserMessageEventParamsContentUnion = toolSearch;
// @ts-expect-error Pending tool actions require event IDs.
const invalidPendingReason: M.ManagedAgentsSessionStatusIdleEventStopReasonUnion = { type: 'requires_action' };
void [managedFollowUp, rejectBusy, patchSessionAgent, partialSessionAgent, invalidSessionAgentName, threadStopReasons, pendingToolIDs, messageImage, customToolContent, toolContent, historyContent, invalidBusyMode, invalidMessageDocument, invalidMessageRedacted, invalidMessageSearch, invalidPendingReason];
