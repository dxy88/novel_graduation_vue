<script setup>
import {h, nextTick, onBeforeUnmount, onMounted, ref, toRefs, watch} from 'vue'
import leimu from '@/style/background/蕾姆.png'
import {userInfo} from '@/stores/user.js'
import {storeToRefs} from "pinia";
import request from "@/utils/request.js";
import {ElMessage, ElNotification} from "element-plus"
import router from "@/router/index.js";
import {useRoute} from "vue-router";
import {getUnReadMessage}
  from '@/utils/message.js'
import {connectSocket, closeSocket} from '@/hook/websocket.js'
/*import {message} from "ant-design-vue";*/
let users = userInfo()
let route = useRoute()
let {user} = storeToRefs(users)
let {setUserInfo, getUserInfo} = users
let findPosition = ref(true)
let personalPosition = ref(true)
let findVisual = ref(null)
let personalVisual = ref(null)
let showAvatar = ref(false)
let userBox = ref(null)
let notifyValue = ref(false)
let notify = ref(null)

showAvatar.value = !notifyValue.value
watch(notifyValue, async (newValue, oldValue) => {
  await nextTick()
  if (newValue == true) {
    showAvatar.value = false
    notify.value.style.display = 'block'
  } else {
    notify.value.style.display = 'none'
  }
})
watch(showAvatar, async (newValue, oldValue) => {
  await nextTick()
  if (newValue === true) {
    notifyValue.value = false
    userBox.value.style.display = 'block'
  } else {

    userBox.value.style.display = 'none'
  }
})


let isSun = ref(true)

onMounted(() => {
  initTheme()
})
const initTheme = () => {
  const saved = localStorage.getItem('theme')
  if (saved) {
    isSun.value = saved === 'light'
  }
  applyTheme()
}


const applyTheme = () => {
  if (isSun.value) {
    document.documentElement.classList.remove('dark')
    document.documentElement.classList.remove('isDark')
    document.documentElement.style.setProperty('--nav-bg', '#fff')
    document.documentElement.style.setProperty('--nav-text', '#333333')
    document.documentElement.style.setProperty('--nav-border', '#ddd')
    document.documentElement.style.setProperty('--nav-hover', '#ddd')
  } else {
    document.documentElement.classList.add('dark')
    document.documentElement.classList.add('isDark')
    document.documentElement.style.setProperty('--nav-bg', '#1a1a1a')
    document.documentElement.style.setProperty('--nav-text', '#e0e0e0')
    document.documentElement.style.setProperty('--nav-border', '#333')
    document.documentElement.style.setProperty('--nav-hover', '#333')
  }
  localStorage.setItem('theme', isSun.value ? 'light' : 'dark')
}


watch(isSun, (newValue, oldValue) => {
  applyTheme()
})

watch(findPosition, async (newValue, oldValue) => {
  await nextTick()
  if (newValue === false) {
    findVisual.value.style.display = 'block'
  } else {
    findVisual.value.style.display = 'none'
  }
})

watch(personalPosition, async (newValue, oldValue) => {
  await nextTick()
  if (newValue === false) {
    personalVisual.value.style.display = 'block'
  } else {
    personalVisual.value.style.display = 'none'
  }
})
onMounted(async () => {
  await nextTick()
  await setUserInfo()
})
const loginOut = async () => {
  const result = await request.post('/user/loginOut')
  if (result.code === 200) {
    ElMessage.success('退出登录成功')
    localStorage.removeItem('token')
    users.removeUserInfo()
    setTimeout(() => {
      router.replace('/user/login')
    }, 1000)
  } else {
    ElMessage.error(result.msg ?? '退出登录失败')
  }
}
/**
 * 消息订阅
 *
 * 分区板块
 *
 */
let setNotifyData = async (id)=> {
  if(!id){
    return
  }
  notifyData.value =   await getUnReadMessage(id)
}
let notifyData = ref([])

