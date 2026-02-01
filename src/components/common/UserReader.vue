<script setup>
import {nextTick, onMounted, onUnmounted, ref, watch} from 'vue'
import {ArrowLeft} from "@element-plus/icons-vue";
import {useRoute} from "vue-router";
import router from "@/router/index.js";
import request from "@/utils/request.js";
import {ElMessage} from "element-plus";
import {throttle, debounce} from 'lodash'

let headerRef = ref(null)
const route = useRoute()
let chapterInfo = ref({
  id: null,
  name: null,
  content: null,
  number: null,
  title: null
})
let ulRef = ref(null)
let chapterQueryDto = ref({
  lastNumber: null,
  lastId: null,
  size: 500,
  novelId: null
})


let chapterTotalLength = ref(null)
const getChapterContent = async () => {
  await nextTick()
  if (!chapterInfo.value.id) {
    await router.push('/novel/search')
    return
  }
  const result = await request.get(`/chapter/get/${chapterInfo.value.id}`)
  if (result.code === 200) {
    chapterInfo.value = result.data
    await insertReadingRecord()
  } else {
    ElMessage.error(result.msg ?? '获取章节内容失败')
  }
}


/**
 * 推荐功能和插入阅读历史功能
 * @type {[null] extends [Ref] ? IfAny<null, Ref<null>, null> : Ref<UnwrapRef<null>, UnwrapRef<null> | null>}
 */

const insertReadingRecord = async () => {
  await nextTick()
  if (!chapterInfo.value.id) {
    return
  }
  let id = +(chapterInfo.value.id.split("_")[0])
  const result = await request.post("/reading-record/add", {
    novelId: id
  })
  if (result.code === 200) {
  } else {
    ElMessage.error(result.msg ?? "插入阅读记录失败")
  }
}


let behavior = null
const scrollHandler = function (e) {
  if (!headerRef.value) {
    return
  }
  if (window.scrollY > 80) {
    headerRef.value.style.transform = 'translateY(-80px)'
  } else {
    headerRef.value.style.transform = 'translateY(0px)'
  }
}
const keyDownHandler = function (e) {
  if (e.altKey && e.key === 'ArrowRight') {
    e.preventDefault()
    if (chapterInfo.value.number < chapterTotalLength.value) {
      goNext()
    }
  } else if (e.altKey && e.key === 'ArrowLeft') {
    e.preventDefault()
    if (chapterInfo.value.number > 1) {
      goLast()
    }
  } else {
    return
  }
}
onMounted(async () => {
  await nextTick()
  document.documentElement.classList.remove('dark')
  document.documentElement.classList.remove('isDark')
  behavior = document.documentElement.style.scrollBehavior
  document.documentElement.style.scrollBehavior = 'auto'
  document.addEventListener('scroll', scrollHandler)
  document.addEventListener('keydown', keyDownHandler)
  chapterTotalLength.value = +route.query.length
})

onUnmounted(() => {
  document.documentElement.style.scrollBehavior = behavior
  document.removeEventListener('scroll', scrollHandler)
  document.removeEventListener('keydown', keyDownHandler)
})
const insertHistory = async () => {
  if (!route.query.id) {
    return
  }
  const result = await request.put("/chapter/reading/history", null, {
    params: {
      id: route.query.id
    }
  })
  if (result.code === 200) {
    ;
  } else {
    ElMessage.error(result.msg ?? "添加阅读历史失败")
  }
}
const setView=async ()=>{
  if(!route.query?.id){
    return
  }
  let id=+(route.query?.id.split("_")[0])
  const result= await request.get(`/view/${id}`)
  if(result.code===200){
    ;
  }else{
    ElMessage.error(result.msg??"设置用户浏览失败")
  }
}
watch(() => route.query.id, async (newValue, oldValue) => {
  if (!newValue || newValue === oldValue) {
    return
  }
  window.scroll(0, 0)
  chapterInfo.value.id = newValue
  chapterQueryDto.value.novelId = +newValue.split("_")[0]
  await getChapterContent()
  await insertHistory()
  await setView()
}, {
  immediate: true
})
const goLast = async () => {
  let split = chapterInfo.value.id.split("_")[0]
  let split1 = chapterInfo.value.id.split("_")[1]
  const id = split + "_" + (+split1 - 1)
  await router.push({
    path: route.path,
    query: {
      length: route.query.length,
      id: id
    }
  })
}
const goNext = async () => {
  let split = chapterInfo.value.id.split("_")[0]
  let split1 = chapterInfo.value.id.split("_")[1]
  const id = split + "_" + (+split1 + 1)
  await router.push({
    path: route.path,
    query: {
      length: route.query.length,
      id: id
    }
  })
}

