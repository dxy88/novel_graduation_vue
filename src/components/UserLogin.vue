<script setup>

import Navigation from "@/components/common/Navigation.vue";
import {nextTick, onMounted, ref} from 'vue'
import router from "@/router/index.js";
import request from "@/utils/request.js";
import {ElMessage} from "element-plus";
let ruleFormRef=ref(null)
let passwordValue=ref(null)
let form=ref({
  email:'',
  phone:'',
  password:''
})
let tempFormData=ref({
  account:'',
  password:''
})
let account=ref('')
let blockValue=ref(null)
let slideValue=ref(false)
const goBack=()=>{
  router.push('/welcome')
}
const slide_function=async ()=>{
  slideValue.value=!slideValue.value
  await  nextTick()
  if(slideValue.value===true){
    blockValue.value.style.backgroundColor='#447dfc'
    blockValue.value.style.transform='translateX(15px)'
    passwordValue.value.autocomplete='on'
  }else{
    blockValue.value.style.backgroundColor='#a3a2a2'
    blockValue.value.style.transform='translateX(0px)'
    passwordValue.value.autocomplete='off'
  }
}
onMounted( ()=>{
    let password= localStorage.getItem('password')??''
    if(password!=''&&password!==null){
      tempFormData.value.password=password
    }
})
const validEmail=(value)=>{
  let regex=/^[a-zA-Z0-9]+([._-]?[a-zA-Z0-9]+)*@[a-zA-Z0-9]+([.-]?[a-zA-Z0-9]+)*\.[a-zA-Z]{2,}$/
  return regex.test(value)
}
const validPhone=(value)=>{
  let regex=/^1[3-9]\d{9}$/
  return regex.test(value)
}
const validateAccount=(rule,value,callback)=>{
  if(value===null||value===''){
    callback(new Error('输入不能为空'))
  }else if(!validPhone(value)&&!validEmail(value)){
    callback(new Error("邮箱或手机号校验失败"))
  }else{
    callback()
  }
}
const rules=ref({
  account:[{required:true,message:"请输入邮箱或者手机号",trigger:'blur'},
    {validator:validateAccount,trigger: 'blur'}],
  password:[{required:true,message:"请输入密码",trigger:'blur'},
    {pattern:/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/,message:"密码格式校验失败",trigger: "blur"}],
})
const login=async ()=>{
  try {
    let valid= await ruleFormRef.value.validate()
  }catch (e){
    ElMessage.error('表单校验失败')
    return
  }
  form.value.password= tempFormData.value.password
  if(validEmail(tempFormData.value.account)){
    form.value.email=tempFormData.value.account
  }else if(validPhone(tempFormData.value.account)){
    form.value.phone=tempFormData.value.account
  }
  const result=await request.post("/user/login",form.value)
  if(result.code===200){
    ElMessage.success(result.msg)
    localStorage.setItem('token',result.data)
    if(slideValue.value===true){
      localStorage.setItem('password',form.value.password)
    }else{
      if(localStorage.getItem('password')){
        localStorage.removeItem('password')
      }
    }
    await router.push('/user/home')
  }else{
    ElMessage.error(result.msg??'登录失败')
  }
}
document.documentElement.classList.remove('dark')
document.documentElement.classList.remove('isDark')
</script>

<template>
  <div id="user_login">
<!--    <Navigation></Navigation>-->
    <div class="welcome_back">
      <div class="go_back">
        <span @click="goBack" class="iconfont icon-zuojiantou"
              style="color:var(--bg-text,#858585);font-size: 20px"></span>
        <h3 style="text-align: center;font-size: 25px;margin-top: 20px;">欢迎回来</h3>
      </div>
      <el-form
          ref="ruleFormRef"
          style="max-width: 400px;margin: auto"
          :model="tempFormData"
          label-position="top"
          :rules="rules"
          label-width="auto"
          class="demo-ruleForm"
      >
        <el-form-item label="账号" prop="account">
          <el-input v-model="tempFormData.account" type="text"
                    placeholder="请输入您的邮箱或手机号"
                    autocomplete="on" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input ref="passwordValue" v-model="tempFormData.password" type="password"
                    placeholder="请输入您的密码" show-password autocomplete="on">

          </el-input>
        </el-form-item>
        <el-form-item>
          <div class="slide">
            <div ref="blockValue" @click="slide_function" class="block"></div>
          </div>
          <div class="slide_line" style="display: flex;justify-content: space-between">
           <span @click="slide_function" style="color:#a3a2a2;">记住密码</span>
           <span @click="()=>router.push('/user/forgetPassword')" style="color:#447dfc">忘记密码?</span>
         </div>
        </el-form-item>
        <el-form-item>
          <el-button @click="login" style="width: 100%;background-color: #1e336a;color:#fff">登录</el-button>
        </el-form-item>
      </el-form>
      <div class="no_account">
        <span>没有账号?</span>
        <span @click="()=>router.push('/user/register')" style="color:#447dfc" class="go_register">立即注册</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
  #user_login{
    width: 100%;
    height: 100vh;
  /*  background:url("@/style/background/miku.png") no-repeat center/cover;*/
    background: #84AF9B;
    overflow: hidden;
  }

  #user_login .welcome_back{
    margin:100px auto;
    width: 500px;
    height: 600px;
    border-radius: 10px;
    box-shadow: 0 0 10px rgba(255,255,255,0.6),
    0 0 20px rgba(255,255,255,0.6),
    0 0 50px rgba(255,255,255,0.6);
    background-color: rgba(255, 255, 255, 0.6);
    opacity: 0.9;
    padding: 20px;
    transition: all .5s ease-in-out;
  }
  #user_login .welcome_back:hover{
    opacity: 1;
    backdrop-filter: blur(2px);
    background-color: rgba(255, 255, 255, 0.8);
  }
  #user_login .slide{
    width: 30px;
    height: 20px;
    border-radius: 5px;
    border: 1px solid #a3a2a2;
    margin-right: 10px;
    line-height: 20px;
    padding: 3px;
  }
  #user_login .slide .block{
    width:10px;
    height: 10px;
    transition: all 1s ease;
    border-radius: 2px;
    margin-top: 2px;
    background-color: #a3a2a2;

  }
  #user_login .slide_line{
    width: 350px;
    height: 30px;
  }
  #user_login .no_account{
    height: 40px;
    margin-top: 50px;
    text-align: center;
    line-height: 40px;
    font-size: 14px;
  }
  #user_login .no_account span:nth-child(1){
    color:var(--bg-text,#5c5c5c);
    margin-right: 10px;
  }
</style>