import { createServer } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
})
try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx')
  const page = renderToString(createElement(App)).replace(/<link[^>]*>/g, '')
  const html = await readFile('dist/index.html', 'utf8')
  await writeFile(
    'dist/index.html',
    html.replace('<div id="root"></div>', '<div id="root">' + page + '</div>'),
  )
} finally {
  await vite.close()
}
