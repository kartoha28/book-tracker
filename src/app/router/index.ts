import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'catalog',
    component: () => import('@/pages/catalog').then((m) => m.CatalogPage),
    meta: { title: 'Каталог книг — Book Tracker' },
  },
  {
    path: '/books/:id',
    name: 'book-details',
    component: () => import('@/pages/book-details').then((m) => m.BookDetailsPage),
    meta: { title: 'Деталі книги — Book Tracker' },
  },
  {
    path: '/library',
    name: 'library',
    component: () => import('@/pages/library').then((m) => m.LibraryPage),
    meta: { title: 'Моя бібліотека — Book Tracker' },
  },
  {
    path: '/notes',
    name: 'notes',
    component: () => import('@/pages/notes').then((m) => m.NotesPage),
    meta: { title: 'Читацькі нотатки — Book Tracker' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/not-found').then((m) => m.NotFoundPage),
    meta: { title: 'Сторінку не знайдено — Book Tracker' },
  },
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0 }
  },
})

router.afterEach((to) => {
  if (typeof to.meta.title === 'string') {
    document.title = to.meta.title
  }
})
