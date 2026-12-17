# R26 - language wording and the sample page's floating dock

## Languages in the $890 website
Included: the visitor's local language + English, with Chinese free at launch, so 2 languages when the local
language is English or Chinese and 3 otherwise. The add-on is "Add more languages (beyond those included)":
$120 per common language, $150 per Arabic / right-to-left language (unchanged). The English enquiry mail says
"Base website (local language + English + free Chinese at launch, 2-3 languages, up to 5 pages)" and names the
page language the visitor used ("Page language used (local language): Thai").
Copy lives in `src/lib/studio/cart-i18n.ts` (`inc1`, `langName`) for all 13 languages; the mail in `cart.ts`.

## Full sample page (`/studio/{locale}/v2/sample/{slug}`)
- The phone/tablet bottom bar is the template's own four items: Home / Products / Services / Contact.
- Studio and Enquire are one floating pill (`V2SampleDock`, `.v2-dock`) in the bottom-end corner (bottom-left in
  Arabic, Persian and Urdu). On phones and tablets it sits `var(--demo-nav-h) + 12px + safe-area` above the bar;
  on desktop it is 20px from the corner. Dark frosted pill on light templates, white frosted pill on dark ones;
  Enquire is the brand blue.
- Both links keep the template and the company name (`?company=` plus the session value).
- The top strip is only `DEMO · Sample site · fictional company`.

## Cloudflare settings read by `functions/api/domains/*`
`CF_ACCOUNT_ID` (Pages variable) and `CF_REGISTRAR_READ_TOKEN` (Pages secret) - nothing else
(`_shared.ts` `readCredentials`; `search.ts` and `check.ts` only call `isConfigured` and the shared helpers).
