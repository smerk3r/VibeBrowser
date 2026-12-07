# Vibe ID, mail aliases, roles and verification

This is the product specification for VibeBrowser, VibeGram, VibeMail, VibeAI, VibeLauncher and future Vibe services.

## Reserved owner mailbox alias

- The canonical owner account address is **\`owner@vibe.dev\`**.
- If the one authorized owner creates/signs into the reserved alias **\`owner@vibe.ru\`**, the account service must normalize it to **\`owner@vibe.dev\`** before saving the account profile.
- \`owner@vibe.ru\` is a reserved alias, not a second mailbox. It must not be available to ordinary users.
- This normalization is allowed only after the backend has verified the pre-approved owner identity. A user must not become Owner by typing either address, changing a nickname, or sending a request parameter.
- Other users' \`@vibe.ru\` addresses remain unchanged. Do not rewrite every user's domain.
- Alias normalization must happen server-side, be unique, and be recorded in an audit log.

Example server-side mapping:
\`\`\`json
{
  "ownerAliases": ["owner@vibe.ru"],
  "canonicalOwnerEmail": "owner@vibe.dev",
  "role": "owner"
}
\`\`\`
This is configuration guidance, not a working mailbox or credential.

## Badge catalogue

The UI prototype shows these possible Vibe badge types:

| Key | Display | Intended meaning |
| --- | --- | --- |
| \`blue\` | Blue check | Verified identity/account |
| \`gold\` | Yellow/gold check | Official Vibe project or representative |
| \`green\` | Green check | Approved partner |
| \`gray\` | Gray check | Archived or inactive status |
| \`cyan\` | Cyan diamond | Verified developer |
| \`pink\` | Pink star | Verified creator (YouTube/TikTok) |
| \`owner\` | Gold crown/diamond | Owner role |
| \`mod\` | Purple M | Moderator role |

These are Vibe's own labels and visual styles, not a claim that YouTube, TikTok, or another platform has endorsed the account. Creator status must be reviewed manually. A nickname containing \`vibe\` is never proof.

## Roles

- **Owner:** one protected account; full control. Owner cannot be assigned by normal badge grant.
- **Admin:** user management and approved badge grants; cannot create another Owner.
- **Moderator:** limited moderation rights.
- **User:** standard account.

Owner transfer/recovery must be a separate protected server-side operation with multi-factor authentication, confirmation and an audit record. Never implement Owner assignment as a client-side button alone.

## Required backend behavior

1. Store users, roles, aliases, badges and audit events in a database.
2. Enforce unique canonical email addresses and reserved aliases.
3. Issue sessions securely; verify permissions on every admin API request.
4. Keep badge and role changes server-authoritative; clients only render server responses.
5. Support badge revocation, account recovery, rate limiting and abuse reports.
6. Never store passwords, API keys, mail credentials or signing secrets in this repository.

## Current implementation status

- VibeBaza website and Vibe Control admin **demo UI** are static GitHub Pages files.
- Demo admin changes are stored only in that browser's localStorage. They do not update real users and are not secure authentication.
- VibeMail does not yet create mailboxes or send/receive real email.
- Real owner alias normalization, login, verification and admin management require a deployed backend, database, controlled domains and mail provider.
- \`owner@vibe.dev\` will receive mail only after the domain is controlled and its DNS and mail hosting are configured.
