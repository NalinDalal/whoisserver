### **Improved Parser (filters disclaimers + normalizes keys)**

---

# Node.js WHOIS Lookup

A lightweight Node.js script to perform WHOIS lookups for domains or IP addresses.  
It connects directly to WHOIS servers over TCP (`port 43`), fetches the raw record, and parses it into a clean JSON object.

## Features

- Queries WHOIS servers directly (no external API required).
- Auto-follows referrals (e.g. from `whois.iana.org` to registrar’s WHOIS).
- Normalizes field names to **camelCase**.
- Groups repeated keys into arrays.
- Strips boilerplate disclaimers for cleaner output.

## Usage

1. Clone or copy the script.
2. Install Node.js v18+.
3. Edit `queryOptions` inside the script:

```js
const queryOptions = {
  host: "whois.iana.org",
  domain: "example.com",
};
```

4. Run:

```bash
node whois.js
```

## Example Output

```json
{
  "domainName": "example.com",
  "registryDomainId": "123456789_DOMAIN_COM-VRSN",
  "registrar": "Example Registrar, Inc.",
  "creationDate": "1995-08-14T04:00:00Z",
  "expiryDate": "2030-08-13T04:00:00Z",
  "nameServer": ["ns1.example.com", "ns2.example.com"],
  "dnssec": "unsigned"
}
```

## Notes

- Some registrars redact personal info for privacy.
- Different registries format data differently; keys are best-effort normalized.
