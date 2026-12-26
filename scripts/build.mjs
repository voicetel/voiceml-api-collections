#!/usr/bin/env node
// Builds Postman + Bruno collections from the VoiceML OpenAPI spec.
//
// Inputs:
//   spec/callbroadcast.json (OpenAPI 3.1 spec, relative to repo root)
//
// Outputs:
//   ./voiceml-api.postman_collection.json
//   ./voiceml-api.postman_environment.json
//   ./bruno/<Folder>/<n>-<request>.bru
//   ./bruno/environments/production.bru
//   ./bruno/bruno.json

import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '..');

function resolveSpec() {
  if (process.env.VOICEML_SPEC) return process.env.VOICEML_SPEC;
  const json = resolve(repoRoot, 'spec', 'callbroadcast.json');
  if (existsSync(json)) return json;
  return resolve(repoRoot, 'spec', 'callbroadcast.yml');
}

// Per-product host variables. The spec carries per-path-item servers with
// placeholders (__VOICEML_BASE_URL__ and its conversations/messaging siblings);
// requests resolve to the variable matching their path's server so a
// collection honours the API's product-host routing.
const HOST_VARS = {
  'https://__VOICEML_BASE_URL__': '{{baseUrl}}',
  '__VOICEML_BASE_URL__': '{{baseUrl}}',
  'https://__VOICEML_CONVERSATIONS_BASE_URL__': '{{conversationsBaseUrl}}',
  '__VOICEML_CONVERSATIONS_BASE_URL__': '{{conversationsBaseUrl}}',
  'https://__VOICEML_MESSAGING_BASE_URL__': '{{messagingBaseUrl}}',
  '__VOICEML_MESSAGING_BASE_URL__': '{{messagingBaseUrl}}',
};

function hostVarFor(pathItem, hostOverride, fallback = '{{baseUrl}}') {
  const url = hostOverride || pathItem?.servers?.[0]?.url;
  if (!url) return fallback;
  return HOST_VARS[url.replace(/\/$/, '')] || HOST_VARS[url] || fallback;
}

const specPath = resolveSpec();
const spec = specPath.endsWith('.json')
  ? JSON.parse(readFileSync(specPath, 'utf8'))
  : (() => {
      throw new Error('YAML spec requires spec/callbroadcast.json — run build after generating JSON');
    })();

// ---- helpers --------------------------------------------------------------

const NO_AUTH_OPS = new Set([
  'health.check',
  'openapi.yaml',
  'openapi.yml',
  'openapi.json',
]);

const PATH_PARAM_DEFAULTS = {
  AccountSid: '{{accountSid}}',
};

