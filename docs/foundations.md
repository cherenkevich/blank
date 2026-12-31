# Foundations

Blank has one design system with two color modes, Light and Dark. Use these foundations when composing an interface or documenting a component. Start with the [component catalog](components.md) for an existing control or pattern.

## Token ownership

The frontend and Storybook share four CSS collections.

- [Primitives](../src/tokens/primitives.css) defines base values and scales, including palettes, font families, spacing, radii, and shadows.
- [Radii](../src/tokens/radii.css) assigns a shape mode to each configurable family and defines shared corner smoothing across both color modes.
- [Typography](../src/tokens/typography.css) defines reusable text styles, including Heading, Body, and Label, using the primitive font families.
- [Themes](../src/tokens/themes.css) defines semantic color roles and their bundled Light and Dark assignments. Light is the default. Set `data-theme="dark"` on the root to select Dark.

Published CSS supplies the active colors and shapes. Tools reads those assignments directly. [Editor settings](../src/tools/settings.json) store the palette recipe and active scale order. Maintain other tokens in code. See the [token workflow](../README.md#design-tokens) for editing and publication.

## Color

Choose semantic roles for the job each color does. For example, use `--blank-color-content-primary` for primary content. Choose foreground and background together and check the pair in Light and Dark. Keep roles distinct when they serve different purposes, even when they currently resolve to the same color.

Link color assignments to palette primitives and preserve the role's opacity when changing its color. Use the shared opacity tokens for state treatments. In controls that distinguish several states, check each affected state on the surface where it appears.

## Typography

In Storybook, open Tools → Fonts, select a family and cut. Only the two-column layout (701 px and wider) shows a separator below the heading spanning the library and preview. Both columns have 24 px of top padding. They split the width equally through 1280 px and use a 1:2 ratio above 1280 px. The OpenType controls stay visible through Test Drive and update both upright and italic samples. Choose **Apply font** in the bottom panel. The drawer shows each role in Body M with its current family in the secondary line below, with a secondary Cancel action. Choosing a role expands or contracts the sheet to fit its settings while the footer stays in place. Keyboard selection and reduced motion skip this transition. Display controls Heading, Body includes a separate Label weight, and Accent and Mono each use one weight. The editor lists weights with trailing Select controls and keeps sliders for variable weights. It starts with the closest available weights and the preview’s OpenType choices. Back discards the draft and returns to the role list. Editing an assigned cut restores saved weights and features unless the preview’s OpenType selection changed, in which case the new selection takes precedence. Guests use **Apply to** to save a browser-local override in IndexedDB. Signed-in publishers use **Publish to** to share the selected role’s font files, weights and OpenType settings across Blank and Storybook. Shared assignments take precedence for publishers and serve as defaults for guests. A success toast confirms the font and role. Cancel or dismiss the drawer to discard the draft. Each role keeps its assigned font until another assignment replaces it.

Verify with `node scripts/check-font-assignments.mjs` against local Storybook. Check Display and Body independently with different OpenType selections. For Mono, inspect `--blank-font-family-mono` since no component currently uses it.

Connect each project's manually supplied fonts to the Blank typography roles. Use Heading for titles, Body for reading and interface text, and Label where the component calls for it. Apply each text style as a set of font family, size, line height, weight, and tracking. Use the style's emphasis weight where needed. In Markdown, map H1–H4 to Heading L–XS in order.

Use the shared link treatment in [base.css](../src/styles/base.css), including the 0.5 px underline, 0.25 em offset, and pressed opacity. The shared thickness and offset apply across links, including links with component-specific decoration. Apply Accent with the shared `blank-text-accent` class in [base.css](../src/styles/base.css). It applies the Accent typography tokens and uppercase transformation together. Set the text color in the consuming component. Use pretty wrapping by default and preserve deliberate no-wrap, preformatted, and component-specific wrapping behavior.

## Spacing and sizing

Use the shared `--blank-spacing-*` scale for padding, gaps, and margins. Choose a supported component size for the context and keep its typography, icon size, and insets together. Keep screen insets, content widths, grid tracks, and breakpoints with the layout that owns them.

## Surfaces, corners, and elevation

Use Page for the screen canvas, Panel for modal shells and anchored action bars, Floating for menus, tooltips, and toasts, and Scrim for modal dimming. Panel uses Base White in Light and Neutral 950 in Dark. Use Island for filled groups on pages and inside panels.

Use the shared radius, stroke, and elevation tokens where the treatment calls for them. For rounded elements, use `corner-shape: superellipse(var(--blank-corner-smoothing))` and retain `border-radius` for sizing and browser fallback. Follow the component specification for its edge and elevation treatment.

Anchor a decorative [Separator](components/Separator.md) to a container’s top or bottom edge when the line belongs to that edge. Place it last in the positioned container so the half-pixel line takes no space in the layout.

## Icons

Use Blank's built-in [Icon component](components/Icon.md). Start with 24 × 24 px for interface icons, 16 × 16 px alongside Body S, and 48 × 48 px for illustrative icons. Use the documented size when a component has its own sizing rule. Stroke Icon, both Spinner shapes, and the empty Checkbox and Radio edges share `--blank-interface-stroke`. It defaults to `--blank-stroke-l` at 1.75 px. Override `--blank-interface-stroke` on the project theme to change all four together. Icon and Spinner scale the stroke from the 24 × 24 viewBox. Checkbox and Radio use the same value as a CSS edge width.

Give icon-only actions an accessible name. Hide decorative glyphs from assistive technology.

## Keyboard focus

Show keyboard focus visibly with `:focus-visible` and a change to the control itself, such as its fill. Keep the focus treatment visible on devices without hover and in both color modes. Use the hover treatment for keyboard focus on other Blank controls without a separate outline or ring. Input is the exception. Its native field uses a focus fill and an inset edge, with a system outline in forced colors.

## Component styling

Compose existing components and supported variants first. Use the shared tokens for custom markup. In each component specification, document the token assignments that explain its appearance or behavior. Identify the part, variant, state, and mode where relevant, and link to the owning implementation. Follow [Verification](verification.md) when changing a shared value or assignment.

## Shared web assets and styles

Load the same self-hosted Inter in Blank's frontend and Storybook. Keep Inter as the first fallback for every assigned family, including Body’s separate Label face. Preload the variable font from `public/fonts/` and use a system sans-serif fallback while it loads. Keep declarations in [fonts.css](../src/styles/fonts.css), font licenses alongside the fonts, and the [Square Flags license](../public/LICENSE.square-flags.md) in the public tree. Put shared global element styles in [base.css](../src/styles/base.css).

Keep the component, styles, and demos together in `src/components/`. Prefer native HTML semantics and keyboard behavior when they fit. Use shared component code (`src/components/shared/`) for behavior and styles imported by multiple components, including Button, GhostButton, and Select sizing.

Use native CSS for corner shapes and fall back to standard rounding. Tooltip's SVG masks render the pointer artwork.

For Input and Select, the inline vertical grabber is imported at build time from the [public stroke icon](../public/icons/stroke/chevron-grabber-vertical.svg). Keep the public and inline glyphs on that single source so the embedded glyph is available on first paint.

## Pointer and motion

Place component hover styles inside `@media (hover: hover)`. Keep press and keyboard focus feedback available independently of hover. The universal selector in `base.css` disables the native tap highlight on every element, including form controls. Interactive surfaces supply their own immediate press feedback. Scope text selection restrictions to the interactive surface so nearby text remains copyable. Use `blank-touch-target` when a compact control needs a `--blank-spacing-48` coarse-pointer target without changing its visible bounds.

Keep reversible transitions short and interruptible. Transition explicit properties and prefer transforms and opacity for motion and fades. Read geometry before writing visual styles during frame-driven gestures. Apply `will-change` only when profiling shows a benefit and release it after the interaction. Remove spatial motion under reduced motion.

Slider, Segments, and Toggle share [horizontal intent handling](../src/components/shared/use-horizontal-drag.ts). Use `pan-y pinch-zoom` so a vertical first movement can scroll the page. Claim a drag after 4 px of dominant horizontal movement and retain it through vertical drift. A local non-passive `touchmove` listener prevents scrolling only after the control claims the drag. The browser decides allowed gestures at touch-down, so changing `touch-action` later cannot replace this listener. In Segments, the button owns hit testing for decorative descendants.

## Anchored panels

[Menu](components/Menu.md) and [Tooltip](components/Tooltip.md) share the [floating panel transition](../src/components/shared/floating-panel.css). Keep the trigger rectangle stable during its press feedback. On pointer open, the panel starts offset toward the anchor by `--blank-spacing-10` and scales from 90% over 160 ms. Dismissal fades in place over 60 ms with linear easing. Keyboard opening and Escape are immediate. Reduced motion uses opacity without spatial movement.

## Palette and elevation maintenance

Shared OKLCH lightness targets make the same numbered step comparable across chromatic families. Keep the exact base at the closest target and taper neighboring lightnesses toward the scale endpoints. Each unmarked scale opens its editor from any shade and has a single keyboard focus stop. Keep established scale names and aliases stable because Themes resolves assignments through them. Serialize approved colors as CSS `oklch()` with enough precision to preserve their 8-bit sRGB exports on round-trip.

Static content and Static background remain independently editable. Themes stores changed assignments by mode, referencing the primitive so later palette changes flow through. Preserve role opacity when replacing a primitive. Neutral Focus is an opaque Background role independent of the surrounding surface. The two Island assignments remain independently editable so filled regions can be distinguished on either canvas.

Shared elevation uses shallower vertical offsets than the Figma reference so the shadow remains visible above bottom-pinned surfaces. XXL widens the blur at the same offsets as XL. Use the shared elevation tokens and follow the component specification for local exceptions.

[Blank repository on GitHub](https://github.com/cherenkevich/blank)

## Component radii

Use the numeric `--blank-size-*` scale for the nominal surface size. Local size names stay relative to each family. Badge M is 28 px and Button M is 48 px. Use the width for fixed Image frames and the single-line size for growing controls. Radio stays circular. Bookmark and Icon actions have transparent targets. These three components are excluded from Radii. Full-width Image uses the 48 px Auto cap.

The Corner smoothing slider in Tools → Radii previews the project-wide `--blank-corner-smoothing` coefficient from 1 (round) to 2 (squircle) in 0.01 steps. The bundled default is 1.25. Publish applies it to surfaces using the shared superellipse in both modes. Browsers without corner-shape support use the radius alone. Radio remains circular.

Tools → Radii controls each family across both color modes. At 100%, Auto uses one quarter of the size rounded up to the next multiple of 2 px, capped at 12 px. Auto radius scales that result from 0% (square) to 200% in 1% steps, independently of smoothing. Older sheets default to 100% and retain individual None overrides until switched. Full uses the full radius at every size. The [shared rule](../src/styles/base.css) resolves Auto on the surface using `--blank-shape-size`. An initial family variable selects that fallback. Subtract the inset for the Segments highlight and Toggle thumb. Avatars and ButtonGroup follow their children. Auto stops growing at 48 px. Check Island and all three dark Snackbar previews against the 48 and 56 px samples. Each should measure 12 px at 100% and 6.24 px at 52%.

Verify Auto and Full on the [Radii page](../src/tools/radii/Radii.stories.tsx). Try each displayed size. Changing Segments must also update every Auto/Full selector. Scroll to the last row and check that Auto radius and Corner smoothing stay stacked above Reset and Apply. All four controls use size S (40 px) and follow their respective family settings. Switching modes should smoothly round or straighten the preview corners over 200 ms, including when reversing mid-transition. With reduced motion or outside this tool, radius changes are immediate. Type into each Input, switch Segments and Tabs, drag Slider and Toggle, and select a horizontal Menu action. Preview interactions must preserve the draft. Check square Auto corners at 0% and double radii at 200%, limited by half the shorter side. Full should remain unchanged. At 100% in Auto, check Badge M at 8 px, Button M at 12 px and Date at 10 px. Verify Full on the same samples. Reset discards the draft. After local Publish, reload the component story and check both color modes.
