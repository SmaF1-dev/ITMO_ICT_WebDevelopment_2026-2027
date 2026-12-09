import { createRouter, createWebHistory } from 'vue-router'
import { account, restoreAccount } from './auth.js'
import AuthView from './views/AuthView.vue'
import RequestsView from './views/RequestsView.vue'
import RequestView from './views/RequestView.vue'
import DirectoryView from './views/DirectoryView.vue'
import AdvertiserView from './views/AdvertiserView.vue'
import ServicesView from './views/ServicesView.vue'
import ServiceView from './views/ServiceView.vue'
import DocumentsView from './views/DocumentsView.vue'
import ReportsView from './views/ReportsView.vue'
import AccountView from './views/AccountView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/requests' },
    { path: '/login', name: 'login', component: AuthView, meta: { public: true } },
    { path: '/register', name: 'register', component: AuthView, meta: { public: true } },
    { path: '/requests', component: RequestsView },
    { path: '/requests/:id(\\d+)', component: RequestView },
    { path: '/advertisers', component: DirectoryView, props: { resource: 'advertisers' } },
    { path: '/advertisers/:id(\\d+)', component: AdvertiserView },
    { path: '/services', component: ServicesView },
    { path: '/services/:id(\\d+)', component: ServiceView },
    { path: '/materials', component: DirectoryView, props: { resource: 'materials' } },
    { path: '/employees', component: DirectoryView, props: { resource: 'employees' } },
    { path: '/documents', component: DocumentsView },
    { path: '/reports', component: ReportsView },
    { path: '/account', component: AccountView },
    { path: '/:pathMatch(.*)*', redirect: '/requests' },
  ],
})

router.beforeEach(async (to) => {
  await restoreAccount()
  if (!account.value && !to.meta.public) {
    return { name: 'login', query: { next: to.fullPath } }
  }
  if (account.value && to.meta.public) return '/requests'
})

export default router
