# Security Policy

## Supported versions

Only the latest released version receives security fixes.

## Reporting a vulnerability

Please **do not open a public issue**. Send an e-mail to **bycdigitalgroup@gmail.com** with the
subject `SECURITY: WolfZip`, and include:

- the package or program and its version,
- operating system and architecture,
- steps to reproduce, with a small sample file if possible,
- what you expected and what happened.

We aim to acknowledge a report within 7 days. Please give us a reasonable time to publish a fix
before disclosing the problem (90 days unless we agree otherwise). Do not send real passwords or
personal data.

## In scope

Writing outside the destination folder, memory safety problems, crashes or excessive resource use
from crafted input, and weaknesses in encryption or recovery.

## What WolfZip does and does not protect

- Encrypted archives (Argon2id + XChaCha20-Poly1305) detect any change to their contents. Their
  strength depends on your password.
- Checksums in unencrypted archives detect accidental damage, **not deliberate tampering**. Use a
  signature for that.
- Extract archives from untrusted sources into a new, empty folder that no other user or process can
  write to. Extraction is not protected against another program changing that folder while it runs.
- File names, sizes and the number of files are hidden only in encrypted archives.
