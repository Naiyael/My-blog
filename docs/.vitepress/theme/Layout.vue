<script setup>
import Teek from 'vitepress-theme-teek';
import PublishedPosts from './components/PublishedPosts.vue';
import ContentStats from './components/ContentStats.vue';
import OjStatsCard from './components/OjStatsCard.vue';
import PersonalStackCard from './components/PersonalStackCard.vue';
import SiteNavigation from './components/SiteNavigation.vue';
import SiteSearch from './components/SiteSearch.vue';
import VideoBackground from './components/VideoBackground.vue';
</script>
<template>
  <Teek.Layout>
    <template #layout-top><VideoBackground /></template>
    <template #teek-home-before><h1 class="cms-sr-only">Naiyael 的个人主页</h1></template>
    <template #nav-bar-content-before><SiteSearch /></template>
    <template #nav-bar-content-after><SiteNavigation /></template>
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
