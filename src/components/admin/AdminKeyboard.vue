<script setup>

import ManagerCard from "@/components/common/ManagerCard.vue";
import {Refresh, User} from "@element-plus/icons-vue";
import {ref, onMounted, nextTick, onUnmounted} from "vue";
import request from "@/utils/request.js";
import {ElMessage} from "element-plus";
import * as echarts from 'echarts'
let hotRef=ref(null)
let loveRef=ref(null)
let hotEcharts=null
let loveEcharts=null
let coreDataList=ref([])
const getCoreData=async ()=>{
  const result= await request.get("/novels/core/view")
  if(result.code===200){
    coreDataList.value=result.data
  }else{
    ElMessage.error(result.msg??"获取失败")
  }
}
let uvStatsList=ref([])
const getUvStats=async ()=>{
  const result= await request.get("/novels/uv/stats")
  if(result.code===200){
    uvStatsList.value=result.data
  }else{
    ElMessage.error(result.msg??"uv获取失败")
  }
}
let titleBarList=ref([])
let imgBarList=ref([])
let loveList=ref([])
let hotList=ref([])
const getHotMap=async ()=>{
  const result=await request.get("/novels/all/hot")
  if(result.code===200){
    titleBarList.value= result.data["likeList"].map(item=>item.title)
    loveList.value= result.data["favoriteList"].map(item=>{
      return {value:item.favorites,name:item.title}
    })
    imgBarList.value= result.data["likeList"].map(item=>item.coverImage)
    hotList.value= result.data["likeList"].map(item=>item.likes)
    await nextTick()
    if(hotEcharts){
      hotEcharts.dispose()
    }
    if(loveEcharts){
      loveEcharts.dispose()
    }
    hotEcharts=echarts.init(hotRef.value)
    loveEcharts=echarts.init(loveRef.value)
    hotEcharts.setOption({
      backgroundColor: '#ffffff',
      title: {
        text: '作品点赞热度排行',
        left: 'center',
        top: 10,
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
          color: '#303133'
        }
      },

      tooltip: {
        trigger: 'axis',
        formatter: (params) => {
          const item = params[0]
          const imgUrl = imgBarList.value[params[0].dataIndex]
          return `
        <div style="display: flex; align-items: center; padding: 8px;">
          <div style="flex-shrink: 0;">
            <img src="${imgUrl}" style="width: 60px; height: 80px; object-fit: cover; border-radius: 4px;"/>
          </div>
          <div style="margin-left: 12px;">
            <div style="font-weight: bold; font-size: 14px; color: #303133; margin-bottom: 4px;">${item.name}</div>
            <div style="font-size: 13px; color: #909399;">👍 点赞数：<span style="color: #f56c6c; font-weight: bold;">${item.value}</span></div>
          </div>
        </div>
      `
        }
      },

      grid: {
        left: '3%',
        right: '3%',
        bottom: '15%',
        top: '15%',
        containLabel: true
      },

      xAxis: {
        type: 'category',
        data: titleBarList.value,
        axisLabel: {
          interval: 0,
          color: '#639119',
          fontSize: 12,
          formatter: (value) => {
            return value.length > 6 ? value.slice(0, 6) + '…' : value
          }
        },
        axisLine: {
          lineStyle: {
            color: '#dcdfe6'
          }
        },
        axisTick: {
          show: false
        }
      },

      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#909399'
        },
        splitLine: {
          lineStyle: {
            type: 'dashed',
            color: '#ebeef5'
          }
        },
        axisLine: {
          show: false
        }
      },

      series: [
        {
          name: '点赞数',
          type: 'bar',
          barWidth: 80,
          data: hotList.value.map((value, index) => ({
            value: value,
            itemStyle: {
              color: (function() {
                const colors = [
                  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
                  '#DDA0DD', '#98D8C8', '#F7B267', '#A2D5F2', '#FF9A8B',
                  '#8FD9A8', '#C9CBCF', '#B5EAD7', '#FFDAC1', '#E2F0CB'
                ]
                return colors[Math.floor(Math.random()*colors.length)]
              })(),
              borderRadius: [4, 4, 0, 0]
            }
          })),
          emphasis: {
            scale: false,
            itemStyle: {
              shadowBlur: 0,
              shadowColor: 'transparent'
            }
          },
          itemStyle: {
            shadowColor: 'rgba(0, 0, 0, 0.05)',
            shadowBlur: 4,
            shadowOffsetY: 2
          },
          label: {
            show: true,
            position: 'top',
            color: '#303133',
            fontSize: 12,
            fontWeight: 'bold',
            formatter: '{c}'
          }
        }
      ],
      animation: true,
      animationDuration: 800,
      animationEasing: 'cubicOut'
    })

    loveEcharts.setOption({
      title: {
        text: '读者收藏热度排行',
        subtext: '今日热度',
        left: 'center'
      },
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [
        {
          name: '收藏数',
          type: 'pie',
          radius: '50%',
          data: loveList.value,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        },
      ]
    })
  }else{
    ElMessage.error(result.msg??"获取失败")
  }
}
onUnmounted(()=>{
  if(hotEcharts){
    hotEcharts.dispose()
    hotEcharts=null
  }
  if(loveEcharts){
    loveEcharts.dispose()
    loveEcharts=null
  }
})
onMounted(async ()=>{
 await getAll()
})
const getAll=async ()=>{
  await nextTick()
  await Promise.all([
    getCoreData(),
    getUvStats(),
    getHotMap()
  ])
}


