import type { StorybookConfig } from '@storybook/react-vite'
import { documentationIndexers, documentationPages } from './documentation.ts'
import { primitivesWorkspace } from '../src/tools/primitives/workspace.ts'

// Keep bookmarks working after stories move or change names.
const legacyStoryRedirect = `<script>
  (() => {
    const url = new URL(window.location.href)
    const aliases = new Map([
      ['blank-gui--gui', 'blank-documentation-components-md--page'],
      ['blank-welcome--default', 'welcome--welcome'],
      ['blank-primitivo--default', 'blank-tools-primitives--default'],
      ['blank-primitives--default', 'blank-tools-primitives--default'],
      ['blank-themes--default', 'blank-tools-themes--default'],
      ['blank-tool-primitives--default', 'blank-tools-primitives--default'],
      ['blank-tool-themes--default', 'blank-tools-themes--default'],
      ['blank-components-list-subheading--variants', 'blank-components-subheading--variants'],
      ['blank-components-page-header--variants', 'blank-components-heading--variants'],
      ['blank-components-section-header--variants', 'blank-components-subheading--variants'],
      ['blank-components-section-header--typography', 'blank-components-subheading--variants'],
      ['blank-documentation-components-pageheader-md--page', 'blank-documentation-components-heading-md--page'],
      ['blank-documentation-components-sectionheader-md--page', 'blank-documentation-components-subheading-md--page'],
      ['blank-components-indicator--variants', 'blank-components-badge--variants'],
      ['blank-components-suggest--variants', 'blank-components-input--variants'],
      ['blank-components-button-stack--variants', 'blank-components-button-group--variants'],
      ['blank-components-drawer--localized-confirmation', 'blank-components-drawer--variants'],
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
  stories: ['../src/**/*.stories.@(ts|tsx)', '../docs/**/*.md', '../README.md', '../DESIGN.md'],
  experimental_indexers: documentationIndexers,
  framework: '@storybook/react-vite',
  core: { disableTelemetry: true },
  typescript: { reactDocgen: false },
  features: { controls: false, actions: false, interactions: false },
  viteFinal: config => ({
    ...config,
    // Storybook cleans the output before copying static files in parallel with Vite.
    build: { ...config.build, emptyOutDir: false, copyPublicDir: false, reportCompressedSize: false },
    plugins: [...(config.plugins ?? []), primitivesWorkspace(), documentationPages()],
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
    ...(process.env.BLANK_SKIP_STORYBOOK_STATIC === '1' ? [] :
      ['icons', 'flags', 'payments', 'fonts'].map(directory => ({
        from: `../public/${directory}`,
        to: `/${directory}`,
      }))),
  ],
}

export default config
