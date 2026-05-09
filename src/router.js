import { createRouter, createWebHistory } from 'vue-router'
import Home from './views/Home.vue'
import Encode from './views/Encode.vue'
import Walk from './views/Walk.vue'
import Review from './views/Review.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/encode/:id?', component: Encode },
  { path: '/walk/:id', component: Walk },
  { path: '/review', component: Review },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
