import { createRouter, createWebHashHistory, type RouteLocationNormalized } from 'vue-router'
import { isZoneUnlocked } from '@/utils/kingdomStorage'
import { getGameById } from '@/data/games'
import type { ZoneId } from '@/types/kingdom'

function requireZone(zoneId: ZoneId) {
  return () => {
    if (!isZoneUnlocked(zoneId)) {
      return { name: 'kingdom' }
    }
    return true
  }
}

function requireGameUnlocked(to: RouteLocationNormalized) {
  const game = getGameById(String(to.params.gameId ?? ''))
  // Unknown ids are handled by the page's not-found state.
  if (game && !isZoneUnlocked(game.zoneId)) {
    return { name: 'kingdom' }
  }
  return true
}

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior(_to, _from, savedPosition) {
    return savedPosition ?? { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/pages/HomePage.vue'),
    },
    {
      path: '/preview',
      name: 'preview',
      component: () => import('@/pages/PreviewPage.vue'),
    },
    {
      path: '/browser',
      name: 'browser',
      component: () => import('@/pages/BrowserPage.vue'),
    },
    {
      path: '/builder',
      name: 'builder',
      component: () => import('@/pages/BuilderPage.vue'),
    },
    {
      path: '/game',
      name: 'kingdom',
      component: () => import('@/pages/kingdom/KingdomPage.vue'),
    },
    {
      path: '/game/forest',
      name: 'forest',
      component: () => import('@/pages/kingdom/ForestPage.vue'),
      beforeEnter: requireZone('forest'),
    },
    {
      path: '/game/workshop',
      name: 'workshop',
      component: () => import('@/pages/kingdom/WorkshopPage.vue'),
      beforeEnter: requireZone('workshop'),
    },
    {
      path: '/game/typing',
      name: 'typing',
      component: () => import('@/pages/kingdom/TypingPage.vue'),
      beforeEnter: requireZone('typing'),
    },
    {
      path: '/game/bubble',
      name: 'bubble',
      component: () => import('@/pages/kingdom/BubblePage.vue'),
      beforeEnter: requireZone('bubble'),
    },
    {
      path: '/game/play/:gameId',
      name: 'game-play',
      component: () => import('@/pages/kingdom/GamePlayPage.vue'),
      beforeEnter: requireGameUnlocked,
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('@/pages/AboutPage.vue'),
    },
  ],
})

export default router
