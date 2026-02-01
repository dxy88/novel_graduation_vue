<script setup>

import Navigation from "@/components/common/Navigation.vue";
import {useRoute} from "vue-router";
import {nextTick, onMounted, ref} from "vue";
import {ElMessage} from "element-plus";
import router from "@/router/index.js";
import {Loading, Plus, UserFilled} from "@element-plus/icons-vue";
import request from "@/utils/request.js";
import dayjs from "dayjs";
import {readStatic} from "@/utils/read.js";
import {downLoadFile} from "@/utils/saveas.js";
import {userInfo} from '@/stores/user.js'
import {storeToRefs} from "pinia";
let userInfos=userInfo()
let {user}=storeToRefs(userInfos)
const route=useRoute()
let novelsInfo=ref(null)
const getNovelsInfo=async ()=>{
  await nextTick()
  if(!id.value){
    return
  }
  const result= await request.get(`/novels/get/read/${id.value}`)
  if(result.code===200){
    novelsInfo.value=result.data
  }else{
    ElMessage.error(result.msg??"获取失败")
  }

}
let id=ref(null)
onMounted(async ()=>{
  await nextTick()
  if(!route.query.id){
    ElMessage.warning('2s后即将退出当前页面')
    setTimeout(async ()=>{
      await router.push('/novel/search')
    },2000)
  }
  id.value= route.query.id
  params.value.novelId=id.value
  await getNovelsInfo()
  await checkIsFollow();
})

const downloading = ref(false)
const percent = ref(0)
let downloadRef=ref(null)
const downloadNovels = async () => {
  await  nextTick()
  if(!id.value){
    return
  }
  downloading.value=true
  downloadRef.value.style.pointerEvents='none'
  try{
    const result= await request.get(`/novels/download/${id.value}`,{
      responseType:'blob',
      onDownloadProgress(e){
        if(e.lengthComputable){
          percent.value=Math.floor((e.loaded/e.total.toFixed(2))*100)
        }
      }
    })
    const blob=new Blob([result],{type:"text/plain;charset=utf-8"})
    let url= URL.createObjectURL(blob)
    const a= document.createElement('a')
    a.href=url
    a.download=novelsInfo.value.title+".txt"
    a.click()
    URL.revokeObjectURL(url)
  }finally {
    downloading.value=false
    downloadRef.value.style.pointerEvents='auto'
    percent.value=0
  }
}
/**
 * 核心分页区域
 */
let chapterList=ref([])
let lengths=ref(null)
const getChapterList=async ()=>{
  loadingValue.value=false
  await  nextTick()
  if(!params.value.novelId){
    return
  }
  const result= await  request.post("/chapter/get/chapter/list",params.value)
  if(result.code===200){
    chapterList.value.push(...result.data.list)
    params.value.lastNumber=result.data.lastNumber
    params.value.lastId=result.data.lastId
    loadingMore.value=result.data.loadingMore
    lengths.value=result.data.lengths
  }else{
    ElMessage.error(result.msg??'获取章节列表失败')
  }
  loadingValue.value=true
}
onMounted(async ()=>{
  await getChapterList()
})
let  loadingMore=ref(true)
let loadingValue=ref(true)
let params=ref({
  lastNumber:null,
  lastId:null,
  size:500,
  novelId:null
})
let followMe=ref(false)
const goReader=(id)=>{
  router.push({
    path:"/user/reader",
    query:{
      id:id,
      length:lengths.value
    }
  })
}

/**
 * 喜欢favorite
 * 点赞 like
 */
const setFavorite=async ()=>{
  await nextTick()
  if(!id.value){
    return
  }
  const result= await request.get(`/favorite/${id.value}`)
  if(result.code===200){
    await getNovelsInfo()
  }else{
    ElMessage.error(result.msg??"点击失败")
  }
}
const setLike=async ()=>{
  await nextTick()
  if(!id.value){
    return
  }
  const result=await  request.get(`/like/${id.value}`)
  if(result.code===200){
    await getNovelsInfo()
  }else{
    ElMessage.error(result.msg??"点击失败")
  }
}

/**
 *
 * 关注
 */
const checkIsFollow=async ()=>{
  await  nextTick()
  if(!id.value){
    return
  }
  const result= await request.get(`/follow/${id.value}`)
  if(result.code===200){
    followMe.value=result.data
  }else{
    ElMessage.error(result.msg??"查看失败")
  }
}

const followChange=async ()=>{
  await nextTick()
  if(!id.value){
    return
  }
  const result= await  request.get(`/follow/${id.value}/${followMe.value}`)
  if(result.code===200){
    await checkIsFollow()
  }else{
    ElMessage.error(result.data??"关注或取关失败")
  }
}
</script>

