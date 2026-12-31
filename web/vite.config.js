import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const prefix = /^\/api(?=\/|\?|$)/

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      [prefix.source]: {
        target: 'http://localhost:3000',
        rewrite(path) {
          const rest = path.replace(prefix, '')
          return rest.startsWith('/') ? rest : '/' + rest
        },
      },
    },
  },
})
