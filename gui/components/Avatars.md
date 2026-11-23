# Avatars

## Purpose and when to use

Show a compact preview of a group, such as project members in a [ListItem](ListItem.md) trail. Put the people most useful to recognize first.

## When to choose an alternative

Use [Avatar](Avatar.md) to identify one person. Use a list of named people when users need to see or select every member.

## Public API and composition

```tsx
<Avatars
  label="Project members"
  size="l"
  people={[
    { id: 'alex', name: 'Alex Morgan', src: '/people/alex.jpg' },
    { id: 'sam', name: 'Sam Rivera' },
  ]}
/>
```

| Prop | Use |
| --- | --- |
| `people` | People in display order, each with a stable `id` and a `name`. Optionally pass `src`, `initials`, or `tone` as for Avatar. |
| `size` | `s`, `m`, `l`, or `xl` (default). Use `l` in a ListItem trail. |
| `label` | Accessible group name. Defaults to `People`. |
| `formatRemainingLabel` | Receives the full number of hidden people and returns a localized label. Defaults to an English phrase such as `3 more people`. |

## Anatomy

An inline list contains overlapping bordered Avatar instances. Avatars owns stacking and overflow. Each person's Avatar retains its own photo and initials fallback. The overflow slot uses a decorative Avatar for the visible count and separate text for assistive technology.

## Layout and geometry

Each item uses the corresponding [Avatar footprint](Avatar.md#layout-and-geometry).

| Size | Overlap token | Overflow font size |
| --- | --- | --- |
| S | `--blank-spacing-4` | 7 px |
| M | `--blank-spacing-6` | 8 px |
| L | `--blank-spacing-8` | 10 px |
| XL | `--blank-spacing-12` | Inherits Avatar XL |

Later items paint above earlier ones. Overlap follows the inline direction. Each item uses Avatar's outer edge with the Page surface color. The overflow text uses zero tracking.

## States and behavior

- An empty group renders nothing. Groups of one to three show everyone.
- Groups of four or more show the first two people and use the third slot for the remainder, keeping the width of a three-item stack. For example, five people display two avatars and `+3`.
- The visible count caps at `99+`. The localized accessible label receives the actual number of hidden people.

## Token assignments

- The stack sets `--avatar-border-color` to `--blank-color-layer-page`.
- The overflow slot uses `--blank-color-content-primary` on an opaque mix of `--blank-color-neutral-300` and `--blank-color-layer-page`, with the neutral color weighted by `--blank-opacity-20`. It inherits the Avatar font family.

## Accessibility

Name the group with `label` and localize `formatRemainingLabel` for the interface language. Keep explicit list semantics when hiding list markers so Safari exposes the list. Visible people retain their names through Avatar. The overflow slot exposes the full remaining count through its text label.

## Verification

Review the [Avatars story](../../src/components/Avatars/Avatars.stories.tsx) in Light and Dark for all four sizes, overlap order, item edges, and overflow contrast. When changing list or overflow behavior, check groups of zero, one, three, and four people, plus 102 people for the capped count. Verify the named list, visible person names, and full localized remainder in the accessibility tree. Check the L stack in a ListItem trail when changing its geometry.

[React implementation](../../src/components/Avatars/Avatars.tsx) · [Styles](../../src/components/Avatars/Avatars.css) · [Shared verification guide](../verification.md)
