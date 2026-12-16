# AGENTS.md

## Project overview

Build a responsive, SEO-friendly website for a nail salon. Develop the application incrementally, starting with a simple business website and extending it into an online booking and salon management system.

Prioritize simplicity, maintainability, accessibility, security, and extensibility. Implement only the features required by the current stage.

## Scope

- Focus on application development: frontend, backend, application data, and tests.
- Infrastructure provisioning, cloud deployment, IAM configuration, Terraform, and CI/CD are outside the scope of this file. Do not create or modify them unless explicitly requested.
- Keep the application compatible with future AWS hosting and managed services without introducing unnecessary cloud dependencies in Stage 1.

## Technology stack

### Stage 1 — Frontend

- Language: TypeScript with strict type checking.
- Framework: Next.js with App Router and React.
- Styling: Tailwind CSS.
- UI components: shadcn/ui when useful; prefer native HTML for simple elements.
- Package manager: pnpm. Commit the lockfile.
- Runtime: a supported Node.js LTS version compatible with the project dependencies.
- Code quality: ESLint and Prettier.
- Testing: Vitest for unit tests and Playwright for end-to-end tests as appropriate.

### Future stages — Backend and dynamic features

Introduce these technologies only when the relevant stage is explicitly requested:

- Backend: Node.js and TypeScript, with independent REST API handlers compatible with AWS Lambda and API Gateway.
- Database: PostgreSQL with Prisma ORM.
- Authentication: Amazon Cognito using standard OAuth 2.0 / OpenID Connect flows.
- Validation: Zod.
- Forms: React Hook Form where form complexity warrants it.

Do not install future-stage dependencies in advance. Prefer stable, mutually compatible dependency versions and follow the existing lockfile.

## Development roadmap

### Stage 1 — Business website (current default stage)

Create a static, public-facing website with:

- Home page and clear calls to action.
- Salon introduction and brand information.
- Services and pricing.
- Gallery of nail designs.
- Contact details, opening hours, and location/map link or embed.
- Responsive navigation and layouts for mobile, tablet, and desktop.
- Page metadata, social sharing metadata, sitemap, and robots.txt where applicable.

Use local, typed content and static assets. Do not introduce a backend, database, authentication, or functional online booking. Contact and booking inquiries may use verified phone, messaging, or external booking links if supplied.

### Stage 2 — Authentication and customer accounts

- Registration, login, logout, email verification, and password recovery.
- Customer profiles and authenticated account pages.
- Server-side authentication and authorization for protected APIs.

### Stage 3 — Online booking

- Service and employee selection.
- Available time slots based on working hours and service duration.
- Appointment creation, history, rescheduling, and cancellation.
- Confirmation and reminder notifications.
- Prevent overlapping appointments through database constraints and transactional operations. Do not rely solely on frontend availability checks.

### Stage 4 — Admin dashboard

- Manage appointments, customers, employees, services, prices, galleries, and working schedules.
- Role-based access for customers, employees, and administrators.
- Basic operational reports.

### Stage 5 — Optional enhancements

Online payments, loyalty programs, promotions, reviews, multilingual support, multiple branches, and analytics. Implement only after explicit approval.

## Application architecture

Use a simple monorepo structure. Adapt to the existing repository rather than reorganizing it unnecessarily.

```text
frontend/
  src/
    app/           # App Router pages and layouts
    components/    # Shared UI and layout components
    features/      # Feature-specific code when needed
    hooks/         # Reusable React hooks when needed
    lib/           # Shared utilities and API clients
    types/         # Shared application types
    data/          # Typed static salon content
  public/
    images/
backend/           # Introduce in Stage 2 or later
  src/
    handlers/
    services/
    repositories/
  prisma/
docs/
AGENTS.md
README.md
```

