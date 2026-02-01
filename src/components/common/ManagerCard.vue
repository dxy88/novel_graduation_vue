<script setup>
import {nextTick, onBeforeUnmount, onMounted, ref} from 'vue'
const color = ref('rgba(255, 69, 0, 0.68)')
let card1Ref=ref(null)
let card2Ref=ref(null)
const changeColor=async ()=>{
  await  nextTick()
  // card1Ref.value.$el.style.backgroundColor=color.value
  // card2Ref.value.$el.style.backgroundColor=color.value
  document.documentElement.style.setProperty(
      '--el-bg-color',
      color.value
  )
  document.documentElement.style.setProperty(
      '--el-fill-color-light',
      color.value
  )
  document.documentElement.style.setProperty(
      '--el-table-tr-bg-color',
      color.value
  )
  document.documentElement.style.setProperty(
      '--el-fill-color-lighter',
      color.value
  )
  document.documentElement.style.setProperty(
      '--el-fill-color-blank',
      color.value
  )
}
onMounted(()=>{
  // document.documentElement.classList.remove('dark')
})
onBeforeUnmount(()=>{
  document.documentElement.style.removeProperty('--el-bg-color')
  document.documentElement.style.removeProperty('--el-fill-color-light')
  document.documentElement.style.removeProperty('--el-table-tr-bg-color')
  document.documentElement.style.removeProperty('--el-fill-color-lighter')
  document.documentElement.style.removeProperty('--el-fill-color-blank')
})
const predefineColors = ref([
  '#ff4500',
  '#ff8c00',
  '#ffd700',
  '#90ee90',
  '#00ced1',
  '#1e90ff',
  '#c71585',
  'rgba(255, 69, 0, 0.68)',
  'rgb(255, 120, 0)',
  'hsv(51, 100, 98)',
  'hsva(120, 40, 94, 0.5)',
  'hsl(181, 100%, 37%)',
  'hsla(209, 100%, 56%, 0.73)',
  '#c7158577',
])
</script>

<template>
  <div id="managerCard">
    <el-card shadow="hover" ref="card1Ref" style="width: 1420px;height: 80px;line-height: 40px">
      <div style="display: flex;justify-content: space-between">
        <slot name="cardTop"></slot>
        <el-color-picker @change="changeColor" v-model="color" show-alpha :predefine="predefineColors" />
      </div>
    </el-card>
    <el-card shadow="hover" ref="card2Ref" style="width: 1420px;min-height: 774px;margin-top: 20px">
      <slot name="cardBottom"></slot>
    </el-card>
  </div>
</template>

<style scoped>

</style>