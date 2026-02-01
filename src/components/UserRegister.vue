<script setup>
import {onMounted, ref, watch} from 'vue'
import router from "@/router/index.js";
import {ElMessage} from "element-plus";
import  request from "@/utils/request.js";

const form = ref({
  name: '',
  email: "",
  phone: "",
  password: '',
  checkPassword: ""
})
const validatePassword=(rule,value,callback)=>{
  if(value===''||value==null){
    callback(new Error('输入不能为空'))
  }
  else if(value!==form.value.password){
    callback(new Error('密码输入不一致'))
  }else {
    callback()
  }
}
const rules = ref({
  name: [{required: true, message: "请输入用户名", trigger: "blur"},
    {min: 6, max: 20, message: "请输入6-20位字符或数字", trigger: "blur"}],
  email: [{required: true, message: "请输入邮箱", trigger: "blur"},
    {pattern:/^[a-zA-Z0-9]+([._-]?[a-zA-Z0-9]+)*@[a-zA-Z0-9]+([.-]?[a-zA-Z0-9]+)*\.[a-zA-Z]{2,}$/, message: "邮箱格式校验失败", trigger: "blur"}],
  phone:[{required:true,message:"请输入手机号",trigger:'blur'},
    {pattern:/^1[3-9]\d{9}$/,message:'手机号格式校验失败',trigger: 'blur'}],
  password:[{required:true,message:"请输入密码",trigger:'blur'},
    {pattern:/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/,message:"密码格式校验失败",trigger: "blur"}],
  checkPassword:[{required:true,message:"请输入校验密码",trigger:'blur'},
    {validator:validatePassword,trigger:'blur'}],

})
let ruleFormRef=ref(null)
let agreement = ref(false)

const submitForm = async () => {
  try{
    let valid=await ruleFormRef.value.validate()
  }catch (e){
    ElMessage.error('表单校验失败')
    return
  }

  if (agreement.value === false) {
    ElMessage.warning('请先勾选阅读选项')
    return
  }
  const result=await request.post("/user/register",form.value)
  if(result.code===200){
    ElMessage.success('注册成功,即将前往登录页面')
    clearForm()
    setTimeout(()=>{
      router.push('/user/login')
    },1000)
  }else{
    clearForm()
    ElMessage.error(result.msg||'服务器内部错误')
  }

}
const clearForm=()=>{
  form.value={
    name: '',
    email: "",
    phone: "",
    password: '',
    checkPassword: ""
  }
}
const goBack = () => {
  router.push('/welcome')
}

</script>

<template>
  <div id="user_register">
    <div class="reBack">
      <span  @click="goBack" class="iconfont icon-zuojiantou">&nbsp;&nbsp;返回欢迎页</span>
    </div>
    <div class="form">
      <div class="title">
        <h3>创建您的账户</h3>
        <p>加入我们，开启您的阅读之旅</p>
      </div>
      <el-form
          ref="ruleFormRef"
          style="margin-top:10px;width: 100%;padding-left: 40px;padding-right: 40px;"
          :model="form"
          status-icon
          :rules="rules"
          label-position="top"
          label-width="100px"
          class="demo-ruleForm"
      >
        <el-form-item label="用户名" prop="name">
          <el-input clearable v-model="form.name" placeholder="设置一个独特的用户名(6-20位任意字母或数字)" type="text"
                    autocomplete="on"></el-input>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input clearable v-model="form.email" placeholder="邮箱用于找回密码" type="text"
                    autocomplete="on"></el-input>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input clearable v-model="form.phone" placeholder="手机用于找回密码" type="text"
                    autocomplete="on"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input show-password clearable v-model="form.password" placeholder="至少8位，包含字母和数字" type="password"
                    autocomplete="on"></el-input>
        </el-form-item>
        <el-form-item label="确认密码" prop="checkPassword">
          <el-input show-password clearable v-model="form.checkPassword" placeholder="再次输入密码" type="password"
                    autocomplete="on"></el-input>
        </el-form-item>
        <el-form-item>
          <div class="agreement">
            <el-checkbox v-model="agreement">我已阅读并同意
              <i>
                用户服务协议</i>和 <i>隐私政策</i>
            </el-checkbox>
          </div>
        </el-form-item>
        <el-form-item>
          <el-button style="width: 100%;background-color: #1e336a" type="primary" @click="submitForm">
            注册
          </el-button>
        </el-form-item>
      </el-form>
      <div>
        <span>已有账号?
          <router-link to="/user/login" style="text-decoration: underline;">立即登录</router-link>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
#user_register {
  width: 100%;
  min-height: 100vh;
/*  background:url("@/style/background/miku.png") no-repeat center/cover;*/
  background-color:var(--register-bg);
  overflow: hidden;
}
#user_register .reBack {
  width: 500px;
  margin: 10px auto;
  color: #6e6e6e;
}

#user_register .form {
  width: 500px;
  height: 800px;
  text-align: center;
  padding: 20px;
  border-radius: 10px;
  margin: 20px auto;
  box-shadow: 0 0 10px rgba(255,255,255,0.6),
  0 0 20px rgba(255,255,255,0.6),
  0 0 50px rgba(255,255,255,0.6);
  background-color: rgba(255, 255, 255, 0.6);
  opacity: 0.9;
  transition: all .5s ease-in-out;

}

#user_register .form:hover{
  opacity: 1;
  backdrop-filter: blur(2px);
  background-color: rgba(255, 255, 255, 0.8);
}
#user_register .form:hover  .title>p{
  color:#000;
}
#user_register .form .title h3 {
  font-weight: 700;
  font-size: 26px;
}

#user_register .form .title p {
  color: #c3c3c3;
  font-size: 14px;
  margin-top: 10px;
}

i {
  font-size: 14px;
  font-style: normal;
  color: #283c70;
  text-decoration: underline;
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

/* 修复Ant Design组件在暗黑模式下的样式 */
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
</style>