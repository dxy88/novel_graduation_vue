<script setup>
import {nextTick, onMounted, onUnmounted, ref, watch} from 'vue'
import router from "@/router/index.js";
import resetPasswordSvg from '@/style/svg/resetPassword.svg'

const active = ref(1)
import request from '@/utils/request.js'
import {ElMessage} from "element-plus";
import {Lock} from "@element-plus/icons-vue";

const next = () => {
  if (active.value++ > 3) active.value = 0
}
let isTrue = ref(true)

let firstFormData = ref({
  phone: '',
  email: '',
  code: ''
})
let timeInit = ref({
  isTrue: true,
  second: 60,
})
let timer = ref(null)
let code = ref(null)
const getEmailCode = async () => {
  await nextTick()
  if (firstFormData.value.email === null || firstFormData.value.email === '' || (!validEmail(firstFormData.value.email))) {
    ElMessage.warning('请先输入邮箱')
    return
  }
  timeInit.value.isTrue = false
  timeInit.value.second = 60
  timer.value = setInterval(() => {
    if (timeInit.value.second <= 0) {
      clearInterval(timer.value)
      timeInit.value.isTrue = true
      return
    } else {
      timeInit.value.second = timeInit.value.second - 1
    }
  }, 1000)
  let result = await request.get(`/user/code/email`, {
    params: {
      email: firstFormData.value.email
    }
  })
  if (result.code === 200) {
    ElMessage.success('验证码为' + result.data)
  } else {
    ElMessage.error(result.msg ?? '请求失败')
  }
}
const getPhoneCode = async () => {
  await nextTick()
  if (firstFormData.value.phone === null || firstFormData.value.phone == '' || (!validPhone(firstFormData.value.phone))) {
    ElMessage.warning('请先输入手机号')
    return;
  }
  timeInit.value.isTrue = false
  timeInit.value.second = 60
  timer.value = setInterval(() => {
    if (timeInit.value.second <= 0) {
      clearInterval(timer.value)
      timeInit.value.isTrue = true
      return
    } else {
      timeInit.value.second = timeInit.value.second - 1
    }
  }, 1000)
  let result = await request.get(`/user/code/sms`, {
    params: {
      phone: firstFormData.value.phone
    }
  })
  if (result.code === 200) {
    ElMessage.success('验证码为' + result.data)
  } else {
    ElMessage.error(result.msg ?? '请求失败')
  }
}
const validEmail = (email) => {
  let regex = /^[a-zA-Z0-9]+([._-]?[a-zA-Z0-9]+)*@[a-zA-Z0-9]+([.-]?[a-zA-Z0-9]+)*\.[a-zA-Z]{2,}$/
  return regex.test(email)
}
const validPhone = (phone) => {
  let regex = /^1[3-9]\d{9}$/
  return regex.test(phone)
}
const validCode = (code) => {
  let regex = /^\d{6}/
  return regex.test(code)
}
onUnmounted(() => {
  clearInterval(timer.value)
})
let validPhoneFormData = ref({
  phone: ''
})
let validEmailFormData = ref({
  email: ''
})
const firstValidPhone = async () => {
  if (firstFormData.value.phone === null || firstFormData.value.phone === '' || !validPhone(firstFormData.value.phone)) {
    ElMessage.warning('手机号不能为空')
    return
  }
  if (firstFormData.value.code === null || firstFormData.value.code === '' || !validCode(firstFormData.value.code)) {
    ElMessage.warning('短信验证码不能为空')
    return
  }
  validPhoneFormData.value.phone = firstFormData.value.phone
  const result = await request.post('/user/valid/phone', validPhoneFormData.value, {
    params: {
      code: firstFormData.value.code
    }
  })
  if (result.code === 200) {
    next()
  } else {
    ElMessage.error(result.msg ?? '请求失败')
  }
}
const firstValidEmail = async () => {
  if (firstFormData.value.email === null || firstFormData.value.email === '' || !validEmail(firstFormData.value.email)) {
    ElMessage.warning('邮箱不能为空')
    return
  }
  if (firstFormData.value.code === null || firstFormData.value.code === '' || !validCode(firstFormData.value.code)) {
    ElMessage.warning('短信验证码不能为空')
    return
  }
  validEmailFormData.value.email = firstFormData.value.email
  const result = await request.post('/user/valid/email', validEmailFormData.value, {
    params: {
      code: firstFormData.value.code
    }
  })
  if (result.code === 200) {
    next()
  } else {
    ElMessage.error(result.msg ?? '请求失败')
  }
}
const validPassword = (rule, value, callback) => {
  if (value === '' || value == null) {
    callback(new Error('输入不能为空'))
  } else if (value !== updatePasswordData.value.password) {
    callback(new Error('密码输入不一致'))
  } else {
    callback()
  }
}
const updatePasswordData = ref({
  password: '',
  newPassword: ''
})
let rule = ref({
  password: [
    {required: true, message: "输入不能为空", trigger: 'blur'},
    {pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/, message: "密码格式校验失败", trigger: "blur"}
  ],
  newPassword: [
    {required: true, message: "输入不能为空", trigger: 'blur'},
    {validator: validPassword, trigger: "blur"}
  ]
})
let passwordInput = ref({
  email: '',
  phone: '',
  password: ''
})
let setNewPassword = ref(null)
const resetPassword = async () => {
  await nextTick()
  try {
    let valid = await setNewPassword.value.validate()
  } catch (e) {
    ElMessage.warning('校验失败')
    return
  }
  if (firstFormData.value.email !== null && firstFormData.value.email !== '') {
    passwordInput.value.email = firstFormData.value.email
  }
  if (firstFormData.value.phone !== null && firstFormData.value.phone !== '') {
    passwordInput.value.phone = firstFormData.value.phone
  }
  passwordInput.value.password = updatePasswordData.value.password
  const result = await request.put('/user/update/password', passwordInput.value)
  console.log(result)
  if (result.code === 200) {
    ElMessage.success("密码更新成功")
    clearAll()
    next()
  } else {
    clearAll()
    ElMessage.error(result.msg ?? '密码更新失败')
  }
}
const clearAll = () => {
  passwordInput.value = {
    phone: '',
    email: '',
    password: ''
  }
  updatePasswordData.value = {
    password: '',
    newPassword: ''
  }
  firstFormData.value = {
    phone: '',
    email: '',
    code: ''
  }
  validPhoneFormData.value = {
    phone: ''
  }
  validEmailFormData.value = {
    email: ''
  }
}
</script>