- Create directories only when they have a purpose.
- Keep frontend presentation separate from business logic and data access.
- Prefer Server Components by default; use Client Components only when browser APIs, state, or interactivity require them.
- In Stage 1, configure Next.js with `output: 'export'`. Ensure every route can be statically generated. Use static-compatible image handling (e.g. optimized local assets with `images.unoptimized: true`).
- Do not use runtime SSR, Server Actions, middleware requiring a server, or runtime API routes while static export is required.
- Future dynamic features may use browser-side API calls to a separate backend. Reassess the rendering strategy only if requirements justify it.
- Avoid microservices, premature abstractions, global state libraries, and unnecessary dependencies.

## UI/UX and content

- Use a clean, elegant visual style appropriate for a nail salon. Keep colors, typography, spacing, and components consistent through reusable design tokens.
- Design mobile-first. Make services, prices, gallery, and contact information easy to find.
- Use semantic HTML, accessible names, descriptive image alt text, visible focus indicators, keyboard navigation, and sufficient color contrast. Aim for WCAG 2.2 AA.
- Optimize image dimensions and file sizes; avoid unnecessary client-side JavaScript and layout shifts.
- Store business details in a centralized typed content module rather than duplicating them across components.
- Do not invent real salon names, addresses, prices, opening hours, customer reviews, or contact details. Use clearly identified placeholders when information is missing.
- Use supplied or appropriately licensed images. Do not imply placeholder images represent actual salon work.
- Do not assume the public website language, currency, or timezone. Use confirmed business requirements and keep these settings easy to change.

## Coding conventions

- Use English for code identifiers, technical comments, and developer documentation.
- Use descriptive names, small focused functions, and reusable components where duplication warrants them.
- Avoid `any`, unsafe type assertions, and suppressed lint or TypeScript errors unless justified and documented.
- Prefer existing project conventions over introducing new patterns without a clear benefit.
- Keep configuration and business data separate from UI logic.
- Add dependencies only when they solve a concrete problem; explain significant additions.
- Do not make unrelated refactors or change public interfaces without a clear requirement.

## Security and data integrity (when applicable)

- Never commit credentials, tokens, secrets, or real customer data. Provide `.env.example` with placeholder values when configuration is needed.
- Treat all browser-provided data as untrusted. Validate API inputs on the backend.
- Verify access tokens and enforce authorization and resource ownership server-side. Do not implement custom password storage.
- Use Prisma parameterized operations and avoid unsafe raw SQL.
- Store appointment timestamps consistently and display them in the salon's configured timezone.
- Use transactional booking operations and database-enforced overlap prevention; handle concurrent requests and retries safely.
- Avoid logging personal information or authentication tokens. Return safe error messages to clients.
- Do not run destructive database migrations or operations against real environments without explicit approval.

## Development workflow

1. Read this file, the README, relevant nested AGENTS.md files, package manifests, and existing code before making changes.
2. Identify the current stage and requested scope. If no stage is specified, default to Stage 1 unless the existing project clearly indicates a later stage.
3. For substantial changes, outline a short implementation plan. Ask for clarification only when missing requirements materially affect the result.
4. Implement the smallest complete solution consistent with existing conventions.
5. Add or update relevant tests and documentation.
6. Run the available quality checks and inspect the final diff.
7. Report changes, verification results, assumptions, and any remaining issues.

Do not overwrite unrelated user changes, commit, push, deploy, or provision resources unless explicitly requested.

## Verification

Use the actual scripts defined in the relevant `package.json`. For a new frontend, provide scripts equivalent to:

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
```

For initial project setup or intentional dependency updates, use `pnpm install` to generate or update the lockfile before using frozen installs.

- Run relevant lint, type-check, test, and build commands before completing changes.
- For Stage 1, verify that the production build generates `out/` and that routes and assets work from a static file server.
- Test important navigation, mobile layouts, contact links, and accessibility behavior.
- For future stages, test authentication, authorization, input validation, and concurrent booking scenarios.
- Do not claim a check passed unless it was actually executed successfully. Report skipped or blocked checks and their reasons.

## Definition of done

A task is complete when the requested behavior is implemented, the current stage's constraints are respected, relevant checks pass or limitations are documented, and no unrelated features or infrastructure changes are introduced.