watch(()=>user?.value.id,(id)=>{
  setNotifyData(id)
  if (!id) {
    return
  }
  connectSocket(id, (data) => {
    let message = {
      userId:id,
      code: data.code,
      content: data.content,
      createTime: data.localDateTime
    }
    setNotifyData(id)
    ElNotification({
      type:data.code===200?'success':"error",
      title: data.type==='system'?"系统消息":"用户消息",
      message: data.content
    })
  })
},{
  immediate:true
})
onBeforeUnmount(() => {
  closeSocket()
})

//搜索功能

let searchValue = ref('')

let searchUlRef=ref(null)
const onSearch = async (value) => {
  await nextTick()
  if(!searchValue.value){
    return
  }else{
   await router.push({
      name:'novelSearch',
      params:{
        "searchValue":searchValue.value
      }
    })
    activeIndex.value=-1
    if (searchUlRef.value) {
      searchUlRef.value.style.pointerEvents = 'none'
      searchUlRef.value.style.transform = 'translateY(-60px)'
      searchUlRef.value.style.opacity = 0
      searchUlRef.value.style.zIndex = -1
    }
  }
}
let suggestList=ref([])
const getSuggestionList=async ()=>{
  await  nextTick()
  if(!searchUlRef.value){
    return
  }
  if(searchValue.value.trim()===''){
    searchUlRef.value.style.pointerEvents='none'
    searchUlRef.value.style.transform='translateY(-60px)'
    searchUlRef.value.style.opacity=0
    searchUlRef.value.style.zIndex=-1
    return
  }
  const result= await request.post("/chapter/suggest/list",{
     key:searchValue.value
  })
  if(result.code===200){
    suggestList.value=result.data
    if(suggestList.value.length>0){
      searchUlRef.value.style.pointerEvents='auto'
      searchUlRef.value.style.transform='translateY(-40px)'
      searchUlRef.value.style.opacity=1
      searchUlRef.value.style.zIndex=100
    }else{
      searchUlRef.value.style.pointerEvents='none'
      searchUlRef.value.style.transform='translateY(-60px)'
      searchUlRef.value.style.opacity=0
      searchUlRef.value.style.zIndex=-1
    }
  }else{
    ElMessage.error(result.msg??'获取失败')
  }
}
let activeIndex=ref(-1)

const keyDownHandler=(e)=>{
  if(e.key==='ArrowDown'){
    e.preventDefault()
    activeIndex.value=(activeIndex.value+1+suggestList.value.length)%suggestList.value.length
  }else if(e.key==='ArrowUp'){
    e.preventDefault()
    activeIndex.value=(activeIndex.value-1+suggestList.value.length)%suggestList.value.length
  }else if(e.code==='Space'){
    e.preventDefault()
    searchValue.value=suggestList.value[activeIndex.value]
  }else{
    activeIndex.value=-1
  }
}
onMounted( ()=>{
  window.addEventListener('keydown',keyDownHandler)
})
onBeforeUnmount(()=>{
  window.removeEventListener('keydown',keyDownHandler)
})


/**
 * 申请作者
 */

const authorDialogVisible = ref(false)
const authorApplyLoading = ref(false)

const authorFormRef = ref(null)
const authorForm = ref({
  penName: '',
  intro: ''
})

const authorRules = {
  intro: [
    { max: 200, message: '简介最多 200 字', trigger: 'blur' }
  ]
}
const openAuthorApply = () => {
  if (!user.value?.id) {
    ElMessage.warning('请先登录')
    return
  }
  if(user.value.role==='admin'){
    ElMessage.info('管理员用户享有最高权限')
    return
  }
  if (user.value.role === 'author') {
    ElMessage.info('你已经是作者了')
    return
  }
  authorDialogVisible.value = true
}
const submitAuthorApply = async () => {
  await authorFormRef.value.validate()
  authorForm.penName=user.value.name
  authorApplyLoading.value = true
  const result = await request.post('/messages/author/apply', authorForm.value)
  authorApplyLoading.value = false
  if (result.code === 200) {
    ElMessage.success('申请已提交，请等待审核')
    authorDialogVisible.value = false
    authorForm.penName = ''
    authorForm.intro = ''
  } else {
    ElMessage.error(result.msg ?? '申请失败')
  }
}

</script>

