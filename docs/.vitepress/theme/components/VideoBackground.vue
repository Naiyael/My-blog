<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { useRoute } from 'vitepress';

const VIDEO_SRC = '/videos/mc-scene.mp4';
const POSTER_SRC = '/images/mc-scene-poster.jpg';

const route = useRoute();
const videoRef = ref(null);
const canMountVideo = ref(false);
const ready = ref(false);

const isReadingRoute = computed(() => /^\/post(\.html)?$/.test(route.path || ''));
const wantsPlayback = computed(() => canMountVideo.value && !isReadingRoute.value);

function checkEligibility() {
  if (typeof window === 'undefined') return false;
  const wide = window.innerWidth > 768;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection?.saveData === true;
  return wide && !reduced && !saveData;
}

function syncPlayback() {
  const el = videoRef.value;
  if (!el) return;
  if (!wantsPlayback.value || document.hidden) {
    if (!el.paused) el.pause();
    return;
  }
  const p = el.play();
  if (p && typeof p.catch === 'function') p.catch(() => {});
}

function onCanPlay() {
  ready.value = true;
  syncPlayback();
}

function onPlaying() {
  ready.value = true;
}

function onResize() {
  const eligible = checkEligibility();
  if (eligible !== canMountVideo.value) {
    canMountVideo.value = eligible;
    if (!eligible) {
      ready.value = false;
    } else {
      nextTick(syncPlayback);
    }
  }
}

function onVisibility() {
  syncPlayback();
}

let motionQuery;

watch([wantsPlayback, isReadingRoute], () => {
  nextTick(syncPlayback);
});

onMounted(() => {
  canMountVideo.value = checkEligibility();
  motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  motionQuery?.addEventListener?.('change', onResize);
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  nextTick(syncPlayback);
});

onUnmounted(() => {
  motionQuery?.removeEventListener?.('change', onResize);
  window.removeEventListener('resize', onResize);
  document.removeEventListener('visibilitychange', onVisibility);
});
</script>

<template>
  <div v-if="canMountVideo" class="folio-video-bg" aria-hidden="true">
    <video
      ref="videoRef"
      class="folio-video-el"
      :class="{ 'is-ready': ready }"
      :src="VIDEO_SRC"
      :poster="POSTER_SRC"
      autoplay
      muted
      loop
      playsinline
      preload="metadata"
      @canplay="onCanPlay"
      @playing="onPlaying"
    />
    <div class="folio-video-mask" />
  </div>
</template>
