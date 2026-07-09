export default defineNuxtConfig({
  app: {
    head: {
      title: 'ПМВ Саботаж',
      htmlAttrs: {
        lang: 'ru',
      },
    },
  },
  compatibilityDate: '2026-07-09',
  srcDir: 'src/',
  devtools: { enabled: true },
  css: ['~/assets/main.css'],
  typescript: {
    strict: true,
    typeCheck: true,
    tsConfig: {
      compilerOptions: {
        noUncheckedIndexedAccess: true,
      },
    },
  },
  vite: {
    server: {
      // Запросы фронта на /api/* проксируются на стенд «Саботаж» (обход CORS в dev)
      proxy: {
        '/api': {
          target: 'http://192.168.0.107:5522',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  },
})
