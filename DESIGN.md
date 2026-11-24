# Blank design system

Start here when choosing, composing, changing, or verifying Blank's React components.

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

- Keep the documented component sizes when composing a screen. [PageHeader toolbar icon buttons](docs/components/PageHeader.md#public-api-and-composition) use Button M in expanded headers and Icon actions in compact headers. Use the layout behavior defined by the component when space is tight.
  <!-- 2026-11-24: “Откуда у тебя взялась эта интенция поменять размеры? Не делай, пожалуйста, так.” -->
