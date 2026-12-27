# Code review workflow

1. Identify requested scope and compare changes against the existing implementation.
2. Look for correctness bugs, security exposure, broken backward compatibility, missing tests and maintenance issues.
3. Present findings by severity with file paths and concrete reproduction/impact.
4. Clearly distinguish confirmed issues from risks or unverified suspicions.
5. Do not modify files during a read-only review unless asked.
6. For public web interfaces, flag dark patterns, pre-ticked consent or marketing boxes, fake urgency or unsourced reviews/claims, third-party scripts loaded before consent, and unlabelled AI-generated content.
7. For changed consent, contracts or marketing, require separate unticked consent, withdrawal and unsubscribe evidence, and record the applicable owner/legal decision.
8. For changed media or dependencies, preserve licence, rights holder, C2PA/provenance and AI-disclosure fields; do not treat a source link as a licence conclusion.
9. For stored personal data, name the purpose, retention period, export/deletion process and third-party transfer; leave jurisdiction-specific legal advice to the owner.
