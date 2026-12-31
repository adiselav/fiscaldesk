import HomeView from './views/HomeView.vue'
import AboutView from './views/AboutView.vue'
import NotFoundView from './views/NotFoundView.vue'

export const routes = [
  { path: '/', component: HomeView },
  { path: '/despre', component: AboutView },
  { path: '/:pathMatch(.*)*', component: NotFoundView },
]
