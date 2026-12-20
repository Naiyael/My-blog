<script setup>
import {ref,computed,onMounted,onUnmounted} from 'vue';
import {useRouter} from 'vitepress';
import {api,categoryLabel,dateLabel,readingStats} from './cms-client';
import ArticleContent from './ArticleContent.vue';
const router=useRouter();
const post=ref(null),error=ref(''),loading=ref(true);
const stats=computed(()=>post.value?readingStats(post.value.content):null);
const tagLink=tag=>'/journal.html?tag='+encodeURIComponent(tag);
let sequence=0,loadedId='',mounted=false,previousRouteHook,routeHook;
function isPostRoute(){return typeof window!=='undefined'&&/^\/post(\.html)?$/.test(window.location.pathname);}
async function loadPost(force=false){
  if(!isPostRoute())return;
  const id=new URLSearchParams(window.location.search).get('id')||'';
  if(!force&&id&&id===loadedId&&post.value&&!error.value)return;
  const isSwitch=Boolean(loadedId&&id&&id!==loadedId);
  const seq=++sequence;
  loading.value=true;
  error.value='';
  post.value=null;
  try{
    if(!/^[a-f0-9-]{36}$/.test(id))throw new Error('文章不存在');
    const data=await api('/api/posts/'+id);
    if(seq!==sequence)return;
    post.value=data.post;
    loadedId=id;
    document.title=post.value.title+' | Naiyael';
    if(isSwitch&&!window.location.hash)window.scrollTo({top:0,behavior:'auto'});
  }catch(e){
    if(seq===sequence){loadedId='';error.value=e.message;}
  }finally{
    if(seq===sequence)loading.value=false;
  }
}
onMounted(()=>{
  mounted=true;
  loadPost(true);
  previousRouteHook=router.onAfterRouteChange;
  routeHook=async(to)=>{await previousRouteHook?.(to);if(mounted&&isPostRoute())loadPost(false);};
  router.onAfterRouteChange=routeHook;
});
onUnmounted(()=>{
  mounted=false;
  sequence++;
  if(router.onAfterRouteChange===routeHook)router.onAfterRouteChange=previousRouteHook;
});
</script>
<template>
<article class="reading-page reading-outline-page">
  <div v-if="loading" class="article-loading reading-skeleton" role="status" aria-label="正在加载文章">
    <span class="skeleton-bar w-24 h-4"></span>
    <span class="skeleton-bar w-48 h-4 mt-7"></span>
    <span class="skeleton-bar w-3/4 h-9 mt-3"></span>
    <span class="skeleton-bar w-full h-4 mt-6"></span>
    <span class="skeleton-bar w-11/12 h-4 mt-3"></span>
    <span class="skeleton-bar w-5/6 h-4 mt-3"></span>
    <span class="skeleton-bar w-full h-36 mt-7 rounded-lg"></span>
    <span class="skeleton-bar w-full h-4 mt-6"></span>
    <span class="skeleton-bar w-2/3 h-4 mt-3"></span>
  </div>
  <ArticleContent v-else-if="post" :content="post.content">
    <template #header>
      <a class="reading-back" href="/journal.html"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 8h-9M7.5 4l-4 4 4 4"/></svg><span>全部文章</span></a>
      <div class="reading-meta"><span class="reading-cat-pill">{{categoryLabel(post.category)}}</span><time :datetime="post.publishedAt">{{dateLabel(post.publishedAt)}}</time><span v-if="stats" class="reading-stats">{{stats.label}}</span></div>
      <h1>{{post.title}}</h1>
      <p class="reading-excerpt" v-if="post.excerpt">{{post.excerpt}}</p>
    </template>
    <template #footer>
      <nav class="reading-tags" v-if="post.tags.length" aria-label="文章标签"><a v-for="t in post.tags" :key="t" :href="tagLink(t)">{{t}}</a></nav>
    </template>
  </ArticleContent>
  <div v-else class="article-loading">
    <h1>暂时无法阅读</h1>
    <p>{{error}}</p>
    <div class="post-error-actions">
      <button type="button" class="post-retry-btn" @click="loadPost(true)">重试</button>
      <a class="reading-back" href="/journal.html"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 8h-9M7.5 4l-4 4 4 4"/></svg><span>返回文章列表</span></a>
    </div>
  </div>
</article>
</template>
<style scoped>
.post-error-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 18px;
}
.post-retry-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 32px;
  padding: 5px 14px;
  border: 1.5px solid var(--folio-accent, #256840);
  border-radius: var(--mc-radius, 2px);
  background: transparent;
  color: var(--folio-accent, #256840);
  font-size: 13px;
  font-weight: 550;
  cursor: pointer;
  transition: background .15s ease, color .15s ease;
}
.post-retry-btn:hover {
  background: var(--folio-accent, #256840);
  color: #fffdf8;
}
.post-retry-btn:focus-visible {
  outline: 2px solid var(--folio-accent, #256840);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .post-retry-btn {
    transition: none;
  }
}
</style>