// Friendly request names per operationId.
const FRIENDLY_NAMES = {
  'calls.list': 'Calls · List',
  'calls.create': 'Calls · Create (originate)',
  'calls.fetch': 'Calls · Fetch',
  'calls.update': 'Calls · Update / terminate',
  'calls.delete': 'Calls · Delete record',
  'callEvents.list': 'Calls · List events',
  'userDefinedMessages.create': 'Calls · Send user-defined message',
  'callNotifications.list': 'Calls · List notifications',
  'callRecordings.list': 'Calls · List recordings',
  'callRecordings.create': 'Calls · Start recording',
  'callRecordings.fetch': 'Calls · Fetch recording',
  'callRecordings.update': 'Calls · Update recording',
  'callRecordings.delete': 'Calls · Delete recording',
  'streams.create': 'Calls · Create media stream',
  'streams.update': 'Calls · Update (stop) media stream',
  'siprec.create': 'Calls · Start SIPREC session',
  'siprec.update': 'Calls · Update (stop) SIPREC session',
  'callTranscriptions.create': 'Calls · Create transcription',
  'callTranscriptions.update': 'Calls · Update (stop) transcription',
  'conferences.list': 'Conferences · List',
  'conferences.fetch': 'Conferences · Fetch',
  'conferences.update': 'Conferences · Update',
  'participants.list': 'Conferences · List participants',
  'participants.fetch': 'Conferences · Fetch participant',
  'participants.update': 'Conferences · Update participant',
  'participants.delete': 'Conferences · Kick participant',
  'conferenceRecordings.list': 'Conferences · List recordings',
  'conferenceRecordings.create': 'Conferences · Start recording',
  'usageRecords.list': 'Usage Records · List',
  'usageRecords.listAllTime': 'Usage Records · AllTime',
  'usageRecords.listDaily': 'Usage Records · Daily',
  'usageRecords.listLastMonth': 'Usage Records · LastMonth',
  'usageRecords.listMonthly': 'Usage Records · Monthly',
  'usageRecords.listThisMonth': 'Usage Records · ThisMonth',
  'usageRecords.listToday': 'Usage Records · Today',
  'usageRecords.listYearly': 'Usage Records · Yearly',
  'usageRecords.listYesterday': 'Usage Records · Yesterday',
  'sip_registrations.list': 'SIP · List registered endpoints',
  'messaging.v1.services.phoneNumbers.list': 'Messaging Service · List sender numbers',
  'messaging.v1.services.phoneNumbers.create': 'Messaging Service · Add sender number',
  'messaging.v1.services.phoneNumbers.fetch': 'Messaging Service · Fetch sender number',
  'messaging.v1.services.phoneNumbers.delete': 'Messaging Service · Remove sender number',
  'alerts.list': 'Monitor · List alerts',
  'alerts.fetch': 'Monitor · Fetch alert',
  'accounts.rotateKey': 'Account · Rotate API key',
  'messages.feedback.create': 'Messages · Submit feedback',
  'sip_credentials.provision_codes.create': 'SIP · Create credential provisioning code',
  'sip_credentials.provision_codes.delete': 'SIP · Revoke credential provisioning code',
  'sip_message_waiting.fetch': 'SIP · Fetch message-waiting counts',
  'sip_message_waiting.update': 'SIP · Report message-waiting counts',
  'sip_message_waiting.delete': 'SIP · Clear message-waiting counts',
  'voice.v2.recordingConfigurations.list': 'Voice v2 · List recording configurations',
  'voice.v2.recordingConfigurations.create': 'Voice v2 · Create recording configuration',
  'voice.v2.recordingConfigurations.fetch': 'Voice v2 · Fetch recording configuration',
  'voice.v2.recordingConfigurations.update': 'Voice v2 · Update recording configuration',
  'voice.v2.recordingConfigurations.delete': 'Voice v2 · Delete recording configuration',
  'queues.create': 'Queues · Create',
  'queues.list': 'Queues · List',
  'queues.fetch': 'Queues · Fetch',
  'queues.update': 'Queues · Update',
  'queues.delete': 'Queues · Delete',
  'queueMembers.list': 'Queues · List members',
  'queueMembers.fetchFront': 'Queues · Peek front member',
  'queueMembers.dequeueFront': 'Queues · Dequeue front member',
  'queueMembers.fetch': 'Queues · Fetch member',
  'queueMembers.dequeue': 'Queues · Dequeue member',
  'applications.create': 'Applications · Create',
  'applications.list': 'Applications · List',
  'applications.fetch': 'Applications · Fetch',
  'applications.update': 'Applications · Update',
  'applications.delete': 'Applications · Delete',
  'recordings.list': 'Recordings · List (account catalog)',
  'recordings.fetch': 'Recordings · Fetch',
  'recordings.delete': 'Recordings · Delete',
  'recordings.fetchAudio': 'Recordings · Download WAV',
  'incomingPhoneNumbers.list': 'Incoming Phone Numbers · List',
  'incomingPhoneNumbers.create': 'Incoming Phone Numbers · Create',
  'incomingPhoneNumbers.fetch': 'Incoming Phone Numbers · Fetch',
  'incomingPhoneNumbers.update': 'Incoming Phone Numbers · Update',
  'incomingPhoneNumbers.delete': 'Incoming Phone Numbers · Delete',
  'messages.create': 'Messages · Create',
  'messages.list': 'Messages · List',
  'messages.fetch': 'Messages · Fetch',
  'messages.update': 'Messages · Update (redact / cancel)',
  'messages.delete': 'Messages · Delete',
  'payments.create': 'Calls · Start <Pay> session',
  'payments.update': 'Calls · Update <Pay> session',
  'health.check': 'Diagnostics · Health check',
  'openapi.yaml': 'Diagnostics · OpenAPI spec (YAML)',
  'openapi.yml': 'Diagnostics · OpenAPI spec (YML alias)',
  'openapi.json': 'Diagnostics · OpenAPI spec (JSON)',
};

