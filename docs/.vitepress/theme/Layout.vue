<script setup>
import { watch, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vitepress';
import Teek from 'vitepress-theme-teek';
import PublishedPosts from './components/PublishedPosts.vue';
import ContentStats from './components/ContentStats.vue';
import OjStatsCard from './components/OjStatsCard.vue';
import PersonalStackCard from './components/PersonalStackCard.vue';
import SiteSearch from './components/SiteSearch.vue';
import VideoBackground from './components/VideoBackground.vue';

const route = useRoute();
let lastY = 0;
let scrollFrame = 0;

function isAdminRoute() {
  return typeof window !== 'undefined' && /^\/admin(\.html)?$/.test(window.location.pathname);
}

function showNav() {
  document.documentElement.classList.remove('folio-nav-hidden');
}

function updateNavOnScroll() {
  scrollFrame = 0;
  if (typeof window === 'undefined') return;
  const html = document.documentElement;
  const y = Math.max(0, window.scrollY || 0);
  html.classList.toggle('folio-nav-scrolled', y > 24);
  if (isAdminRoute() || html.classList.contains('site-search-open')) {
    html.classList.remove('folio-nav-hidden');
    lastY = y;
    return;
  }
  if (y <= 24) {
    html.classList.remove('folio-nav-hidden');
  } else if (y > 44 && y > lastY + 2) {
    html.classList.add('folio-nav-hidden');
  } else if (y < lastY - 4) {
    html.classList.remove('folio-nav-hidden');
  }
  lastY = y;
}

function onScroll() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateNavOnScroll);
}

function onMouseMove(e) {
  if (e.clientY <= 34) showNav();
}

function onFocusIn(e) {
  if (e.target?.closest?.('.VPNavBar')) showNav();
}

watch(
  () => route.path,
  () => {
    lastY = 0;
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('folio-nav-hidden', 'folio-nav-scrolled');
    }
  }
);

onMounted(() => {
  lastY = window.scrollY || 0;
  updateNavOnScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('mousemove', onMouseMove, { passive: true });
  document.addEventListener('focusin', onFocusIn);
});

onUnmounted(() => {
  cancelAnimationFrame(scrollFrame);
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('mousemove', onMouseMove);
  document.removeEventListener('focusin', onFocusIn);
  document.documentElement.classList.remove('folio-nav-hidden', 'folio-nav-scrolled');
});
</script>
<template>
  <Teek.Layout>
    <template #layout-top><VideoBackground /></template>
    <template #teek-home-before><h1 class="cms-sr-only">Naiyael 的个人主页</h1></template>
    <template #nav-bar-content-after><SiteSearch /></template>
    <template #teek-home-post-before><PublishedPosts home /></template>
    <template #teek-home-card-my-after>
      <ContentStats mode="summary" />
      <OjStatsCard />
      <PersonalStackCard />
    </template>
    <template #teek-home-card-category><ContentStats mode="categories" /></template>
    <template #teek-home-card-tag><ContentStats mode="tags" /></template>
  </Teek.Layout>
</template>
