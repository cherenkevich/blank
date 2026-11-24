# SectionHeader

## Purpose and when to use

Introduce a section or list group within a screen. Use a concise heading and add a section-level action when it serves the content below.

## When to choose an alternative

Use [PageHeader](PageHeader.md) for the screen title and [Field](Field.md) or a native fieldset with legend for form labels.

## Public API and composition

```tsx
<SectionHeader
  as="h2"
  trail={{ kind: 'badge', props: { size: 's', label: 'Shared' } }}
  action={<GhostButton className="blank-touch-target" label="See more" onClick={showMore} />}
>
  Saved collections
</SectionHeader>
```

Pass the heading text as children and use `as` for the appropriate heading level from H1 through H6. The default is H2. Set `hasSeparator={false}` when the content below already forms a distinct group.

Use `lead` and `trail` for static accessories before and after the title. Each accepts a `{ kind, props }` object for an [Icon](Icon.md), a full [Badge](Badge.md), or a Badge marker. Use at most one icon and one full Badge per heading. Markers can appear on both sides. Use Badge S for a full badge.

Pass one section-level control through `action`. Use [GhostButton](GhostButton.md) M for a text action, with a chevron when helpful, or a compact named icon button. Leave the inline Icon out when using an icon-only action.

## Anatomy

A native heading contains the optional Lead, title text, and optional Trail. The action is a sibling of the heading, aligned to the inline end. The optional [Separator](Separator.md) is the last child and anchors to the bottom edge of the header.

## Layout and geometry

Use `--blank-spacing-24` above and on both inline sides, and `--blank-spacing-12` below. Keep each heading accessory `--blank-spacing-8` from the text. Leave `--blank-spacing-12` between the heading and action. The heading can wrap. Accessories and the action align to its first line.

The standard interface Icon uses `--blank-spacing-24`. Give the action a touch target sized by `--blank-spacing-48`. The demo applies the shared `blank-touch-target` class to enlarge the target on coarse pointers.

## States and behavior

SectionHeader is static. Its action owns activation and any state, such as expanding a list through GhostButton or opening a [Menu](Menu.md). The separator is shown by default. In grouped lists, omit the final ListItem separator before the next heading.

## Token assignments

The heading uses Body M Emphasis and `--blank-color-content-secondary`. The bottom divider uses the shared full-width Separator and aligns with the baseline list inset. Accessories and actions retain their assigned component tokens.

## Accessibility

Choose the heading level from the screen outline. Keep the action outside the heading and give icon-only actions an accessible name. Give meaningful status markers an accessible label. If the action expands content, keep its expanded state and controlled region associated with the trigger. When disclosure is the only action, the same button may cover the whole header, as in [Reminders](../../src/examples/ReminderListDetail.tsx). Verify activation over the title and the chevron, with one keyboard stop.

## Verification

Review the [SectionHeader story](../../src/components/SectionHeader/SectionHeader.stories.tsx) in Light and Dark. Check the Lead and Trail combinations, long-title wrapping, first-line alignment, divider alignment, and optional separator. Verify the demo's See more actions and overflow menu by keyboard and pointer, including accessible names and touch target sizing.

[React implementation](../../src/components/SectionHeader/SectionHeader.tsx) · [Styles](../../src/components/SectionHeader/SectionHeader.css) · [Shared verification guide](../verification.md)