<template>
  <a-row :wrap="false" class="nav-row">
    <div id="navigation">
      <div @click="()=>router.push('/')" class="icon">
        <span class="iconfont icon-fuhao-yuedu"> 阅读平台</span>
      </div>
      <div class="nav">
        <ul>
          <li :class="{'underline':route.path==='/user/home'}"
              @click="()=>router.push('/user/home')">阅读首页
          </li>
          <li :class="{'underline':route.path==='/novel/search'}"   @click="findPosition=!findPosition">
            发现小说
            <span :class="{'iconfont':true,'icon-shangjiantou':!findPosition,'icon-xiajiantou':findPosition}"></span>
            <div ref="findVisual" class="findVisual">
              <ul>
                <li :class="{'colorStyle':route.path==='/novel/search'}" @click="()=>router.push('/novel/search')">搜索小说</li>
                <li @click="openAuthorApply">申请成为作者</li>
              </ul>
            </div>
          </li>
          <li :class="{'underline':route.path==='/user/center'}" @click="personalPosition=!personalPosition">
            个人空间
            <span
                :class="{'iconfont':true,'icon-shangjiantou':!personalPosition,'icon-xiajiantou':personalPosition}"></span>
            <div ref="personalVisual" class="findVisual">
              <ul class="personal">
                <li :class="{'colorStyle':route.path==='/user/center'}" @click="()=>router.push('/user/center')">个人中心</li>
                <li :class="{'colorStyle':route.path.includes('/user/center')}"
                    @click="()=>router.push({
                  path:'/user/center',
                  query:{
                    status:'favorite'
                  }
                })">我的收藏</li>
                <li @click="()=>router.push({
                  path:'/user/center',
                  query:{
                    status:'history'
                  }
                })" :class="{'colorStyle':route.path.includes('/user/center')}">阅读历史</li>
              </ul>
            </div>
          </li>
          <li @click="()=>router.push('/author/keyboard')" v-if="user.role==='author'||user.role==='admin'">作者看板</li>
          <li @click="()=>router.push('/author/creator')"
              v-if="user.role==='author'||user.role==='admin'">
            作家创作
          </li>
          <li :class="{'underline':route.path==='/admin/upload'}" v-if="user.role==='admin'"
              @click="()=>router.push('/admin/upload')">
            管理员上传
          </li>
        </ul>
      </div>
      <div v-show="!route.path.includes('/novel/search')"  class="search">
          <a-input-search
              v-model:value="searchValue"
              placeholder="搜索小说、作者…"
              enter-button
              style="width: 300px;"
              size="large"
              @input="getSuggestionList"
              @search="onSearch"
          />
        <ul ref="searchUlRef">
          <li ref="searchLiRef"
              @click="searchValue=item"
              :class="{active:index===activeIndex}"
              v-for="(item,index) in suggestList" :key="item">
            {{item}}
          </li>
        </ul>
      </div>
      <div class="other">
        <span
            style="font-size: 20px"
            @click="isSun=!isSun"
            :class="{
            'iconfont': true,
            'icon-taiyang': isSun,
            'icon-yueliang': !isSun
          }"
            class="theme-toggle">
        </span>
        <span @click="notifyValue=!notifyValue" class="iconfont icon-xiaoxi">
          <div class="number">
            {{notifyData?.filter(item=>item.userId===user?.id).length>0?
              notifyData?.filter(item=>item.userId===user?.id).length:0}}
          </div>
          <div class="notify" ref="notify" style="z-index:10">
            <h3 style="font-size:16px;">
              {{ notifyData?.filter(item=>item.userId===user?.id).length > 0 ? "最新消息" : "暂无最新消息" }}
            </h3>
            <ul>
              <li @click="()=>router.push('/message')" class="hideText" v-if="notifyData?.filter(item=>item.userId===user?.id).length>0"
                  v-for="(item,index) in notifyData?.filter(item=>item.userId===user?.id).slice(0,3)" :key="item">
                {{ item.content }}
              </li>
              <el-empty v-else style="width: 100%;height: 80px;" :image-size="100"
                        description="暂无任何消息"></el-empty>
            </ul>
            <hr>
            <span @click="()=>router.push('/message')" class="show_all_notify">查看全部消息</span>
          </div>
        </span>
        <div class="user_msg" style="z-index:10">
          <a-avatar @click="showAvatar=!showAvatar" :src="user.avatarUrl??leimu" :size="45"></a-avatar>
          <div ref="userBox" class="user_box">
            <a-space style="width:100%;border-bottom: 3px solid #ddd;">
              <h3>用户昵称</h3>
              <span class="ellipsis" style="background-color: #1e336a;border-radius: 5px">
                {{ (user.nickname === '无名' || user.nickname === '') ? '读者' : user.nickname }}
              </span>
            </a-space>
            <a-space style="width: 100%;height:160px;border-bottom: 3px solid #ddd;">
              <ul>
                <li @click="()=>router.push('/user/center')" :class="{'colorStyle':route.path==='/user/center'}" class="iconfont icon-icon7"> 个人中心</li>
                <li class="iconfont icon-shezhi" @click="()=>router.push('/user/edit')"> 编辑资料</li>
                <li @click="()=>router.push({
                  path:'/user/center',
                  query:{
                    status:'favorite'
                  }
                })" class="iconfont icon-a-shoucang-weishoucang"> 我的收藏</li>
                <li @click="()=>router.push({
                  path:'/user/center',
                  query:{
                    status:'history'
                  }
                })" class="iconfont icon-yuedulishi"> 阅读历史</li>
              </ul>
            </a-space>
            <a-space style="width: 100%">
              <div class="exit iconfont icon-tuichudenglu" @click="loginOut"> 退出登录</div>
            </a-space>
          </div>
        </div>
      </div>
    </div>
  </a-row>
  <el-dialog
      v-model="authorDialogVisible"
      title="申请成为作者"
      width="420px"
      destroy-on-close
  >
    <el-form
        ref="authorFormRef"
        :model="authorForm"
        :rules="authorRules"
        label-width="80px"
    >
      <el-form-item label="笔名" prop="name">
        <el-input
            v-model="user.name"
            placeholder="请输入你的昵称"
            maxlength="20"
            disabled
            show-word-limit
        />
      </el-form-item>

      <el-form-item label="简介" prop="intro">
        <el-input
            v-model="authorForm.intro"
            type="textarea"
            placeholder="简单介绍一下自己（可选）"
            :rows="4"
            maxlength="200"
            show-word-limit
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="authorDialogVisible = false">取消</el-button>
      <el-button
          type="primary"
          :loading="authorApplyLoading"
          @click="submitAuthorApply"
      >
        提交申请
      </el-button>
    </template>
  </el-dialog>

