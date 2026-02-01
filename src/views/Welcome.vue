<script setup lang="js">
import ocean from '@/style/background/ocean.jpg'
import {useRouter} from "vue-router";
const router=useRouter()
// 可以在这里添加响应式数据
import { ref } from 'vue'

const features = ref([
  {
    icon: '📚',
    title: '海量书库',
    description: '聚合全网热门小说资源'
  },
  {
    icon: '⚡',
    title: '极速阅读',
    description: '流畅的阅读体验，随时随地享受阅读乐趣'
  },
  {
    icon: '🎯',
    title: '精准推荐',
    description: '为您推荐心仪的书籍'
  }
])
const freeRegister=()=>{
  if(localStorage.getItem('token')){
    router.push('/user/home')
  }else{
    router.push('/user/register')
  }
}
const freeLogin=()=>{
  if(localStorage.getItem("token")){
    router.push('/user/home')
  }else{
    router.push('/user/login')
  }
}
</script>

<template>
  <div id="welcome">
    <div class="header">
      <div class="headline">
        <h3>书香阁</h3>
      </div>
      <div class="nav-buttons">
        <div class="login">
          <button class="login_bt" @click="freeLogin">登录</button>
        </div>
        <div class="register">
          <button class="register_bt" @click="freeRegister">立即注册</button>
        </div>
      </div>
    </div>
    <div class="background" :style="{backgroundImage:`url(${ocean})`}">
      <div class="box">
        <div class="title">
          <h1>沉浸于文字的海洋</h1>
          <p>探索数以万计的精彩故事，从经典文学到网络小说，总有一天触动你心</p>
        </div>
        <div class="btn">
          <button class="free" @click="freeRegister">免费注册,开启阅读之旅</button>
          <button class="exists" @click="freeLogin">已有账户?直接登录</button>
        </div>
      </div>
    </div>


    <div class="features">
      <ul>
        <li v-for="feature in features" :key="feature.title">
          <div class="feature-icon">{{ feature.icon }}</div>
          <h3>{{ feature.title }}</h3>
          <p>{{ feature.description }}</p>
        </li>
      </ul>
    </div>

    <div class="hot">
      <h2>热门推荐</h2>
      <div class="book-list">
      </div>
    </div>

    <div class="bottom">
      <p>&copy; 2026书香阁 四川大学锦江学院邓晰洋版权所有</p>
    </div>
  </div>
</template>

<style scoped>
#welcome {
  min-height: 100vh;
  max-width: 100vw;
  overflow-x: hidden;
}

#welcome .header{
  width: 100%;
  height: 80px;
  position: fixed;
  left: 0;
  top: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.95);
  padding: 0 40px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

#welcome .header .headline h3{
  color: #1e336a;
  font-size: 24px;
  font-weight: bold;
}

.nav-buttons {
  display: flex;
  gap: 15px;
  align-items: center;
}

#welcome .header .login .login_bt{
  width: 80px;
  height: 36px;
  border-radius: 18px;
  transition: all 0.3s ease;
  font-weight: 600;
  background-color: #fff;
  border: 2px solid #1e336a;
  color: #1e336a;
}

#welcome .header .login .login_bt:hover{
  background-color: #f8f9fa;
  transform: translateY(-2px);
}

#welcome .header .register .register_bt{
  width: 100px;
  height: 36px;
  border-radius: 18px;
  background-color: #1e336a;
  font-weight: 600;
  color: #fff;
  border: none;
  transition: all 0.3s ease;
}

#welcome .header .register .register_bt:hover{
  background-color: #152a57;
  transform: translateY(-2px);
}


#welcome .background{
  margin-top: 80px;
  width: 100vw;
  height: 100vh;
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center center;
  position: relative;
}

#welcome .background::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
}

#welcome .box {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: white;
  z-index: 2;
  width: 90%;
  max-width: 800px;
}

#welcome .box .title h1{
  font-size: 3.5rem;
  color: #ffffff;
  margin-bottom: 20px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

#welcome .box .title p{
  color: #f0f0f0;
  font-size: 1.2rem;
  line-height: 1.6;
  margin-bottom: 40px;
}

#welcome .box .btn{
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
}

#welcome .box .btn .free{
  min-width: 200px;
  height: 50px;
  border-radius: 25px;
  border: none;
  color: #fff;
  font-size: 1.1rem;
  background-color: #1e336a;
  transition: all 0.3s ease;
  font-weight: 600;
}

#welcome .box .btn .free:hover{
  background-color: #152a57;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
}

#welcome .box .btn .exists{
  min-width: 200px;
  height: 50px;
  border-radius: 25px;
  border: 2px solid #fff;
  background: transparent;
  color: #fff;
  font-size: 1.1rem;
  transition: all 0.3s ease;
  font-weight: 600;
}

#welcome .box .btn .exists:hover{
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.features {
  padding: 80px 20px;
  background: #f8f9fa;
  text-align: center;
}

.features ul {
  display: flex;
  justify-content: center;
  gap: 60px;
  max-width: 1200px;
  margin: 0 auto;
  flex-wrap: wrap;
}

.features li {
  flex: 1;
  min-width: 250px;
  max-width: 300px;
  padding: 40px 20px;
  background: white;
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.features li:hover {
  transform: translateY(-10px);
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 20px;
}

.features h3 {
  color: #1e336a;
  font-size: 1.5rem;
  margin-bottom: 15px;
}

.features p {
  color: #666;
  line-height: 1.6;
}


.hot {
  padding: 80px 20px;
  background: white;
  text-align: center;
}

.hot h2 {
  color: #1e336a;
  font-size: 2.5rem;
  margin-bottom: 50px;
}

.book-list {
  max-width: 1200px;
  margin: 0 auto;
}

.bottom {
  background: #ddd;
  color: white;
  text-align: center;
  padding: 30px 20px;
}

@media (max-width: 768px) {
  #welcome .header {
    padding: 0 20px;
  }

  #welcome .box .title h1 {
    font-size: 2.5rem;
  }

  #welcome .box .title p {
    font-size: 1rem;
  }

  .features ul {
    flex-direction: column;
    align-items: center;
  }

  .features li {
    min-width: 100%;
  }
}
</style>