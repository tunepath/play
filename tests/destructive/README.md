# Destructive test suite

These tests perform write operations (Create / Update / Delete / Approve)
against the HRMS. They are skipped by default to protect production data.

## How to enable

Set `DESTRUCTIVE_TESTS=1` in your environment:

```powershell
$env:DESTRUCTIVE_TESTS=1
npm test
```

Best practice: only enable against a **staging environment** by also setting
`HRMS_BASE_URL` to point at staging.

## Coverage scope (when enabled)

Each spec creates its own test record (with a `qa-test-` prefix and a
timestamp), validates persistence, then cleans up by deleting/archiving.
Tests are written `serial` so cleanup is reliable.

| Spec | What it does | Cleanup |
|---|---|---|
| `employee-crud.spec.ts` | Create employee → edit → delete | Hard delete |
| `announcement-crud.spec.ts` | Create announcement → edit → archive/delete | Delete |
| `leave-apply.spec.ts` | Apply leave → cancel | Self-cancel |
| `expense-claim.spec.ts` | Create expense claim → delete | Delete |

## Why these are gated

- The HRMS at `hrms.askeva.net` looks like a live production system with
  real employee data (49 active staff at recon).
- A failed CRUD test mid-run could leave dangling records.
- We don't have a separate staging URL provided.
- Destructive tests should always be opt-in for production targets.