</template>

<style scoped>
.nav-row {
  position: sticky;
  top: 0;
  z-index: 1000;

}
#navigation .colorStyle{
  color: #09ce72 !important;
}
#navigation {
  width: 100%;
  height: 80px;
  display: flex;
  line-height: 80px;
  align-items: center;
  padding: 20px;
  z-index: 10;
  position: relative;
  justify-content: space-between;
  flex-wrap: nowrap;
  border-bottom: 1px solid var(--nav-border, #ddd);
  background-color: var(--nav-bg, #fff);
  transition: all 0.3s ease;

}

.isDark .icon .icon-fuhao-yuedu {
  color: #fff !important;
  text-shadow: 0 0 5px #fff,
  0 0 10px #fff,
  0 0 15px #fff,
  0 0 20px #ff00de,
  0 0 35px #ff00de,
  0 0 40px #ff00de,
  0 0 50px #ff00de,
  0 0 75px #ff00de;
}

#navigation::after {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  opacity: 0.2;
  background-image: radial-gradient(transparent 1px, #fff);
  background-size: 5px 5px;
  backdrop-filter: saturate(50%) blur(100px);
}

#navigation .underline::after {
  position: absolute;
  left: 14px;
  bottom: -5px;
  content: '';
  animation: slidem .75s ease forwards;
  height: 5px;
  background-color: green;
  border-radius: 5px;
}

@keyframes slidem {
  0% {
    width: 0%;
  }
  100% {
    width: 70%;
  }
}

#navigation .icon span {
  font-size: 20px;
  display: block;
  min-width: 100px;
  height: 40px;
  text-align: center;
  line-height: 40px;
  border-radius: 10px;
  font-weight: 700;
  color: var(--primary-color, #1e336a);
  transition: all 0.3s ease;
}

