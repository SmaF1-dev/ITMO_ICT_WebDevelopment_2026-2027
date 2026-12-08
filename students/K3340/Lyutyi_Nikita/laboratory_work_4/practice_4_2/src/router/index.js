import { createRouter, createWebHistory } from 'vue-router'
import Hello from '../components/Hello.vue'
import Warriors from '../views/Warriors.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/hi' },
    { path: '/hi', component: Hello },
    { path: '/warriors', component: Warriors },
  ],
})
