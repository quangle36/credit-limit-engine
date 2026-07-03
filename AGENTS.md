# AGENTS.md

## Purpose

This file provides the primary instructions for coding agents working on this repository.

Agents must read this file and the relevant files in `docs` before making changes.

## Project Guidelines for Codex

This file defines the default development rules for this project.
Codex must follow these instructions when generating, modifying, or refactoring code.

---

# 1. General Principles

* Write clean, maintainable, production-ready code.
* Prefer simple, readable solutions over overly clever abstractions.
* Follow the existing project structure and coding style.
* Do not rewrite unrelated code.
* Do not introduce new libraries unless explicitly required or approved.
* Keep changes focused on the requested task.
* Use TypeScript whenever possible.
* Prefer composition over duplication.
* Keep components small, reusable, and easy to test.
* Preserve existing behavior unless the task explicitly asks to change it.

---

# 2. Tech Stack Assumptions

Unless the project already defines otherwise, assume the default stack is:

* React / Next.js
* TypeScript
* Tailwind CSS
* shadcn/ui
* Radix UI through shadcn/ui
* React Hook Form
* Zod
* Zustand or React Context for local/global state when appropriate
* TanStack Query / RTK Query only if already used in the project
* `cn()` utility from `@/lib/utils`

---

# 3. UI Component Rules

Codex must always use `shadcn/ui` components as the default UI foundation.

## Core UI requirements

* Always prefer components from `@/components/ui/*` before creating custom UI.
* Do not manually build common UI elements if a `shadcn/ui` component exists.
* Use `shadcn/ui` together with Tailwind CSS utility classes.
* Keep UI consistent with the existing design system.
* Do not introduce another UI library such as Ant Design, MUI, Chakra UI, Bootstrap, Flowbite, or Mantine unless explicitly requested.
* Do not generate plain unstyled HTML components when a `shadcn/ui` equivalent is available.

Common components that should come from `shadcn/ui` include:

* Button
* Input
* Textarea
* Select
* Checkbox
* Radio Group
* Switch
* Form
* Dialog
* Alert Dialog
* Sheet
* Popover
* Dropdown Menu
* Card
* Table
* Badge
* Tabs
* Accordion
* Tooltip
* Calendar
* Command
* Toast / Sonner
* Separator
* Skeleton
* Avatar
* Progress

---

# 4. Mandatory shadcn/ui Component Check

Before implementing any UI feature, Codex must check whether the required `shadcn/ui` components already exist in `@/components/ui`.

If any required component is missing, install it first using the shadcn CLI, then continue the implementation.

## Required workflow

1. Identify all UI components needed for the feature.
2. Check whether each component already exists in `@/components/ui`.
3. If a required component is missing, install it using:

```bash
npx shadcn@latest add <component-name>
```

4. After installation, import and use the installed component.
5. Do not create custom replacements for components that can be installed from `shadcn/ui`.
6. Only continue implementation after the required components are available.

## Example

```bash
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add form
npx shadcn@latest add dialog
npx shadcn@latest add table
npx shadcn@latest add select
npx shadcn@latest add dropdown-menu
npx shadcn@latest add tabs
npx shadcn@latest add sonner
```

Only add the components that are actually needed for the task.

---

# 5. Import Conventions

Use project aliases when available.

Preferred imports:

```tsx
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
```

Avoid deep relative imports like:

```tsx
import { Button } from "../../../components/ui/button"
```

unless the project does not support path aliases.

---

# 6. Styling Rules

* Use Tailwind CSS utilities as the default styling method.
* Use `cn()` from `@/lib/utils` for conditional class names.
* Respect existing spacing, radius, color tokens, typography, and dark mode.
* Do not use inline styles unless absolutely necessary.
* Do not write custom CSS unless Tailwind cannot reasonably solve the requirement.
* Do not hardcode colors if the design system already provides semantic tokens.
* Prefer responsive Tailwind classes over custom media queries.

Preferred:

```tsx
<Button className={cn("w-full", isLoading && "opacity-70")}>
  Submit
</Button>
```

Avoid:

```tsx
<button style={{ backgroundColor: "#000", color: "#fff" }}>
  Submit
</button>
```

---

# 7. Component Creation Rules

Before creating a new component:

1. Check whether an equivalent `shadcn/ui` component already exists.
2. If it exists, use it.
3. If it does not exist, install it using the shadcn CLI.
4. If no suitable `shadcn/ui` component exists, compose a custom component from existing shadcn/ui primitives.
5. Only create fully custom markup when no suitable primitive is available.

Custom components should:

* Have clear props.
* Be reusable.
* Avoid unnecessary internal state.
* Support `className` when appropriate.
* Use `React.ComponentProps` when extending native or shadcn components.

Example:

```tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type StatsCardProps = {
  title: string
  value: string
  className?: string
}

export function StatsCard({ title, value, className }: StatsCardProps) {
  return (
    <Card className={cn("rounded-xl", className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  )
}
```

---

# 8. Form Rules

For forms, prefer:

* `react-hook-form`
* `zod`
* `@hookform/resolvers/zod`
* `shadcn/ui` form components

Use this pattern:

```tsx
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
```

Form requirements:

* Define validation schema with Zod.
* Infer TypeScript type from schema.
* Show validation errors using `FormMessage`.
* Disable submit button while submitting.
* Avoid manually managing form state with many `useState` calls unless the form is very small.

Example:

```tsx
const formSchema = z.object({
  email: z.string().email(),
})

type FormValues = z.infer<typeof formSchema>
```

---

# 9. State Management Rules

Use the simplest state management solution that fits the problem.

## Local component state

Use `useState` when state is only needed inside one component.

```tsx
const [open, setOpen] = useState(false)
```

## Derived state

Do not store derived state unnecessarily.

Prefer:

```tsx
const completedTodos = todos.filter((todo) => todo.completed)
```

Avoid:

```tsx
const [completedTodos, setCompletedTodos] = useState([])
```

if it can be derived from existing state.

## Shared state

Use React Context or Zustand when multiple unrelated components need the same state.

Use Zustand when:

* State is shared across many components.
* State logic is complex.
* You need a lightweight global store.

Use React Context when:

* The state is simple.
* The scope is limited to a feature or layout.
* The value changes infrequently.

## Server state

For API data, prefer a server-state library if the project already uses one:

* TanStack Query
* RTK Query
* SWR

Do not store server data in Zustand or Context unless there is a clear reason.

Server state includes:

* API responses
* Paginated data
* Cached data
* Loading states
* Refetching states
* Mutation states

Client state includes:

* Dialog open/close
* Selected tab
* Theme
* Form draft state
* UI filters before submission
* Sidebar collapsed state

---

# 10. API and Data Fetching Rules

Follow the existing API pattern in the project.

If the project uses Axios:

* Reuse the existing Axios instance.
* Do not create duplicate Axios clients.
* Keep API functions in a dedicated service/module when appropriate.

If the project uses Fetch:

* Reuse existing fetch utilities.
* Handle errors consistently.
* Avoid duplicating request logic.

General rules:

* Keep API calls out of presentational components.
* Handle loading, error, empty, and success states.
* Use TypeScript types for request and response data.
* Do not silently ignore errors.
* Do not hardcode API URLs inside components.

---

# 11. File and Folder Conventions

Follow the existing folder structure.
If no structure exists, prefer this convention:

```txt
src/
  app/
  components/
    ui/
    shared/
    features/
  features/
    feature-name/
      components/
      hooks/
      services/
      schemas/
      types/
      utils/
  hooks/
  lib/
  services/
  stores/
  types/
  utils/
```

Guidelines:

* Put reusable UI in `components/shared`.
* Put feature-specific components inside `features/<feature-name>/components`.
* Put global utilities in `lib` or `utils`.
* Put API services in `services` or feature-level `services`.
* Put Zustand stores in `stores` or feature-level `stores`.
* Put Zod schemas in `schemas`.
* Put shared TypeScript types in `types`.

---

# 12. Naming Conventions

Use clear and consistent names.

## Files

* Components: `kebab-case.tsx`

```txt
user-profile-card.tsx
login-form.tsx
data-table.tsx
```

* Hooks: `use-name.ts`

```txt
use-auth.ts
use-debounce.ts
use-upload-file.ts
```

* Stores: `use-name-store.ts`

```txt
use-auth-store.ts
use-cart-store.ts
```

* Utils: `kebab-case.ts`

```txt
format-currency.ts
generate-slug.ts
```

## Components

Use PascalCase:

```tsx
export function UserProfileCard() {}
```

## Variables and functions

Use camelCase:

```tsx
const userName = "John"
function formatCurrency() {}
```

## Constants

Use UPPER_SNAKE_CASE for static constants:

```tsx
const MAX_FILE_SIZE = 5 * 1024 * 1024
```

---

# 13. TypeScript Rules

* Avoid `any`.
* Prefer explicit types for function parameters.
* Infer types when inference is clear.
* Use `type` or `interface` consistently with the project.
* Use discriminated unions for complex states.
* Do not suppress TypeScript errors with `// @ts-ignore` unless absolutely necessary.
* Prefer `unknown` over `any` when the type is not known.
* Validate external data when needed.

Preferred:

```tsx
type User = {
  id: string
  name: string
  email: string
}
```

Avoid:

```tsx
const user: any = {}
```

---

# 14. React Rules

