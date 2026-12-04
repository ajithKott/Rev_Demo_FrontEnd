import { createRouter, createWebHistory } from 'vue-router'
import ConfigurationHub from '../views/ConfigurationHub.vue';
import AuctionMappingView from '../views/AuctionMappingView.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'hub',
      component: ConfigurationHub,
    },
    {
      path: '/mapping',
      name: 'mapping',
      component: AuctionMappingView,
    },
  ],
});

export default router
