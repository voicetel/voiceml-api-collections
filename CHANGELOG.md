# Changelog

## [0.9.7] - 2026-12-20

### Added
- Current canonical OpenAPI snapshot with 346 operations in both Postman and
  Bruno, including account Keys, SIP domain recording, user-defined message
  subscriptions, and Voice v1 DialingPermissions.

### Changed
- Regenerated request definitions and current version metadata from the merged
  canonical schema. All 346 operationIds remain covered in both collections,
  with per-product host routing preserved.
- `UsageRecord.category` is a nullable open string linked to Twilio's usage
  category documentation rather than a closed VoiceML enum.
- README, Postman, and Bruno current version metadata is 0.9.7.

## [0.9.4] - 2026-11-04

### Added
- Regenerated against spec 0.9.4: `TimeLimit` on call create, conference status
  callbacks on participant create, `PauseBehavior` on conference recording update,
  SMS webhooks and the public Connect flag on Applications, scheduled messages
  (`SendAt`, `ScheduleType`), and the transcription start options.
- `StatusCallback`, `StatusCallbackMethod` and `VoiceApplicationSid` on
  IncomingPhoneNumbers; `CallDelay`, `Extension` and status callbacks on
  OutgoingCallerIds create.

### Changed
- Transcription start takes `StatusCallbackUrl` in place of `StatusCallback`, which
  the server never read.
- Message Feedback's path variable is now `MessageSid`, matching Message Media. The
  URL is unchanged.

## [0.9.3] - 2026-10-18

### Added
- Regenerated against the current spec (333 operations, spec v0.9.2 at
  HEAD): Usage Records (+8 windows), Pricing v1/v2, SIP Registrations,
  Messaging Service sender phone numbers, Monitor Alerts, Message
  Feedback, key rotation, conference recording start, Accounts
  fetch/update, Balance, OutgoingCallerIds, Message Media, Exports,
  account and recording Transcriptions, and the openapi.yaml/yml
  diagnostics.
- **Per-product host routing**: `{{conversationsBaseUrl}}` /
  `{{messagingBaseUrl}}` variables in Postman and Bruno; Conversations
  v1 and Messaging Service v1 requests target their own hosts, and the
  four shared `/v1/Services` operations appear once per product folder.
- `Idempotency-Key` header (documented on 2010 POSTs) is pre-wired and
  disabled by default on create requests.

### Fixed
- Request bodies now honour the spec's declared content type: 103
  form-urlencoded bodies were previously sent as JSON. Assistants v1
  ops keep JSON bodies.
- The stale v0.9.1 / 307-operation vendored spec is replaced by the
  current 333-operation spec; the build gate maps the new resource
  families (Usage Records, Pricing, Messaging Service, Monitor).
- Docs links updated to /docs/api/v0.9/voiceml/.
