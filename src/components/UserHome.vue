<script setup>
import Navigation from "@/components/common/Navigation.vue";
import {ref, nextTick, onMounted} from "vue";
import request from "@/utils/request.js";
import {ElMessage} from "element-plus";
import ad from '@/style/background/ad.jpg'
import router from "@/router/index.js";
import png1  from '@/style/banner/1.webp'
import png2 from '@/style/banner/2.webp'
import png3 from '@/style/banner/3.webp'
import png4 from '@/style/banner/4.webp'
let pngList=ref([png1,png2,png3,png4])

let navigation = ref(null)
const getImageList = async () => {
  const result = await request.get("/novels/image/list")
  if (result.code === 200) {
    headerData.value = result.data
    activeImageUrl.value = headerData.value[0].coverImage
    headerId.value=headerData.value[0].id
  } else {
    ElMessage.error(result.msg ?? "获取失败")
  }
}

onMounted(async () => {
  await nextTick()
  await getImageList()

})
let headerData = ref([])
let activeImageUrl = ref('')
let activeSelectIndex=ref(0)
let headerId=ref(null)
let mouseOverChange = (index) => {
  let item= headerData.value[index]
  if(!item){
    return
  }
  activeImageUrl.value =headerData.value[index].coverImage
  headerId.value =headerData.value[index].id
  activeSelectIndex.value=index
}
const smallImageChange=(item)=>{
  if(!item.id){
    return
  }
  headerId.value=item.id
  goRead()
}
let goRead=()=>{
  if(!headerId.value){
    return
  }
  router.push({
    path:'/novel/read',
    query:{
      id:headerId.value
    }
  })
}
/**
 * 本周强推
 * @returns {Promise<void>}
 */

let weekList=ref([])
const getWeek=async ()=>{
  const result= await request.get('/novels/week/sort')
  if(result.code===200){
    weekList.value=result.data
  }else{
    ElMessage.error(result.msg??"获取失败")
  }
}
onMounted(async ()=>{
  await getWeek()
})
let goWeekRead=(item)=>{
  if(!item.id){
    return
  }
  router.push({
    path:'/novel/read',
    query:{
      id:item.id
    }
  })
}

/**
 * 热门推荐
 */
onMounted(async ()=>{
  await nextTick()
  await recommend()
})
let size=ref(8)
let recommendList=ref([])
const recommend=async ()=>{
 const result= await request.get("/novels/recommend",{
   params:{
     size:size.value
   }
 })
  if(result.code===200){

    recommendList.value=result.data
  }else{
    ElMessage.error(result.msg??"获取数据失败")
  }
}
/**
 * 点赞排行榜
 */
let likeList=ref([])
const getLikeList=async ()=>{
  const result= await request.get("/novels/like/sort")
  if(result.code===200){
    likeList.value=result.data
  }else{
    ElMessage.error(result.msg??"获取点赞数据失败")
  }
}
onMounted(async ()=>{
  await nextTick()
  await getLikeList()
})
/**
 * 瀑布流盒子
 */
const getBoxList=async ()=>{
  const result= await request.get("/novels/image/list/all")
  if(result.code===200){
    boxList.value=result.data
  }else{
    ElMessage.error(result.msg??"获取失败")
  }
}
let boxList=ref([])
onMounted(async()=>{
  await nextTick()
  await getBoxList()
})
let adShow=ref(true)
</script>

