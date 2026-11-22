import type { StorybookConfig } from '@storybook/react-vite'
import { primitivesWorkspace } from '../src/tools/primitives/workspace.ts'

// Keep bookmarks working after stories move or change names.
const legacyStoryRedirect = `<script>
  (() => {
    const url = new URL(window.location.href)
    const aliases = new Map([
      ['blank-welcome--default', 'welcome--welcome'],
      ['blank-primitivo--default', 'blank-tools-primitives--default'],
      ['blank-primitives--default', 'blank-tools-primitives--default'],
      ['blank-themes--default', 'blank-tools-themes--default'],
      ['blank-components-list-subheading--variants', 'blank-components-section-header--variants'],
      ['blank-components-indicator--variants', 'blank-components-badge--variants'],
      ['blank-components-suggest--variants', 'blank-components-input--variants'],
      ['blank-components-button-stack--variants', 'blank-components-button-group--variants'],
    ])
    const storyPath = url.searchParams.get('path')
    const pathAlias = storyPath?.startsWith('/story/') && aliases.get(storyPath.slice(7))
    const idAlias = aliases.get(url.searchParams.get('id'))
    if (pathAlias) {
      url.searchParams.set('path', '/story/' + pathAlias)
    } else if (idAlias) {
      url.searchParams.set('id', idAlias)
    } else {
      return
    }
    window.history.replaceState(window.history.state, '', url)
  })()
</script>`

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  framework: '@storybook/react-vite',
  features: { controls: false, actions: false, interactions: false },
  viteFinal: config => ({
    ...config,
    plugins: [...(config.plugins ?? []), primitivesWorkspace()],
  }),
  managerHead: head => `<link rel="modulepreload" href="./sb-manager/globals-runtime.js" />
    ${legacyStoryRedirect}${head}
    <style>
      [role="separator"][aria-label="Addon panel resize handle"][aria-orientation="horizontal"]:focus-visible::after {
        inline-size: 32px;
        block-size: 3px;
        margin-inline: auto;
        border-radius: 2px;
      }
    </style>`,
  previewHead: head => `${head}
    ${legacyStoryRedirect}
    <style>
      body { font-family: var(--blank-font-family-body, Inter), system-ui, sans-serif; }
      .sb-preparing-story > .sb-loader { display: none; }
    </style>
    <link rel="preload" href="./fonts/InterVariable.woff2" as="font" type="font/woff2" crossorigin />`,
  staticDirs: [
    { from: '../public/LICENSE.square-flags.md', to: '/LICENSE.square-flags.md' },
    { from: '../public/icons', to: '/icons' },
    { from: '../public/payment', to: '/payment' },
    { from: '../public/fonts', to: '/fonts' },
  ],
}

export default config
