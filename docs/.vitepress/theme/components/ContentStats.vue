<script setup>
import {useContentStats} from './content-stats';
import {categoryLabel} from './cms-client';
defineProps({mode:{type:String,default:'summary'},standalone:{type:Boolean,default:false}});
const {state,refresh}=useContentStats();
const categoryLink=key=>'/journal.html?category='+encodeURIComponent(key);
const tagLink=name=>'/journal.html?tag='+encodeURIComponent(name);
</script>
<template>
<section class="content-stats-card" :class="['content-stats-'+mode,{'is-standalone':standalone}]" :aria-label="mode==='summary'?'内容统计':mode==='tags'?'热门标签':'文章分类'">
  <template v-if="mode==='summary'">
    <nav v-if="state.data" class="content-stat-totals" aria-label="内容数量"><a href="/journal.html"><strong>{{state.data.total}}</strong><span>文章</span></a><a href="/categories.html"><strong>{{state.data.categories.length}}</strong><span>分类</span></a><a href="/tags.html"><strong>{{state.data.tags.length}}</strong><span>标签</span></a></nav>
    <p v-else-if="!state.error" class="content-stats-hint">正在加载统计…</p>
  </template>
  <template v-else-if="standalone">
    <a class="reading-back content-stats-back" href="/"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 8h-9M7.5 4l-4 4 4 4"/></svg><span>返回首页</span></a>
    <header class="content-stats-standalone-head">
      <h1>{{mode==='tags'?'热门标签':'文章分类'}}</h1>
      <span v-if="state.data">{{mode==='tags'?`${state.data.tags.length} 个标签`:`${state.data.categories.length} 个分类`}}</span>
    </header>
    <template v-if="state.data">
      <div v-if="mode==='categories'" class="content-category-list"><a v-for="item in state.data.categories" :key="item.key" :href="categoryLink(item.key)"><span>{{categoryLabel(item.key)}}</span><b>{{item.count}}</b></a><p v-if="!state.data.categories.length" class="content-stats-hint">暂无已发布分类</p></div>
      <div v-else class="content-tag-cloud"><a v-for="item in state.data.tags" :key="item.name" :href="tagLink(item.name)" :title="item.name+' · '+item.count+' 篇内容'">{{item.name}}<small>{{item.count}}</small></a><p v-if="!state.data.tags.length" class="content-stats-hint">暂无已发布标签</p></div>
    </template>
    <p v-else-if="!state.error" class="content-stats-hint">正在加载…</p>
  </template>
  <template v-else>
    <header><h2><a :href="mode==='tags'?'/tags.html':'/categories.html'">{{mode==='tags'?'热门标签':'文章分类'}}</a></h2><span v-if="state.data">{{mode==='tags'?state.data.tags.length:state.data.categories.length}}</span></header>
    <template v-if="state.data">
      <div v-if="mode==='categories'" class="content-category-list"><a v-for="item in state.data.categories" :key="item.key" :href="categoryLink(item.key)"><span>{{categoryLabel(item.key)}}</span><b>{{item.count}}</b></a><p v-if="!state.data.categories.length" class="content-stats-hint">暂无已发布分类</p></div>
      <div v-else class="content-tag-cloud"><a v-for="item in state.data.tags" :key="item.name" :href="tagLink(item.name)" :title="item.name+' · '+item.count+' 篇内容'">{{item.name}}<small>{{item.count}}</small></a><p v-if="!state.data.tags.length" class="content-stats-hint">暂无已发布标签</p></div>
    </template>
    <p v-else-if="!state.error" class="content-stats-hint">正在加载…</p>
  </template>
  <p v-if="state.error" class="content-stats-hint" role="status">{{state.error}} <button type="button" @click="refresh" :disabled="state.loading">重试</button></p>
</section>
</template>
<style scoped>
.content-stats-back {
  margin-bottom: 12px;
}
.content-stats-standalone-head {
  padding-bottom: 14px;
  margin-bottom: 18px;
  border-bottom: 1px solid var(--folio-hairline, rgba(94, 80, 64, .18));
}
.content-stats-standalone-head h1 {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 26px;
  line-height: 1.35;
  font-weight: 650;
  letter-spacing: -0.015em;
}
@media (max-width: 680px) {
  .content-stats-standalone-head h1 {
    font-size: 22px;
  }
}
</style>

