<script setup>
import {nextTick, onMounted, ref, watch} from "vue";
import {userInfo} from '@/stores/user.js'
import {storeToRefs} from "pinia";
import {useRoute} from "vue-router";
import request from "@/utils/request.js";
import {ElMessage} from "element-plus";
import dayjs from "dayjs";
import router from "@/router/index.js";

const route = useRoute()
document.documentElement.classList.remove('dark')
document.documentElement.classList.remove('isDark')
let user = ref({})
let activeName = ref('')
onMounted(async () => {
  await nextTick()

  if (!route.query.id) {
    const userInfos = userInfo()
    const { user: storeUser } = storeToRefs(userInfos)
    await userInfos.setUserInfo()
    user.value = storeUser.value
    if(route.query?.status){
      activeName.value=route.query.status
    }else{
      activeName.value = 'like'
    }
    return
  }

  const result = await request.get(`/user/get/${route.query.id}`)
  if (result.code === 200) {
    user.value = result.data
    activeName.value = 'like'
  } else {
    ElMessage.error(result.msg ?? '获取失败')
  }
  await getCommonFollowList()
})
watch(
    () => route.query.id,
    async (id) => {
      if (!id){
        const userInfos = userInfo()
        const { user: storeUser } = storeToRefs(userInfos)
        await userInfos.setUserInfo()
        user.value = storeUser.value
        if(route.query?.status){
          activeName.value=route.query.status
        }else{
          activeName.value = 'like'
        }
        return
      }
      const result = await request.get(`/user/get/${id}`)
      if (result.code === 200) {
        user.value = result.data
      }
      await getCommonFollowList()
    }
)
watch(
    () => user.value.id,
    async (id) => {
      if (!id) return
      if(!route.query?.status){
        activeName.value = 'like'
      }
      await Promise.all([
        getLikeList(),
        getFavoriteList(),
        getReadingHistory(),
        getBookMarkList(),
        getFollowUser(),
        getMyWorker()
      ])
    },
    { immediate: true }
)

const getFavoriteList = async () => {
  if (!user.value.id) {
    return
  }
  const result = await request.get("/favorite/get/list", {
    params: {
      userId: user.value.id
    }
  })
  if (result.code === 200) {
    favoriteList.value = result.data
  } else {
    ElMessage.error(result.msg ?? "获取数据失败")
  }
}
const favoriteList = ref([])

const handleClick = () => {

}

const likeList = ref([])
const getLikeList = async () => {
  if (!user.value.id) {
    return
  }
  const result = await request.get("/like/get/list", {
    params: {
      userId: user.value.id
    }
  })
  if (result.code === 200) {
    likeList.value = result.data
  } else {
    ElMessage.error(result.msg ?? "获取数据失败")
  }
}

const goRead = (item) => {
  if (!item.id) {
    return
  }
  router.push({
    path: '/novel/read',
    query: {
      id: item.id
    }
  })
}

/**
 * 阅读历史
 */
let readingHistoryList = ref([])
const getReadingHistory = async () => {
  if (!user.value.id) {
    return
  }
  const result = await request.get("/chapter/get/reading/history", {
    params: {
      userId: user.value.id
    }
  })
  if (result.code === 200) {
    readingHistoryList.value = result.data
  } else {
    ElMessage.error(result.msg ?? "获取阅读历史数据失败")
  }
}
const goUserRead = (item) => {
  if (!item.chapterId || !item.lengths) {
    return
  }
  router.push({
    path: "/user/reader",
    query: {
      id: item.chapterId,
      length: item.lengths
    }
  })
}

let bookMarkList = ref([])
const getBookMarkList = async () => {
  if (!user.value.id) {
    return
  }
  const result = await request.get("/bookMark/get/list", {
    params: {
      userId: user.value.id
    }
  })
  if (result.code === 200) {
    bookMarkList.value = result.data
  } else {
    ElMessage.error(result.msg ?? "获取失败")
  }
}

