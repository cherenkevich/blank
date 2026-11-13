import type { Meta, StoryObj } from '@storybook/react-vite'
import { Markdown } from './Markdown'

const meta = {
  title: 'Blank/Components/Markdown',
  component: Markdown,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof Markdown>

export default meta
type Story = StoryObj<typeof meta>

export const Variants: Story = {
  render: () => (
    <Markdown lang="en">
      <h1>
        The last tram to the river<br />
        and a walk along the empty embankment after the rain
      </h1>
      <p>
        On Saturday we hopped on a tram at random and rode it to the end of the line.
        Bakeries and pharmacies flashed past the window, then came the empty warehouses.
        Down by the river we found a blue kiosk with its shutters closed.
      </p>
      <p>
        The rain stopped ten minutes later. We got coffee and followed the water to the
        {' '}<a href="#old-bridge">old bridge by the boat repair shop</a>. On the way back,
        we found a tram stop that wasn’t on the map.
      </p>

      <h2 id="old-bridge">
        At the old bridge, you hear the tram<br />
        before its headlights come around the bend
      </h2>
      <p>
        We stopped at the railing and listened to the echo roll beneath the bridge.
      </p>

      <h3>
        What to bring on the walk<br />
        if it looks like it might rain again
      </h3>
      <ul>
        <li>A thermos and something to have with tea.</li>
        <li>
          A notebook.
          <ul>
            <li>Write down the name of the tram stop.</li>
            <li>Sketch the sign on the kiosk.</li>
          </ul>
        </li>
        <li>A bag for anything that gets wet.</li>
      </ul>

      <h4>
        How to get back to the tram<br />
        once it’s dark along the river
      </h4>
      <ol>
        <li>Cross the bridge and take the stairs down.</li>
        <li>Turn at the boat repair shop.</li>
        <li>Catch the tram by the brick wall.</li>
      </ol>

      <hr />

      <h5>
        A route file with the tram stops,<br />
        walking times, and a note about the weather
      </h5>
      <p>We saved the stops and walking times in <code>river-walk.txt</code>.</p>
      <pre tabIndex={0} aria-label="Route log"><code>{'stop = "Brick Wall"\nwalk_minutes = 43\nweather = "Cloudy, rain has stopped"'}</code></pre>
      <h6>
        A note in the margin about getting there early<br />
        and what to buy with coffee at the blue kiosk
      </h6>
      <p>Next time, get there earlier while the kiosk still has pastries.</p>
    </Markdown>
  ),
}
