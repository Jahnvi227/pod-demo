---
name: check-types
description: Run the TypeScript compiler and summarize any type errors.
context: fork
allowed-tools:
  - Read
  - Bash
argument-hint: "[optional path]"
---

# Check Types

When invoked:

1. Run:

   npx tsc --noEmit

2. Summarize:
   - Files with type errors
   - Error count
   - Common causes
3. Do not modify files.
4. Return only the summary.