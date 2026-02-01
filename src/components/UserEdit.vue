<script setup>

import Navigation from "@/components/common/Navigation.vue";
import {ref} from 'vue'
import request from "@/utils/request.js";
import {ElMessage} from "element-plus";
import {userInfo} from '@/stores/user.js'
import router from "@/router/index.js";
const users=userInfo()
let {setUserInfo,getUserInfo} =users
let percent=ref(0)
let isTrue=ref(true)
const suffixData=['image/png',"image/jpeg","image/webp","image/gif","image/svg+xml",
"image/bmp","image/tiff","image/x-icon","image/vnd.microsoft.icon"]
const uploadChange=async (file,files)=>{
  imageUrl.value=''
  let fileType= file.raw.type
  if(suffixData.includes(fileType.toLowerCase())){
    const formData=new FormData()
    formData.append('file',file.raw)
    const result=await request.post('/image/upload',formData,{
      headers:{
        "Content-Type":'multipart/form-data'
      }
    })
    if(result.code===200){
      imageUrl.value=result.data
      ElMessage.success("文件上传成功")
      if(isTrue.value===true){
        percent.value=percent.value+25
      }
      isTrue.value=false
    }else{
      ElMessage.error(result.msg??"文件上传失败")
    }
  }else{
    ElMessage.warning("请上传图片格式")
    return
  }
}
let imageUrl=ref('')
let form=ref(null)
let ruleForm=ref({
  nickname:'',
  avatarUrl:'',
  gender:'',
  introduce:''
})
let inputTrue=ref(true)
const inputChange=()=>{
  if(!ruleForm.value.nickname){
    percent.value-=25
    inputTrue.value=true
  }else{
    if(inputTrue.value){
      percent.value+=25
      inputTrue.value=false
    }
  }
}
let genderTrue=ref(true)
const genderChange=()=>{
  if(!ruleForm.value.gender){
    percent.value-=25
    genderTrue.value=true
  }else{
    if(genderTrue.value){
      percent.value+=25
      genderTrue.value=false
    }
  }
}
let textAreaTrue=ref(true)
const textAreaChange=()=>{
  if(!ruleForm.value.introduce){
    percent.value-=25
    textAreaTrue.value=true
  }else{
    if(textAreaTrue.value){
      percent.value+=25
      textAreaTrue.value=false
    }
  }
}
const submitForm=async ()=>{
  /*
  * 注释代码强制上传头像
  * */
 /* if(imageUrl.value){
    ruleForm.value.avatarUrl= imageUrl.value
  }else{
    ElMessage.info("必选项用户头像")
    return
  }*/
 if(!ruleForm.value.avatarUrl&&!ruleForm.value.introduce&&!ruleForm.value.gender&&!ruleForm.value.nickname){
   return
 }
 const result= await request.put('/user/edit',ruleForm.value)
  if(result.code===200){
    ElMessage.success('编辑成功')
    await setUserInfo()
  }else{
    ElMessage.error(result.msg??"编辑失败")
  }
  await clearData()
}
const clearData=async ()=>{
  ruleForm.value={
    nickname:'',
    avatarUrl:'',
    gender:'',
    introduce:''
  }
  imageUrl.value=''
  percent.value=0
  inputTrue.value=true
  isTrue.value=true
  textAreaTrue.value=true
  genderTrue.value=true
}
</script>