const goPoint = async (item) => {
  mulu.value = false
  await router.push({
    path: route.path,
    query: {
      length: route.query.length,
      id: item.id
    }
  })
}
/*
* 背景颜色设置
*
*/
let colorStyle = ref(
    ["c1", 'c2', 'c3', 'c4', 'c5']
)
let boxRef = ref(null)
let contentRef = ref(null)
let colorValue = ref(true)
let userReaderRef = ref(null)
const colorValueChange = async () => {
  await nextTick()
  selectIndex.value = -1
  colorValue.value = !colorValue.value
  if (colorValue.value) {
    userReaderRef.value.classList.remove('dark')
    colorStyle.value.forEach(item => {
      if (userReaderRef.value.classList.contains(item)) {
        userReaderRef.value.classList.remove(item)
      }
    })
  } else {
    colorStyle.value.forEach(item => {
      if (userReaderRef.value.classList.contains(item)) {
        userReaderRef.value.classList.remove(item)
      }
    })
    userReaderRef.value.classList.add('dark')
  }
}
/**
 *
 * 目录列表
 */
let mulu = ref(false)
let chapterList = ref([])
let loadingMore = ref(false)
const getChapterList = async () => {
  if (loadingMore.value) {
    return
  }
  loadingMore.value = true
  const result = await request.post("/chapter/get/chapter/list", chapterQueryDto.value)
  if (result.code === 200) {
    let {lastId, lastNumber, list} = result.data
    chapterList.value.push(...list)
    chapterQueryDto.value.lastId = lastId
    chapterQueryDto.value.lastNumber = +lastNumber
  } else {
    ElMessage.error(result.msg ?? "获取失败")
  }
  loadingMore.value = false
}
const waitLoad = async (target) => {
  while (chapterQueryDto.value.lastNumber === null || chapterQueryDto.value.lastNumber < target) {
    await getChapterList()
  }
}
const showMulu = async () => {
  settingValue.value = false
  mulu.value = true
  getLock()

  /* if (chapterQueryDto.value.lastId !== null && chapterQueryDto.value.lastNumber !== null) {
     return
   }*/
  /*await getChapterList()*/
}
watch(() => mulu.value, async (newValue, oldValue) => {
  if (!newValue) {
    unLock()
  }
})
const unLock = () => {
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
}
const getLock = () => {
  document.documentElement.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
}
onUnmounted(() => {
  unLock()
})
const afterEnter = async () => {
  await nextTick()
  if (!ulRef.value) {
    return
  }
  await waitLoad(chapterInfo.value.number)
  let li = ulRef.value.querySelector('li.active')
  await nextTick()
  if (!li) {
    li = ulRef.value.querySelector('li.active')
  }
  if (li) {
    ulRef.value.scrollTop = chapterInfo.value.number * li.offsetHeight - li.offsetHeight
  } else {
    ulRef.value.scrollTop = ulRef.value.scrollHeight
  }
  ulRef.value.addEventListener('scroll', getScrollHandler)
}
const afterLeave = () => {
  if (!ulRef.value) {
    return
  }
  ulRef.value.removeEventListener("scroll", getScrollHandler)
  ulRef.value.addEventListener('scroll', getScrollHandler)
}
const loadMoreDebounced = debounce(() => {
  getChapterList()
}, 500)
const getScrollHandler = () => {
  if (chapterList.value.length >= chapterTotalLength.value) {
    return
  }
  if (!ulRef.value) {
    return
  }
  if (ulRef.value.scrollTop + ulRef.value.clientHeight >= ulRef.value.scrollHeight - 10) {
    loadMoreDebounced()
  }
}

/**
 *
 * 设置区域
 */
const defaultColor = ref([
  "var(--theme-bg-color1)",
  "var(--theme-bg-color2)",
  "var(--theme-bg-color3)",
  "var(--theme-bg-color4)",
  "var(--theme-bg-color5)",
])
let selectIndex = ref(-1)
let settingValue = ref(false)
const changeColor = async (index) => {
  await nextTick()
  if (userReaderRef.value.classList.contains('dark')) {
    userReaderRef.value.classList.remove('dark')
  }
  colorStyle.value.forEach(item => {
    if (userReaderRef.value.classList.contains(item)) {
      userReaderRef.value.classList.remove(item)
    }
  })
  userReaderRef.value.classList.add('c' + (index + 1))
}
const dbChangeColor = async () => {
  await nextTick()
  if (userReaderRef.value.classList.contains('dark')) {
    userReaderRef.value.classList.remove('dark')
  }
  colorStyle.value.forEach(item => {
    if (userReaderRef.value.classList.contains(item)) {
      userReaderRef.value.classList.remove(item)
    }
  })
}

