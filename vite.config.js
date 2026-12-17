import { defineConfig } from 'vite'
import { api } from './api.js'
const mount = (server) => {
  server.middlewares.use('/api', api)
}
export default defineConfig({
  server: { port: 5179, strictPort: true },
  plugins: [{ name: 'account', configureServer: mount, configurePreviewServer: mount }],
})
