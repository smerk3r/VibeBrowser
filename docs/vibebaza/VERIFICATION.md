# Vibe verification policy

This file defines the intended shared rule set for VibeBrowser, VibeGram, VibeMail, VibeAI, VibeLauncher and other official Vibe products.

## Rules

1. A nickname containing `vibe` is not proof of affiliation and never grants a badge.
2. Ordinary users who create a VibeMail address do not receive a verified badge automatically.
3. The verified badge is granted only to an account whose official app identity has been validated by the Vibe service (for example, an approved application/package identity and a server-issued session).
4. The owner role is a single, separately controlled account. The requested owner login/contact identifier is `owner@vibe.dev`.
5. Owner status must be assigned in protected server-side configuration, never by a client-side setting, nickname, email text, or request parameter.
6. Badges must be rendered from trusted server responses. The client must not let users toggle or forge them.
7. Revocation and audit history must be supported before public launch.

## Suggested trusted account fields

```json
{
  "userId": "server-generated-id",
  "email": "owner@vibe.dev",
  "role": "owner",
  "verified": true,
  "verificationSource": "vibe-admin",
  "verifiedAt": "server-generated-timestamp"
}
```

This is a data-shape example, not a live account or credential. Do not put passwords, API keys, or signing secrets in this repository.

## Required before real badges and mail work

- Deploy an authenticated backend and database.
- Restrict owner assignment to a secure admin process with multi-factor protection.
- Verify official app identities on the backend.
- Configure and control the relevant email domain and mail provider. The address `owner@vibe.dev` will not receive mail until `vibe.dev` is owned/controlled and its DNS and mail hosting are configured.
- Add abuse reporting, rate limits, recovery, and audit logging.
