// Root documents use a parent-relative path for links, but sidebar titles need named groups.
export const documentationTitle = (path: string) => 'Blank/Documentation/' + path.replace(/^\.\.\//, '')
export const documentationExport = 'Page'
export const documentationSources = 'documentation-sources'
