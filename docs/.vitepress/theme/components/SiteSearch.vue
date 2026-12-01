<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vitepress';
import { api, categoryLabel, dateLabel } from './cms-client';

const QUICK_PAGES = [
  { id: 'quick-journal', title: '全部文章', excerpt: '按分类或标签浏览所有文章、题解与日常记录', href: '/journal.html', badge: '归档', keywords: '文章 题解 日常 归档 journal 全部' },
  { id: 'quick-cf', title: 'Codeforces · qiushan233', excerpt: 'Rating 变化曲线、比赛记录与通过题目检索', href: '/codeforces.html', badge: 'OJ', keywords: 'codeforces cf qiushan233 rating 比赛 题目 算法' },
  { id: 'quick-luogu', title: '洛谷 · Naiyael', excerpt: '洛谷各难度通过题目与刷题统计', href: '/luogu.html', badge: 'OJ', keywords: 'luogu 洛谷 刷题 题库 ac' },
  { id: 'quick-categories', title: '文章分类', excerpt: '按文章、题解、日常等分类浏览内容', href: '/categories.html', badge: '索引', keywords: '分类 categories 目录' },
  { id: 'quick-tags', title: '热门标签', excerpt: '按标签查看图论、动态规划等专题', href: '/tags.html', badge: '索引', keywords: '标签 tags 云' },
  { id: 'quick-about', title: '关于我', excerpt: 'Naiyael 的个人介绍与常用链接', href: '/about.html', badge: '页面', keywords: '关于 about naiyael 介绍 acmer' },
];

const router = useRouter();
const wrapRef = ref(null);
const inputRef = ref(null);
const listRef = ref(null);
const isOpen = ref(false);
const query = ref('');
const loading = ref(false);
const error = ref('');
const results = ref([]);
const totalMatches = ref(0);
const recentPosts = ref([]);
const activeIndex = ref(0);
const isMac = ref(false);

let debounceTimer = null;
let activeController = null;
let recentLoaded = false;

const postLink = (post) => (post.pageKey ? `/${post.pageKey}.html` : `/post.html?id=${post.id}`);

function toSearchItem(post) {
  return {
    id: post.id,
    title: post.title,
    excerpt: post.excerpt || '',
    href: postLink(post),
    badge: categoryLabel(post.category),
    pinned: !!post.pinned,
    tags: Array.isArray(post.tags) ? post.tags.slice(0, 3) : [],
    date: dateLabel(post.publishedAt || post.updatedAt),
    isPost: true,
  };
}

const trimmedQuery = computed(() => query.value.trim());

const displayItems = computed(() => {
  const q = trimmedQuery.value.toLowerCase();
  if (!q) {
    const recent = recentPosts.value.slice(0, 5).map(toSearchItem);
    const seen = new Set(recent.map((i) => i.href));
    const quick = QUICK_PAGES.filter((p) => !seen.has(p.href));
    return [...recent, ...quick];
  }
  const postItems = results.value.map(toSearchItem);
  const seen = new Set(postItems.map((i) => i.href));
  const quickMatches = QUICK_PAGES.filter(
    (p) => !seen.has(p.href) && `${p.title} ${p.excerpt} ${p.keywords}`.toLowerCase().includes(q)
  );
  return [...postItems, ...quickMatches];
});

const hasRecentSection = computed(() => !trimmedQuery.value && recentPosts.value.length > 0);
const recentCount = computed(() => Math.min(5, recentPosts.value.length));

function highlightParts(text, q) {
  const str = String(text || '');
  const needle = String(q || '').trim();
  if (!needle || !str) return [{ text: str, match: false }];
  const lower = str.toLowerCase();
  const target = needle.toLowerCase();
  const parts = [];
  let start = 0;
  let idx = lower.indexOf(target, start);
  while (idx !== -1) {
    if (idx > start) parts.push({ text: str.slice(start, idx), match: false });
    parts.push({ text: str.slice(idx, idx + needle.length), match: true });
    start = idx + needle.length;
    idx = lower.indexOf(target, start);
  }
  if (start < str.length) parts.push({ text: str.slice(start), match: false });
  return parts.length ? parts : [{ text: str, match: false }];
}

async function ensureRecent() {
  if (recentLoaded) return;
  try {
    const data = await api('/api/posts?page=1');
    recentPosts.value = Array.isArray(data.posts) ? data.posts : [];
    recentLoaded = true;
  } catch {
    // Keep static quick links available even if offline.
  }
}