<template>
  <div id="userEdit">
    <navigation></navigation>
    <div class="edit">
      <div class="left">
        <span class="iconfont icon-zuojiantou"></span>
        <span @click="()=>router.push('/user/center')">返回个人中心</span>
        <h3>编辑个人资料</h3>
      </div>
      <div class="right">
        <div class="top">
           <div class="light">
             <svg t="1765953074184" class="icon" viewBox="0 0 1024 1024" version="1.1"
                  xmlns="http://www.w3.org/2000/svg" p-id="2904" width="200" height="200">
               <path id="path" class="light-path" d="M512 0C311.466667 0 149.333333 157.866667 149.333333 349.866667c0 102.4
               46.933333 198.4 125.866667 264.533333 17.066667 12.8 25.6 34.133333 25.6 55.466667v29.866666c0
               38.4 32 70.4 68.266667 70.4h283.733333c38.4 0 68.266667-32 68.266667-70.4v-29.866666c0-21.333333 8.533333-40.533333 25.6-55.466667 78.933333-66.133333 125.866667-162.133333 125.866666-264.533333C874.666667 157.866667 712.533333 0 512 0z m209.066667 580.266667c-25.6 21.333333-40.533333 53.333333-40.533334 87.466666v29.866667c0 14.933333-12.8 27.733333-25.6 27.733333H369.066667c-14.933333 0-25.6-12.8-25.6-27.733333v-29.866667c0-34.133333-14.933333-66.133333-40.533334-87.466666C232.533333 522.666667 192 439.466667 192 349.866667 192 181.333333 334.933333 42.666667 512 42.666667s320 138.666667 320 307.2c0 89.6-40.533333 172.8-110.933333 230.4zM691.2 187.733333c-44.8-49.066667-102.4-74.666667-164.266667-74.666666-12.8 0-21.333333 8.533333-21.333333 21.333333s8.533333 21.333333 21.333333 21.333333c64 0 108.8 34.133333 134.4 61.866667 38.4 42.666667 61.866667 100.266667 64 155.733333 0 10.666667 8.533333 19.2 19.2 19.2 12.8 0 21.333333-8.533333 21.333334-21.333333-2.133333-66.133333-29.866667-134.4-74.666667-183.466667zM661.333333 810.666667H362.666667c-12.8 0-21.333333 8.533333-21.333334 21.333333s8.533333 21.333333 21.333334 21.333333h298.666666c12.8 0 21.333333-8.533333 21.333334-21.333333s-8.533333-21.333333-21.333334-21.333333z m-42.666666 85.333333H405.333333c-12.8 0-21.333333 8.533333-21.333333 21.333333s8.533333 21.333333 21.333333 21.333334h213.333334c12.8 0 21.333333-8.533333 21.333333-21.333334s-8.533333-21.333333-21.333333-21.333333z m-42.666667 85.333333h-128c-12.8 0-21.333333 8.533333-21.333333 21.333334s8.533333 21.333333 21.333333 21.333333h128c12.8 0 21.333333-8.533333 21.333333-21.333333s-8.533333-21.333333-21.333333-21.333334z"
                      p-id="2905"></path>
             </svg>
           </div>
          <div class="content">
            <h3>完善你的个人资料</h3>
            <p>你的资料已经完成{{percent}}%,补充个人简介让更多人认识你哦</p>
            <el-progress style="width: 360px" :text-inside="false" :stroke-width="6" :percentage="percent" />
          </div>
        </div>
        <div class="bottom">
          <el-upload
              class="upload-demo"
              drag
              :auto-upload="false"
              :on-change="uploadChange"
              :show-file-list="false"
          >
            <template v-if="!imageUrl">
              <el-icon class="el-icon--upload"><upload-filled /></el-icon>
              <div class="el-upload__text">
                拖拽上传 或 <em>点击上传头像</em>
              </div>
            </template>
            <template v-else>
              <div class="el-upload-text">
                <el-image :src="imageUrl" style="max-height: 400px"></el-image>
              </div>
            </template>
          </el-upload>
          <el-form
              ref="form"
              style="max-width: 1000px;width: 100%;"
              :model="ruleForm"
              label-width="100px"
              class="demo-ruleForm"
          >
            <el-form-item label="昵称" prop="nickname">
              <el-input show-word-limit="15"  @change="inputChange" placeholder="最多15个字符" maxlength="15" v-model="ruleForm.nickname" type="text" autocomplete="off" />
            </el-form-item>
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="ruleForm.gender">
                <el-radio @change="genderChange" value="男">男</el-radio>
                <el-radio @change="genderChange" value="女">女</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="个人简介" prop="introduce">
              <el-mention
                  @change="textAreaChange"
                  maxlength="300"
                  v-model="ruleForm.introduce"
                  type="textarea"
                  :rows="10"
                  show-word-limit="show-word-limit"
                  style="width: 620px;"
                  placeholder="最多300个字符"
              />
            </el-form-item>
            <el-form-item>
              <el-button class="submitButton" @click="submitForm" style="width: 40%;background-color:#1e336a;">
                保存修改
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>
  </div>

</template>

<style scoped>
#userEdit {
  --edit-bg: #f9f9f9;
  --edit-text: #666666;
}

#userEdit .edit {
  display: flex;
  padding: 50px 200px;
  justify-content: space-between;
  width: 100%;
  height: calc(100vh - 80px);
  background-color: var(--nav-bg, #f9f9f9);
}

#userEdit .edit .left {
  min-width: 400px;
  height: 100%;
  text-align: center;
  margin-right: 10px;
}

#userEdit .edit .left > span {
  font-size: 16px;
  color: var(--edit-text, #666666);
}

#userEdit .edit .left > h3 {
  margin-top: 16px;
  font-size: 26px;
}

#userEdit .left > span:nth-child(1) {
  margin-right: 10px;
}

#userEdit .edit .right {
  width: 1000px;
  height: 100%;
  padding:20px;
}
#userEdit .icon{
  width: 26px;
  height: 26px;
}
#userEdit .icon:hover .light-path{
  animation: slide 2s  linear forwards;
}
#userEdit .light-path{
  fill: none !important;
  stroke: #4994ec !important;
  stroke-width: 10px !important;
  stroke-dasharray: 7084;
  stroke-dashoffset: 0;

}
@keyframes slide {
  0%{
    stroke-dashoffset: 7084;
  }
  100%{
    stroke-dashoffset: 0;
  }
}
#userEdit .light{
  margin-right: 10px;
}
#userEdit .top{
  display: flex;
  padding-left: 10px;
  background:linear-gradient(105deg, #f0f6fe);
  align-items: center;
  border-radius: 10px;
}
#userEdit .content h3{
  color:#223bb1;
  font-size: 14px;
}
#userEdit .content p{
  color:#2f47b5;
  font-size: 13px;
}
#userEdit .bottom{
  margin-top: 30px;
  z-index: -1;
}
#userEdit .demo-ruleForm{
  margin-top:30px;

}
#userEdit .submitButton{
  color:#fff;
  border:0px;
  margin-left: 600px;
}
</style>

