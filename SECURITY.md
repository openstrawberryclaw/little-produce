# Security

Do not post credentials or personal data in issues. Use GitHub's private vulnerability reporting for this repository when enabled. Otherwise contact the maintainer privately before disclosing a reproducible vulnerability.

Keep dependencies current and run `npm audit`. Production secrets belong in Worker secrets, never `NEXT_PUBLIC_*`, code or build artifacts. Do not run workflows with production secrets on untrusted pull-request code.