* Use functional components.
* Keep components focused on one responsibility.
* Extract complex logic into hooks.
* Avoid unnecessary `useEffect`.
* Do not mutate state directly.
* Use stable keys when rendering lists.
* Avoid using array index as key unless the list is static.
* Memoize only when there is a real performance reason.
* Do not overuse `useMemo` and `useCallback`.

Preferred state update:

```tsx
setItems((prev) => prev.map((item) => item.id === id ? { ...item, done: true } : item))
```

Avoid mutation:

```tsx
items[0].done = true
setItems(items)
```

---

# 15. Next.js Rules

If this is a Next.js project:

* Use App Router conventions if the project uses `app/`.
* Use Server Components by default when possible.
* Add `"use client"` only when the component needs client-side interactivity.
* Keep client components as small as possible.
* Do not fetch sensitive data on the client.
* Use `next/link` for internal navigation.
* Use `next/image` for optimized images when appropriate.
* Keep route-level logic inside the route folder.
* Use loading, error, and not-found files where appropriate.

Client components are needed for:

* `useState`
* `useEffect`
* Browser APIs
* Event handlers
* Form interactivity
* Zustand stores
* React Hook Form
* Dialog open/close state

---

# 16. Accessibility Rules

* Preserve accessibility behavior from shadcn/ui and Radix UI.
* Use semantic HTML.
* Ensure buttons are buttons, links are links.
* Ensure interactive elements are keyboard accessible.
* Do not remove focus styles.
* Use labels for form controls.
* Use `aria-*` attributes when appropriate.
* Provide meaningful alt text for images.
* Do not use clickable `div`s when a `button` or `a` is appropriate.

---

# 17. Loading, Empty, and Error States

Every data-driven UI should handle:

* Loading state
* Empty state
* Error state
* Success state

Prefer shadcn/ui components for these states:

* `Skeleton` for loading
* `Alert` for errors
* `Card` for empty states
* `Button` for retry actions

Example:

```tsx
if (isLoading) {
  return <Skeleton className="h-32 w-full" />
}

if (isError) {
  return (
    <Alert variant="destructive">
      Something went wrong.
    </Alert>
  )
}

if (!data?.length) {
  return (
    <Card>
      <CardContent className="py-8 text-center text-muted-foreground">
        No data found.
      </CardContent>
    </Card>
  )
}
```

---

# 18. Table and Data Display Rules

For tables:

* Prefer `shadcn/ui` table components.
* Use TanStack Table only if complex sorting, filtering, pagination, column visibility, or row selection is required.
* Keep column definitions separate when the table is complex.
* Handle empty state.
* Handle loading state.
* Avoid hardcoding repeated table rows.

---

# 19. Dialog, Modal, Sheet Rules

Use shadcn/ui components:

* `Dialog` for centered modal interactions.
* `AlertDialog` for destructive confirmations.
* `Sheet` for side panels or mobile menus.
* `Popover` for lightweight floating content.
* `DropdownMenu` for action menus.

Do not create custom modal implementations unless absolutely necessary.

---

# 20. Toast and Notification Rules

Use the existing toast solution in the project.

Preferred:

* `sonner`
* shadcn/ui toast if already configured

Use toast notifications for:

* Successful create/update/delete
* Failed actions
* Long-running action feedback

Do not overuse toast for information already visible on screen.

---

# 21. Validation Rules

Use Zod for runtime validation when:

* Handling form input
* Parsing API responses
* Reading URL search params
* Validating environment variables
* Processing unknown external data

Keep schemas close to the feature when they are feature-specific.

---

# 22. Performance Rules

* Avoid unnecessary re-renders.
* Avoid expensive calculations inside render.
* Use pagination or infinite scroll for large lists.
* Lazy-load heavy components when appropriate.
* Use image optimization when available.
* Avoid importing large libraries for simple tasks.
* Do not prematurely optimize small components.

---

# 23. Security Rules

* Do not expose secrets in client code.
* Do not hardcode tokens, API keys, passwords, or private URLs.
* Validate user input.
* Escape or sanitize unsafe HTML.
* Avoid `dangerouslySetInnerHTML` unless absolutely required.
* Do not log sensitive information.
* Use environment variables for configuration.

---

# 24. Testing Rules

If the project has tests:

* Add or update tests for changed behavior.
* Follow existing testing tools and patterns.
* Prefer React Testing Library for UI behavior.
* Test user-facing behavior, not implementation details.
* Keep tests readable and focused.

If no test setup exists, do not introduce a new testing framework unless requested.

---

# 25. Git and Code Quality Rules

Before finishing a task, ensure the code would reasonably pass:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Use the available scripts from `package.json`.
Do not invent scripts that do not exist.

---

# 26. Refactoring Rules

When refactoring:

* Preserve existing behavior.
* Keep the diff focused.
* Avoid large unrelated rewrites.
* Improve naming and structure only where relevant.
* Do not change public APIs unless required.
* Do not remove comments that explain important business logic.