async function runSearch(term) {
  activeController?.abort();
  const q = term.trim();
  if (!q) {
    results.value = [];
    totalMatches.value = 0;
    error.value = '';
    loading.value = false;
    return;
  }
  const controller = new AbortController();
  activeController = controller;
  loading.value = true;
  error.value = '';
  try {
    const data = await api('/api/posts?q=' + encodeURIComponent(q), { signal: controller.signal });
    if (activeController !== controller) return;
    results.value = Array.isArray(data.posts) ? data.posts : [];
    totalMatches.value = Number(data.total) || results.value.length;
    activeIndex.value = 0;
  } catch (e) {
    if (e?.name === 'AbortError') return;
    if (activeController === controller) {
      error.value = e?.message || '搜索失败，请稍后重试';
      results.value = [];
      totalMatches.value = 0;
    }
  } finally {
    if (activeController === controller) loading.value = false;
  }
}

watch(query, (val) => {
  clearTimeout(debounceTimer);
  activeIndex.value = 0;
  if (!val.trim()) {
    activeController?.abort();
    results.value = [];
    totalMatches.value = 0;
    error.value = '';
    loading.value = false;
    return;
  }
  loading.value = true;
  debounceTimer = setTimeout(() => runSearch(val), 150);
});

watch(displayItems, (items) => {
  if (activeIndex.value >= items.length) activeIndex.value = Math.max(0, items.length - 1);
});

function open() {
  if (isOpen.value) {
    nextTick(() => inputRef.value?.focus());
    return;
  }
  isOpen.value = true;
  activeIndex.value = 0;
  document.documentElement.classList.add('site-search-open');
  document.documentElement.classList.remove('folio-nav-hidden');
  ensureRecent();
  nextTick(() => {
    setTimeout(() => {
      inputRef.value?.focus();
      if (query.value) inputRef.value?.select();
    }, 60);
  });
}

function close() {
  if (!isOpen.value) return;
  isOpen.value = false;
  clearTimeout(debounceTimer);
  activeController?.abort();
  document.documentElement.classList.remove('site-search-open');
  inputRef.value?.blur();
}

function toggle() {
  if (isOpen.value) close();
  else open();
}

function onIconClick() {
  if (!isOpen.value) open();
  else inputRef.value?.focus();
}

function go(item) {
  if (!item?.href) return;
  const target = item.href;
  close();
  router.go(target);
}

function scrollActiveIntoView() {
  nextTick(() => {
    const el = listRef.value?.querySelector('[data-search-active="true"]');
    el?.scrollIntoView({ block: 'nearest' });
  });
}

function onKeydown(e) {
  const len = displayItems.value.length;
  if (e.key === 'Escape') {
    e.preventDefault();
    if (query.value) {
      query.value = '';
    } else {
      close();
    }
    return;
  }
  if (!len) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    activeIndex.value = (activeIndex.value + 1) % len;
    scrollActiveIntoView();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    activeIndex.value = (activeIndex.value - 1 + len) % len;
    scrollActiveIntoView();
  } else if (e.key === 'Enter') {
    const current = displayItems.value[activeIndex.value];
    if (current) {
      e.preventDefault();
      go(current);
    }
  }
}

function isEditableTarget(el) {
  if (!el || el.nodeType !== 1) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

function onGlobalKeydown(e) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    toggle();
    return;
  }
  if (!isOpen.value && e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
    if (isEditableTarget(e.target) || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    open();
  }
}

function onOutsideClick(e) {
  if (isOpen.value && wrapRef.value && !wrapRef.value.contains(e.target)) {
    close();
  }
}

onMounted(() => {
  isMac.value = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  window.addEventListener('keydown', onGlobalKeydown);
  document.addEventListener('mousedown', onOutsideClick);
});

onUnmounted(() => {
  clearTimeout(debounceTimer);
  activeController?.abort();
  document.documentElement.classList.remove('site-search-open');
  window.removeEventListener('keydown', onGlobalKeydown);
  document.removeEventListener('mousedown', onOutsideClick);
});
</script>

