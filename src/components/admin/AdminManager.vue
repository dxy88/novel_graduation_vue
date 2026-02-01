<script setup>

import router from "@/router/index.js";
import {useRoute} from "vue-router";
import {computed} from "vue";
const route=useRoute()
const activeIndex=computed(()=>{
  return route.path
})
document.documentElement.classList.remove("isDark")
document.documentElement.classList.remove("dark")
</script>

<template>
  <div id="adminManager">
    <div class="left">
      <el-row style="position:sticky;top:0">
        <el-col>
          <el-menu
              active-text-color="#ffd04b"
              background-color="#545c64"
              class="el-menu-vertical-demo"
              :default-active="activeIndex"
              text-color="#fff"
          >
           <el-menu-item  index="/admin/manager/user" @click="()=>router.push('/admin/manager/user')">
             <template #title>
               <el-icon><UserFilled/></el-icon>
               <span>用户管理</span>
             </template>
           </el-menu-item>
           <el-menu-item index="/admin/manager/novel" @click="()=>router.push('/admin/manager/novel')">
             <template #title>
               <el-icon><Reading /></el-icon>
               <span>小说管理</span>
             </template>
           </el-menu-item>
            <el-menu-item index="/admin/manager/keyboard" @click="()=>router.push('/admin/manager/keyboard')">
              <template #title>
                <el-icon><Histogram /></el-icon>
                <span>管理员看板</span>
              </template>
            </el-menu-item>
            <el-menu-item index="/admin/upload" @click="()=>router.push('/admin/upload')">
              <template #title>
                <el-icon><SwitchButton /></el-icon>
                <span>退出</span>
              </template>
            </el-menu-item>
          </el-menu>
        </el-col>
      </el-row>
    </div>
    <div class="right">
      <router-view></router-view>
    </div>
  </div>
</template>

<style scoped>
  #adminManager{
    width: 100%;
    min-height: 100vh;
    display: flex;
    background-color: #fff;
  }
  #adminManager .left{
    width: 250px;
    min-height: 100%;
    background-color: #000000;
  }
  #adminManager .right{
    min-height: 100vh;
    padding: 20px;
    color:#000 !important;
    background-color: #efefef !important;
  }
  #adminManager :deep(.el-menu-item.is-active){
    color: #31e731;
  }
</style>