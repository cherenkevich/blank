import type { StorybookConfig } from '@storybook/react-vite'

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  framework: '@storybook/react-vite',
  previewHead: head => `${head}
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