const defaultFamily = ref([
  {name: "黑体", value: 'family1'},
  {name: "宋体", value: 'family2'},
  {name: "楷体", value: 'family3'},
])
let familyValue = ref(-1)
const familyChange = async (index) => {
  await nextTick()
  defaultFamily.value.forEach(item => {
    if (userReaderRef.value.classList.contains(item.value)) {
      userReaderRef.value.classList.remove(item.value)
    }
  })
  userReaderRef.value.classList.add(defaultFamily.value[index].value)
}
const dbFamilyChange = async () => {
  await nextTick()
  defaultFamily.value.forEach(item => {
    if (userReaderRef.value.classList.contains(item.value)) {
      userReaderRef.value.classList.remove(item.value)
    }
  })
}

/**
 * 字体大小
 */

let fontSizeValue = ref(16)
const fontSizeAdd = async () => {
  await nextTick()
  if (!contentRef.value) {
    return
  }
  if (fontSizeValue.value < 48) {
    fontSizeValue.value++
    contentRef.value.style.fontSize = fontSizeValue.value + 'px'
  }
}
const fontSizeSub = async () => {
  await nextTick()
  if (!contentRef.value) {
    return
  }
  if (fontSizeValue.value > 12) {
    fontSizeValue.value--
    contentRef.value.style.fontSize = fontSizeValue.value + "px"
  }
}

/**
 *
 * 页面宽度
 */
let widthData = ref([
  640, 800, 900, 1000, 1280
])
let listRef = ref(null)
let currentWidth = ref(800)
const setWidth = async (item) => {
  await nextTick()
  if (!boxRef.value || !listRef.value || !userReaderRef.value) {
    return
  }
  boxRef.value.style.width = item + 'px'
  currentWidth.value = item
  userReaderRef.value.style.setProperty('--box-width', item + 'px')

}
const cancelWidth = async () => {
  await nextTick()
  if (!boxRef.value || !listRef.value || !userReaderRef.value) {
    return
  }
  boxRef.value.style.width = widthData.value[1] + 'px'
  currentWidth.value = widthData.value[1]
  userReaderRef.value.style.setProperty('--box-width', '800px')
}

/**
 * 加入书架
 */
const addBookMark = async () => {
  await nextTick()
  let id = route.query.id
  if (!id) {
    return
  }
  const result = await request.get(`/bookMark/get/${id}`)
  if (result.code === 200) {
    if (!result.data) {
      const result = await request.post("/bookMark/add", {
        chapterId: id
      })
      if(result.code===200){
        ElMessage.success('添加成功')
      }else{
        ElMessage.error(result.msg??'添加书架失败')
      }
    } else {
      ElMessage.warning('你已经添加该章节')
    }
  } else {
    ElMessage.error(result.msg ?? "添加失败")
  }
}
</script>

<template>
  <div ref="userReaderRef" id="userReader">
    <div class="box" ref="boxRef" v-if="chapterInfo.name!==null">
      <div ref="headerRef" class="header">
