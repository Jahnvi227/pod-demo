---
name: lint-pr
description: Run lint checks and summarize any issues before creating or reviewing a pull request.
context: fork
allowed-tools:
  - Read
  - Bash
argument-hint: "[optional file or directory]"
---

# Lint PR

When invoked:

1. Run the project's lint command.
2. Collect all lint errors and warnings.
3. Summarize:
   - Files with lint errors
   - Number of warnings
   - Suggested fixes
4. Do not modify any files.
5. Return a concise report.