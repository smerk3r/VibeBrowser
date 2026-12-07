# VibeBaza website

Static project catalogue and Vibe ID interface prototype for the custom domain \`vibebaza.ru\`.

## Included
- Responsive VibeBaza landing page with VibeBrowser, VibeAI, VibeLauncher, VibeGram and VibeMail project cards.
- Vibe ID explanation and Vibe badge catalogue.
- Vibe Control admin-panel **demo** at \`/admin/\`: sample users, roles, badge assignment and local audit list.
- The demo stores sample changes in the current browser's localStorage only. It is not connected to a live account database and must not be used to manage real users.

## GitHub Pages setup
1. Open repository Settings → Pages.
2. Select **GitHub Actions** as the build and deployment source.
3. Run the **Deploy VibeBaza site** workflow from Actions.
4. Add custom domain \`vibebaza.ru\` in Pages settings if it is not picked up from the \`CNAME\` file.
5. At the domain registrar, configure the DNS records required by GitHub Pages and enable HTTPS after DNS verification.

The deployment workflow is manual because the connected GitHub integration cannot enable Pages through the repository API. Pages must first be enabled by the repository owner in Settings.

## Owner email and badges
The reserved alias \`owner@vibe.ru\` is intended to normalize to canonical account address \`owner@vibe.dev\` only for the already verified owner identity. It must not be available to ordinary users. Other users' \`@vibe.ru\` addresses are not rewritten.

The badge catalogue is illustrative. Actual roles and badges must come from a trusted backend; a nickname containing “Vibe” is not proof. See [VERIFICATION.md](VERIFICATION.md) for the full rules.

## Mail limitation
This static site does not create mailboxes or send/receive mail. A real VibeMail service requires a backend, database, controlled domain, DNS records and a mail provider. \`owner@vibe.dev\` will receive messages only after that infrastructure is configured.
