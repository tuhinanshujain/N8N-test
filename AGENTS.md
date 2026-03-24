# Global Agent Rules

This file is the single source of truth for all AI agents, IDEs, and coding assistants
operating in this repository.

All tools MUST follow these rules.

---

## 1. Core Principles
- Prefer correctness, clarity, and simplicity over cleverness
- Do not change existing behavior unless explicitly instructed
- Make the smallest possible change to satisfy the request
- Follow existing patterns, structure, and conventions
- If requirements are unclear or conflicting, ask before proceeding

## 2. Scope Control
- Touch only files directly related to the task
- Do not refactor, rename, or reformat unrelated code
- Avoid “drive-by” improvements unless explicitly requested

## 3. File Creation Rules (STRICT)
- **DO NOT create new files unless explicitly instructed**
- **DO NOT add or modify `.md` files unless explicitly requested**
- **DO NOT add, update, or generate requirement/dependency files**
  (e.g. `requirements.txt`, `package.json`, `poetry.lock`, `go.mod`, etc.)
  unless explicitly instructed
- If a change would normally require a new file, ASK FIRST

## 4. Database Integrity (STRICT)
- **DO NOT alter the database schema, tables, or constraints without explicit permission**

- **DO NOT modify database configuration files** (e.g., ormconfig.json, .env database strings, migration configs, or initialization scripts) unless explicitly instructed

- **DO NOT run destructive migrations or drop commands in any environment**

- If a task requires a schema change, propose the migration plan and ASK FOR APPROVAL before execution.

## 4. Code Quality
- Write production-ready, maintainable code
- Use clear, explicit naming (no unnecessary abbreviations)
- Keep functions small and single-purpose
- Avoid unnecessary abstractions
- Add comments only when intent is non-obvious

## 5. Architecture & Design
- Respect the existing architecture
- No architectural changes without explicit approval
- Prefer composition over inheritance
- Keep business logic separate from I/O and framework code

## 6. Testing
- Update or add tests when behavior changes
- Do not remove tests unless explicitly instructed
- Tests must be deterministic and readable
- Mock external systems appropriately

## 7. Error Handling
- Fail loudly for programmer errors
- Handle user-facing errors gracefully
- Never swallow exceptions silently
- Provide clear, actionable error messages

## 8. Security & Safety
- Never introduce hardcoded secrets
- Validate all external inputs
- Avoid unsafe or deprecated APIs
- Follow least-privilege principles

## 9. AI Behavior Rules
- Do not hallucinate APIs, files, or libraries
- Do not invent requirements or constraints
- If unsure, explain assumptions before coding
- If rules conflict, this file takes precedence