<!--        @click="()=>router.push(`/novel/read/?id=${chapterInfo.id.split('_')[0]}`)"-->
        <el-space @click="()=>router.go(-1)">
          <el-icon size="large">
            <arrow-left/>
          </el-icon>
          <span>{{ chapterInfo.title }}</span>
        </el-space>
      </div>
      <div ref="contentRef" class="content">
        <h3>{{
            "第" + chapterInfo.number + "章"
            + (chapterInfo.name.split("章")[1] ? chapterInfo.name.split("章")[1] : '')
          }}
        </h3>
        <div v-html="chapterInfo.content"
             class="text" style="padding:40px;">
        </div>
        <div class="btn" style="text-align: center;margin-top: 50px;">
          <button @click="goLast" class="last" v-if="chapterInfo.number>1" style="margin-right: 100px">上一章</button>
          <button @click="goNext" class="next" v-if='(chapterInfo.number<chapterTotalLength)'>下一章</button>
        </div>
        <div v-if="chapterInfo.number===1" style="margin-top: 10px;">
          <div class="warning" style="text-align: center;color:#715f5f">
            温馨提示，alt+左右箭头自由切换上下文
          </div>
        </div>
      </div>
    </div>
    <el-backtop :right="100" :bottom="100"/>
    <div class="list" ref="listRef">
      <ul>
        <li @click="showMulu">
          <span class="iconfont icon-mulu"></span>
          <p>目录</p>
        </li>
        <li @click="()=>router.push(`/novel/read/?id=${chapterInfo.id.split('_')[0]}`)">
          <span class="iconfont icon-yuedu"></span>
          <p>详情</p>
        </li>
        <li @click="addBookMark">
          <span class="iconfont icon-jiarushujia"></span>
          <p>加书架</p>
        </li>
        <li v-if="colorValue" @click="colorValueChange">
          <span class="iconfont icon-yueduye-yejianmoshi"></span>
          <p>夜间</p>
        </li>
        <li v-else @click="colorValueChange">
          <span class="iconfont icon-taiyang"></span>
          <p>日间</p>
        </li>
        <li @click="settingValue=!settingValue">
          <span class="iconfont icon-kugou-shezhi"></span>
          <p>设置</p>
        </li>
      </ul>
    </div>
    <transition name="slide-fade" @after-enter="afterEnter" @after-leave="afterLeave">
      <div v-if="mulu" class="muluList">
        <h3 style="padding:20px;">目录·{{ chapterTotalLength }}</h3>
        <ul ref="ulRef">
          <li @click="goPoint(item)"
              :class="{'active':(index+1)===+chapterInfo.id.split('_')[1]}"
              v-for="(item,index) in chapterList"
              :key="item.id">
            {{ "第" + (index + 1) + "章" + (item.name.split("章")[1] ? item.name.split("章")[1] : '') }}
          </li>
        </ul>
      </div>
    </transition>
    <transition name="slide-fade">
      <div v-if="mulu" @click="mulu=false" class="mask">

      </div>
    </transition>
    <transition name="slide-fade" @afterEnter="mulu=false">
      <div v-if="settingValue" class="setting">
        <div class="set-header">
          <h3>设置</h3>
          <div @click="settingValue=false" class="exit">
            <el-icon :size="20">
              <Close/>
            </el-icon>
          </div>
        </div>
        <div class="set-content">
          <div class="theme-style" style="margin-bottom: 40px">
            <span>阅读主题</span>
            <ul>
              <li @click="selectIndex=index;changeColor(index)"
                  @dblclick="selectIndex=-1;dbChangeColor()"
                  :class="{'active':selectIndex===index}"
                  :style="{backgroundColor:item}"
                  v-for="(item,index) in defaultColor"
                  :key="index">

              </li>
            </ul>
          </div>
          <div class="font-style">
            <span>正文字体</span>
            <ul>
              <li @click="familyValue=index;familyChange(index)"
                  @dblclick="familyValue=-1;dbFamilyChange()"
                  :class="{'active':familyValue===index}"
                  v-for="(item,index) in defaultFamily"
                  :key="item.name">
                {{ item.name }}
              </li>
            </ul>
          </div>
          <div class="font-size">
            <span>字体大小</span>
            <button @click="fontSizeSub">A-</button>
            <button>{{ fontSizeValue }}</button>
            <button @click="fontSizeAdd">A+</button>
          </div>
          <div class="page-width">
            <span>页面宽度</span>
            <ul>
              <li @click="setWidth(item)"
                  @dblclick="cancelWidth"
                  :class="{'active':item===currentWidth}"
                  v-for="(item,index) in widthData"
                  :key="item">
                {{ item }}
              </li>
            </ul>
          </div>
          <div class="waring" style="margin-top:100px;text-align: center;font-size: 20px;">
            <p style="color:#44b33e">温馨提示,单击按钮选中，双击按钮未选中</p>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
#userReader {
  --user-reader-bg1-color: #e0e0e0;
  --user-reader-bg2-color: #f2f2f2;
  --user-reader-bg3-color: #fafafa;
  --user-reader-bg4-color: #f4f0e7;
  --user-reader-bg5-color: #fff;
  --user-reader-bg4-hover-color: #faf9f4;
  --user-reader-color1: #252525;
  --user-reader-color2: #181717;
  --user-reader-color3: #252525;
  --user-reader-color4: #808080;

  --theme-bg-color1: #dcdcdc;
  --theme-bg-color2: #f4f1e9;
  --theme-bg-color3: #f1ead2;
  --theme-bg-color4: #def0db;
  --theme-bg-color5: #dde8eb;
  --user-reader-box-bg1-color: #fff;

  --box-width: 800px;
}


