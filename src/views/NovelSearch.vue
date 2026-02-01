<script setup>

import Navigation from "@/components/common/Navigation.vue";
import {computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, watch} from "vue";
import {useRoute} from "vue-router";
import request from "@/utils/request.js";
import {ElMessage} from "element-plus";
import {ArrowDown, Delete} from "@element-plus/icons-vue";
import empty from '@/style/background/empty.png'
import dayjs from "dayjs";
import router from "@/router/index.js";
const route = useRoute()
let params = ref({
  searchKey: "",
  status: 0,
  time: 0,
  word:0,
  category:[],
  tag:[],
})
let pageParams=ref({
  current: 1,
  size: 4,
  orderBy: "asc",
  orderField: 'create_time'
})
let total=ref(0)
let loading=ref(false)
let pageList=ref([])
const getList = async () => {
  await  nextTick()
  loading.value=true
  params.value.current= pageParams.value.current
  params.value.size= pageParams.value.size
  if(selectStatusValue?.value){
    params.value.status=selectStatusValue.value
  }
  if(selectWordValue?.value){
    params.value.word=selectWordValue.value
  }
  if(selectUpdateTimeValue?.value){
    params.value.time=selectUpdateTimeValue.value
  }
  if(selectTagValue?.value){
    params.value.tag=selectTagValue.value
  }
  if(selectCategoryValue?.value){
    params.value.category=selectCategoryValue.value
  }
  const result= await request.post("/novels/page/search/list",params.value)
  if(result.code===200){
      total.value=result.data.total
      pageList.value=result.data.pageList
   /*   if(total.value>0){
        choose.value=false
      }*/
  }else{
    ElMessage.error(result.msg??"请求失败")
  }
  loading.value=false
  await clearList()
}
const clearList=async ()=>{
  params.value={
    searchKey: "",
    status: 0,
    time: 0,
    word:0,
    category:[],
    tag:[]
  }
}

/*watch(() => route.params.searchValue, async (value) => {
  if (!value) {
    return
  }
  params.value.searchKey = value
  await getList()
}, {
  immediate: true
})*/
let searchUlRef = ref(null)
let suggestList = ref([])
const getSuggestionList = async () => {
  await nextTick()
  if(!searchUlRef.value){
    return
  }
  if (params.value.searchKey.trim() === '') {
    searchUlRef.value.style.pointerEvents = 'none'
    searchUlRef.value.style.opacity = 0
    searchUlRef.value.style.zIndex = -1
    searchUlRef.value.style.transform = 'translateY(-60px)'
    return
  }
  const result = await request.post("/chapter/suggest/list", {
    key: params.value.searchKey
  })
  if (result.code === 200) {
    if (result.data.length > 0) {
      suggestList.value = result.data
      searchUlRef.value.style.pointerEvents = 'auto'
      searchUlRef.value.style.opacity = 1
      searchUlRef.value.style.zIndex = 100
      searchUlRef.value.style.transform = 'translateY(-40px)'
    } else {
      searchUlRef.value.style.pointerEvents = 'none'
      searchUlRef.value.style.opacity = 0
      searchUlRef.value.style.zIndex = -1
      searchUlRef.value.style.transform = 'translateY(-60px)'
    }
  } else {
    ElMessage.error(result.msg??"获取词条失败")
  }
}
let activeIndex = ref(-1)

const handlerKeyDown = (e) => {
  if (e.key === 'ArrowUp') {
    e.preventDefault()
    activeIndex.value = (activeIndex.value - 1 + suggestList.value.length) % suggestList.value.length
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    activeIndex.value = (activeIndex.value + 1 + suggestList.value.length) % suggestList.value.length
  } else if (e.code === 'Space') {
    e.preventDefault()
    params.value.searchKey = suggestList.value[activeIndex.value]
  } else {
    activeIndex.value = -1
  }
}
let timer=null
const blurChange = async () => {
 await  nextTick()
  timer=setTimeout(async ()=>{
    await nextTick()
    searchUlRef.value.style.pointerEvents = 'none'
    searchUlRef.value.style.opacity = 0
    searchUlRef.value.style.zIndex = -1
    searchUlRef.value.style.transform = 'translateY(-60px)'
  },1000)
}
onBeforeUnmount(()=>{
  clearTimeout(timer)
  timer=null
})
onMounted(() => {
  window.addEventListener('keydown', handlerKeyDown)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', handlerKeyDown)
})
const onSearch =async () => {
  pageParams.value.current=1
  await getList()
}
const searchChange=async (item)=>{
  params.value.searchKey=item
}
onMounted(async ()=>{
  await nextTick()
  params.value.searchKey = route.params.searchValue
  await getList()
})
let activeName = ref('relative')
let choose=ref(false)