@media (max-width: 1200px) {
  #navigation .icon span {
    font-size: 16px;
  }
}

#navigation .icon span:hover {
  background-color: var(--nav-hover, #ddd);
}

#navigation .nav {
  min-width: 600px;
  height: 40px;
  line-height: 40px;
}

#navigation .nav ul {
  display: flex;
  justify-content: space-between;
}

#navigation .nav ul li {
  width: 100px;
  height: 100%;
  text-align: center;
  font-size: 13px;
  transition: all 0.3s ease;
  color: var(--nav-text, #333);
  cursor: pointer;
  position: relative;
}

#navigation .nav ul li:hover {
  color: var(--primary-color, #1e336a);
  background-color: var(--nav-hover, #ddd);
}

#navigation .nav ul li:nth-child(2),
#navigation .nav ul li:nth-child(3) {
  position: relative;
}

#navigation .nav ul li:nth-child(2) .findVisual,
#navigation .nav ul li:nth-child(3) .findVisual {
  width: 150px;
  position: absolute;
  left: -20px;
  top: 60px;
  transition: all 0.3s;
  display: none;
  background-color: var(--nav-bg, #fefefe);
  box-shadow: 3px 3px 10px rgba(0, 0, 0, 0.1), -3px -3px 10px rgba(0, 0, 0, 0.1);
  border-radius: 10px;
  animation: move 0.5s linear;
  z-index: 1000;
  border: 1px solid var(--nav-border, #e2e1e1);
}

#navigation .nav ul li:nth-child(2) .findVisual {
  height: 100px;
}

#navigation .nav ul li:nth-child(3) .findVisual {
  height: 150px;
}

@keyframes move {
  0% {
    top: 30px;
    left: -20px;
  }
  100% {
    top: 60px;
    left: -20px;
  }
}

#navigation .findVisual ul {
  width: 100%;
  height: 100%;
  display: block;
  border-radius: 10px;
  padding-left: 20px;
}

#navigation .findVisual ul li {
  width: 80%;
  height: 40px;
  margin-top: 10px;
  border-radius: 10px;
  line-height: 40px;
  color: var(--nav-text, #333);
}

#navigation .findVisual ul li:hover {
  background-color: var(--nav-hover, #eee);
}
#navigation .hideText{
  text-overflow:ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
#navigation .search {
  margin-top: 50px;
  top:-2px;
  position: relative;
  z-index: 100;
}
#navigation .search>ul{
  position: absolute;
  border: 1px solid orange;
  left: 0;
  transform: translateY(-60px);
  z-index:-1;
  pointer-events: none;
  width: 84%;
  border-radius: 2px;
  opacity: 0;
  transition: transform .35s ease;
}
#navigation .search>ul li{
  width: 100%;
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding-left:20px;
  background-color: rgba(255, 255, 255, 0.45);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  box-shadow: rgba(142, 142, 142, 0.19) 0px 6px 15px 0px;
  -webkit-box-shadow: rgba(142, 142, 142, 0.19) 0px 6px 15px 0px;
}
#navigation .search>ul li:hover{
  background: rgba(228, 218, 146, 0.56);
}
#navigation .search>ul li.active{
  background-color: rgba(139, 123, 123, 0.2);
}
:deep(#navigation .ant-input-group-addon .ant-btn-primary) {
  background-color: var(--primary-color, #1e336a) !important;
}

.theme-toggle {
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  color: var(--nav-text, #333);
}

.theme-toggle:hover {
  background-color: var(--nav-hover, #eee);
  transform: scale(1.1);
}

#navigation .other {
  width: 180px;
  height: 40px;
  line-height: 40px;
  display: flex;
  justify-content: space-between;
}

#navigation .other span.icon-xiaoxi {
  display: block;
  font-size: 24px;
  margin-top: -2px;
  width: 40px;
  height: 40px;
  text-align: center;
  line-height: 40px;
  border-radius: 50%;
  position: relative;
  transition: all .5s ease;
}

#navigation .other span.icon-xiaoxi .notify {
  position: absolute;
  left: -200px;
  top: 60px;
  display: none;
  border-radius: 10px;
  width: 300px;
  height: 200px;
  border: 1px solid #ddd;
  box-shadow: 0 0 5px;
  background-color: var(--nav-bg, #fff);
  border: 1px solid var(--nav-border, #333);
  font-size: 16px;
  animation: show_box 1s linear;
}

#navigation .other span.icon-xiaoxi:hover {
  background-color: var(--nav-hover, #eee);
}

#navigation .other span.icon-xiaoxi .number {
  min-width: 35px;
  height: 20px;
  background-color: #1e336a;
  position: absolute;
  left: 16px;
  top: -8px;
  border-radius: 10px;
  font-size: 12px;
  color: #fff;
  text-align: center;
  line-height: 20px;
}

#navigation .user_msg {
  width: 40px;
  height: 40px;
  position: relative;
}

