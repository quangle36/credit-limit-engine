# AGENTS.md

## UI Component Rules

When building or modifying UI in this project, always use `shadcn/ui` components as the default UI foundation.

### Core requirements

* Always prefer components from `@/components/ui/*` before creating custom UI components.
* Do not manually build common UI elements such as buttons, inputs, dialogs, dropdowns, tables, cards, forms, tabs, alerts, badges, popovers, sheets, tooltips, accordions, checkboxes, radios, switches, selects, calendars, or toast notifications if a `shadcn/ui` component already exists.
* Use `shadcn/ui` components together with Tailwind CSS utility classes for layout and styling.
* Keep component styling consistent with the existing design system.
* Do not introduce another UI library such as Ant Design, MUI, Chakra UI, Bootstrap, or Flowbite unless explicitly requested.

### Import convention

Use imports like:

```tsx
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
```

### Forms

For forms, prefer:

* `react-hook-form`
* `zod`
* `@hookform/resolvers/zod`
* `shadcn/ui` form components

Use this pattern when possible:

```tsx
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
```

### Styling rules

* Use Tailwind CSS classes.
* Use `cn()` from `@/lib/utils` when merging conditional class names.
* Do not write custom CSS unless Tailwind cannot reasonably solve the requirement.
* Avoid inline styles unless absolutely necessary.
* Respect existing spacing, radius, color tokens, dark mode support, and component variants.

### Component creation rules

Before creating a new component:

1. Check whether an equivalent `shadcn/ui` component already exists.
2. If it exists, use it.
3. If it does not exist, compose a custom component using existing `shadcn/ui` primitives.
4. Only create fully custom markup when no suitable `shadcn/ui` component or primitive is available.

### Accessibility

* Preserve accessibility behavior provided by `shadcn/ui` and Radix UI.
* Use semantic HTML.
* Ensure interactive elements are keyboard-accessible.
* Do not remove ARIA attributes or focus states from existing components.

### Project consistency

* Follow the existing project structure.
* Reuse existing components in `components/`.
* Reuse existing utilities in `lib/`.
* Keep files small and readable.
* Prefer composition over duplication.
* Do not rewrite unrelated parts of the codebase.

### When adding missing shadcn/ui components

If a required `shadcn/ui` component is missing, add it using the shadcn CLI, for example:

```bash
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add form
npx shadcn@latest add dialog
npx shadcn@latest add table
```

Only add the components that are actually needed for the task.

### Default behavior

For every UI task, assume the expected implementation should use:

* Next.js / React
* TypeScript
* Tailwind CSS
* shadcn/ui
* Radix UI primitives via shadcn/ui
* `cn()` utility for class merging

Do not generate plain unstyled HTML components when a `shadcn/ui` equivalent is available.
