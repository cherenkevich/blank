import type { StorybookConfig } from '@storybook/react-vite'

// Keep bookmarks working after the Section Header story was renamed.
const legacyStoryRedirect = `<script>
  (() => {
    const url = new URL(window.location.href)
    const previous = 'blank-components-list-subheading--variants'
    const current = 'blank-components-section-header--variants'
    if (url.searchParams.get('path') === '/story/' + previous) {
      url.searchParams.set('path', '/story/' + current)
    } else if (url.searchParams.get('id') === previous) {
      url.searchParams.set('id', current)
    } else {
      return
    }
    window.history.replaceState(window.history.state, '', url)
  })()
</script>`

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  framework: '@storybook/react-vite',
  managerHead: head => `${legacyStoryRedirect}${head}`,
  previewHead: head => `${head}
    ${legacyStoryRedirect}
    <style>
      body { font-family: var(--blank-font-family-body, Inter), system-ui, sans-serif; }
      .sb-preparing-story > .sb-loader { display: none; }
    </style>
    <link rel="preload" href="./fonts/InterVariable.woff2" as="font" type="font/woff2" crossorigin />`,
  staticDirs: [
    { from: '../public/icons', to: '/icons' },
    { from: '../public/fonts', to: '/fonts' },
    { from: '../public/licenses', to: '/licenses' },
  ],
}

export default config