#navigation .user_box {
  position: absolute;
  padding: 20px;
  left: -200px;
  border-radius: 10px;
  box-shadow: 0 0 3px;
  display: none;
  width: 250px;
  height: 300px;
  top: 60px;
  background-color: var(--nav-bg, #fff);
  border: 1px solid var(--nav-border, #333);
  animation: show_box 1s linear;
}

@keyframes show_box {
  0% {
    transform: translateY(-20px);
  }
  100% {
    transform: translateY(0px);
  }
}

#navigation .user_box h3 {
  color: #c4c4c4;
  font-weight: 400;
  margin-right: 10px;
  font-size: 14px;
}

#navigation .user_box span {
  background-color: var(--nav-bg, #1e336a);
  display: block;
  font-size: 14px;
  color: #fff;
  min-width: 40px;
  height: 20px;
  text-align: center;
  line-height: 20px;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  max-width: 100px;
}

#navigation .user_box ul {
  display: block;
  width: 200px;
  height: 160px;
}

#navigation .user_box ul li {
  width: 200px;
  height: 30px;
  line-height: 30px;
  text-align: left;
  padding-left: 20px;
  margin-top: 10px;
  border-radius: 10px;
  color: var(--nav-text, #6f6f6f);

}

#navigation .user_box ul li:hover {
  background-color: var(--nav-hover, #eee);
}

#navigation .user_box .exit {
  padding-left: 20px;

}

#navigation .user_box .exit {
  margin-top: 10px;
  width: 200px;
  height: 30px;
  line-height: 30px;
  color: var(--nav-text, #eee);
  border-radius: 10px;
}

#navigation .user_box .exit:hover {
  background-color: var(--nav-hover, #eee);
}

#navigation .other span.icon-xiaoxi .notify ul {
  width: 100%;
  height: 60%;
  overflow: hidden;
}

#navigation .other span.icon-xiaoxi .notify ul li {
  width: 100%;
  height: 30px;
  padding-left: 20px;
  margin-top: 5px;
  line-height: 30px;
  text-align: left;
}

#navigation .other span.icon-xiaoxi .notify ul li:hover {
  background-color: var(--nav-hover, #eee);
}

#navigation .other .show_all_notify {
  display: block;
  min-height: 10px;
  transition: all 1s ease;
  border-radius: 10px;
}

#navigation .other .show_all_notify:hover {
  background-color: var(--nav-hover, #eee);
}
</style>

<style>
/* 全局暗黑模式样式 */
:root {
  --primary-color: #1e336a;
}

.isDark {
  background-color: #121212;
  color: #e0e0e0;
}

.isDark body {
  background-color: #121212;
  color: #e0e0e0;
}


.isDark .ant-input {
  background-color: #2d2d2d !important;
  border-color: #444 !important;
  color: #e0e0e0 !important;
}

.isDark .ant-input::placeholder {
  color: #888 !important;
}

.isDark .ant-input-search-button {
  background-color: #2d2d2d !important;
  border-color: #444 !important;
  color: #e0e0e0 !important;
}

.isDark .ant-btn-primary {
  background-color: var(--primary-color, #1e336a) !important;
  border-color: var(--primary-color, #1e336a) !important;
}

.isDark .nav ul li:hover {
  color: #fefefe !important;
}

</style>