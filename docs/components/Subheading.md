# Subheading

## Purpose and when to use

Introduce a section or list group within a screen. Use a concise heading and add a section-level action when it serves the content below.

## When to choose an alternative

Use [Heading](Heading.md) for the screen title and [Field](Field.md) or a native fieldset with legend for form labels.

## Public API and composition

```tsx
<Subheading
  as="h2"
  typography="h2"
  trail={{ kind: 'badge', props: { size: 's', label: 'Shared' } }}
  action={<GhostButton className="blank-touch-target" label="See more" onClick={showMore} />}
>
  Saved collections
</Subheading>
```

Pass the heading text as children and use `as` for the appropriate heading level from H1 through H6. The default heading level is H2. Choose the visual style independently with `typography="body"` (default), `"h2"`, or `"h3"`. Set `hasSeparator={false}` when the content below already forms a distinct group.

Use `lead` and `trail` for static accessories before and after the title. Each accepts a `{ kind, props }` object for an [Icon](Icon.md), a full [Badge](Badge.md), or a Badge marker. Use at most one icon and one full Badge per heading. Markers can appear on both sides. Use Badge S for a full badge.

Pass one section-level control through `action`. Use [GhostButton](GhostButton.md) M for a text action, with a chevron when helpful, or a compact named icon button. Leave the inline Icon out when using an icon-only action.

## Anatomy

A native heading contains the optional Lead, title text, and optional Trail. The action is a sibling of the heading, aligned to the inline end. The optional [Separator](Separator.md) is the last child and anchors to the bottom edge of the header.

## Layout and geometry

Use `--blank-spacing-24` above and on both inline sides, and `--blank-spacing-12` below. Keep each heading accessory `--blank-spacing-8` from the text. Leave `--blank-spacing-12` between the heading and action. The heading can wrap. Accessories and icon-only actions align to the center of its first line. The text action shares the first text baseline, including when the title wraps.

The standard interface Icon uses `--blank-spacing-24`. Give the action a touch target sized by `--blank-spacing-48`. The demo applies the shared `blank-touch-target` class to enlarge the target on coarse pointers.

## States and behavior

Subheading is static. Its action owns activation and any state, such as expanding a list through GhostButton or opening a [Menu](Menu.md). The separator is shown by default. In grouped lists, omit the final ListItem separator before the next heading.

## Token assignments

The body style uses Body M Emphasis, H2 uses Heading M Emphasis, and H3 uses Heading S Emphasis. Body uses `--blank-color-content-secondary`. H2 and H3 use `--blank-color-content-primary`. The bottom divider uses the shared full-width Separator and aligns with the baseline list inset. Accessories and actions retain their assigned component tokens.

## Accessibility

Choose the heading level from the screen outline. Keep the action outside the heading and give icon-only actions an accessible name. Give meaningful status markers an accessible label. If the action expands content, keep its expanded state and controlled region associated with the trigger. When disclosure is the only action, the same button may cover the whole header, as in [Reminders](../../src/examples/ReminderListDetail.tsx). Verify activation over the title and the chevron, with one keyboard stop.

## Verification

Review the [Subheading story](../../src/components/Subheading/Subheading.stories.tsx) in Light and Dark. Check the Lead and Trail combinations, long-title wrapping, shared text baselines for all three typography styles, icon-only alignment, divider alignment, and optional separator. Verify the demo's See more actions and overflow menu by keyboard and pointer, including accessible names and touch target sizing. In the Tags demo, activate both ends of the header and check that the chevron, expanded state, and tag list stay in sync. Verify that the chevron updates immediately with reduced motion.

[React implementation](../../src/components/Subheading/Subheading.tsx) · [Styles](../../src/components/Subheading/Subheading.css) · [Shared verification guide](../verification.md)
