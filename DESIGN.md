# Blank design system

Start here when choosing, composing, changing, or verifying Blank's React components.

## Assemble with defaults first

- Build the first pass from existing Blank components in their documented default form. Use the content, labels, icons, and actions the screen calls for, with the smallest set of overrides.
- Keep the default form factor through the first review, including component size, variant, typography, color, and internal spacing. Change those choices or introduce a new component, style, or token only when explicitly requested.
- Read screenshot references for structure and copy. Identify the regions, content hierarchy, and control roles, then map each part to the closest existing Blank component in its documented form. If the match is unclear, use the closest available component for the first review and flag the uncertain match. Use the reference to guide composition and let Blank supply the visual treatment.
- Use zero page-level padding. Each screen section owns its own insets through its component defaults or its local composition. This lets full-width sections reach the page edges directly.

## Find a specification

- [Foundations](docs/foundations.md) covers shared tokens, surfaces, typography, and interaction rules.
- [Component catalog](docs/components.md) leads to all component specifications, implementations, and Storybook examples.
- [Interface judgment](docs/interface-judgment.md) covers decisions about screen composition and hierarchy.
- [Verification](docs/verification.md) covers browser checks, Storybook examples, and token editor regressions.
- [Gap journal](docs/gaps.md) tracks open gaps, deferred questions, and resolved decisions.

Use repository-relative links to specifications, source files, and checks so
they resolve in the current checkout. Refer to directories by their
repository-relative paths. Storybook serves linked source files from its own
build.

## Component composition

- Preserve the documented component, size, and variant when composing a screen. Check the source and Storybook example for each presentation state. Use the component’s layout behavior when space is tight.
- [PageHeader](docs/components/PageHeader.md) uses Button M for icon-only actions when expanded and Icon actions when compact. Check both states at the narrowest supported width.
  <!-- 2026-11-24: “Откуда у тебя взялась эта интенция поменять размеры? Не делай, пожалуйста, так.” -->
- On navigation into a screen with a preselected tab outside the visible row, scroll horizontally toward that tab’s center. Preserve the row position during selection within the screen and keep standard keyboard focus scrolling. See [Tabs](docs/components/Tabs.md#states-and-behavior).
