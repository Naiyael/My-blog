<script setup>
import { watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vitepress';
import Teek from 'vitepress-theme-teek';
import PublishedPosts from './components/PublishedPosts.vue';
import ContentStats from './components/ContentStats.vue';
import OjStatsCard from './components/OjStatsCard.vue';
import PersonalStackCard from './components/PersonalStackCard.vue';
import SiteSearch from './components/SiteSearch.vue';
import VideoBackground from './components/VideoBackground.vue';

const route = useRoute();
const router = useRouter();
let lastY = 0;
let scrollFrame = 0;
let mikuLinkEl = null;

function isAdminRoute() {
  return typeof window !== 'undefined' && /^\/admin(\.html)?$/.test(window.location.pathname);
}

function showNav() {
  document.documentElement.classList.remove('folio-nav-hidden');
}

function onAboutLinkClick(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  router.go('/about.html');
}

function syncAboutCardLink() {
  if (typeof document === 'undefined') return;
  const card = document.querySelector('.tk-my.is-circle-bg');
  if (!card) return;
  if (card.querySelector('.folio-miku-about-link')) return;
  const link = document.createElement('a');
  link.className = 'folio-miku-about-link';
  link.href = '/about.html';
  link.setAttribute('aria-label', '关于我 — 查看 Naiyael 的个人介绍');
  const hint = document.createElement('span');
  hint.className = 'folio-miku-about-hint';
  hint.setAttribute('aria-hidden', 'true');
  hint.textContent = '关于我';
  link.appendChild(hint);
  link.addEventListener('click', onAboutLinkClick);
  card.appendChild(link);
  mikuLinkEl = link;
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
      nextTick(() => setTimeout(syncAboutCardLink, 0));
    }
  }
);

onMounted(() => {
  lastY = window.scrollY || 0;
  updateNavOnScroll();
  syncAboutCardLink();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('mousemove', onMouseMove, { passive: true });
  document.addEventListener('focusin', onFocusIn);
});

onUnmounted(() => {
  cancelAnimationFrame(scrollFrame);
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('mousemove', onMouseMove);
  document.removeEventListener('focusin', onFocusIn);
  mikuLinkEl?.removeEventListener('click', onAboutLinkClick);
  mikuLinkEl?.remove();
  mikuLinkEl = null;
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
      <OjStatsCard />
      <PersonalStackCard />
    </template>
    <template #teek-home-card-category><ContentStats mode="categories" /></template>
    <template #teek-home-card-tag><ContentStats mode="tags" /></template>
  </Teek.Layout>
</template>