<template>
  <div id="novelRead">
    <navigation></navigation>
    <div v-if="novelsInfo" class="box">
      <el-space style="padding: 20px" @click="()=>router.go(-1)">
        <el-icon><Back /></el-icon>
        <span>返回</span>
      </el-space>
      <div  class="header">
        <div class="left">
          <div class="image">
            <img :src="novelsInfo.coverImage">
            <el-button @click="goReader(id+'_1')" style="width: 100%;margin-top: 10px;background:#1e336a;border: 0px; " type="primary">
              <template #icon>
                <el-icon><Reading /></el-icon>
              </template>
              <span>开始阅读</span>
            </el-button>
            <div class="icons">
              <div @click="setFavorite">
                <span :class="{'active':novelsInfo.isFavorite===true}" class="iconfont icon-xihuan"></span>
                <p>收藏</p>
              </div>
              <div @click="setLike">
                <span :class="{'active':novelsInfo.isLike===true}" class="iconfont icon-dianzan"></span>
                <p>点赞</p>
              </div>
              <div v-if="novelsInfo.status===0" ref="downloadRef" @click="downloadNovels">
                <span class="iconfont icon-xiazai"></span>
                <p>下载</p>
              </div>
            </div>
          </div>
        </div>
        <div class="right">
          <h3 style="font-size: 26px">{{novelsInfo.title}}</h3>
          <div class="avatar" style="margin-top: 10px;">
           <el-space>
             <el-avatar size="large" :src="novelsInfo.userVo.avatarUrl" :icon="UserFilled" />
             <span style="font-size: 14px;" >{{novelsInfo.userVo.name}}</span>
             <el-button v-show="user.id!==novelsInfo.userVo.id" @click="followChange" :type="followMe===false?'success':'info'">
               <template #icon v-if="followMe===false">
                 <el-icon><plus/></el-icon>
               </template>
               <template #icon v-else>
                 <el-icon><Close/></el-icon>
               </template>
               <span>{{followMe===false?'关注作者':'取消关注'}}</span>
             </el-button>
           </el-space>
          </div>
          <div class="type" style="margin-top: 15px">
            <el-space class="category" style="margin-right: 20px;">
              <button v-for="(item,index) in novelsInfo.category"
                      :key="item">
                {{item}}
                </button>
            </el-space>
            <el-space class="status" style="margin-right: 10px">
              <button>{{novelsInfo.status===0?"已完结":"连载中"}}</button>
            </el-space>
            <el-space class="tag">
              <button v-for="(item,index) in novelsInfo.tag" :key="item">
                {{item}}
              </button>
            </el-space>
          </div>
          <div class="info" style="margin-top:15px;">
            <el-space>
              <p>阅读量:{{readStatic(novelsInfo.views)}}</p>
              <p>收藏数:{{readStatic(novelsInfo.favorites)}}</p>
              <p>字数:{{novelsInfo.words}}万字</p>
              <p>更新时间:{{dayjs(novelsInfo.updateTime).format("YYYY-MM-DD")}}</p>
            </el-space>
          </div>
          <div class="description" style="margin-top: 15px;">
            {{novelsInfo.description}}
          </div>
        </div>
      </div>
      <el-dialog
          v-model="downloading"
          title="下载中"
          width="30%"
          style="text-align: center"
          :close-on-click-modal="false"
      >
        <el-progress
            :percentage="percent"
            :stroke-width="14"
            striped
            color="green"
            :type="'circle'"
            striped-flow
        />
      </el-dialog>

      <div class="chapter">
        <ul>
          <li @click="goReader(item.id)" v-for="(item,index) in chapterList" :key="item.id">
            {{"第"+(index+1)+"章"+(item.name.split("章")[1]?item.name.split("章")[1]:'')}}
          </li>
        </ul>
        <div class="loadingMore" style="margin-top:20px;text-align: center">
          <hr>
          <el-button @click="getChapterList" v-show="loadingMore"  type="primary" style="margin-left: 16px;background: transparent;border: 0">
            <template #icon v-if="loadingValue">
              <el-icon color="#31a448"><More /></el-icon>
            </template>
            <template #icon v-else>
              <el-icon color="#31a448"><loading/></el-icon>
            </template>
            <span style="color:#31a448">加载更多</span>
          </el-button>
          <el-backtop :right="100" :bottom="100" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  #novelRead{
    min-height: 100vh;
  }
  #novelRead .header{
    min-width: 100%;
    height: 350px;
    padding:20px 240px 20px 200px;
    display: flex;
  /*  background-color: rgba(180, 233, 175, 0.24);*/

    background: linear-gradient(174deg,rgba(180,233,175,0.14), rgba(20, 255, 3, 0.16));
    border-bottom: 2px solid #ddd;
  }
  @media (max-width: 1200px) {
    #novelRead .header{
      height: 500px;
    }
  }
  #novelRead .header .left{
    width: 300px;
    height: 100%;
    text-align: center;
  }
  #novelRead .header .left .image{
    width: 150px;
    height: 200px;
    margin: auto;
    border-radius: 10px;
  }
  #novelRead .header .left .image img{
    width: 100%;
    border-radius: 10px;
    height: 100%;
    object-fit: cover;
  }
  #novelRead .header .right{
    flex:1;
    height: 100%;
    padding-left:20px;

  }
  #novelRead .icons{
    display: flex;
    margin-top: 10px;
    justify-content: space-between;
  }
  #novelRead .icons span{
    font-size: 20px;
    transition: color .75s;
  }
  #novelRead .type .category button{
    background: #1e336a;
  }
  #novelRead .type  button{
    min-width: 50px;
    height: 20px;
    font-size: 12px;
    line-height: 20px;
    text-align: center;
    outline: none;
    border: 0px;
    color:#fff;
    border-radius: 4px;
  }
  #novelRead .type .tag button{
    background: #6c727f;

  }
  #novelRead .type .status button{
    background:#58a55c ;
  }
  #novelRead .description{
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 6;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  #novelRead .chapter{
    width: 80%;
    margin: auto;
    text-align: center  ;

  }
  #novelRead .chapter ul{
    display: grid;
    grid-template-columns: 1fr 1fr 1fr  ;
    gap: 20px
  }
  #novelRead .chapter ul li{
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
    /*text-align: left;*/
    height: 40px;
    line-height: 40px;
    padding-left: 20px;
    border-radius: 5px;
    transition: color .5s ease;
  }
  #novelRead .chapter ul li:hover{
   /* color:#84AF9B;*/
    color: #ff780c;
  }

  #novelRead  span.icon-xihuan.active{
    color: #bf1c1c;
  }
  #novelRead span.icon-dianzan.active{
    color: #dfb512;
  }
</style>