# Payment

## Purpose and when to use

Identify a supported payment method with its catalog logo. Use it in a payment list or an adjacent summary, including in the lead or trail of a [ListItem](ListItem.md).

## When to choose an alternative

Use [Image](Image.md) for artwork outside the Payment catalog. Use a native choice control when the user needs to select a payment method, with Payment as supporting artwork.

## Public API and composition

```tsx
<Payment method="ApplePay" />
<ListItem primary="Visa" trail={<Payment method="Visa" alt="" />} />
```

Pass a supported key from `PaymentMethod`. The exported `paymentNames` map pairs those keys with display names. Use the exact key spelling, such as `MasterCard`. Native image attributes such as `loading` and `decoding` can be passed through. Payment owns the asset URL and dimension attributes.

## Anatomy

One native image displays the selected SVG. The asset contains the logo, background, and shape.

## Layout and geometry

The image reserves the catalog artwork's original 36 × 24 px footprint through native dimension attributes. It renders as a block and keeps its size in flex layouts.

## States and behavior

The selected method maps to its SVG under the app's base URL. The browser handles loading and image errors. Payment has no independent activation or focus state. The containing row or control owns any interaction.

## Token assignments

The asset supplies its original proportions, colors, and edges. Its artwork stays the same in Light and Dark.

## Accessibility

The default alt text is the payment method's display name. Use `alt=""` when adjacent text already names the method. In a selectable row, give the actual control an accessible name.

## Verification

Review the [Payment catalog story](../../src/components/Payment/Payment.stories.tsx) in Light and Dark. Check that each supported key loads the corresponding SVG and retains its original proportions. Verify default and decorative alt text. When changing the footprint, check alignment in both the lead and trail of a ListItem.

[React implementation](../../src/components/Payment/Payment.tsx) · [Styles](../../src/components/Payment/Payment.css) · SVG catalog (`public/payments/`) · [Shared verification guide](../verification.md)
