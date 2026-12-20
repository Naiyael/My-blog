<script setup>
import {ref,computed,onMounted,onUnmounted,watch} from 'vue';
import {useRouter} from 'vitepress';
import {api,categoryLabel,dateLabel} from './cms-client';
import {useContentStats} from './content-stats';
const props=defineProps({category:{type:String,default:''},home:{type:Boolean,default:false}});
const router=useRouter();
const feedRef=ref(null);
const posts=ref([]),total=ref(0),page=ref(1),loading=ref(true),error=ref(''),category=ref(props.category),tag=ref('');
const {state:taxonomy}=useContentStats();
const categoryOptions=computed(()=>[...new Set(['solution','daily',...(taxonomy.data?.categories||[]).map(c=>c.key),category.value].filter(key=>key&&key!=='article'&&categoryLabel(key)!=='文章'))]);
const postLink=post=>post.pageKey?`/${post.pageKey}.html`:`/post.html?id=${post.id}`;
let sequence=0,mounted=false,previousRouteHook,routeHook;
async function load(){const seq=++sequence;loading.value=true;error.value='';try{const params=new URLSearchParams({page:String(page.value),category:category.value,tag:tag.value});const d=await api('/api/posts?'+params);if(seq!==sequence)return;posts.value=d.posts;total.value=d.total;}catch(e){if(seq===sequence)error.value=e.message;}finally{if(seq===sequence)loading.value=false;}}
function readFilters(){if(props.home)return;const params=new URLSearchParams(window.location.search);category.value=props.category||(params.get('category')||'').slice(0,100);tag.value=params.get('tag')||'';page.value=1;}
function updateURL(){if(props.home)return;const url=new URL(window.location.href);if(category.value)url.searchParams.set('category',category.value);else url.searchParams.delete('category');if(tag.value)url.searchParams.set('tag',tag.value);else url.searchParams.delete('tag');window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);}
function chooseCategory(value){category.value=value;page.value=1;updateURL();}
function clearTag(){tag.value='';page.value=1;updateURL();}
function onEmptyReset(event){if(props.category)return;event.preventDefault();category.value='';tag.value='';page.value=1;updateURL();}
function goPage(next){
  const maxPage=Math.max(1,Math.ceil(total.value/12));
  const clamped=Math.min(maxPage,Math.max(1,next));
  if(clamped===page.value)return;
  page.value=clamped;
  if(!props.home&&feedRef.value){
    const reduced=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    feedRef.value.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});
  }
}
watch([page,category,tag],()=>{if(mounted)load();});
onMounted(()=>{readFilters();mounted=true;load();previousRouteHook=router.onAfterRouteChange;routeHook=async(to)=>{await previousRouteHook?.(to);if(mounted){readFilters();load();}};router.onAfterRouteChange=routeHook;});
onUnmounted(()=>{mounted=false;sequence++;if(router.onAfterRouteChange===routeHook)router.onAfterRouteChange=previousRouteHook;});
</script>
<template>
<section ref="feedRef" class="journal-feed" :class="{'journal-archive':!home}" v-if="!home||posts.length||loading||error">
  <header v-if="!home" class="journal-archive-heading"><div><a class="reading-back" href="/"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 8h-9M7.5 4l-4 4 4 4"/></svg><span>返回首页</span></a><h1>{{props.category?categoryLabel(props.category):'文章'}}</h1></div><span v-if="!loading">{{total}} 篇记录</span></header>
  <header v-if="home" class="journal-home-heading"><div><h2>我的记录 <small>{{total}}</small></h2></div><a class="journal-home-all" href="/journal.html">全部内容</a></header>
  <div v-if="!home&&!props.category" class="journal-filter" role="group" aria-label="按分类筛选"><button type="button" :class="{active:!category}" :aria-pressed="!category" @click="chooseCategory('')">全部</button><button v-for="key in categoryOptions" :key="key" type="button" :class="{active:category===key}" :aria-pressed="category===key" @click="chooseCategory(key)">{{categoryLabel(key)}}</button></div>
  <p v-if="tag&&!home" class="journal-selected-tag">标签：<strong>{{tag}}</strong><button type="button" class="ui-clear-tag" @click="clearTag" aria-label="清除标签筛选"><span>清除</span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/></svg></button></p>
  <div class="journal-items journal-skeleton-grid" v-if="loading" role="status" aria-label="正在加载文章列表"><div class="journal-card journal-skeleton-card" v-for="n in (home?4:4)" :key="n"><div><div class="journal-skeleton-meta"><span class="skeleton-bar w-12 h-5"></span><span class="skeleton-bar w-20 h-4"></span></div><span class="skeleton-bar w-3/4 h-6 mt-4"></span><span class="skeleton-bar w-full h-3.5 mt-4"></span><span class="skeleton-bar w-5/6 h-3.5 mt-2.5"></span><span class="skeleton-bar w-2/5 h-3.5 mt-6"></span></div></div></div><p class="cms-error" v-else-if="error">{{error}} <button type="button" @click="load">重试</button></p><div class="cms-muted journal-empty" v-else-if="!posts.length"><p>暂无{{tag?'相关内容':category?categoryLabel(category):'内容'}}。</p><a v-if="!home&&(tag||category||props.category)" class="journal-empty-link" href="/journal.html" @click="onEmptyReset">查看全部文章</a></div>
  <div v-else class="journal-items"><a class="journal-card" v-for="post in posts" :key="post.id" :class="{'is-pinned':post.pinned}" :href="postLink(post)"><div><span class="journal-meta"><span class="journal-category">{{categoryLabel(post.category)}}</span><span v-if="post.pinned" class="post-pin-badge">置顶</span><time :datetime="post.publishedAt">{{dateLabel(post.publishedAt)}}</time></span><h2 :title="post.title">{{post.title}}</h2><p>{{post.excerpt}}</p><div v-if="post.tags.length" class="journal-card-foot"><span class="journal-tags"><span v-for="label in post.tags" :key="label">{{label}}</span></span></div></div></a></div>
  <nav class="journal-pagination" v-if="total>12" aria-label="文章分页"><button type="button" :disabled="page===1" @click="goPage(page-1)">上一页</button><span>{{page}} / {{Math.ceil(total/12)}}</span><button type="button" :disabled="page*12>=total" @click="goPage(page+1)">下一页</button></nav>
</section>
</template>
<style scoped>
.journal-empty p {
  margin: 0;
}
.journal-empty-link {
  display: inline-block;
  margin-top: 10px;
  color: var(--folio-accent, #256840);
  font-size: 13px;
  font-weight: 550;
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-color: rgba(37, 104, 64, .38);
}
.journal-empty-link:hover {
  color: var(--folio-accent-hover, #1b5031);
  text-decoration-color: currentColor;
}
.journal-empty-link:focus-visible {
  outline: 2px solid var(--folio-accent, #256840);
  outline-offset: 2px;
  border-radius: var(--mc-radius, 2px);
}
</style>

