<script setup>
import {nextTick, onMounted, ref} from "vue";
import request from '@/utils/request.js'
import {userInfo} from '@/stores/user.js'
import {storeToRefs} from "pinia";
import {ElMessage} from "element-plus";
import {UserFilled} from "@element-plus/icons-vue";
import {computedTimeFunction} from '@/utils/computedTime.js'
import dayjs from "dayjs";
import {messagesInfo} from '@/stores/unread.js'
let messageInfo =messagesInfo()
let {allList,readList}=storeToRefs(messageInfo)
let  {setUnreadMessage,setAllMessage}=messageInfo
let users=userInfo()
let {user}=storeToRefs(users)
let {setUserInfo}=users
const getList=async ()=>{
  if(!user.value){
     return
  }
  await setAllMessage(user.value.id)
}
onMounted(async ()=>{
  await  nextTick()
  await setUserInfo()
  await  getList()
})
const deleteMessage=async(id)=>{
  const result=  await request.delete(`/messages/delete/${id}`)
  if(result.code===200){
    ElMessage.success('删除成功')
    await getList()
  }else{
    ElMessage.error(result.msg??'删除失败')
  }
}
const confirmRead=async (id)=>{
  const result =await request.put("/messages/update",null,{
    params:{
      id:id
    }
  })
  if(result.code==200){
    await getList()
    await  setUnreadMessage(user.value.id)
  }else{
    ElMessage.error(result.msg??'消息确认失败')
  }
}
</script>

<template>
    <div id="messageAll">
      <div class="message" v-if="allList?.length>0">
        <div class="flex flex-wrap gap-4">
          <div v-for="(item,index) in allList" :key="item.id" class="cardMessage" >
            <div class="left">
              <div class="icon">
               <el-avatar fit="fit" :icon="UserFilled" :src="item.userVo.avatarUrl" size="large"></el-avatar>
              </div>
              <div class="msg">
                <div class="name">
                  <el-tag :type="item.userVo.role==='admin'?'success':
                  (item.userVo.role==='author'?'primary':'info')"
                          style="width: 50px" round :size="'small'" :effect="'dark'">
                    {{item.userVo.role==='admin'?'管理员':(item.userVo.role==='author'?'作者':"普通用户")}}
                  </el-tag>
                  <span style="font-size: 14px;margin-left:5px;">{{item.userVo.nickname}}</span>
                </div>
                <p  class="showMsg">{{item.content}}</p>
                <div class="status" style="display:flex;align-items: center;">
                  <div class="circle" :style="{backgroundColor:item.watchFlag===1?'#25d671':'red'}"></div>
                  <span style="font-size: 12px">{{item.watchFlag===0?'未读':'已读'}}</span>
                </div>
              </div>
            </div>
            <div class="right">
              <p class="createTime">{{dayjs(item.createTime).format("YYYY-MM-DD HH:mm:ss")}}</p>
              <p class="parseTime">{{computedTimeFunction(item.createTime)}}</p>
              <el-space style="margin-top:10px">
                <el-button @click="confirmRead(item.id)" type="success" circle :size="'small'">
                  <template #icon>
                    <el-icon><Pointer /></el-icon>
                  </template>
                </el-button>
                <el-button @click="deleteMessage(item.id)" type="danger" circle :size="'small'">
                  <template #icon>
                    <el-icon><Delete/></el-icon>
                  </template>
                </el-button>
              </el-space>
            </div>
          </div>
        </div>
      </div>
      <div v-else>
        <el-empty :image-size="200" />
      </div>
    </div>
</template>

<style scoped>
#messageAll .message{
  padding: 20px;
}
#messageAll .cardMessage{
  width: 100%;
  min-height: 100px;
  display: flex;
  padding:20px;
  border-radius: 20px;
  margin-bottom:10px;
  flex-direction: row;
  justify-content: space-between;
  background-color: #ecf0fe;
  align-items: center;
}
#messageAll .cardMessage .left{
  display: flex;
  flex:1;
}
#messageAll .cardMessage .right{
  min-width: 100px;
}
#messageAll .cardMessage .left .msg{
  display: flex;
  margin-left: 20px;
  flex-direction: column;
}
#messageAll .cardMessage .left .msg .showMsg{
  margin: 10px 0px 10px 0px;
  font-size: 13px;
  color: #3c3131;
  max-width: 300px;
  overflow-wrap: break-word;
  white-space: pre-wrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 13;
  -webkit-box-orient: vertical;
  line-height: 1.5;
  max-height: 14.5em;
}
#messageAll .cardMessage .circle{
  width: 5px;
  height: 5px;

  border-radius: 5px;
  margin-right: 10px;
}
#messageAll .right .createTime{
  font-size: 14px;
  color:#a8a8ab;
}
#messageAll .right .parseTime{
  color: #209a61;
  font-size: 13px;
}
</style>