</script>

<template>
   <div id="adminKeyboard">
      <manager-card>
        <template #cardTop>
          <div class="top_box" style="width: 100%;display: flex;justify-content: space-between;align-items: center">
            <p>管理员看板</p>
            <div class="top_right" style="display: flex;gap:10px;align-items: center">
              <span style="color:#877474;font-size: 14px; ">最后更新{{new Date().toLocaleDateString()}}</span>
              <el-button @click="getAll" type="primary" plain size="small">
                <template #icon>
                  <el-icon><refresh/></el-icon>
                </template>
                <span>刷新数据</span>
              </el-button>
            </div>
          </div>
        </template>
        <template #cardBottom>
          <div class="content">
            <div class="core">
              <p>核心数据概览</p>
              <ul>
                <li>
                  <div class="left">
                    <el-icon class="icon" style="background-color: #448ef7;"><user/></el-icon>
                  </div>
                  <div class="right">
                    <h3>{{coreDataList["authorCount"]}}</h3>
                    <p>总用户数</p>
                    <span>平台注册用户总数</span>
                  </div>
                </li>
                <li>
                  <div class="left">
                    <el-icon class="icon" style="background-color: #72c240;"><user/></el-icon>
                  </div>
                  <div class="right">
                    <h3>{{coreDataList["novelCount"]}}</h3>
                    <p>总作品数</p>
                    <span>平台上发布的小说总数</span>
                  </div>
                </li>
                <li>
                  <div class="left">
                    <el-icon class="icon" style="background-color: #5abfc1;"><user/></el-icon>
                  </div>
                  <div class="right">
                    <h3>{{coreDataList["userCount"]}}</h3>
                    <p>作家个数</p>
                    <span>已认证的作家数量</span>
                  </div>
                </li>
                <li>
                  <div class="left">
                    <el-icon class="icon" style="background-color: #e13c39;"><user/></el-icon>
                  </div>
                  <div class="right">
                    <h3>{{coreDataList["viewCount"]}}</h3>
                    <p>今日UV</p>
                    <span>今日独立访客数量</span>
                  </div>
                </li>
              </ul>
            </div>
            <div class="uv">
              <h3>uv访问统计</h3>
              <div class="uv-stats">
                <ul>
                  <li>
                    <p>昨日UV</p>
                    <h3>{{uvStatsList["lastDay"]}}</h3>
                  </li>
                  <li>
                    <p>本周UV</p>
                    <h3>{{uvStatsList["weekDay"]}}</h3>
                  </li>
                  <li>
                    <p>本月UV</p>
                    <h3>{{uvStatsList["monthDay"]}}</h3>
                  </li>
                </ul>
              </div>
            </div>
            <div class="bar">
              <div class="hot" ref="hotRef">

              </div>
              <div class="love" ref="loveRef">
              </div>
            </div>
          </div>
        </template>
      </manager-card>
   </div>
</template>

<style scoped>
  #adminKeyboard{

  }
  #adminKeyboard .core{
    width: 100%;
    height: 150px;
    padding: 10px;
    margin-bottom: 50px;
  }
  #adminKeyboard .core>p{
    font-weight:700;
    font-size: 20px;
  }
  #adminKeyboard .core ul{
    display: grid;
    grid-template-columns:repeat(4,1fr);
    gap:16px;
    margin-bottom: 16px;
    margin-top:20px;
  }
  #adminKeyboard .core ul li{
    border-radius: 10px;
    height: 120px;
    padding: 40px;
    border: 2px solid #f1f3f8;
    display: flex;
    align-items: center;

  }
  #adminKeyboard .core ul li .icon{
    width: 50px;
    height: 50px;
    color:#fff;
    font-size:24px;
    border-radius: 15px;
    margin-right: 15px;
  }
  #adminKeyboard .core ul li .right>span{
    color:#a0a1a6;
    font-size: 12px;
    margin-top: 16px;
  }
  #adminKeyboard .core ul li .right>p{
    font-size: 14px;
  }
  #adminKeyboard .uv h3{
    margin-bottom: 16px;
    font-size: 20px;
  }
  #adminKeyboard .uv ul{
    display: grid;
    border-radius:10px;
    grid-template-columns: repeat(3,1fr);
    border: 2px solid #f1f3f8;
    height: 120px;
    align-items: center;
    gap:20px;
    justify-items: center;
  }
  #adminKeyboard .uv ul li{
    text-align: center;
  }
  #adminKeyboard .uv ul li p{
    font-size: 13px;
    color:#606266;
    margin-bottom: 5px;
  }
  #adminKeyboard .bar{
    width: 100%;
    display:grid;
    min-height:500px;
    gap:10px;
    margin-top: 20px;
    grid-template-columns: 1fr 1fr;
  }
  #adminKeyboard .bar div{
    border-radius: 10px;
    border: 2px solid #f1f3f8;
    height:500px;
  }
</style>