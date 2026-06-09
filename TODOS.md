# TODOs

## Security (must address before connecting a real Mailgun domain / opening signup)

Source: `/cso` audit 2026-06-09 → [.gstack/security-reports/2026-06-09-cso.json](.gstack/security-reports/2026-06-09-cso.json)

- [ ] **[security][MEDIUM→HIGH] Rate-limit + quota the email send endpoint.**
  [app/api/emails/send/route.ts:46](app/api/emails/send/route.ts) lets any authenticated
  user send arbitrary subject/body to any contact address, delivered from the verified
  `MAILGUN_FROM` domain. With open signup this is a spam/phishing relay. Add per-user
  send rate limit + daily quota; gate signup (email confirmation / invite); monitor
  Mailgun volume. Currently mitigated only by Mailgun sandbox (authorized recipients).

- [ ] **[security][MEDIUM] Rate-limit the AI generate endpoint (cost amplification).**
  [app/api/emails/generate/route.ts](app/api/emails/generate/route.ts) has no rate limit;
  a signed-up user can loop it and run up the owner's `ANTHROPIC_API_KEY` bill. Add
  per-user/IP rate limit + daily generation quota. `max_tokens` cap (1024) already in place.

- [ ] **[security][LOW] Upgrade Next.js when a release bumps postcss** to clear transitive
  advisory GHSA-qx2v-qp2m-jg93. Do NOT run `npm audit fix --force` (downgrades Next to 9.x).
  No runtime exploit path today (build-tooling only).
