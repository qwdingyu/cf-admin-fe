# @usethink/cf-admin-fe

Vue 3 **admin foundation** for the Cloudflare product family (`cf-shop`, `cf-lottery`, future CF admin apps).

This package is the **frontend** counterpart to backend `@usethink/cf-core`:

| Layer | Package | Contents |
|---|---|---|
| Workers / infra | `@usethink/cf-core` | HTTP, crypto, media, secrets, … |
| Admin UI kit | **`@usethink/cf-admin-fe`** | Composables, shell components, admin CSS tokens |


## Why `cf-admin-fe` (not `cf-admin`)

This package is **frontend-only**. The `-fe` suffix makes that explicit next to backend `@usethink/cf-core`, so operators never confuse UI kit code with Worker/API infrastructure.

**Not** a business mid-tier: no orders, lottery draws, RBAC pages, or payment UIs.

## Install

```bash
# monorepo / sibling template (recommended during development)
npm install file:../cf-admin-fe

# or once published
npm install @usethink/cf-admin-fe
```

Peer: `vue` ^3.4.

## Quick start (new admin app)

```ts
// main.ts
import { createApp } from 'vue'
import App from './App.vue'
import '@usethink/cf-admin-fe/styles' // tokens + admin primitives

createApp(App).mount('#app')
```

```vue
<script setup lang="ts">
import {
  useTablePagination,
  useTableSelection,
  useConfirmDialog,
  useToast,
  useAdminBatchOperation,
} from '@usethink/cf-admin-fe'
import {
  AdminPagination,
  ConfirmDialog,
  ToastContainer,
  AdminModal,
} from '@usethink/cf-admin-fe/components'
</script>
```

Products may keep thin re-exports under `@/composables/*` so existing views do not mass-rewrite.

## Public surface

### Composables (`@usethink/cf-admin-fe` or `/composables`)

- `useTablePagination` — page/limit/total/offset
- `useTableSelection` — multi-select + shift range
- `useConfirmDialog` — confirm + optional checkboxes
- `useToast` / `MAX_TOASTS` — global toast queue
- `useAdminBatchOperation` — sequential batch with progress
- `writeClipboardText` / `copyText` — clipboard helpers

### Components (`@usethink/cf-admin-fe/components`)

- `AdminPagination`, `AdminModal`, `ConfirmDialog`, `ToastContainer`

Components use `$t(...)` for labels when `vue-i18n` is present; provide the usual keys (`pagination.*`, `confirm.*`, `adminModal.*`) in the host app.

### Styles

```ts
import '@usethink/cf-admin-fe/styles'
// or granular:
import '@usethink/cf-admin-fe/styles/tokens.css'
import '@usethink/cf-admin-fe/styles/admin-primitives.css'
```

## What stays in the product

- Domain admin **pages** (`views/admin/*`)
- Auth/session composables, API clients, ConfigField registries
- Product-only CSS beyond the shared primitives

## Develop

```bash
npm install
npm test
npm run type-check
```

## License

MIT