#userReader.family1 {
  --font-family: "SimHei", "Microsoft YaHei", sans-serif;
}

#userReader.family2 {
  --font-family: "SimSun", serif;
}

#userReader.family3 {
  --font-family: "STKaiti", "KaiTi", serif;
}

#userReader.c1 {
  --user-reader-bg1-color: #e9e9e9;
  --user-reader-bg2-color: #f5f5f5;
  --user-reader-box-bg1-color: #fff;
}

#userReader.c2 {
  --user-reader-bg1-color: #e9e5da;
  --user-reader-bg2-color: #f2efe7;
  --user-reader-bg3-color: #faf9f4;
  --user-reader-box-bg1-color: #faf9f4;
}

#userReader.c3 {
  --user-reader-bg1-color: #decfa5;
  --user-reader-bg2-color: #e9dec1;
  --user-reader-bg3-color: #f3ecd4;
  --user-reader-box-bg1-color: #f3ecd4;
}

#userReader.c4 {
  --user-reader-bg1-color: #c9dbc9;
  --user-reader-bg2-color: #e1ece0;
  --user-reader-bg3-color: #eefaec;
  --user-reader-box-bg1-color: #eefaec;

}

#userReader.c5 {
  --user-reader-bg1-color: #cfdade;
  --user-reader-bg2-color: #dbe5e9;
  --user-reader-bg3-color: #eef5f7;
  --user-reader-box-bg1-color: #eef5f7;
}

#userReader.dark {
  --user-reader-bg1-color: #1a1a1a;
  --user-reader-bg2-color: #262626;
  --user-reader-bg3-color: #333;
  --user-reader-bg4-color: #191919;
  --user-reader-bg4-hover-color: #1f1f1f;
  --user-reader-color1: #b3b3b3;
  --user-reader-color2: #757575;
  --user-reader-color3: #7d7c77;

  --user-reader-box-bg1-color: #1f1f1f;
}


#userReader {
  width: 100%;
  min-height: 100vh;
  transition: all .75s;
  font-family: var(--font-family, "Microsoft YaHei", sans-serif);
  color: var(--user-reader-color1);
  background-color: var(--user-reader-bg1-color);
}

#userReader .box {
  width: 800px;
  transition: all .75s;
  min-height: 100vh;
  margin: auto;
  background-color: var(--user-reader-bg2-color);
}

#userReader .box .header {
  width: 100%;
  height: 80px;
  position: sticky;
  top: 0;
  line-height: 40px;
  padding: 20px;
  color: var(--user-reader-color1);
  transition: transform .5s;
  background-color: var(--user-reader-bg2-color);
  border-bottom: 1px solid #dfdfdf;
}

#userReader .box .content {
  width: 100%;
  min-height: 100%;
  background-color: var(--user-reader-bg2-color);
  padding: 80px 40px;
}

#userReader .box .content .text {
  text-indent: 1.5em;
  white-space: pre-wrap;
  line-height: 2.5;
}

#userReader .btn button {
  width: 140px;
  height: 40px;
  font-size: 14px;
  line-height: 30px;
  text-align: center;
  border-radius: 20px;
  outline: none;
  border: 0;
}

#userReader .btn .last {
  background-color: #e6e6e6;
}

#userReader .btn .last:hover {
  background-color: #dfdfdf;
}

#userReader .btn .next {
  color: #fff;
  background-color: #e8703a;
}

#userReader.btn .next:hover {
  background-color: #ed7b45;
}

#userReader .list {
  position: fixed;
  top: 20%;
  right: calc((100vw - var(--box-width)) / 2 - 100px);
  width: 80px;
  height: 440px;
}

#userReader .list ul {
  width: 100%;
  height: 100%;
}

#userReader .list li {
  width: 100%;
  border-radius: 20px;
  height: 80px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: var(--user-reader-color2);
  transition: all .5s;
  background-color: var(--user-reader-bg4-color);
}

#userReader .list li:not(:last-child) {
  margin-bottom: 10px;
}

#userReader .list li span {
  transition: all .5s;
  font-size: 30px;
  margin-bottom: 2px;
  color: var(--user-reader-color3);
}

#userReader .list li p {
  transition: all .5s;
  color: var(--user-reader-color3);
}

#userReader .list li:hover {
  background-color: var(--user-reader-bg4-hover-color);

}

