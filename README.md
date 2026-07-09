# sabotage

Nuxt 3 application for the Sabotage frontend.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support

Nuxt generates project types in `.nuxt/`. Run `npm install` or `npm run postinstall` before opening the project in an editor so TypeScript can resolve Nuxt aliases and auto-imports.

## Customize configuration

See [Nuxt Configuration Reference](https://nuxt.com/docs/3.x/api/nuxt-config).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

The `/api/**` route is proxied by Nuxt to `http://192.168.0.107:5522/**` (see `nuxt.config.ts`).

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Type-Check Only

```sh
npm run type-check
```