<template>
  <div id="forgetPassword">
    <span @click="()=>router.push('/user/login')" class="iconfont icon-zuojiantou">
      返回登录
    </span>
    <div class="forget_password">
      <h3 style="font-size: 26px;margin-bottom: 10px">
        {{ active === 1 ? "找回密码" : (active === 2 ? "设置新密码" : "操作完成") }}
      </h3>
      <p style="color:#a7a7a7; font-size: 14px;margin-bottom: 20px;">通过手机或邮箱验证您的身份</p>
      <el-steps style="max-width: 600px"
                :active="active"
                align-center
                finish-status="success"
                class="el-step-level">
        <el-step title="验证身份"/>
        <el-step title="设置新密码"/>
        <el-step title="完成"/>
      </el-steps>
      <div v-if="active===1" class="valid_style">
        <el-button class="el_btn" @click="isTrue=true" :class="{'is_active':isTrue}" style="width: 200px;
          color:#fff">手机验证
        </el-button>
        <el-button class="el_btn" @click="isTrue=false"
                   :class="{'is_active':isTrue===false}"
                   style="width: 200px;
                   color:#fff">邮箱验证
        </el-button>
      </div>
      <el-form
          v-if="active===1&&isTrue===true"
          ref="formRef"
          style="max-width: 500px;margin:30px auto"
          :model="firstFormData"
          label-width="auto"
          label-position="top"
          class="demo-dynamic"
      >
        <el-form-item label="手机号码" prop="phone">
          <el-input maxlength="11" placeholder="请输入您的手机号码" v-model="firstFormData.phone">

          </el-input>
        </el-form-item>
        <el-form-item label="短信验证码">
          <el-input
              maxlength="6"
              v-model="firstFormData.code"
              style="max-width: 600px"
              placeholder="6位验证码"
          >
            <template #append>
              <el-button ref="code" @click="getPhoneCode" :disabled="timeInit.isTrue===false">
                {{ timeInit.isTrue ? "获取验证码" : `${timeInit.second}秒后重新发送` }}
              </el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button @click="firstValidPhone" style="width: 100%;
       margin-top: 10px;
       border-radius: 10px;
       background-color: #1e336a;
       color:#fff">验证并继续
          </el-button>
        </el-form-item>
      </el-form>
      <el-form
          v-if="active===1&&isTrue===false"
          ref="formRef"
          style="max-width: 500px;margin:30px auto"
          :model="firstFormData"
          label-width="auto"
          label-position="top"
          class="demo-dynamic"
      >
        <el-form-item label="邮箱地址" prop="email">
          <el-input placeholder="请输入您的邮箱地址" v-model="firstFormData.email">

          </el-input>
        </el-form-item>
        <el-form-item label="短信验证码">
          <el-input
              maxlength="6"
              v-model="firstFormData.code"
              style="max-width: 600px"
              placeholder="6位验证码"
          >
            <template #append>
              <el-button ref="code" @click="getEmailCode" :disabled="timeInit.isTrue===false">
                {{ timeInit.isTrue ? "获取验证码" : `${timeInit.second}秒后重新发送` }}
              </el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button @click="firstValidEmail" style="width: 100%;
       margin-top: 10px;
       border-radius: 10px;
       background-color: #1e336a;
       color:#fff">验证并继续
          </el-button>
        </el-form-item>
      </el-form>
      <div v-if="active===2" class="valid_style">
        <el-form v-if="active===2"
                 ref="setNewPassword"
                 style="max-width: 400px;margin:30px auto"
                 :model="updatePasswordData"
                 :rules="rule"
                 label-width="auto"
                 label-position="top"
                 class="demo-dynamic">
          <el-form-item label="新密码" prop="password">
            <el-input type="password"
                      show-password
                      clearable
                      v-model="updatePasswordData.password"
                      placeholder="请输入您的新密码"
                      :prefix-icon="Lock">
            </el-input>
          </el-form-item>
          <el-form-item label="新密码" prop="newPassword">
            <el-input type="password"
                      show-password
                      clearable
                      v-model="updatePasswordData.newPassword"
                      placeholder="再次输入新密码"
                      :prefix-icon="Lock">
            </el-input>
          </el-form-item>
          <el-form-item>
            <el-button @click="resetPassword"
                       style="margin-top: 20px;width: 100%;background-color: #1e336a;color:#fff;border-radius: 10px">
              重置密码
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div v-if="active===3" class="valid_style">
        <el-image :src="resetPasswordSvg" style="width: 100px;height: 100px;" fit="cover"></el-image>
        <h3 class="reset_success">密码重置成功!</h3>
        <p class="new_login">您现在可以使用新密码登录了</p>
        <el-button @click="()=>router.push('/user/login')" style="width: 450px;" class="return_login">返回登录</el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