<template>
<div ref="wrapRef" class="site-search-wrap" :class="{ 'is-open': isOpen }" @keydown="onKeydown">
  <div class="site-search-shell">
    <button
      type="button"
      class="site-search-icon-btn"
      @click="onIconClick"
      :aria-label="isOpen ? '聚焦搜索框' : '展开搜索'"
      :aria-expanded="isOpen"
      aria-controls="site-search-panel"
      :title="`搜索文章与页面 (${isMac ? '⌘K' : 'Ctrl+K'})`"
    >
      <span v-if="isOpen && loading" class="site-search-spinner" aria-hidden="true"></span>
      <svg v-else class="site-search-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="7.25" cy="7.25" r="4.75"/>
        <path d="m13.5 13.5-2.8-2.8"/>
      </svg>
    </button>

    <input
      ref="inputRef"
      v-model="query"
      type="search"
      class="site-search-input"
      placeholder="搜索文章、标签或页面…"
      aria-label="搜索关键词"
      :tabindex="isOpen ? 0 : -1"
      autocomplete="off"
      spellcheck="false"
    />

    <button
      v-if="isOpen && query"
      type="button"
      class="site-search-clear"
      @click="query = ''; inputRef?.focus()"
      aria-label="清除关键词"
      title="清除"
    >
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/></svg>
    </button>

    <button
      v-if="isOpen"
      type="button"
      class="site-search-esc"
      @click="close"
      aria-label="收起搜索"
      title="收起 (ESC)"
    >ESC</button>
  </div>

  <div
    v-if="isOpen"
    id="site-search-panel"
    class="site-search-dropdown"
    role="region"
    aria-label="搜索结果"
  >
    <div ref="listRef" class="site-search-body">
      <p v-if="error" class="site-search-state is-error" role="alert">{{ error }}</p>
      <div v-else-if="loading && trimmedQuery && !displayItems.length" class="site-search-skeletons" role="status" aria-label="正在搜索">
        <div class="site-search-skeleton-row" v-for="n in 3" :key="n">
          <span class="skeleton-bar" style="width: 48%; height: 14px;"></span>
          <span class="skeleton-bar" style="width: 82%; height: 11px; margin-top: 7px;"></span>
        </div>
      </div>
      <div v-else-if="!displayItems.length && trimmedQuery" class="site-search-empty">
        <p>没有找到与「<strong>{{ trimmedQuery }}</strong>」相关的内容</p>
        <span>试试搜索 Tarjan、最小生成树、Cloudflare 或洛谷</span>
      </div>
      <ul v-else class="site-search-list" role="listbox" aria-label="搜索结果列表">
        <template v-for="(item, idx) in displayItems" :key="item.id">
          <li v-if="hasRecentSection && idx === 0" class="site-search-group" role="presentation">最近更新</li>
          <li v-if="hasRecentSection && idx === recentCount" class="site-search-group" role="presentation">快速直达</li>
          <li v-if="!hasRecentSection && !trimmedQuery && idx === 0" class="site-search-group" role="presentation">快速直达</li>
          <li v-if="trimmedQuery && idx === 0" class="site-search-group" role="presentation">匹配结果 · {{ Math.max(totalMatches, displayItems.length) }}</li>
          <li role="option" :aria-selected="activeIndex === idx">
            <a
              :href="item.href"
              class="site-search-item"
              :class="{ 'is-active': activeIndex === idx }"
              :data-search-active="activeIndex === idx ? 'true' : undefined"
              @mouseenter="activeIndex = idx"
              @click.prevent="go(item)"
            >
              <div class="site-search-item-main">
                <div class="site-search-item-top">
                  <strong class="site-search-item-title">
                    <template v-for="(part, pi) in highlightParts(item.title, trimmedQuery)" :key="pi">
                      <mark v-if="part.match">{{ part.text }}</mark>
                      <template v-else>{{ part.text }}</template>
                    </template>
                  </strong>
                  <span class="site-search-badge" :class="{ 'is-quick': !item.isPost }">{{ item.badge }}</span>
                </div>
                <p v-if="item.excerpt" class="site-search-item-excerpt">
                  <template v-for="(part, pi) in highlightParts(item.excerpt, trimmedQuery)" :key="pi">
                    <mark v-if="part.match">{{ part.text }}</mark>
                    <template v-else>{{ part.text }}</template>
                  </template>
                </p>
              </div>
            </a>
          </li>
        </template>
      </ul>
    </div>
  </div>
</div>
</template>
