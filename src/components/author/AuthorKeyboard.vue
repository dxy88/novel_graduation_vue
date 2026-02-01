<script setup>
import {nextTick, onMounted, onUnmounted, ref} from 'vue'
import request from "@/utils/request.js";
import {ElMessage} from "element-plus";
import * as echarts from 'echarts';
import {readStatic} from '@/utils/read.js'
let myChatRef=ref(null)

let favoriteList=ref([])
let likeList=ref([])
let viewList=ref([])
let dateList=ref([])
let myChart=null
const getStatsList=async (item)=>{
  if(!item){
    return
  }
  tempTitle.value=item.key
  const result= await request.get('/novels/stats',{
    params:{
      type:item.value
    }
  })
  if(result.code===200){
    favoriteList.value=result.data.map(s=>s.favoriteList)
    likeList.value=result.data.map(s=>s.likeList)
    viewList.value=result.data.map(s=>s.viewList)
    dateList.value=result.data.map(s=>s.date)
    if(myChart){
      myChart.dispose()
    }
    myChart = echarts.init(myChatRef.value)
    myChart.setOption({
          tooltip: {
            trigger: 'axis'
          },
          legend: {
            data: ['点赞','收藏','浏览'],
            top:10
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
          },
          toolbox: {
            feature: {
              saveAsImage: {}
            }
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: dateList.value
          },
          yAxis: {
            type: 'value'
          },
          series: [
            {
              name: '点赞',
              type: 'line',
              smooth:true,
              stack: 'Total',
              data: likeList.value
            },
            {
              name: '收藏',
              type: 'line',
              stack: 'Total',
              smooth:true,
              data: favoriteList.value
            },
            {
              name: '浏览',
              type: 'line',
              smooth:true,
              stack: 'Total',
              areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: '#3eca50' },
                  { offset: 1, color: 'rgb(62,202,80)' }
                ])
              },
              data:viewList.value
            }
          ]
        }
    );
  }else{
    ElMessage.error(result.msg??"获取失败")
  }
}
let tempTitle=ref('昨日')
let chooseActive=ref('lastDay')
const choose=ref([
  {key:'昨日',value:'lastDay'},
  {key:'近7日',value:'last7Day'},
  {key:'近30日',value:'last30Day'},
  {key:'本周',value:'thisWeek'},
  {key:'本月',value:'thisMonth'},
])
onMounted(async () => {
  window.scroll(0,0)
  document.documentElement.classList.remove('isDark')
  document.documentElement.classList.remove('dark')
  await  nextTick()
  await getStatsList(choose.value[0])
  window.addEventListener("resize",(e)=>{
    e.preventDefault()
    if(myChart){
      myChart.resize()
    }
  })
})
onUnmounted(()=>{
  if(myChart){
    myChart.dispose()
    myChart=null
  }
})

const getMyWorker=async ()=>{
 const result=  await  request.get('/novels/get/worker')
  if(result.code===200){
    myWorkData.value= result.data
  }else {
    ElMessage.error(result.msg??"获取失败")
  }
}
let myWorkData=ref([])
onMounted(async ()=>{
    await  nextTick()
    await getMyWorker()
})
</script>

<template>
  <div id="authorKeyboard">
    <h3 style="margin-bottom: 10px">作者创作数据中心</h3>
    <div class="choose">
      <ul class="header">
        <li :class="{'active':chooseActive===item.value}"
            @click="chooseActive=item.value;getStatsList(item)"
            v-for="(item,index) in choose" :key="item.key">{{item.key}}</li>
      </ul>
    </div>
    <el-card  id="line" class="line">
      <h3>{{tempTitle+"数据趋势"}}</h3>
      <div class="stats" ref="myChatRef" >

      </div>
    </el-card>
    <el-card  class="data">
      <el-empty v-if="myWorkData.length===0"></el-empty>
      <div v-if="myWorkData.length>0" class="myWork">
        <h3>我的作品数据</h3>
        <div style="margin-top:20px;" class="box" v-for="(item,index) in myWorkData" :key="item.id">
          <h4 style="margin:10px 100px;">{{item.title}}</h4>
          <div class="flex">
            <div class="views">
              <h3>{{readStatic(item.views)}}</h3>
              <p>浏览</p>
            </div>
            <div class="likes">
              <h3>{{readStatic(item.likes)}}</h3>
              <p>点赞</p>
            </div>
            <div class='favorites'>
              <h3>{{readStatic(item.favorites)}}</h3>
              <p>收藏</p>
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
#authorKeyboard{
  width:100%;
  min-height: 100vh;
  background:#f4f6f9;
  padding: 10px 20px;
}
#authorKeyboard .choose{
  width: 400px;
  height: 35px;
  background: #fff;

  box-shadow: 0 0 5px 0 rgba(0,0,0,0.5);
}
#authorKeyboard .choose .header{
  display: flex;
  width: 100%;
  height: 100%;
}
#authorKeyboard .choose .header li{
  width: 80px;
  height: 100%;
  transition: all .5s;
  line-height: 35px;
  text-align: center;
}
#authorKeyboard .choose .header li.active{
  background: #f6c443;
}
#authorKeyboard .line{
  width: 100%;
  min-height: 350px;
  margin-top: 20px;
  margin-bottom: 20px;
}
#authorKeyboard .line .stats{
  width: 100%;
  height: 350px;
}

#authorKeyboard .data{
  min-height: 400px;
  width: 100%;
}
#authorKeyboard .flex{
  display: flex;
  justify-content: center;
}
#authorKeyboard .flex div{
  width: 400px;
  height: 60px;
  border-radius: 10px;
  background: #e6f2fc;
  margin-right: 30px;
  text-align: center;
}
#authorKeyboard .flex div h3{
  margin-top:10px;
  color:#3874cb;
}
#authorKeyboard .flex div p{
  font-size: 12px;
  color:#767879;
}
#authorKeyboard .flex .view{
  background: #e6f2fc;
}
#authorKeyboard .flex .likes{
  background: #f8e5ec;
}
#authorKeyboard .flex .favorites{
  background: #eaf5ea;
}
</style>