// OpenAPI tag → display folder name.
const TAG_TO_FOLDER = {
  Api20100401Account: 'Account',
  Api20100401Balance: 'Account',
  Api20100401Key: 'Account',
  Api20100401NewKey: 'Account',
  Api20100401Call: 'Calls',
  Api20100401CallRecording: 'Calls',
  Api20100401CallNotification: 'Calls',
  Api20100401CallTranscription: 'Calls',
  Api20100401Stream: 'Calls',
  Api20100401Siprec: 'Calls',
  Api20100401Payments: 'Calls',
  Api20100401Conference: 'Conferences',
  Api20100401ConferenceRecording: 'Conferences',
  Api20100401Participant: 'Conferences',
  Api20100401Message: 'Messages',
  Api20100401Media: 'Messages',
  Api20100401Queue: 'Queues',
  Api20100401Member: 'Queues',
  Api20100401Application: 'Applications',
  Api20100401Recording: 'Recordings',
  Api20100401Transcription: 'Recordings',
  Api20100401IncomingPhoneNumber: 'IncomingPhoneNumbers',
  Api20100401OutgoingCallerId: 'OutgoingCallerIds',
  Api20100401ValidationRequest: 'OutgoingCallerIds',
  Api20100401SipDomain: 'SIP',
  Api20100401SipDomainMapping: 'SIP',
  Api20100401SipCredentialList: 'SIP',
  Api20100401SipCredential: 'SIP',
  Api20100401SipIpAccessControlList: 'SIP',
  Api20100401SipIpAddress: 'SIP',
  RoutesV2SipDomain: 'Routes V2',
  RoutesV2PhoneNumber: 'Routes V2',
  VoiceV2RecordingConfiguration: 'Voice v2',
  VoiceV1ByocTrunk: 'Voice Admin v1',
  VoiceV1BulkCountryUpdate: 'Voice Admin v1',
  VoiceV1Country: 'Voice Admin v1',
  VoiceV1HighriskSpecialPrefix: 'Voice Admin v1',
  VoiceV1ConnectionPolicy: 'Voice Admin v1',
  VoiceV1ConnectionPolicyTarget: 'Voice Admin v1',
  VoiceV1IpRecord: 'Voice Admin v1',
  VoiceV1Settings: 'Voice Admin v1',
  VoiceV1SourceIpMapping: 'Voice Admin v1',
  VoiceV1ArchivedCall: 'Voice Admin v1',
  VoiceV1ExportDay: 'Voice Admin v1',
  ConversationsV1Conversation: 'Conversations v1',
  ConversationsV1ConversationMessage: 'Conversations v1',
  ConversationsV1ConversationMessageReceipt: 'Conversations v1',
  ConversationsV1ConversationMessageChannelMetadata: 'Conversations v1',
  ConversationsV1ConversationParticipant: 'Conversations v1',
  ConversationsV1ConversationScopedWebhook: 'Conversations v1',
  ConversationsV1ConversationWithParticipants: 'Conversations v1',
  ConversationsV1ParticipantConversation: 'Conversations v1',
  ConversationsV1UserConversation: 'Conversations v1',
  ConversationsV1Role: 'Conversations v1',
  ConversationsV1User: 'Conversations v1',
  ConversationsV1Credential: 'Conversations v1',
  ConversationsV1Configuration: 'Conversations v1',
  ConversationsV1ConfigurationWebhook: 'Conversations v1',
  ConversationsV1ConfigAddress: 'Conversations v1',
  ConversationsV1Service: 'Conversations v1',
  ConversationsV1ServiceConversation: 'Conversation Services v1',
  ConversationsV1ServiceConversationMessage: 'Conversation Services v1',
  ConversationsV1ServiceConversationMessageReceipt: 'Conversation Services v1',
  ConversationsV1ServiceConversationParticipant: 'Conversation Services v1',
  ConversationsV1ServiceConversationScopedWebhook: 'Conversation Services v1',
  ConversationsV1ServiceConversationWithParticipants: 'Conversation Services v1',
  ConversationsV1ServiceParticipantConversation: 'Conversation Services v1',
  ConversationsV1ServiceUserConversation: 'Conversation Services v1',
  ConversationsV1ServiceRole: 'Conversation Services v1',
  ConversationsV1ServiceUser: 'Conversation Services v1',
  ConversationsV1ServiceBinding: 'Conversation Services v1',
  ConversationsV1ServiceConfiguration: 'Conversation Services v1',
  ConversationsV1ServiceNotification: 'Conversation Services v1',
  ConversationsV1ServiceWebhookConfiguration: 'Conversation Services v1',
  MessagingV1Service: 'Messaging Service v1',
  AssistantsV1Assistant: 'Assistants v1',
  AssistantsV1Tool: 'Assistants v1',
  AssistantsV1Knowledge: 'Assistants v1',
  AssistantsV1Session: 'Assistants v1',
  AssistantsV1Feedback: 'Assistants v1',
  AssistantsV1Policy: 'Assistants v1',
  Api20100401Record: 'Usage Records',
  MonitorV1Alert: 'Monitor v1',
  PricingV1Voice: 'Pricing',
  PricingV1PhoneNumber: 'Pricing',
  PricingV1Messaging: 'Pricing',
  PricingV2Voice: 'Pricing',
  PricingV2Trunking: 'Pricing',
  Diagnostic: 'Diagnostics',
};

const FOLDER_ORDER = [
  'Account',
  'Calls',
  'Conferences',
  'Messages',
  'Queues',
  'Applications',
  'Recordings',
  'IncomingPhoneNumbers',
  'OutgoingCallerIds',
  'Usage Records',
  'Pricing',
  'SIP',
  'Routes V2',
  'Voice v2',
  'Voice Admin v1',
  'Conversations v1',
  'Conversation Services v1',
  'Messaging Service v1',
  'Assistants v1',
  'Monitor v1',
  'Diagnostics',
];