<template>
  <div id="userHome">
    <navigation></navigation>
    <el-row style="margin:30px">
      <el-col :span="24">
        <el-carousel :interval="2000" type="card" height="400px">
          <el-carousel-item v-for="item in pngList" :key="item">
            <img :src="item" style="width: 100%;height: 100%;object-fit: cover">
          </el-carousel-item>
        </el-carousel>
      </el-col>
    </el-row>
    <div class="box">
      <el-row v-show="headerData.length>0" class="header" >
        <el-col :span="16">
          <el-card class="left" style="height: 380px">
            <div class="left_content">
              <div class="middle">
                <img @click="goRead" style="width: 200px;height: 301px;object-fit: cover"
                     :src="activeImageUrl">
              </div>
              <div class="small">
                <img @mouseover="mouseOverChange(index)" style="width:55px;height: 70px;object-fit: cover"
                     :class="{'active':index===activeSelectIndex}"
                     @click="smallImageChange(item)"
                     :src="item?.coverImage" v-for="(item,index) in headerData"
                     :key="item?.id">
              </div>
              <div class="text">
                <div class="top">
                  <h3>{{headerData[activeSelectIndex]?.title}}</h3>
                  <el-space style="margin-top: 20px">
                    <p>{{headerData[activeSelectIndex]?.
                    description.replace(/【|】|\+/g, "")}}
                    </p>
                  </el-space>

                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="right" style="height: 380px">
            <div class="title">
              <h3 style="height: 40px;border-bottom: 2px solid #eee;">本周强推</h3>
            </div>
            <ul class="week">
              <li @click="goWeekRead(item)" v-for="(item,index) in weekList" :key="item.id">
               <div>
                 <div class="block">{{index+1}}</div>
                 <p>{{item.title}}</p>
               </div>
              </li>
            </ul>
          </el-card>
        </el-col>
      </el-row>
      <el-row v-show="recommendList.length>0" class="recommend">
        <el-col :span="16" >
          <el-card style="min-height: 740px;">
            <h3 style="font-size: 22px;height: 40px;margin-bottom: 20px;">热门推荐</h3>
            <div class="hot-recommend">
              <div @click="goWeekRead(item)" class="re-item" v-for="(item,index) in recommendList" :key="item.id">
                <div class="left">
                  <img :src="item.coverImage">
                </div>
                <div class="right">
                  <h4>{{item.title}}</h4>
                  <p class="author">
                    作者:{{item.username}}
                  </p>
                  <p class="introduce">
                    {{item.description}}
                  </p>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="right" style="height: 740px">
            <div class="title">
              <h3 style="height: 40px;border-bottom: 2px solid #eee;">点赞排行榜</h3>
            </div>
            <ul class="week">
              <li @click="goWeekRead(item)" style="margin-bottom: 30px" v-for="(item,index) in likeList" :key="item.id">
                <div>
                  <div class="block">{{index+1}}</div>
                  <p>{{item.title}}</p>
                </div>
              </li>
            </ul>
          </el-card>
        </el-col>
      </el-row>
      <el-row v-show="boxList.length>0" class="stream">
        <el-col :span="24">
          <el-card style="min-height: 500px;">
            <div class="big_box">
              <div @click="goWeekRead(item)" class="small_box" v-for="(item,index) in boxList" :key="item.id">
                <div  class="bg"  :style="{backgroundImage:`url(${item.coverImage})`}"></div>
                <div class="mask"></div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
<!--    <a v-if="adShow" target="_blank" @click="adShow=false" class="ad" href="https://www.bilibili.com/video/BV1Bt41177m3/?vd_source=65feb852f9af2a5223146e691930ebd4">
      <img :src="ad" style="width: 100%;height: 100%;object-fit: cover">
    </a>-->
    <div class="dxy">
      <p>&copy; 2026书香阁 四川大学锦江学院邓晰洋版权所有</p>
    </div>
  </div>
</template>

<style scoped>
/*#userHome .ad{
  width: 300px;
  height: 150px;
  background-color: pink;
  position: fixed;
  display: block;
  border-radius: 2px;
  overflow: hidden;
  right: 0px;
  bottom: 50px;
  animation: adMove 2s linear infinite alternate;
}*/
@keyframes adMove {
  0%{
    transform: translateY(-5px);
  }
  50%{
    transform:translateY(0px);
  }
  75%{
    transform:translateY(5px);
  }
  100%{
    transform: translateY(0px);
  }
}
.dark #userHome {
  --user-home-bg-color: #1a1a1a;
  --user-home-text-color:#e6eaf2;
}

#userHome {
  --user-home-bg-color: #f4f5f7;
  --user-home-text-color:#f09336;

}
#userHome{
  background-color: var(--user-home-bg-color);
}
#userHome .box {
  width: 1280px;
  margin: auto;
  min-height: 91vh;
  background-color: var(--user-home-bg-color);
}

#userHome .box .header .left_content {
  padding: 20px;
  display: flex;
}

