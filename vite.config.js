import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' garante que os assets carreguem corretamente no GitHub Pages
// (project pages servem a partir de /<repo>/). Combinado com HashRouter,
// evita 404 ao recarregar rotas como /admin.
export default defineConfig({
  plugins: [react()],
  base: './',
})