#forgetPassword {
  width: 100%;
  min-height: 100vh;
/*  background:rgba(30, 51, 106,0.4);*/
  background: #84AF9B;
  padding: 20px;
}

#forgetPassword .forget_password {
  width: 600px;
  margin: 80px auto;
  height: 600px;
  text-align: center;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 0 10px rgba(255,255,255,0.6),
  0 0 20px rgba(255,255,255,0.6),
  0 0 50px rgba(255,255,255,0.6);
  background-color: rgba(255, 255, 255, 0.8);
}

#forgetPassword .el-step-level {
  margin: auto;
}

#forgetPassword .el_btn {
  background-color: #ddd;
  transition: all 1s ease;
  border: 0;
  color: #9f9f9f;
}

#forgetPassword .is_active {
  background-color: #1e336a;
}

#forgetPassword .valid_style {
  margin-top: 30px;
}

#forgetPassword .icon-zuojiantou {
  color: #575757;
  display: block;
  width: 100px;
  height: 30px;
  line-height: 30px;
  text-align: center;
  border-radius: 10px;
  transition: all 1s ease;
}

#forgetPassword .icon-zuojiantou:hover {
  background-color: #e2e2e2;
}

#forgetPassword .valid_style .reset_success {
  margin: 20px;
  font-weight: 700;
  font-size: 20px;
}

#forgetPassword .valid_style .new_login {
  color: var(#858585);
  font-size: 14px;
  margin-bottom: 30px;

}
#forgetPassword .valid_style .return_login{
  background-color: #1e336a;
  font-size: 16px;
  height: 40px;
  border-radius: 10px;
  color:#fff;
}
</style>