#userHome .box .header .small {
  display: flex;
  flex-direction: column;
}

#userHome .box .header .small img {
  margin-left: 10px;
  margin-bottom: 7px;
}

#userHome .box .header .small img.active {
  outline: 2px solid #29a329;
}

#userHome .box .header .right {
  padding: 20px;
}
#userHome .box .header .text{
  width: 600px;
  margin-left: 30px;
}
#userHome .box .header .text .top h3{
  text-align: center;
  color:var(--user-home-text-color);
}
#userHome .box .header .text .top p{
  color:#8b8987;
  line-height: 40px;
  text-indent: 2em;
  letter-spacing: 4px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 6;
  -webkit-box-orient: vertical;
  text-overflow: ellipsis;
}
#userHome .box  .week li{
  width: 360px;
  height: 50px;
}
#userHome .box .week li>div{
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
}
#userHome .box  .week li .block{
  width: 26px;
  height: 26px;
  margin-right: 20px;
  text-align: center !important;
  line-height: 26px;
  color:#fff;
  background-color: #999999;
}
#userHome .week li:nth-child(1){
  margin-top: 20px;
}
#userHome .week li:nth-child(1) .block{
  background-color: #eb8636 !important;
}
#userHome .week li:nth-child(2) .block{
  background-color: #e99b3a !important;
}
#userHome .week li:nth-child(3) .block{
  background-color: #f2b770 !important;
}
#userHome .box .week li:hover p {
  color: orange;
  transition: all .75s;
}

#userHome .recommend .hot-recommend{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
#userHome .recommend .hot-recommend .re-item {
  display: flex;
}
#userHome .re-item .left{
  margin-right: 20px;
}
#userHome .re-item .left img{
  width: 100px;
  height: 140px;
  object-fit: cover;
}
#userHome .re-item .right h4{
  font-size: 16px;
  font-weight: 400;
  margin-bottom: 10px;
}
#userHome .re-item .right .author{
  font-size: 13px;
  color:#c2c2c2;
  margin-bottom: 10px;
}
#userHome .re-item .right .introduce{
  font-size: 14px;
  color:#b7b7b7;
  text-overflow: ellipsis;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  transition: all .75s;
  -webkit-box-orient: vertical;
}
#userHome .introduce:hover{
  color: #b67f7f !important;
}
#userHome .dxy{
  margin-top: 40px;
  background: #ddd !important;
  text-align: center;
  padding:30px 20px;
  color:white;
}
.dark #userHome .dxy{
  background: black !important;
  color:white !important;
}
#userHome .stream .big_box{
  column-count: 4;
  padding: 20px;
  column-gap: 20px;
}
#userHome .stream .small_box{
  position: relative;
  margin-bottom: 30px;
  break-inside: avoid-column;
  border-radius: 12px;
  overflow: hidden;
  transition: box-shadow .75s;
}
.dark #userHome .stream .small_box:hover{
  box-shadow: rgba(255, 255, 255, 0.25) 0px 14px 28px, rgba(255, 255, 255, 0.22) 0px 10px 10px;
}
#userHome .stream .small_box:hover{
  box-shadow: rgba(0, 0, 0, 0.25) 0px 14px 28px, rgba(0, 0, 0, 0.22) 0px 10px 10px;

}
#userHome .stream .bg{
  border-radius: 12px;
  height: 350px;
  background-repeat: no-repeat;
  background-size: cover;
  overflow: hidden;
  background-position: center center;
  transition: transform .5s;
}
#userHome .stream .small_box:hover .bg{
  transform: scale(1.3);
}
#userHome .stream .small_box:nth-child(3n) .bg{
  height: 400px !important;
}
#userHome .stream .small_box:nth-child(3n+1) .bg{
  height: 420px !important;
}
#userHome .stream .small_box:nth-child(3n+2) .bg{
  height: 440px !important;
}
#userHome .mask{
  position: absolute;
  left: 0;
  top:0;
  width: 100%;
  height: 100%;
  border-radius: 12px;
  background: rgba(0,0,0,0.5);
  opacity: 0;
  transition: all .75s;
}
#userHome .small_box:hover .mask{
  opacity: 1;
}
</style>