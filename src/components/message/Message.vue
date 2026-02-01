<script setup>

import router from "@/router/index.js";
import {HomeFilled} from "@element-plus/icons-vue";
import {userInfo} from '@/stores/user.js'
import {storeToRefs} from "pinia";
import {messagesInfo} from '@/stores/unread.js'
import {nextTick, ref, onMounted, watch} from "vue";
import request from "@/utils/request.js";
import {ElMessage, ElMessageBox} from "element-plus";

let messageInfo = messagesInfo()
let {unreadList} = storeToRefs(messageInfo)
let {setUnreadMessage, setReadMessage, setAllMessage} = messageInfo
let users = userInfo()
let {user} = storeToRefs(users)
let {setUserInfo} = users
let lengths = ref(0)
const getList = async () => {
  if (!user.value) {
    return
  }
  await setUnreadMessage(user.value.id)
  lengths.value = unreadList.value.length
}
watch(() => unreadList.value.length, (newValue) => {
  lengths.value = newValue
})
onMounted(async () => {
  await nextTick()
  await setUserInfo()
  if (!user.value) {
    return
  }
  await getList()
})
const remarkAllRead = async () => {

  if (!user.value.id) {
    return
  }
  const result = await request.put(`/messages/update/all/${user.value.id}`)
  if (result.code === 200) {
    ElMessage.success(result.data??'修改成功')
    await setUnreadMessage(user.value.id)
    await setReadMessage(user.value.id)
    await setAllMessage(user.value.id)
  } else {
    ElMessage.error(result.msg??"修改失败")
  }
}
const deleteAll = async () => {
  try{
    await ElMessageBox.confirm(
        '你确定要删除所有消息?',
        '警告',
        {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'warning',
        }
    )
    const result= await request.delete(`/messages/delete/all/${user.value.id}`)
    if(result.code===200){
      ElMessage.success(result.data??'删除成功')
      await setUnreadMessage(user.value.id)
      await setReadMessage(user.value.id)
      await setAllMessage(user.value.id)
    }else{
      ElMessage.error(result.msg??'删除失败')
    }
  }catch (e){
    ElMessage({
      type:'info',
      message:"删除任务取消"
    })
  }
}
document.documentElement.classList.remove('dark')
document.documentElement.classList.remove('isDark')
</script>

<template>
  <div id="message">
    <div class="box">
      <div class="header">
        <el-space>
          <el-icon color="#fff" :size="22">
            <Message/>
          </el-icon>
          <h3 style="color:#fff">消息通知</h3>
        </el-space>
        <el-space>
          <router-link to="/message/all" class="default-class" active-class="active-class">全部</router-link>
          <router-link to="/message/unread" class="default-class" active-class="active-class">未读</router-link>
          <router-link to="/message/read" class="default-class" active-class="active-class">已读</router-link>
        </el-space>
      </div>
      <div class="content">
        <router-view></router-view>
      </div>
      <div class="bottom">
        <div class="bt-left">
          <p style="font-size: 14px;color:#666666;">未读消息:&nbsp;<span>{{ lengths }}条</span></p>
        </div>
        <div class="bt-right">
          <el-space>
            <el-button type="primary" @click="remarkAllRead">全部标记为已读</el-button>
            <el-button type="default" @click="deleteAll">清空全部</el-button>
          </el-space>
        </div>
      </div>
    </div>
    <div class="goBack">
      <el-button type="info" style="background: #84AF9B" @click="()=>router.push('/user/home')">
        <template #icon>
          <el-icon>
            <HomeFilled/>
          </el-icon>
        </template>
        <span>返回主页</span>
      </el-button>
    </div>
  </div>
</template>

<style scoped>
#message {
  width: 100%;
  height: 100vh;
  background-image: linear-gradient(120deg, #84fab0 0%, #8fd3f4 100%);
  overflow: hidden;
}

#message .box {
  width: 700px;
  color:#000;
  height: 500px;
  background: #fff;
  display: flex;
  flex-direction: column;
  border-radius: 20px;
  margin: 150px auto;
}

#message .box .header {
  padding-left: 20px;
  padding-right: 20px;
  width: 100%;
  flex-shrink: 0;
  height: 80px;
  display: flex;
  justify-content: space-between;
  line-height: 80px;
  background-image: linear-gradient(-225deg, #50cc7f 0%, #f5d100 100%);
  border-radius: 10px 10px 0px 0px;
}

#message .default-class, .active-class {
  width: 80px;
  height: 40px;
  line-height: 40px;
  color: #fff;
  transition: all .75s ease;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 55px;
  text-align: center;
}

#message .active-class {
  color: #84AF9B;
  border-radius: 56px;
  background: #e0e0e0;
  box-shadow: 5px 5px 14px #5a5a5a,
  -5px -5px 14px #ffffff;
}

#message .goBack {
  position: fixed;
  right: 20px;
  bottom: 100px;
}

#message .content {
  width: 100%;
  flex: 1;
  scroll-behavior: smooth;
  overflow-y: auto;
  border-bottom: 1px dashed #000;
}

#message .bottom {
  width: 100%;
  flex-shrink: 0;
  height: 80px;
  display: flex;
  padding: 20px;
  justify-content: space-between;
  align-items: center;
  border-radius: 0px 0px 20px 20px;
  position: sticky;
  bottom: 0;
}

#message .content::-webkit-scrollbar {
  width: 10px;
  height: 8px;
}

#message .content::-webkit-scrollbar-track {
  background-color: #f1f1f1;
  border-radius: 10px;
}

#message .content::-webkit-scrollbar-thumb {
  background-color: rgba(46, 235, 46, 0.85);
  border-radius: 10px;
  min-height: 100px !important;
}

li {
  width: 100%;
  height: 40px;
}
</style>