const FOLDER_DESCRIPTIONS = {
  Account:
    'Account-level metadata — fetch / update Account and fetch Balance. Twilio-compatible.',
  Calls:
    'Call resources and subresources — originate, update, terminate, recordings, streams, SIPREC, transcriptions, events, notifications, and <Pay> sessions.',
  Conferences:
    'Conference resources — list, fetch, update, manage participants, and list conference-scoped recordings.',
  Messages:
    'SMS Messages — send, list, fetch, redact / cancel, delete. Message Media — fetch / list / delete the per-message media inventory. Twilio-compatible /Messages REST surface.',
  Queues:
    'Queue resources and members — create, list, fetch, update, delete queues; peek, fetch, and dequeue members.',
  Applications:
    'TwiML Application resources — create, list, fetch, update, and delete voice applications.',
  Recordings:
    'Account-scoped recording catalog — list, fetch, delete recordings, download WAV audio, and fetch / list recording-derived Transcriptions.',
  IncomingPhoneNumbers:
    'Tenant self-serve phone numbers — list, create, fetch, update, and delete DIDs assigned to the account.',
  OutgoingCallerIds:
    'Verified caller IDs — list, fetch, update, delete verified caller IDs; create a ValidationRequest to start the phone-verify flow.',
  SIP:
    'SIP Trunking surface — Domains, CredentialLists + Credentials (including VoiceML device provisioning codes), IpAccessControlLists + IpAddresses, and Domain-to-CredentialList / IpAccessControlList mappings under historical, Auth/Calls, and Auth/Registrations namespaces.',
  'Routes V2':
    'routes/v2 Inbound Processing Region — fetch / update voice region binding for SIP Domains and Phone Numbers (account resolved from HTTP Basic auth).',
  'Voice v2':
    'Voice v2 Recording Configurations (/v2/Configurations/Recording) — reusable recording settings CRUD on the default host (JSON request bodies, content/meta list envelope).',
  'Voice Admin v1':
    'voice/v1 administrative surface — BYOC Trunks, ConnectionPolicies (+ Targets), DialingPermissions Settings, SourceIpMappings, IpRecords, Archived Calls, Export Days.',
  'Conversations v1':
    'conversations/v1 account-level surface — Conversations + Messages / Receipts / Participants / Scoped Webhooks; Roles, Users + UserConversations, Credentials, Configuration (+ Webhook / Address); ParticipantConversations, ConversationWithParticipants; Services (the Service container).',
  'Conversation Services v1':
    'conversations/v1 service-scoped mirror — every Conversations v1 resource under /v1/Services/{ChatServiceSid}/* with per-service Configuration / Notifications / Webhooks singletons and the service Binding inventory.',
  'Assistants v1':
    'AI Assistants v1 — Assistants, Tools, Knowledge (+ Status / Chunks), Sessions, Messages (send), Feedback, Policies. JSON request bodies; PUT for updates.',
  'Messaging Service v1':
    'messaging/v1 Messaging Service — the Service container and its sender phone-number pool. Served on the messaging host ({{messagingBaseUrl}}).',
  'Usage Records':
    'Usage Records — account usage totals plus the AllTime / Daily / LastMonth / Monthly / ThisMonth / Today / Yearly / Yesterday window subresources.',
  Pricing:
    'pricing/v1 + pricing/v2 — Voice, Phone Numbers and Messaging country rates (v1) and Voice / Trunking rates (v2).',
  'Monitor v1':
    'monitor/v1 Alerts — the alert log the API records for the account.',
  Diagnostics:
    'VoiceML extension endpoints — health probe and OpenAPI self-publish (no authentication required).',
};

function escapeBruValue(s) {
  if (s == null) return '';
  return String(s).replace(/\r?\n/g, ' ');
}

function exampleFromSchema(schema, depth = 0) {
  if (!schema || depth > 6) return null;
  if (schema.$ref) {
    const refName = schema.$ref.replace('#/components/schemas/', '');
    const target = spec.components?.schemas?.[refName];
    return exampleFromSchema(target, depth + 1);
  }
  if (schema.example !== undefined) return schema.example;
  if (schema.examples && Array.isArray(schema.examples) && schema.examples.length) {
    return schema.examples[0];
  }
  if (schema.default !== undefined) return schema.default;
  if (schema.enum && schema.enum.length) return schema.enum[0];
  if (schema.type === 'object' || schema.properties) {
    const out = {};
    const props = schema.properties || {};
    const required = new Set(schema.required || []);
    for (const [k, v] of Object.entries(props)) {
      if (required.has(k) || v.example !== undefined || v.default !== undefined) {
        const val = exampleFromSchema(v, depth + 1);
        if (val !== null && val !== undefined) out[k] = val;
      }
    }
    return out;
  }
  if (schema.type === 'array') {
    const item = exampleFromSchema(schema.items, depth + 1);
    return item === null || item === undefined ? [] : [item];
  }
  if (schema.type === 'integer' || schema.type === 'number') return 0;
  if (schema.type === 'boolean') return false;
  if (schema.type === 'string') {
    if (schema.format === 'date') return '2026-01-01';
    if (schema.format === 'date-time') return '2026-01-01T00:00:00Z';
    if (schema.format === 'email') return 'name@example.com';
    return '';
  }
  return null;
}