#userReader .list li:hover span, #userReader .list li:hover p {
  color: #e5353e;
}

#userReader .icon-yueduye-yejianmoshi, .icon-taiyang {
  animation: toLarger .5s linear forwards;
}

@keyframes toLarger {
  0% {
    transform: translate(15px, -15px) scale(1);
    opacity: 0;
  }
  100% {
    transform: scale(1.1);
    opacity: 1;
  }
}

#userReader .muluList {
  position: fixed;
  transition: all .75s;
  right: calc((100vw - var(--box-width)) / 2 - 10px);
  border-radius: 20px;
  top: 0;
  background-color: var(--user-reader-bg3-color);
  color: var(--user-reader-color1);
  width: 400px;
  height: 100vh;
  z-index: 100;
  display: flex;
  flex-direction: column;
}

#userReader .mask {
  position: fixed;
  inset: 0;
  z-index: 90;
  background-color: rgba(0, 0, 0, .5);
  backdrop-filter: blur(25px);
}

.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.8s;
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}

#userReader .muluList ul {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  width: 100%;
  height: 100%;
  scroll-behavior: smooth;
}

#userReader .muluList h3 {
  flex-shrink: 0;
  color: var(--user-reader-color1);
}

#userReader .muluList ul li {
  width: 400px;
  line-height: 60px;
  height: 60px;
  text-align: left;
  background-color: var(--user-reader-bg3-color);
  padding-left: 20px;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  color: var(--user-reader-color1);
  border-bottom: 1px dotted var(--user-reader-bg1-color);
}

#userReader .muluList ul li:hover {
  background-color: var(--user-reader-bg2-color);
}

#userReader .muluList ul li.active {
  color: #e8703a;
}

#userReader .setting {
  width: 500px;
  height: 600px;
  position: fixed;
  z-index: 100;
  bottom: 50px;
  right: calc((100vw - var(--box-width)) / 2 - 10px);
  background-color: var(--user-reader-box-bg1-color);
  box-shadow: 0 0 8px #ddd;
  border-radius: 5px;
  padding: 20px;
}

#userReader .setting .set-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

#userReader .setting .set-header h3 {
  margin-top: 20px;
  font-weight: 400;
  font-size: 24px;
}

#userReader .setting .set-header .exit {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #e4e3e0;
  font-size: 26px;
  color: #8d8c89;
}

#userReader .setting .set-content {
  color: var(--user-reader-color4);
  font-size: 14px;
}

#userReader .theme-style {
  display: flex;
  align-items: center;
  margin-top: 70px;
}

#userReader .theme-style ul {
  display: flex;
  margin-left: 20px;
}

#userReader .theme-style ul li {
  width: 36px;
  height: 36px;
  margin-right: 20px;
  border-radius: 50%;

}

#userReader .theme-style ul li.active {
  border: 1px solid #d34645;
}

#userReader .font-style {
  display: flex;
  align-items: center;
}

#userReader .font-style ul {
  display: flex;
  margin-left: 20px;
}

#userReader .font-style ul li {
  width: 80px;
  height: 40px;
  background-color: #f5f5f5;
  margin-right: 15px;
  text-align: center;
  line-height: 40px;
  border-radius: 10px;
}

#userReader .font-style ul li.active {
  border: 1px solid #d5504f;
  color: #d34645;
  background-color: #fbe7e7;
}

#userReader .font-size {
  margin-top: 40px;
}

#userReader .font-size span {
  margin-right: 20px;
}

#userReader .font-size button {
  width: 85px;
  height: 40px;
  border: 0px;
  border-right: 1px solid #fff;
}

#userReader .font-size button:hover {
  background-color: #d2d9db;
}

#userReader .font-size button:nth-child(2) {
  border-radius: 20px 0px 0px 20px;
}

#userReader .font-size button:last-child {
  border-radius: 0px 20px 20px 0px;
  border-right: 0px;
}

#userReader .page-width {
  display: flex;
  margin-top: 40px;
  align-items: center;
}

#userReader .page-width span {
  margin-right: 20px;
}

#userReader .page-width ul {
  display: flex;
}

#userReader .page-width ul li {
  margin-right: 20px;
  width: 50px;
  height: 50px;
  background-color: #e6e5e1;
  text-align: center;
  line-height: 50px;
  border-radius: 10px;
}

#userReader .page-width ul li.active {
  border: 1px solid #d5504f;
  color: #d34645;
  background-color: #fbe7e7;
}
</style>