const deleteBookMark = async (item) => {
  let id = item.chapterId
  if (!id) {
    return
  }
  const result = await request.delete(`/bookMark/delete/${id}`)
  if (result.code === 200) {
    await getBookMarkList()
    ElMessage.success('删除成功')
  } else {
    ElMessage.error(result.msg ?? "删除失败")
  }
}

/**
 * 关注
 */
let followList = ref([])
const getFollowUser = async () => {
  const result = await request.get("/follow/get",{
    params:{
      userId:user.value.id
    }
  })
  if (result.code === 200) {
    followList.value = result.data
  } else {
    ElMessage.error(result.msg ?? "获取失败")
  }
}


const goUserCenter = async (item) => {
  await nextTick()
  if (!item.id) {
    return
  }
  await router.push({
    path: "/user/center",
    query: {
      id: item.id
    }
  })
}

let commonFollowList=ref([])
const getCommonFollowList=async ()=>{
  if(!route.query?.id){
    return
  }
 const result= await request.get("/follow/get/common/follow",{
    params:{
      userId:route.query?.id
    }
  })
  if(result.code===200){
    commonFollowList.value=result.data
  }else{
    ElMessage.error(result.msg??"获取失败")
  }
}
let myWorkList=ref([])
const getMyWorker=async ()=>{
  const result= await request.get("/novels/get/worker",{
    params:{
      userId:user.value.id
    }
  })
  if(result.code===200){
    myWorkList.value=result.data
  }else{
    ElMessage.error(result.msg??"获取失败")
  }
}
</script>