// Explicit body templates for ops whose schema defaults don't surface every
// documented field or a useful example. Keyed by operationId; merged on top of
// the schema-derived example so users see the complete documented request.
const BODY_TEMPLATE_OVERRIDES = {
  'sip_credentials.provision_codes.create': {
    Domain: 'acme',
  },
  'sip_message_waiting.update': {
    NewMessages: 1,
    OldMessages: 0,
  },
  'messages.create': {
    To: '',
    From: '',
    Body: '',
    MessagingServiceSid: '',
    StatusCallback: '',
  },
  'messages.update': {
    Body: '',
    Status: 'canceled',
  },
  'payments.create': {
    IdempotencyKey: '',
    StatusCallback: '',
    BankAccountType: '',
    ChargeAmount: '',
    Currency: 'USD',
    Description: '',
    Input: 'dtmf',
    MinPostalCodeLength: 0,
    Parameter: '',
    PaymentConnector: 'Default',
    PaymentMethod: '',
    PostalCode: true,
    SecurityCode: true,
    Timeout: 5,
    TokenType: 'one-time',
    ValidCardTypes: '',
    RequireMatchingInputs: '',
    Confirmation: false,
  },
  // Status is optional since AnnounceUrl became an alternative; without this
  // template the schema defaults yield AnnounceMethod alone, which is refused.
  'conferences.update': {
    Status: 'completed',
  },
  'payments.update': {
    IdempotencyKey: '',
    StatusCallback: '',
    Capture: '',
    Status: '',
  },
};

function requestBodyExample(operation, opId) {
  const rb = operation.requestBody;
  if (!rb?.content) return BODY_TEMPLATE_OVERRIDES[opId] || null;
  // Honour the spec's declared content type: the first key wins, so
  // form-urlencoded endpoints generate form bodies, JSON endpoints JSON.
  const entries = Object.entries(rb.content);
  const [contentType, content] =
    entries.find(([ct]) => ct === 'application/x-www-form-urlencoded') ||
    entries.find(([ct]) => ct === 'application/json') ||
    entries[0];
  if (!content) return BODY_TEMPLATE_OVERRIDES[opId] || null;
  const example =
    content.example !== undefined
      ? content.example
      : content.examples
        ? Object.values(content.examples)[0]?.value
        : undefined;
  const value = example !== undefined ? example : (BODY_TEMPLATE_OVERRIDES[opId] ?? exampleFromSchema(content.schema));
  return { contentType: contentType.split(';')[0], value };
}

function pathParamValue(name) {
  return PATH_PARAM_DEFAULTS[name] || `<${name}>`;
}

function postmanUrl(pathTemplate, query, host = '{{baseUrl}}') {
  const segments = pathTemplate
    .split('/')
    .filter(Boolean)
    .map((seg) => seg.replace(/\{([^}]+)\}/g, ':$1'));
  const variable = [];
  for (const seg of pathTemplate.split('/').filter(Boolean)) {
    for (const m of seg.matchAll(/\{([^}]+)\}/g)) {
      const name = m[1];
      variable.push({
        key: name,
        value: pathParamValue(name),
        description: `Path parameter: ${name}`,
      });
    }
  }
  return {
    raw: `${host}/${segments.join('/')}${query.length ? '?' + query.map((q) => `${q.key}=${encodeURIComponent(q.value)}`).join('&') : ''}`,
    host: [host],
    path: segments,
    query: query.length ? query : undefined,
    variable: variable.length ? variable : undefined,
  };
}

function isNoAuth(op, opId) {
  if (NO_AUTH_OPS.has(opId)) return true;
  if (Array.isArray(op.security) && op.security.length === 0) return true;
  return false;
}

function descriptionFor(op, method, path, opId) {
  const lines = [];
  if (op.summary) lines.push(`**${op.summary}**`);
  if (op.description) lines.push(op.description);

  if (method === 'DELETE' && !['participants.delete'].includes(opId)) {
    lines.push('');
    lines.push('Returns **204 No Content** on success — no response body.');
  }

  if (opId === 'recordings.fetchAudio') {
    lines.push('');
    lines.push('Returns `audio/wav` binary content, or **302** with a presigned S3 URL in `Location`.');
  }

  if (isNoAuth(op, opId)) {
    lines.push('');
    lines.push('No authentication required.');
  } else {
    lines.push('');
    lines.push('HTTP Basic Auth: username = `{{accountSid}}`, password = `{{apiKey}}`.');
  }

  lines.push('');
  lines.push(`OperationId: \`${opId}\``);

  return lines.join('\n');
}

function resolveParam(p) {
  if (!p?.$ref) return p;
  const refName = p.$ref.replace('#/components/parameters/', '');
  return spec.components?.parameters?.[refName] || p;
}

function postmanQueryFor(op) {
  return (op.parameters || [])
    .map(resolveParam)
    .filter((p) => p.in === 'query')
    .map((p) => ({
      key: p.name,
      value:
        p.schema?.example !== undefined
          ? String(p.schema.example)
          : p.example !== undefined
            ? String(p.example)
            : '',
      description: p.description,
      disabled: !p.required,
    }));
}

function postmanHeadersFor(op, hasBody, contentType) {
  const out = [];
  if (hasBody) {
    out.push({
      key: 'Content-Type',
      value: contentType === 'application/json' ? 'application/json' : 'application/x-www-form-urlencoded',
    });
  }
  for (const raw of op.parameters || []) {
    const p = resolveParam(raw);
    if (p.in === 'header') {
      out.push({
        key: p.name,
        value: p.schema?.example !== undefined ? String(p.schema.example) : '',
        description: p.description,
        disabled: !p.required,
      });
    }
  }
  return out;
}

