---
name: run-coverage
description: Run Jest coverage and summarize uncovered code.
context: fork
allowed-tools:
  - Read
  - Bash
argument-hint: "[optional path or test name]"
---

# Run Coverage Skill

When invoked:

1. Run the project's coverage command:

   npm run test:coverage

2. Read the generated coverage summary.

3. Report:

- Overall coverage percentages
- Files below 80% coverage
- Untested functions
- Untested branches
- Suggestions for improving coverage

Do not modify project files.
Return only a concise coverage summary.