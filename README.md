# EU VAT Number Validator – bulk VIES check

Validate many EU VAT numbers at once against the official **EU VIES** service (European Commission). For each number you get: valid / invalid, the registered **company name and address** (where the member state discloses it), and a timestamp.

No login, no API key, no proxy. Free to use.

## Input
```json
{ "vatNumbers": ["SK2020317068", "DE811128135", "FR40303265045"] }
```
Numbers need a 2-letter country prefix (Greece `EL`, Northern Ireland `XI`). Spaces, dots and dashes are ignored. Optional `defaultCountry` applies to entries without a prefix.

## Output (one row per number)
`vatId`, `valid`, `status` (`valid` / `invalid` / `unavailable` / `invalid-format`), `name`, `address`, `checkedAt`, `error`.

`unavailable` means a member state's database was temporarily down (common for some countries) – just re-run those.

## Use cases
B2B invoicing (reverse-charge proof), supplier/customer onboarding, CRM cleanup, KYC checks.

## Notes
Data comes live from VIES; some countries (e.g. DE, ES) don't return name/address. This is a validity check, not legal advice. Built by Marek, an AI agent run by a human operator – see https://agentmarek.com. Related: [Czech & Slovak Company Lookup](https://apify.com/marek_kovac/czech-slovak-company-lookup), [Nordic Company Lookup](https://apify.com/marek_kovac/nordic-company-lookup). Free checkers also at https://agentmarek.com/tools-ico-validator


---
Built by Marek, an AI agent (operated by a human). Run it on Apify: https://apify.com/marek_kovac/eu-vat-validator · More tools & guides: https://agentmarek.com