function folderForTag(tag) {
  const folder = TAG_TO_FOLDER[tag];
  if (!folder) {
    console.error(`Unknown tag: ${tag}`);
    process.exit(1);
  }
  return folder;
}

function folderForOperation(tag, path) {
  // ChannelMetadata has one shared tag for its account- and service-scoped paths.
  if (tag === 'ConversationsV1ConversationMessageChannelMetadata' && path.startsWith('/v1/Services/')) {
    return 'Conversation Services v1';
  }
  return folderForTag(tag);
}

// ---- collect all operations ----------------------------------------------

const operations = [];
for (const [path, item] of Object.entries(spec.paths)) {
  for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
    const op = item[method];
    if (!op) continue;
    const tags = op.tags || ['Untagged'];
    const tag = tags[0];
    operations.push({
      folder: folderForOperation(tag, path),
      tag,
      tags,
      opId: op.operationId,
      method: method.toUpperCase(),
      path,
      item,
      op,
    });
    // The four shared /v1/Services ops are served by BOTH products on
    // their own hosts; emit one request per product folder so the
    // collection exercises both routes.
    if (tags.includes('ConversationsV1Service') && tags.includes('MessagingV1Service')) {
      operations.push({
        folder: folderForTag('MessagingV1Service'),
        tag: 'MessagingV1Service',
        tags,
        opId: op.operationId,
        method: method.toUpperCase(),
        path,
        item,
        op,
        hostOverride: 'https://__VOICEML_MESSAGING_BASE_URL__',
      });
      operations[operations.length - 2].hostOverride = 'https://__VOICEML_CONVERSATIONS_BASE_URL__';
    }
  }
}

const METHOD_ORDER = { GET: 0, POST: 1, PUT: 2, PATCH: 3, DELETE: 4 };
operations.sort((a, b) => {
  return (
    FOLDER_ORDER.indexOf(a.folder) - FOLDER_ORDER.indexOf(b.folder) ||
    a.path.localeCompare(b.path) ||
    METHOD_ORDER[a.method] - METHOD_ORDER[b.method]
  );
});

// ---- Postman collection ---------------------------------------------------

const folders = new Map();
for (const name of FOLDER_ORDER) {
  folders.set(name, {
    name,
    description: FOLDER_DESCRIPTIONS[name],
    item: [],
  });
}

for (const { folder, opId, method, path, item: pathItem, op, hostOverride } of operations) {
  const folderItem = folders.get(folder);
  const host = hostVarFor(pathItem, hostOverride);

  const bodyExample = ['POST', 'PUT', 'PATCH'].includes(method) ? requestBodyExample(op, opId) : null;
  const hasBody = bodyExample !== null && bodyExample !== undefined;
  const contentType = hasBody ? bodyExample.contentType : undefined;
  const headers = postmanHeadersFor(op, hasBody, contentType);
  const query = postmanQueryFor(op);
  const url = postmanUrl(path, query, host);

  const formBody = (ex) =>
    contentType === 'application/json'
      ? { mode: 'raw', raw: JSON.stringify(ex.value, null, 2), options: { raw: { language: 'json' } } }
      : {
          mode: 'urlencoded',
          urlencoded: Object.entries(ex.value || {}).map(([key, value]) => ({
            key,
            value: Array.isArray(value) ? value.join(', ') : String(value ?? ''),
            type: 'text',
          })),
        };

  const item = {
    name: FRIENDLY_NAMES[opId] || `${folder} · ${opId}`,
    request: {
      method,
      header: headers,
      url,
      description: descriptionFor(op, method, path, opId),
    },
    response: [],
  };

  if (hasBody) {
    item.request.body = formBody(bodyExample);
  }

  if (isNoAuth(op, opId)) {
    item.request.auth = { type: 'noauth' };
  }

  folderItem.item.push(item);
}