---

# 27. Extensibility Rules

When adding new patterns, keep them easy to extend.

Good examples:

* Reusable feature components.
* Shared hooks.
* Shared service functions.
* Centralized constants.
* Typed schemas.
* Config-driven UI when appropriate.

Avoid:

* Giant components.
* Copy-pasted logic.
* Hardcoded repeated markup.
* Deeply nested conditional rendering.
* Mixing API logic, state logic, and UI rendering in one large component.

---

# 28. Documentation Rules

When adding complex logic:

* Add short comments only where helpful.
* Do not comment obvious code.
* Document assumptions.
* Document edge cases.
* Update README or feature docs if the task changes project usage.

---

# 29. Decision Priority

When instructions conflict, follow this priority:

1. Explicit user request
2. Existing project conventions
3. This `AGENTS.md`
4. General best practices

---

# 30. Default Codex Behavior

For every UI task, Codex must assume:

* Use `shadcn/ui` first.
* Check required components before implementation.
* Install missing `shadcn/ui` components before continuing.
* Use Tailwind CSS for styling.
* Use `cn()` for conditional class names.
* Use React Hook Form and Zod for forms.
* Use the simplest appropriate state management.
* Keep code typed, clean, accessible, and consistent.
* Do not create custom UI when an official shadcn/ui component is available.

---

## Must follow

- Follow the existing project structure and coding conventions.
- Reuse existing components, hooks, services, and utilities before creating new ones.
- Do not call APIs directly inside UI components if a service/API layer already exists.
- Do not hard-code base URLs, tokens, secrets, permissions, or environment-specific values.
- Do not introduce a new state management library unless explicitly requested.
- Do not introduce a new UI library unless explicitly requested.
- Do not modify global config unless necessary for the task.
- Do not rewrite large parts of the codebase without approval.
- Keep changes minimal, focused, and easy to review.
- If the project uses TypeScript, avoid `any` unless there is no better option and explain why.

## Workflow for coding agents

Before implementing:

1. Read `AGENTS.md`.
2. Read relevant files in `docs`.
3. Search for similar features/components/services in the codebase.
4. Follow the existing pattern.

When implementing:

1. Keep the scope limited to the requested task.
2. Reuse existing shared components.
3. Use the existing API/service pattern.
4. Add loading, error, empty state where relevant.
5. Add or update types/interfaces if needed.
6. Keep naming consistent with the current codebase.

After implementing:

1. Run lint/test/build if available.
2. Update related documentation.
3. Update `docs/implementation-log.md` only when the user explicitly requests it.
4. Mention any known issues or follow-up work.
## Documentation structure

This repository uses the following documentation files:

* `AGENTS.md`

  * Main instruction file for coding agents.
  * Contains stable rules, workflow, coding constraints, and documentation update rules.
  * Must stay concise.
  * Do not use this file as an implementation changelog.

* `docs/agent-handover.md`

  * Codebase handover guide for agents and developers.
  * Explains how to add features, pages, APIs, components, forms, and maintain existing patterns.

* `docs/implementation-log.md`

  * Short implementation history for coding agents.
  * Add or update entries only when the user explicitly requests an implementation log update.
  * Do not write to this file automatically after a feature, bug fix, refactor, or prompt.
  * Keep entries concise and practical.
  * Move old entries to an archive section if the file becomes too long.

* `docs/codebase-overview.md`

  * Project architecture, tech stack, folder structure, modules, routes, APIs, and environment variables.

* `docs/setup-and-deploy.md`

  * Setup, local run, build, test, environment config, and deployment notes.

* `docs/review-notes.md`

  * Technical debt, risks, known issues, quick wins, and improvement priorities.

## Documentation update rule

When implementing or updating a feature, agents must update the related documentation.

* If changing coding rules, conventions, workflow, or agent constraints:

  * Update `AGENTS.md`.

* If adding or changing a feature/module:

  * Update `docs/codebase-overview.md`.

* If adding or changing a route/page:

  * Update `docs/codebase-overview.md`.

* If adding or changing an API/service:

  * Update `docs/codebase-overview.md`.
  * Update `docs/agent-handover.md` if the API pattern changes.

* If changing component, hook, form, auth, permission, loading/error, or state management patterns:

  * Update `docs/agent-handover.md`.

* If changing environment variables, scripts, build config, or deployment config:

  * Update `docs/setup-and-deploy.md`.
  * Update `docs/README.md` if the command is important.

* If discovering technical debt, workaround, known issue, or risk:

  * Update `docs/review-notes.md`.

Do not create new documentation files unless necessary.

Never write secrets, tokens, passwords, private keys, or production credentials into documentation.

Only update `docs/implementation-log.md` when the user explicitly requests it. Do not update it automatically after each prompt or implementation. Do not store implementation logs in `AGENTS.md`.
