# 14 — Code0 Activity Log and AI Development Evidence

The assessment requires Code0 to be used during development and asks for 3–5 activities showing how it helped, what you independently verified and the outcome.

**Important:** This is a fill-in template. Do not claim prompts, generated code, tests or results that did not actually happen. Save screenshots or commit references where possible.

## Activity 1 — Architecture and project setup
- Date/time:
- Task:
- Prompt used in Code0 (paste the real prompt):
- Files/code suggested:
- What I changed:
- What I independently checked:
  - [ ] Folder structure and module responsibilities.
  - [ ] Environment variables and scripts.
  - [ ] App starts locally.
- Outcome:
- Evidence: screenshot / commit hash / test result.

## Activity 2 — MongoDB models and API
- Date/time:
- Task:
- Prompt used:
- Files/code suggested:
- What I changed:
- Independent verification:
  - [ ] Required fields and constraints.
  - [ ] Mongoose references and indexes.
  - [ ] API request/response in Postman.
  - [ ] Invalid input returns correct error.
- Outcome:
- Evidence:

## Activity 3 — Secure order creation and price calculation
- Date/time:
- Task:
- Prompt used:
- Files/code suggested:
- What I changed:
- Independent verification:
  - [ ] Client-supplied total is ignored.
  - [ ] Current database prices are used.
  - [ ] Unavailable/missing items are rejected.
  - [ ] Table token is verified.
  - [ ] Order snapshot is saved correctly.
- Outcome:
- Evidence:

## Activity 4 — React cart and checkout integration
- Date/time:
- Task:
- Prompt used:
- Files/code suggested:
- What I changed:
- Independent verification:
  - [ ] Add/update/remove cart item.
  - [ ] Cart persists after refresh if intended.
  - [ ] Table token remains associated with cart.
  - [ ] Checkout handles API loading/error/success.
  - [ ] Server total is displayed after submission.
- Outcome:
- Evidence:

## Activity 5 — Debugging, tests and code review
- Date/time:
- Task:
- Prompt used:
- Bug or concern identified:
- Suggested fix:
- What I independently tested:
  - [ ] Valid QR and invalid QR.
  - [ ] Admin/staff permissions.
  - [ ] Invalid status transition.
  - [ ] Mobile screen.
  - [ ] Production environment configuration.
- Outcome:
- Evidence:

## Suggested responsible prompts
Adapt these to the actual code and use them as prompts, not as claims of completed work.

1. “Review this Express route/controller/service structure. Identify missing validation and security issues. Explain each issue before suggesting changes. Do not rewrite unrelated files.”
2. “Review this order creation service. Verify whether it calculates prices from MongoDB rather than trusting client-supplied totals. Suggest test cases for unavailable items and invalid quantities.”
3. “Review this React cart reducer for duplicate items, quantity boundaries, table-token changes and persistence bugs. Explain the state transitions.”
4. “Review this admin API for authentication and role authorization. Identify endpoints that could be called without the required role.”
5. “Help diagnose this failing test. Explain the likely cause, smallest fix and a regression test.”

## Evidence standards
- Keep actual prompts and actual outcomes.
- Include one or more screenshots of Code0 use if requested by the assessment.
- Keep commit history meaningful.
- Do not describe generated code as independently written if it was AI-generated.
- Be able to explain every file and important function during evaluation.