const collection = {
  info: {
    _postman_id: `voiceml-api-v${spec.info.version.replace(/\./g, '-')}`,
    name: `VoiceML API (v${spec.info.version})`,
    description: [
      '# VoiceML API — Official Postman Collection',
      '',
      `Version: **${spec.info.version}** · Spec: OpenAPI 3.1 · Host: \`https://voiceml.voicetel.com\``,
      '',
      'Twilio-compatible REST surface for voice, SMS, and AMD. Every endpoint is grouped by resource family.',
      '',
      '## Auth model',
      '',
      'HTTP Basic Auth on all authenticated endpoints:',
      '- **Username** = your AccountSid (`AC` + 32 hex chars)',
      '- **Password** = your per-account API key',
      '',
      'The username must match the `:AccountSid` path parameter on account-scoped routes.',
      '',
      'Diagnostic endpoints (`/health`, `/openapi.*`) require no authentication.',
      '',
      '## Documentation',
      '',
      '- API reference: https://voicetel.com/docs/api/v0.9/voiceml/',
      '- Validator: https://voicetel.com/voiceml/validator/',
      '- SDK catalogue: https://voicetel.com/docs/voiceml-sdks/',
    ].join('\n'),
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    contact: { name: 'VoiceTel', email: 'support@voicetel.com', url: 'https://voicetel.com' },
    version: spec.info.version,
  },
  auth: {
    type: 'basic',
    basic: [
      { key: 'username', value: '{{accountSid}}', type: 'string' },
      { key: 'password', value: '{{apiKey}}', type: 'string' },
    ],
  },
  item: FOLDER_ORDER.map((name) => folders.get(name)),
  variable: [
    { key: 'baseUrl', value: 'https://voiceml.voicetel.com', type: 'string' },
    { key: 'conversationsBaseUrl', value: 'https://conversations.voicetel.com', type: 'string' },
    { key: 'messagingBaseUrl', value: 'https://messaging.voicetel.com', type: 'string' },
    { key: 'accountSid', value: '', type: 'string' },
    { key: 'apiKey', value: '', type: 'string' },
  ],
};

writeFileSync(
  resolve(repoRoot, 'voiceml-api.postman_collection.json'),
  JSON.stringify(collection, null, 2) + '\n',
  'utf8'
);

// ---- Postman environment --------------------------------------------------

const env = {
  id: 'voiceml-production',
  name: 'VoiceML · Production',
  values: [
    { key: 'baseUrl', value: 'https://voiceml.voicetel.com', type: 'default', enabled: true },
    { key: 'conversationsBaseUrl', value: 'https://conversations.voicetel.com', type: 'default', enabled: true },
    { key: 'messagingBaseUrl', value: 'https://messaging.voicetel.com', type: 'default', enabled: true },
    { key: 'accountSid', value: '', type: 'default', enabled: true },
    { key: 'apiKey', value: '', type: 'secret', enabled: true },
  ],
  _postman_variable_scope: 'environment',
  _postman_exported_using: 'voiceml/api-collections',
};

writeFileSync(
  resolve(repoRoot, 'voiceml-api.postman_environment.json'),
  JSON.stringify(env, null, 2) + '\n',
  'utf8'
);

// ---- Bruno collection -----------------------------------------------------

const brunoRoot = resolve(repoRoot, 'bruno');

for (const name of FOLDER_ORDER) {
  const dir = resolve(brunoRoot, name);
  if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}
mkdirSync(resolve(brunoRoot, 'environments'), { recursive: true });

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function bruQueryBlock(query) {
  if (!query.length) return '';
  const lines = ['query {'];
  for (const q of query) {
    const prefix = q.disabled ? '~' : '';
    const value = escapeBruValue(q.value);
    lines.push(`  ${prefix}${q.key}:${value ? ` ${value}` : ''}`);
  }
  lines.push('}');
  return lines.join('\n');
}

function bruHeaderBlock(headers) {
  if (!headers.length) return '';
  const lines = ['headers {'];
  for (const h of headers) {
    const prefix = h.disabled ? '~' : '';
    const value = escapeBruValue(h.value);
    lines.push(`  ${prefix}${h.key}:${value ? ` ${value}` : ''}`);
  }
  lines.push('}');
  return lines.join('\n');
}

function bruPathParams(pathTemplate) {
  const params = [];
  for (const seg of pathTemplate.split('/').filter(Boolean)) {
    for (const m of seg.matchAll(/\{([^}]+)\}/g)) {
      params.push(m[1]);
    }
  }
  return params;
}

function bruPathBlock(pathTemplate) {
  const params = bruPathParams(pathTemplate);
  if (!params.length) return '';
  const lines = ['params:path {'];
  for (const p of params) lines.push(`  ${p}: ${pathParamValue(p)}`);
  lines.push('}');
  return lines.join('\n');
}

function bruUrl(pathTemplate, query, host = '{{baseUrl}}') {
  const url =
    `${host}/` +
    pathTemplate
      .split('/')
      .filter(Boolean)
      .map((seg) => seg.replace(/\{([^}]+)\}/g, ':$1'))
      .join('/');
  if (!query.length) return url;
  const qp = query
    .filter((q) => !q.disabled)
    .map((q) => `${q.key}=${q.value}`)
    .join('&');
  return qp ? `${url}?${qp}` : url;
}

const folderSeqs = new Map();
for (const name of FOLDER_ORDER) folderSeqs.set(name, 0);

