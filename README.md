# Book Tracker (Team 3)

SPA-застосунок для пошуку книг, перегляду інформації про авторів, ведення власної бібліотеки зі статусами читання та особистих нотаток на основі **Open Library API**.

## Стек технологій

- **Vue 3.5+** (`<script setup lang="ts">`)
- **TypeScript** (`strict: true`)
- **Vite**
- **Vue Router** (lazy routes)
- **Pinia** + `pinia-plugin-persistedstate`
- **PrimeVue** (тема Aura) + **SCSS (BEM)**
- **VeeValidate + Zod**
- **ESLint + Steiger (FSD) + Husky**

## Запуск локально

```bash
npm install
npm run dev
```

## Перевірка перед PR

```bash
npm run lint
npm run type-check
npm run lint:fsd
npm run build
```
