# Avatars

## Usage contract

Use Avatars for a compact preview of a group, including in a
[ListItem](list-item.md) trail. Use [Avatar](avatar.md) for a single person.

```tsx
<Avatars
  label="Project members"
  people={[
    { id: 'alex', name: 'Alex Morgan' },
    { id: 'sam', name: 'Sam Rivera' },
  ]}
/>
```

- Pass people in display order with stable IDs and names. Photos and
  custom initials are optional. Size defaults to `xl`. Use `l` in a
  ListItem trail.
- The stack shows up to three people. For larger groups, it shows two
  people and the remaining count. An empty group renders nothing.
- Use `label` to name the group and `formatRemainingLabel` to localize
  the accessible overflow count.

[React API](../../src/components/Avatars/Avatars.tsx) ·
[Storybook examples](../../src/components/Avatars/Avatars.stories.tsx)

## Design and implementation

The stack displays up to three items in S (16 px), M (20 px), L (24 px),
or XL (40 px, the default). Overlap is 4, 6, 8, or 12 px respectively. Each item
paints above the previous one, so the last item is on top at the right in
left-to-right layouts. Every item has a 1 px outline in the page surface color. Use L in the
ListItem Trail.

For four or more people, the third slot shows the number of hidden
people on an opaque background, such as `+3` for a group of five. The count
uses normal letter spacing and 7, 8, or 10 px type at S, M, or L respectively. The visible count caps at 99+
and the accessible label uses the full count. Pass `label` and
`formatRemainingLabel` to localize the accessible names. An empty
group renders nothing.

The preview uses a native list of visible slots. Keep the explicit list role
for Safari when hiding list markers. The overflow slot exposes the full
count as text for assistive technology.