for (const { folder, opId, method, path, item: pathItem, op, hostOverride } of operations) {
  const seq = folderSeqs.get(folder) + 1;
  folderSeqs.set(folder, seq);

  const friendly = FRIENDLY_NAMES[opId] || `${folder} ${opId}`;
  const fileSlug = slugify(opId);
  const filePath = resolve(brunoRoot, folder, `${String(seq).padStart(2, '0')}-${fileSlug}.bru`);

  const bodyExample = ['POST', 'PUT', 'PATCH'].includes(method) ? requestBodyExample(op, opId) : null;
  const hasBody = bodyExample !== null && bodyExample !== undefined;
  const contentType = hasBody ? bodyExample.contentType : undefined;
  const headers = postmanHeadersFor(op, hasBody, contentType);
  const query = postmanQueryFor(op);
  const url = bruUrl(path, query, hostVarFor(pathItem, hostOverride));
  const noAuth = isNoAuth(op, opId);

  const blocks = [];

  blocks.push(
    [
      'meta {',
      `  name: ${friendly}`,
      `  type: http`,
      `  seq: ${seq}`,
      '}',
    ].join('\n')
  );

  const isForm = hasBody && contentType !== 'application/json';
  const methodKey = method.toLowerCase();
  blocks.push(
    [
      `${methodKey} {`,
      `  url: ${url}`,
      `  body: ${hasBody ? (isForm ? 'urlencoded' : 'json') : 'none'}`,
      `  auth: ${noAuth ? 'none' : 'inherit'}`,
      '}',
    ].join('\n')
  );

  const pathBlock = bruPathBlock(path);
  if (pathBlock) blocks.push(pathBlock);

  const queryBlock = bruQueryBlock(query);
  if (queryBlock) blocks.push(queryBlock);

  const headerBlock = bruHeaderBlock(headers);
  if (headerBlock) blocks.push(headerBlock);

  if (hasBody && isForm) {
    const lines = ['body:form-urlencoded {'];
    for (const [key, value] of Object.entries(bodyExample.value || {})) {
      const rendered = Array.isArray(value) ? value.join(', ') : String(value ?? '');
      lines.push(`  ${key}:${rendered ? ` ${rendered}` : ''}`);
    }
    lines.push('}');
    blocks.push(lines.join('\n'));
  } else if (hasBody) {
    // Bruno block contents are indented two spaces; a flush-left closing
    // brace of the JSON would otherwise end the block early.
    const json = JSON.stringify(bodyExample.value, null, 2)
      .split('\n')
      .map((line) => `  ${line}`)
      .join('\n');
    blocks.push(`body:json {\n${json}\n}`);
  }

  blocks.push(`docs {\n${descriptionFor(op, method, path, opId)}\n}`);

  writeFileSync(filePath, blocks.join('\n\n') + '\n', 'utf8');
}

for (const name of FOLDER_ORDER) {
  const content = [
    'meta {',
    `  name: ${name}`,
    `  seq: ${FOLDER_ORDER.indexOf(name) + 1}`,
    '}',
    '',
    'docs {',
    FOLDER_DESCRIPTIONS[name],
    '}',
    '',
  ].join('\n');
  writeFileSync(resolve(brunoRoot, name, 'folder.bru'), content, 'utf8');
}

const brunoJson = {
  version: '1',
  name: `VoiceML API (v${spec.info.version})`,
  type: 'collection',
  ignore: ['node_modules', '.git'],
  auth: {
    mode: 'basic',
    basic: {
      username: '{{accountSid}}',
      password: '{{apiKey}}',
    },
  },
  meta: {
    contact: { name: 'VoiceTel', email: 'support@voicetel.com', url: 'https://voicetel.com' },
    apiVersion: spec.info.version,
  },
};
writeFileSync(resolve(brunoRoot, 'bruno.json'), JSON.stringify(brunoJson, null, 2) + '\n', 'utf8');

const collectionBru = [
  'auth {',
  '  mode: basic',
  '}',
  '',
  'auth:basic {',
  '  username: {{accountSid}}',
  '  password: {{apiKey}}',
  '}',
  '',
'vars {',
'  baseUrl: https://voiceml.voicetel.com',
'  conversationsBaseUrl: https://conversations.voicetel.com',
'  messagingBaseUrl: https://messaging.voicetel.com',
'}',
'',
'docs {',
'# VoiceML API — Bruno Collection',
'',
`Version ${spec.info.version}. Reference docs: https://voicetel.com/docs/api/v0.9/voiceml/`,
'',
'HTTP Basic Auth is wired at the collection level (username = accountSid, password = apiKey).',
'Conversations v1 requests target {{conversationsBaseUrl}} and Messaging Service v1 requests',
'target {{messagingBaseUrl}} — the API serves those products on their own hosts.',
'Diagnostic endpoints override auth to none.',
'}',
  '',
].join('\n');
writeFileSync(resolve(brunoRoot, 'collection.bru'), collectionBru, 'utf8');

const prodEnv = [
  'vars {',
  '  baseUrl: https://voiceml.voicetel.com',
  '  conversationsBaseUrl: https://conversations.voicetel.com',
  '  messagingBaseUrl: https://messaging.voicetel.com',
  '  accountSid:',
  '}',
  '',
  'vars:secret [',
  '  apiKey',
  ']',
  '',
].join('\n');
writeFileSync(resolve(brunoRoot, 'environments', 'production.bru'), prodEnv, 'utf8');

console.log(`Wrote Postman collection with ${operations.length} operations.`);
console.log(
  `Wrote Bruno collection with ${operations.length} operations under ${FOLDER_ORDER.length} folders.`
);
