# Payment

## Usage contract

Use Payment to identify a payment method with its catalog logo. It
fits in either the lead or trail of a [ListItem](list-item.md).

```tsx
<Payment method="ApplePay" />
```

- Pass a supported `method`. The logo uses a fixed 36 × 24 px frame.
- The payment method’s name is the default alt text. Pass `alt=""`
  when adjacent text already names the method.

[React API](../../src/components/Payment/Payment.tsx) ·
[Storybook examples](../../src/components/Payment/Payment.stories.tsx)

## Design and implementation

The `method` prop selects one of the 20 SVG assets in `public/payment/`.
The SVG defines the logo’s background and shape.