/**
 *
 * 搜索词条 1过去三十分钟 2今天 3本周 4本月 5今年
 * 字数 1 30万字下 2 30-100万字 3 100-200万 4 200-500万 5 500万上
 * 状态 1 已完结 2连载中
 */
const updateTimeList = ref([
  { key: "全部", value: 0 },
  { key: "过去三十分钟", value: 1 },
  { key: "今天", value: 2 },
  { key: "本周", value: 3 },
  { key: "本月", value: 4 },
  { key: "今年", value: 5 }
]);

const wordList = ref([
  { key: "全部", value: 0 },
  { key: "30万字以下", value: 1 },
  { key: "30-100万", value: 2 },
  { key: "100-200万", value: 3 },
  { key: "200-500万", value: 4 },
  { key: "500万以上", value: 5 }
]);

const statusList = ref([
  { key: "全部", value: 0 },
  { key: "已完结", value: 1 },
  { key: "连载中", value: 2 }
]);

let updateTimeIndex=ref(0)
let wordIndex=ref(0)
let statusIndex=ref(0)


const selectUpdateTimeValue=computed(()=>{
  return updateTimeList.value[updateTimeIndex.value].value
})
const selectWordValue=computed(()=>{
  return wordList.value[wordIndex.value].value
})
const selectStatusValue=computed(()=>{
  return statusList.value[statusIndex.value].value
})

const updateTimeHandler=async (index)=>{
  updateTimeIndex.value=index
  pageParams.value.current=1
  await getList()
}
const wordHandler=async (index)=>{
  wordIndex.value=index
  pageParams.value.current=1
  await  getList()
}
const statusHandler=async (index)=>{
  statusIndex.value=index
  pageParams.value.current=1
  await getList()
}

let categoryList=ref([])
let tagList=ref([])

let selectCategoryValue=ref([])
let selectTagValue=ref([])
let categoryHandler=async (item)=>{
  let indexValue= selectCategoryValue.value.indexOf(item)
  if(indexValue===-1){
    selectCategoryValue.value.push(item)
    pageParams.value.current=1
    await getList()
  }else{
    selectCategoryValue.value.splice(indexValue,1)
    pageParams.value.current=1
    await getList()
  }

}

let tagHandler=async (item)=>{
  let indexValue= selectTagValue.value.indexOf(item)
  if(indexValue===-1){
    selectTagValue.value.push(item)
    pageParams.value.current=1
    await getList()
  }else{
    selectTagValue.value.splice(indexValue,1)
    pageParams.value.current=1
    await getList()
  }

}
const getTypeList=async ()=>{
  const result= await request.get("/type/list")
  if(result.code===200){
    categoryList.value=result.data.categoryList
    tagList.value=result.data.tagList
  }else{
    ElMessage.error(result.msg??"获取失败")
  }
}
const handleSizeChange=async ()=>{
  await getList()
}
const handleCurrentChange=async ()=>{
  await getList()
}
onMounted(async ()=>{
  await getTypeList()
})
const clearAll=async ()=>{
  selectCategoryValue.value=[]
  selectTagValue.value=[]
  updateTimeIndex.value=0
  wordIndex.value=0
  statusIndex.value=0
  await getList()
}
const goRead=(id)=>{
  router.push({
    path:"/novel/read",
    query:{
      id
    }
  })
}
</script>

