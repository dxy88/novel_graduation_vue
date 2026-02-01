<script setup>
  import  not_error from '@/style/background/404.png'
  import router from '@/router/index.js'
  const goBack=()=>{
    router.go(-1)
  }
</script>

<template>
  <div id="not_found">
    <img :src="not_error">
    <el-button @click="goBack" type="primary" style="width: 20%;height:10%;border-radius: 10px">返回上一步</el-button>
  </div>
</template>

<style scoped>
    #not_found{
      width: 900px;
      height: 400px;
      text-align: center;
      margin: 0px auto;
    }
    #not_found img{
      width: 900px;
      object-fit: cover;
    }
</style>