<template>
  <div id="userCenter">
    <el-card class="aside" v-show="user">
      <el-avatar fit="cover" :size="100" :src="user?.avatarUrl"></el-avatar>
      <h3 class="nickname" style="font-size: 18px;margin-top:10px;">{{ user?.nickname }}</h3>
      <p class="introduce" v-html="user?.introduce"></p>
      <div style="width:100%;height: 1px;
          background: #eee;margin:20px auto;border-radius: 1px;"></div>
      <ul class="myInfo">
        <li @click="activeName='like'">
          <span :class="{'active':activeName==='like'}">{{ likeList?.length }}</span>
          <p :class="{'active':activeName==='like'}">点赞</p>
        </li>
        <li @click="activeName='favorite'">
          <span :class="{'active':activeName==='favorite'}">{{ favoriteList?.length }}</span>
          <p :class="{'active':activeName==='favorite'}">收藏</p>
        </li>
        <li @click="activeName='follow'">
          <span :class="{'active':activeName==='follow'}">{{route.query?.id?commonFollowList.length:followList?.length }}</span>
          <p :class="{'active':activeName==='follow'}">{{route.query?.id?"共同关注":"关注"}}</p>
        </li>
      </ul>
    </el-card>
    <el-card class="selection">
      <el-tabs v-model="activeName" class="demo-tabs" @tab-click="handleClick">
        <el-tab-pane class="pane" :label="route.query?.id?'点赞':'我的点赞'" name="like">
          <div class="likes tab-scroll ">
            <el-empty v-if="likeList.length===0" description="暂无相关点赞数据"></el-empty>
            <ul v-if="likeList.length>0">
              <li @click="goRead(item)" v-for="(item,index) in likeList" :key="item.id">
                <div class="img">
                  <img :src="item.coverImage">
                </div>
                <div class="text">
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.username }}</p>
                </div>
                <div class="time">
                  {{ dayjs(item.updateTime).format("YYYY.MM.DD hh:mm") }}
                </div>
              </li>
            </ul>
          </div>
        </el-tab-pane>
        <el-tab-pane :label="route.query?.id?'收藏':'我的收藏'"  name="favorite">
          <div class="favorites tab-scroll">
            <el-empty v-if="favoriteList.length===0" description="暂无相关收藏数据"></el-empty>
            <ul v-if="favoriteList.length>0">
              <li @click="goRead(item)" v-for="(item,index) in favoriteList" :key="item.id">
                <div class="img">
                  <img :src="item.coverImage">
                </div>
                <div class="text">
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.username }}</p>
                </div>
                <div class="time">
                  {{ dayjs(item.updateTime).format("YYYY.MM.DD hh:mm") }}
                </div>
              </li>
            </ul>
          </div>
        </el-tab-pane>
        <el-tab-pane label="近三天阅读历史" name="history">
          <div class="history tab-scroll">
            <el-empty v-if="readingHistoryList.length===0" description="暂无相关阅读历史数据"></el-empty>
            <ul v-if="readingHistoryList.length>0">
              <li @click="goUserRead(item)" v-for="(item,index) in readingHistoryList" :key="item.chapterId">
                <div class="img">
                  <img :src="item.coverImage">
                </div>
                <div class="text">
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.username }}</p>
                  <span>读到
                    {{ "第" + (item.chapterId.split("_")[1]) + "章" + (item.chapterName.split("章")[1] ? item.chapterName.split("章")[1] : '') }}
                  </span>
                </div>
                <div class="time">
                  {{ dayjs(item.updateTime).format("YYYY.MM.DD hh:mm") }}
                </div>
              </li>
            </ul>
          </div>
        </el-tab-pane>
        <el-tab-pane label="书签" name="bookMark">
          <div class="bookMark tab-scroll">
            <el-empty v-if="bookMarkList.length===0" description="暂无相关书签数据"></el-empty>
            <ul v-if="bookMarkList.length>0">
              <li @click="goUserRead(item)" v-for="(item,index) in bookMarkList" :key="item.chapterId">
                <div class="img">
                  <img :src="item.coverImage">
                </div>
                <div class="text">
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.username }}</p>
                  <span>
                    {{ "第" + (item.chapterId.split("_")[1]) + "章" + (item.chapterName.split("章")[1] ? item.chapterName.split("章")[1] : '') }}
                  </span>
                </div>
                <div class="time">
                  <el-button v-if="!route.query?.id" @click.stop="deleteBookMark(item)" type="danger" circle>
                    <template #icon>
                      <el-icon>
                        <Delete/>
                      </el-icon>
                    </template>
                  </el-button>
                  <p>{{ dayjs(item.updateTime).format("YYYY.MM.DD hh:mm") }}</p>
                </div>
              </li>
            </ul>
          </div>
        </el-tab-pane>
        <el-tab-pane label="我的作品" name="myWorker">
          <div class="bookMark tab-scroll">
            <el-empty v-if="myWorkList.length===0" description="你没有发布任何作品"></el-empty>
            <ul v-if="myWorkList.length>0">
              <li @click="goRead(item)" v-for="(item,index) in myWorkList" :key="item.chapterId">
                <div class="img">
                  <img :src="item.coverImage">
                </div>
                <div class="text">
                  <h3>{{ item.title }}</h3>
                </div>
                <div class="time">
                  <p>{{ dayjs(item.updateTime).format("YYYY.MM.DD hh:mm") }}</p>
                </div>
              </li>
            </ul>
          </div>
        </el-tab-pane>
        <el-tab-pane v-if="!route.query?.id" class="pane"
                     label="我的关注" name="follow">
          <div  class="likes tab-scroll ">
            <el-empty v-if="followList.length===0" description="你暂时没有关注任何作者"></el-empty>
            <ul v-if="followList.length>0">
              <li @click="goUserCenter(item)" v-for="(item,index) in followList" :key="item.id">
                <div class="img">
                  <el-avatar :size="60" :src="item.avatarUrl"></el-avatar>
                </div>
                <div class="text">
                  <h3>{{ item.name }}</h3>
                </div>
              </li>
            </ul>
          </div>
        </el-tab-pane>
        <el-tab-pane v-if="route.query?.id" class="pane"
                     label="共同关注" name="follow">
          <div  class="likes tab-scroll ">
            <el-empty v-if="commonFollowList.length===0" description="暂无共同关注"></el-empty>
            <ul v-if="commonFollowList.length>0">
              <li @click="goUserCenter(item)" v-for="(item,index) in commonFollowList" :key="item.id">
                <div class="img">
                  <el-avatar :size="60" :src="item.avatarUrl"></el-avatar>
                </div>
                <div class="text">
                  <h3>{{ item.name }}</h3>
                </div>
              </li>
            </ul>
          </div>
        </el-tab-pane>
        <el-tab-pane label="返回" name="goHome">
          <el-space style="padding: 20px" @click="()=>router.push('/user/home')">
            <el-icon>
              <Back/>
            </el-icon>
            <span>返回主页面</span>
          </el-space>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<style scoped>
