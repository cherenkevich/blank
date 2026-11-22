# Notification

## Usage contract

Use Notification for in-place updates that give the user something to act on.
Provide a title, description, and one or more actions. Choose a tone from
`neutral` (default), `warning`, `critical`, and `positive`. Convey the meaning
in the copy so it can be understood independently of color. The parent
controls placement, dismissal, and announcements for updates that arrive live.

[React API](../../src/components/Notification/Notification.tsx) ·
[Storybook examples](../../src/components/Notification/Notification.stories.tsx)

## Design and verification

Notification composes a vertical, relaxed Snackbar. The leading icon uses
Content Tertiary for Neutral and the Warning, Danger, and Positive primary
content tokens for their respective tones. The card inherits the Snackbar surface on Island Page.

| Tone | Leading icon |
| --- | --- |
| Neutral | Information circle |
| Warning | Exclamation triangle |
| Critical | Exclamation triangle |
| Positive | Check circle |

The text and actions use the standard Snackbar styles. The demo
uses the standard Page layer, which is white in Light mode.

In Storybook, check that all four cards show an icon, a title, a description,
and an action in both themes. Dismiss a card, then restore the examples.
