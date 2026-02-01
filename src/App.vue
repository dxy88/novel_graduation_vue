<script lang="js" setup>

</script>

<template>
  <div id="app_one" >
    <router-view></router-view>
  </div>
</template>

<style>
*{
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
html{
  scroll-behavior: smooth;
}
body{
  max-width: 100vw;
  min-height: 100vh;
  font-family:
      Inter, 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB',
      'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
}
#app_one *{
  cursor: url('./components/icons/cursor.cur'), auto;
}
a{
  text-decoration: none;
}
li{
  list-style: none;
}

</style>