<template>
  <div id="novelSearch">
    <navigation></navigation>
    <el-card class="box">
      <div class="search">
        <a-input-search
            v-model:value="params.searchKey"
            placeholder="搜索小说、作者…"
            enter-button
            style="width: 600px;"
            size="large"
            @blur="blurChange"
            @input="getSuggestionList"
            @search="onSearch"
        />
        <ul ref="searchUlRef">
          <li
              @click="searchChange(item)"
              :class="{active:index===activeIndex}"
              v-for="(item,index) in suggestList" :key="item">
            {{ item }}
          </li>
        </ul>
      </div>
      <div class="searchWord">
        <el-space :size="'large'">
          <el-tabs v-model="activeName" class="demo-tabs" >
            <el-tab-pane label="相关" name="relative"></el-tab-pane>
          </el-tabs>
          <el-button @click="choose=!choose"  type="default"  style="width: 20px;height:20px;margin-top:-12px;">
            <template #icon v-if="choose===false" >
              <el-icon><ArrowUp /></el-icon>
            </template>
            <template #icon v-else>
              <el-icon><ArrowDown/></el-icon>
            </template>
          </el-button>
          <el-icon style="margin-top: -10px;" @click="clearAll">
            <template #default>
              <Delete/>
            </template>
          </el-icon>
        </el-space>
        <hr>
        <div class="options" v-show="choose">
          <el-row :gutter="20" class="row">
            <el-col style="margin-top: 2px" :span="2"><div class="grid-content ep-bg-purple" />
              <el-text>更新时间:</el-text>
            </el-col>
            <el-col :span="22"><div class="grid-content ep-bg-purple" />
                <ul>
                  <li :class="{'active':updateTimeIndex===index}"
                      @click="updateTimeHandler(index)"
                      v-for="(item,index) in updateTimeList"
                      :key="item.key">
                    {{item.key}}
                  </li>
                </ul>
            </el-col>
          </el-row>
          <el-row :gutter="20" class="row">
            <el-col style="margin-top: 2px" :span="2"><div class="grid-content ep-bg-purple" />
              <el-text>字数:</el-text>
            </el-col>
            <el-col :span="22"><div class="grid-content ep-bg-purple" />
              <ul>
                <li :class="{'active':wordIndex===index}"
                    @click="wordHandler(index)"
                    v-for="(item,index) in wordList"
                    :key="item.key">
                  {{item.key}}
                </li>
              </ul>
            </el-col>
          </el-row>
          <el-row :gutter="20" class="row">
            <el-col style="margin-top: 2px" :span="2"><div class="grid-content ep-bg-purple" />
              <el-text>状态:</el-text>
            </el-col>
            <el-col :span="22"><div class="grid-content ep-bg-purple" />
              <ul>
                <li :class="{'active':statusIndex===index}"
                    @click="statusHandler(index)"
                    v-for="(item,index) in statusList"
                    :key="item.key">
                  {{item.key}}
                </li>
              </ul>
            </el-col>
          </el-row>
          <el-row :gutter="20" class="row" >
            <el-col style="margin-top: 2px" :span="2"><div class="grid-content ep-bg-purple" />
              <el-text>分类多选:</el-text>
            </el-col>
            <el-col :span="22"><div class="grid-content ep-bg-purple" />
              <ul style="flex-wrap: wrap;">
                <li style="margin-bottom: 10px" :class="{'active':selectCategoryValue.includes(item)}"
                    @click="categoryHandler(item)"
                    v-for="(item,index) in categoryList"
                    :key="item">
                  {{item}}
                </li>
              </ul>
            </el-col>
          </el-row>
          <el-row :gutter="20" class="row">
            <el-col style="margin-top: 2px" :span="2"><div class="grid-content ep-bg-purple" />
              <el-text>标签多选:</el-text>
            </el-col>
            <el-col :span="22"><div class="grid-content ep-bg-purple" />
              <ul style="flex-wrap: wrap">
                <li style="margin-bottom: 10px"  :class="{'active':selectTagValue.includes(item)}"
                    @click="tagHandler(item)"
                    v-for="(item,index) in tagList"
                    :key="item">
                  {{item}}
                </li>
              </ul>
            </el-col>
          </el-row>
        </div>
      </div>
      <el-button v-if="loading" type="primary" loading></el-button>
      <p class="t" v-else>共<span class="total">{{total}}</span>项相关的结果</p>
      <div v-if="pageList.length>0" class="searchContent">

        <div class="result">
          <ul>
            <li v-for="(item,index) in pageList" :key="item.id">
              <div class="image">
                <img style="width: 115px;height: 150px;border-radius: 5px;
                object-fit: cover" :src="item.coverImage">
              </div>
              <div class="text">
                <h3>{{item.title}}</h3>
                <div class="detail" style="color:#bfbfbf;margin-top:10px;">
                  <el-space>
                    <p>作者: {{item.username}}</p>
                    <p>{{item.words}}万字·<i>{{item.views}}人在读</i></p>
                  </el-space>
                </div>
                <div class="description" style="color:#bfbfbf;margin-top:-10px;">
                 {{item.description}}
                </div>
                <div class="time" style="color:#bfbfbf;margin-top: 10px;">
                  <p>更新时间&nbsp;{{dayjs(item.updateTime).format("YYYY-MM-DD HH:mm:ss")}}</p>
                </div>
              </div>
              <div class="btn">
                <button class="read" @click="goRead(item.id)">立即阅读</button>
              </div>
            </li>
          </ul>
        </div>
      </div>
      <div v-if="pageList.length>0" class="demo-pagination-block" style="justify-items: center">
        <el-pagination
            v-model:current-page="pageParams.current"
            v-model:page-size="pageParams.size"
            :page-sizes="[2,3, 4, 5,10,20]"
            background="background"
            layout=" sizes, prev, pager, next, jumper"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
      <div class="empty" v-else>
        <img :src="empty" style="object-fit: cover">
        <div style="font-size: 26px;">当前无相关内容</div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
