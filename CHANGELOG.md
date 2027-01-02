# Changelog

## [0.9.25] - 2027-01-01

### Changed
- Canonical OpenAPI 0.9.25 from callBroadcast commit
  `af61d52ee270455bae1684b20f845fb3bb007ea9`, with JSON SHA-256
  `39ff1d105e50da0d04ead719b9fb1c06e90fe6fb63c8c2287df3b3fff280881e` and
  YAML SHA-256 `891d787202e4bfec363cc5353dc397c304063b9d56ad7afdcfd72d9721fc02b1`.
- Made `ConversationsV1ServiceWebhookConfiguration.method` nullable
  (`type: [string, "null"]`, `enum: [GET, POST, null]`); no runtime operations
  were added or removed.
- Regenerated Postman and Bruno collections; README and collection version
  metadata are 0.9.25. All **366 operationIds** are covered in both formats.

## [0.9.24] - 2027-01-01

### Changed
- Canonical OpenAPI 0.9.24 from callBroadcast merge
  `3342920b84026208fe26e28b74e3320f9c999f7c` (PR #775), with JSON SHA-256
  `1b13ef740d5339fbc88f347c3b9e45e3645651fa9f03b093f019736fdc95472d` and
  YAML SHA-256 `aef2d9858456381e726ab8d5f24386ab0671039efdc06a263770b272042bbe9b`.
- Updated the Balance endpoint and `balance`/`currency` descriptions for live
  carrier-billing values and fallback stubs. Relative to the 0.9.23 source
  parent, the 0.9.24 change makes no runtime operation or schema-type changes.
- Regenerated Postman and Bruno collections; README and collection version
  metadata are 0.9.24. All **366 operationIds** are covered in both formats.

## [0.9.22] - 2026-12-26

### Added
- Canonical OpenAPI 0.9.22 from callBroadcast commit
  `8fd2901b` (JSON SHA-256
  `3c3a1f2c93ff9c1ac8c3fd2fec95cdf1da0bf1ed0627dbb9bba347ac02886266`) with
  `sip_message_waiting.fetch`, `sip_message_waiting.update` and
  `sip_message_waiting.delete` for
  `/2010-04-01/Accounts/{AccountSid}/SIP/Domains/{DomainSid}/MessageWaiting/{Username}.json`.
- The three requests appear under **SIP** in both Postman and Bruno, with
  `NewMessages` and `OldMessages` form examples for the report request, and all
  **364 operations** are covered in both formats.

### Changed
- README, Postman, and Bruno current version metadata is 0.9.22; the resource
  family/folder count stays 21.

## [0.9.21] - 2026-12-25

### Added
- Canonical OpenAPI 0.9.21 from callBroadcast commit
  `2752c0c76a3ae41e7afbf94a5bfaaf36d3a88dfe` (JSON SHA-256
  `08a01232fad6d3ee6d64f2e942b57b9b8e1de25ea8f6cac6e9dbee6640c07018`) with
  `voice.v2.recordingConfigurations.list`, `create`, `fetch`, `update`, and
  `delete` for `/v2/Configurations/Recording` and
  `/v2/Configurations/Recording/{IdOrUniqueName}`.
- The five requests use the default host (`{{baseUrl}}`), JSON bodies for
  `POST`/`PUT` (no `.json` suffix), and `pageSize`/`pageToken` query parameters
  for `list`. They appear in a new **Voice v2** folder in both Postman and Bruno,
  with all **361 operations** covered in both formats.

### Changed
- README, Postman, and Bruno current version metadata is 0.9.21, and resource
  family/folder count is 21.

## [0.9.20] - 2026-12-24

### Added
- Canonical OpenAPI 0.9.20 from callBroadcast commit
  `9a8b1f23f737a01fd348bdd6896b6ac9855e96e7` (JSON SHA-256
  `7f67ea08224056f2c0c42935ed27a88c308690185a56cbe253c75d6408599dda`) with
  `sip_credentials.provision_codes.delete`, which revokes a SIP Credential
  provisioning activation code and returns 204 without a response body.
- The DELETE request is included in both Postman and Bruno under **SIP**, with
  all four path parameters and no request body. All 356 operationIds are
  covered in both formats.

### Changed
- README, Postman, and Bruno current version metadata is 0.9.20.

## [0.9.19] - 2026-12-23

### Changed
- Canonical OpenAPI 0.9.19 with repeatable service-scoped Bindings `BindingType`
  and `Identity` query parameters, plus more precise Conversations error and 202
  responses.
- Regenerated Postman and Bruno collections from the pinned 0.9.19 spec; all 355
  operationIds remain covered in both formats.

## [0.9.18] - 2026-12-23

### Changed
- Canonical OpenAPI 0.9.18 with nullable Messaging Service URL fields and the
  `links` and `us_app_to_person_registered` response fields.
- Regenerated Postman and Bruno collections from the pinned 0.9.18 spec;
  all 355 operationIds remain covered in both formats.

## [0.9.16] - 2026-12-22

### Added
- Canonical OpenAPI 0.9.16 with ChannelMetadata fetch on account- and
  service-scoped Conversation Messages, plus service-scoped User Conversation
  fetch, update, and delete requests.
- Account- and service-scoped webhook create/update requests include
  `Configuration.Filters`, `Configuration.Triggers`, and `ReplayAfter`.
- All 355 operationIds are covered in both Postman and Bruno.

### Changed
- Conversation Message Receipt `status` is nullable, and the configuration
  address list uses the canonical `address_configurations` property.
- README, Postman, and Bruno current version metadata is 0.9.16.

### Fixed
- The SIP provisioning-code example is `AB23-CDEF`, which satisfies the
  canonical alphabet; the code schema now declares `minLength` and `maxLength`
  of 9 alongside its existing pattern.

## [0.9.13] - 2026-12-22

### Added
- Canonical OpenAPI snapshot 0.9.13 with
  `POST /2010-04-01/Accounts/{AccountSid}/SIP/CredentialLists/{CredentialListSid}/Credentials/{Sid}/ProvisionCodes.json`
  (`sip_credentials.provision_codes.create`). This VoiceML extension mints a
  single-use, 30-day device provisioning activation code for one SIP Credential.
- The request is included in both Postman and Bruno under **SIP**, with the
  `Domain` form field, optional `Idempotency-Key` header, and 201
  `SipProvisionCode` response. All 350 operationIds are covered in both formats.

### Changed
- README, Postman, and Bruno current version metadata is 0.9.13.

## [0.9.12] - 2026-12-21

### Added
- Canonical OpenAPI snapshot 0.9.12 with `DELETE /v1/Archives/{Date}/Calls/{Sid}`
  (`voice.v1.archives.delete`) and the `VoiceV1ArchivedCall` tag/group for
  deleting archived call records from Bulk Export.
- Added `GET /v1/Exports/Calls/Days` and
  `GET /v1/Exports/Calls/Days/{Day}` (`voice.v1.exportDays.list` and
  `voice.v1.exportDays.fetch`) with the `VoiceV1ExportDay` tag/group for Calls
  Day files.
- The operations are included in both Postman and Bruno under **Voice Admin v1**.
  All 349 operationIds are covered in both collections.

### Changed
- README, Postman, and Bruno current version metadata is 0.9.12.

## [0.9.11] - 2026-12-21

### Changed
- Canonical OpenAPI snapshot 0.9.11 (includes the 0.9.10 Message Feedback
  contract update). `Message Feedback` create answers 200, requires `Outcome`,
  and documents 400 errors for missing/invalid outcomes and unknown messages.
- `UpdateCall` adds optional `TimeLimit`; conference participant create adds
  optional `Byoc`; `AsyncAmd` and Stream/Siprec/Transcription `Track` descriptions
  and defaults match the canonical spec.
- Removed the empty `VoiceV1ArchivedCall` tag and tag group.
- README, Postman, and Bruno current version metadata is 0.9.11. All 346
  operationIds remain covered in both collections.

## [0.9.9] - 2026-12-20

### Added
- Canonical OpenAPI snapshot 0.9.9. New request field `Trim` on the REST
  recording-create request (`do-not-trim` default; `trim-silence` trims leading
  and trailing silence from the finished recording). Request definitions are
  otherwise unchanged; all 346 operationIds remain covered in both collections.

### Changed
- README, Postman, and Bruno current version metadata is 0.9.9.

## [0.9.8] - 2026-12-20

### Changed
- Canonical OpenAPI snapshot 0.9.8. `PricingV1PhoneNumberCountry` fields
  (`country`, `iso_country`, `phone_number_prices`, `price_unit`, `url`) are
  nullable: an IsoCountry with no pricing data answers 200 with an all-null
  body. Request definitions are unchanged; all 346 operationIds remain covered
  in both collections.
- README, Postman, and Bruno current version metadata is 0.9.8.

## [0.9.7] - 2026-12-20

### Added
- Current canonical OpenAPI snapshot with 346 operations in both Postman and
  Bruno, including account Keys, SIP domain recording, user-defined message
  subscriptions, and Voice v1 DialingPermissions.
- Corrected canonical 0.9.7 request fields: conference participant create
  (answering-machine detection, recording, conference recording, `Beep`,
  `WaitUrl`/`WaitMethod`, `MaxParticipants`, `Trim`), participant update
  (`AnnounceUrl`, `HoldUrl` and their methods, `BeepOnExit`,
  `EndConferenceOnExit`) and conference update (`AnnounceUrl`,
  `AnnounceMethod`).
- The full number configuration set on IncomingPhoneNumbers Local, Mobile and
  TollFree create, and `VoiceCallerIdLookup` on number create and update.
- `Page` and `PageToken` query parameters on the Monitor, Voice, Conversations
  and Pricing v1/v2 list requests; `RequestedChannels` on recording WAV fetch.
- VoiceML extensions `RetentionBackupEnabled` on account update and
  `AdvancedOptOut` on Messaging Service create and update.

### Changed
- Regenerated request definitions and current version metadata from the merged
  canonical schema. All 346 operationIds remain covered in both collections,
  with per-product host routing preserved.
- `UsageRecord.category` is a nullable open string linked to Twilio's usage
  category documentation rather than a closed VoiceML enum.
- Conference update no longer requires `Status`; the generated request keeps
  `Status=completed` as its body.
- Queue `MaxSize` is 1 to 5000, defaulting to 1000 when omitted.
- `Application.public_application_connect_enabled` is a nullable response
  field.

### Fixed
- Bruno JSON request bodies are indented inside their `body:json` block, so
  the Assistants create and update requests parse in Bruno.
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
