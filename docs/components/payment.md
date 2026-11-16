# Payment

Use `<Payment method="ApplePay" />` to show a 36 × 24 px payment logo.
The `method` prop selects one of the 20 SVG assets in `public/payment/`.
The SVG defines the logo’s background and shape.

The image uses the payment method’s name as its alt text by default.
When the name appears next to the image, pass `alt=""`. Payment fits in
either the Lead or Trail slot of [List Item](list-item.md).