#novelSearch {
  background-color: var(--nav-bg, #f9f9f9);
  --novelSearch-bg:#fafafa;
  --novelSearch-text:#333;
  --novelSearch-border:#ddd;
  --novelSearch-hover:#ddd;
}
.dark #novelSearch{
  --novelSearch-bg:#2d2d2d;
  --novelSearch-text:#e0e0e0;
  --novelSearch-border:#333;
  --novelSearch-hover:#333;
}
#novelSearch .box {
  margin: 20px auto;
  width: 80%;
  min-height: 100vh;

}

#novelSearch .search {
}

#novelSearch .search {
  margin: 2px auto;
  position: relative;
  z-index: 100;
  width: 600px;
}

#novelSearch .search > ul {
  position: absolute;
  border: 1px solid orange;
  top: 80px;
  transform: translateY(-60px);
  z-index: -1;
  pointer-events: none;
  width: 92%;
  border-radius: 2px;
  opacity: 0;
  transition: transform .35s ease;
}

#novelSearch .search > ul li {
  width: 100%;
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding-left: 20px;
  background-color: rgba(255, 255, 255, 0.45);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  box-shadow: rgba(142, 142, 142, 0.19) 0px 6px 15px 0px;
  -webkit-box-shadow: rgba(142, 142, 142, 0.19) 0px 6px 15px 0px;
}

#novelSearch .search > ul li:hover {
  background: rgba(228, 218, 146, 0.56);
}

#novelSearch .search > ul li.active {
  background-color: rgba(139, 123, 123, 0.2);
}
#novelSearch .options{
  border-radius: 20px;
  margin: 20px auto;
  width:1200px;
  min-height: 300px;
  padding: 40px;
  background-color: var(--novelSearch-bg);
}
.dark #novelSearch .options{

  background-color: var(--novelSearch-bg);
}
#novelSearch .row ul li.active{
  background-color: #f9ece7;
  color:#e8703a;
}
#novelSearch .row{
  margin-bottom: 20px;
}
#novelSearch .row ul{
  display: flex;
  width: 100%;
}
#novelSearch .row ul li{
  margin-right: 50px;
  font-size: 14px;
  height: 26px;
  text-align: center;
  padding:10px;
  border-radius: 10px;
  line-height: 6px;
}
#novelSearch .searchContent{
  padding: 20px;
}
#novelSearch .t{
  margin-top: 20px;
}
#novelSearch  .total{
  padding-left: 10px;
  padding-right: 10px;
  color:#e8703a;

}
#novelSearch .searchContent p{
  margin-bottom: 20px;
}
#novelSearch .searchContent .result ul li{
  height: 200px;
  min-height:200px;
  margin-bottom: 20px;
  border-bottom: 2px solid #ddd;
  display: grid;
  font-size: 14px;
  padding: 20px;
  grid-template-columns:140px auto 200px;
}
#novelSearch .searchContent .result li .image{
  margin-right: 20px;
}

#novelSearch .searchContent li .detail p{
  max-height: 60px;
  margin-right: 50px;
}
#novelSearch .searchContent .description{
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  text-overflow: ellipsis;
}
#novelSearch .searchContent .btn{
  text-align: center;
  line-height: 160px;
}
#novelSearch .searchContent .btn .read{
  outline: none;
  border: 0px;
  background: none;
  color:#e8703a;
  font-size: 16px;
  transition: background .75s ease;
  border-radius: 20px;
  width: 90px;
}
#novelSearch .searchContent .btn .read:hover{
  background: #fdf4f0;
}
#novelSearch :deep(.el-pager li.is-active){
  background-color:#e8703a;
}
#novelSearch .empty{
  width: 100%;
  height: 600px;
  padding-top: 100px;
  text-align: center;
}

</style>