#userCenter {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background: linear-gradient(135deg,
  #f5f1e8 0%,
  #e8dfd6 50%,
  #d9cfc4 100%);
  display: flex;
  justify-content: space-between;
  padding: 20px;
}

#userCenter .aside {
  width: 280px;
  height: 350px;
  text-align: center;
  border-radius: 10px;
  padding: 10px;
}

#userCenter .introduce {
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-top: 10px;
  font-size: 14px;
  color: #5c5c5c;
}

#userCenter .myInfo {
  display: flex;
  justify-content: space-between;
}

#userCenter .myInfo li {
  width: 60px;
  height: 60px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

#userCenter .myInfo li span.active, #userCenter .myInfo li p.active {
  color: #44b33e !important;
}

#userCenter .myInfo li span {
  font-size: 22px;
  font-weight: 700;
  color: #877459;
  margin-bottom: 5px;
  transition: color .5s;
}

#userCenter .myInfo li:hover span {
  color: green;
}

#userCenter .myInfo li p {
  font-size: 13px;
  color: #9b9b9b;
  transition: color .5s;
}

#userCenter .myInfo li:hover p {
  color: green;
}

#userCenter .selection {
  height: 100%;
  width: 82%;
}

#userCenter .selection {
  height: 100%;
  width: 82%;
  display: flex;
}

#userCenter .selection :deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
}

#userCenter .demo-tabs {
  height: 100%;
  display: flex;
  flex-direction: column;
}

#userCenter .el-tabs__content {
  flex: 1;
  overflow: hidden;
}

#userCenter .el-tab-pane {
  height: 100%;
}

#userCenter .tab-scroll {
  height: 100%;
  overflow-y: auto;
  padding-right: 10px;
}

#userCenter .tab-scroll li {
  width: 100%;
  height: 100px;
  margin-bottom: 20px;
  border-radius: 10px;
  transition: all .75s;
  border: 1px solid #eae6e1;
  box-shadow: 0 0 10px #eae6e1;
  display: flex;
  padding: 10px;
}

#userCenter .tab-scroll li .img {
  width: 60px;
  height: 100%;
  overflow: hidden;
  margin-right: 15px;
}

#userCenter .tab-scroll li img {
  width: 100%;
  height: 100%;
  border-radius: 10px;
}

#userCenter .tab-scroll .text {
  flex: 1;
}

#userCenter .tab-scroll .text h3 {
  font-size: 16px;
  margin-top: 10px;
}

#userCenter .tab-scroll .text p {
  color: #998e7f;
  font-size: 12px;
  margin-top: 10px;
}

#userCenter .tab-scroll span {
  color: #aba296;
  font-size: 12px;
  display: block;
  margin-top: 5px;
}

#userCenter .tab-scroll .time {
  height: 100%;
  align-content: center;
  font-size: 12px;
  color: #b1a99e;
  text-align: center;
}

#userCenter .tab-scroll li:hover {
  transform: translateY(-5px);
}
</style>