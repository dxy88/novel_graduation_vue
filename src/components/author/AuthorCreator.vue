<script setup>
import {computed, nextTick, onMounted, ref, watch} from "vue";
import request from "@/utils/request.js";
import {ElMessage, ElMessageBox} from "element-plus";
import dayjs from "dayjs";

let authorCreatorRef=ref(null)
let serialList = ref([])
const getSerial = async () => {
  const result = await request.get("/novels/get/serial")
  if (result.code === 200) {
    serialList.value = result.data
  } else {
    ElMessage.error(result.msg ?? "获取连载失败")
  }
}
let serial = ref('')
onMounted(async () => {
  await nextTick()
  await Promise.all([
    getSerial()
  ])
})
document.documentElement.classList.remove("isDark")
document.documentElement.classList.remove("dark")
let form = ref({
  title: '',
  content: ''
})
watch(serial, (newIndex) => {
  if (newIndex !== '' && serialList.value.length > 0) {
    const selected = serialList.value[+newIndex];
    form.value.title = selected.name || '';
    form.value.content = selected.content || '';
  } else {
    form.value.title = '';
    form.value.content = '';
  }
});


let computedLineLength = computed(() => {
  return form.value.content.split('\n\n').filter(item => item.trim()).length
})
let computedCountLength = computed(() => {
  return form.value.content.length
})
let computedCharLength = computed(() => {
  return form.value.content.replace(/\s/g, '').length
})

let editorSettings = ref({
  lineHeight: 1.5,
  textIndent: 2,
  fontSize: 16,
  textAlign: 'left',
  letterSpacing: 3
})
let editorStyle = computed(() => {
  return {
    'line-height': editorSettings.value.lineHeight,
    'text-indent': `${editorSettings.value.textIndent}em`,
    'font-size': `${editorSettings.value.fontSize}px`,
    'text-align': editorSettings.value.textAlign,
    'letter-spacing': `${editorSettings.value.letterSpacing}px`
  }
})

/**
 * 格式样式
 */
const lineHeightOptions = [
  {label: '紧凑 (1.5)', value: 1.5},
  {label: '标准 (1.8)', value: 1.8},
  {label: '宽松 (2.0)', value: 2.0},
  {label: '舒适 (2.2)', value: 2.2},
  {label: '宽裕 (2.5)', value: 2.5}
]

const indentOptions = [
  {label: '无缩进', value: 0},
  {label: '2字符', value: 2},
  {label: '4字符', value: 4},
  {label: '6字符', value: 6}
]


const fontSizeOptions = [
  {label: '小 (14px)', value: 14},
  {label: '标准 (16px)', value: 16},
  {label: '大 (18px)', value: 18},
  {label: '特大 (20px)', value: 20}
]


const textAlignOptions = [
  {label: '左对齐', value: 'left'},
  {label: '两端对齐', value: 'justify'},
  {label: '居中对齐', value: 'center'}
]

const spacingOptions = [
  {label: '紧凑 (3)', value: 3},
  {label: '标准 (6)', value: 6},
  {label: '宽松 (9)', value: 9},
  {label: '宽裕 (12)', value: 12},
  {label: '宽裕 (15)', value: 15}
]
let isSetting = ref(false)
let tempEditorSettings = ref({
  lineHeight: 1.5,
  textIndent: 2,
  fontSize: 16,
  textAlign: 'left',
  letterSpacing: 3
})
/*watch(() => form.value.content,async (newValue) => {
  if (form.value.content.length <= 0) {
    return
  }
  await apply()
})*/
const apply =async() => {
  let ch=' '
  if(serial.value===''){
    ElMessage.warning('请先选择下拉菜单')
    return
  }
  if(form.value.content.length<=0){
    return
  }
  let str=ch.repeat(editorSettings.value.textIndent)
  await nextTick()
  authorCreatorRef.value.style.setProperty('--creator-letter-spacing',editorSettings.value.textIndent)
  form.value.content= form.value.content.replace(/\n{2,}/g, '\n\n');
  form.value.content= form.value.content.split('\n\n').map(item=>{
      let line=item.split("\n")
      if(line.length>0&&line[0].trim()) {
        line[0] = str + line[0].trim()
      }
      return line.join('\n')
  }).join('\n\n')
}
const resetSetting = () => {
  editorSettings.value.lineHeight = tempEditorSettings.value.lineHeight
  editorSettings.value.textIndent = tempEditorSettings.value.textIndent
  editorSettings.value.fontSize = tempEditorSettings.value.fontSize
  editorSettings.value.textAlign = tempEditorSettings.value.textAlign
  editorSettings.value.letterSpacing = tempEditorSettings.value.letterSpacing
  apply()
}

let isShow=ref(true)
/**
 * 创作中心
 */
let ruleFormRef=ref(null)
let ruleForm=ref({
  title:'',
  category:[],
  coverImage:'',
  tag:[],
  description:''
})
const rules = ref({
  title: [
    {required: true, message: '请输入书名', trigger: 'blur'},
    {min: 1, max: 50, message: '标题长度在1到50个字符', trigger: 'blur'}
  ],
  description: [
    {required: true, message: '请输入作品简介', trigger: 'blur'},
    {min: 1, message: '简介至少1个字符', trigger: 'blur'},
    {max: 500, message: '简介最多500个字符', trigger: 'blur'}
  ],
  coverImage: [
    {required: true, message: '请上传作品封面', trigger: 'change'}
  ],
  category: [
    {
      type: 'array',
      required: true,
      message: '请至少选择一个分类',
      trigger: 'blur',
      validator: (rule, value, callback) => {
        if (!value || value.length === 0) {
          callback(new Error('请至少选择一个分类'))
        } else {
          callback()
        }
      }
    }
  ],
  tag: [
    {
      type: 'array',
      required: true,
      message: '请添加至少一个标签',
      trigger: 'blur',
      validator: (rule, value, callback) => {
        if (!value || value.length === 0) {
          callback(new Error('请添加至少一个标签'))
        } else {
          callback()
        }
      }
    }
  ]
})
let categoryList=ref([])
let tagList=ref([])
const getList=async ()=>{
  const result= await request.get("/type/list")
  if(result.code==200){
    categoryList.value= result.data.categoryList
    tagList.value=result.data.tagList
  }else{
    ElMessage.error(result.msg??"获取失败")
  }
}
onMounted(async ()=>{
  await getList()
})
let reviewData = ref({
  id: '',
  imageUrl: ''
})
let uploadRef=ref(null)
const suffixData = ['image/png', "image/jpeg", "image/webp", "image/gif", "image/svg+xml",
  "image/bmp", "image/tiff", "image/x-icon", "image/vnd.microsoft.icon"]
const uploadChange = async (file) => {
  await nextTick()
  let raw = file.raw
  let type = file.raw.type
  if (!suffixData.includes(type.toLowerCase())) {
    ElMessage.warning("请上传图片格式")
    uploadRef.value.clearFiles()
    return
  }
  let formDate = new FormData()
  formDate.append("file", raw)
  const result = await request.post('/novels/upload/cover', formDate, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  })
  if (result.code === 200) {
    ElMessage.success("封面上传成功")
    ruleForm.value.coverImage = result.data
    reviewData.value.imageUrl = result.data
  } else {
    ElMessage.error(result.msg ?? "封面上传失败")
  }
}

const pushTag = (item) => {
  if (ruleForm.value.tag.includes(item)) {
    return
  }
  ruleForm.value.tag.push(item)
}
const saveWorker = async () => {
  try {
    let valid = await ruleFormRef.value.validate()
  } catch (e) {
    ElMessage.error('检验失败')
    return
  }
  const result = await request.post("/novels/save", ruleForm.value)
  if (result.code === 200) {
    ElMessage.success("上传成功")
  } else {
    ElMessage.error(result.msg ?? "上传失败")
  }
  await clearForm()
}
const clearForm = async () => {
  await nextTick()
  ruleForm.value = {
    title: "",
    description: "",
    coverImage: "",
    category: [],
    tag: []
  }
  uploadRef.value.clearFiles()
}
const goBack=async ()=>{
  isShow.value=true
  await getSerial()
}


const checkSetting=()=>{
  if(serialList.value.length===0){
    ElMessage.warning('你还没有发布新书')
    return
  }
  if(serial.value===''){
    ElMessage.warning('请先选择下拉列表')
    return
  }
  if(form.value.title.length===0||form.value.content.length===0){
    ElMessage.warning('请先填写信息')
    return
  }
  dialogVisible.value=!dialogVisible.value
  apply()
}

let dialogVisible = ref(false)

const handleClose = () => {
  ElMessageBox.confirm('确认关闭')
      .then(() => {
        dialogVisible.value=false
      })
      .catch(() => {
        dialogVisible.value=true
      })
}
const spacingSetting=async ()=>{
  if(serialList.value.length===0){
    ElMessage.warning('你还没有发布新书')
    return
  }
}

const saveDraft=async ()=>{
  await nextTick()
  if(serialList.value.length===0){
    ElMessage.warning('你还没有发布新书')
    return
  }
  if(form.value.content.length===0||form.value.title.length===0){
    ElMessage.warning("请先填写信息")
    return
  }
  if(serial.value===''){
    ElMessage.warning('请在下拉列表中选择小说')
    return
  }
  const result= await request.post('/book-draft/add',{
    title:form.value.title,
    novelId:serialList.value[+serial.value].id,
    chapterId:(serialList.value[+serial.value].lengths)+1,
    content:form.value.content,
  })
  if(result.code===200){
    ElMessage.success('添加草稿成功')
    await getSerial()
  }else{
    ElMessage.error(result.msg??"添加失败")
  }
}
const confirmSend=async ()=>{
  if(serial===''){
    ElMessage.warning('请先选择小说')
    return
  }
  if(form.value.title.length===0||form.value.title===''
      ||form.value.content.length===0||form.value.content===''){
    ElMessage.warning('请先填写选项')
    return
  }
  const result= await request.post("/book-draft/publish",{
    novelId:serialList.value[+serial.value].id,
    number:(serialList.value[+serial.value].lengths)+1,
    content:form.value.content,
    name:form.value.title
  })
  if(result.code===200){
    ElMessage.success('发布成功')
    form.value.title=''
    form.value.content=''
    serial.value=''
    await getSerial()
  }else{
    ElMessage.error(result.msg??'发布失败')
  }
  dialogVisible.value=false
}
let loading=ref(false)
const confirmEnd=async ()=>{
  if(serial.value===''){
    ElMessage.info("请先选择菜单")
    return
  }
  loading.value=true
  const result= await request.put("/novels/confirm/end",null,{
    params:{
      id:serialList.value[+serial.value].id
    }
  })
  if(result.code===200){
    ElMessage.success('已完结')
    serialList.value[+serial.value].title=''
    form.value.title=''
    form.value.content=''
    serial.value=''
    await getSerial()
  }else{
    ElMessage.error(result.msg??"确认完结失败")
  }
  loading.value=false
}

</script>

<template>
  <div id="authorCreator" ref="authorCreatorRef">
    <div v-if="isShow" class="create-center">
      <div class="title">
        <h3 style="font-size: 20px">创作中心</h3>
        <div>
          <el-button @click="isSetting=!isSetting;spacingSetting();" size="small">格式设置</el-button>
          <el-button @click="saveDraft" style="margin-left: 10px;" size="small" type="default">保存草稿</el-button>
          <el-button @click="checkSetting" size="small" type="primary">预览并发布</el-button>
          <el-button :loading="loading" @click="confirmEnd" size="small" type="success">确认完结</el-button @click="checkSetting">
        </div>
      </div>
      <div class="header">
        <el-space>
          <el-select placeholder="请选择你要创建的书籍" v-model="serial" style="width: 240px">
            <el-option
                style="margin-bottom: 10px;"
                v-for="(item,index) in serialList"
                :key="item.id"
                :label="item.title"
                :value="index"
            >
              <div style="display: flex;gap:10px;justify-content: left">
                <img :src="item.coverImage" style="width:40px;height: 60px;object-fit: cover">
                <div>{{ item.title }}</div>
              </div>
            </el-option>
          </el-select>
          <el-button type="success" @click="isShow=false">创建新书</el-button>
        </el-space>
        <div style="width:100%;height:100px;margin-top: 10px;
               border-radius: 10px;
               overflow: hidden;
               display: flex;"
             v-if="serialList.length>0&&serial!==''"
             class="lastChapter">
          <div class="blue" style="width: 5px;height:100%;background-color: #01f220"></div>
          <div v-if="serialList.length>0&&serial!=''" class="blank" style="flex:1;padding:10px;background-color: #fff">
            <h3 style="font-size:18px;">上一章信息</h3>
            <p  style="font-size:14px;margin-top:5px;margin-bottom: 5px">
              章节:第{{ serialList[+serial]?.lengths }}章{{ serialList[+serial]?.name.split('章')[1] }}</p>
            <el-space>
              <p style="vertical-align:center;font-size: 14px;">创作时间:</p>
              <span
                  style="font-size: 13px;transform: translateY(0.5px)">{{ dayjs(serialList[+serial]?.updateTime).format("YYYY-MM-DD HH:mm:ss") }}</span>
            </el-space>
          </div>
        </div>
      </div>
      <div class="content">
        <div class="input-chapter" style="display: flex">
          <el-input v-model="form.title" style="flex: 1;margin-right: 10px;" placeholder="请输入章节标题">

          </el-input>
          <span
              style="font-weight: 700">
            {{ serialList.length > 0 && serial !== '' ? "第" + (serialList[+serial].lengths + 1) + "章" : '第1章' }}</span>
        </div>
        <div class="p-style" style="margin-top: 10px;">
          <el-space>
            <p>行高:1.5x</p>|
            <p>缩进:2字符</p>|
            <p>字号: 16px</p>
          </el-space>
          <div class="stats" style="margin-top:20px;margin-bottom:10px;display: flex;justify-content:space-between">
            <el-space>
              <el-button size="small" type="danger" circle>
                <template #icon>
                  <el-icon :size="14">
                    <WarnTriangleFilled/>
                  </el-icon>
                </template>
              </el-button>
              <span style="font-size: 14px;">温馨提示段落为一个换行间距,设置样式请点击格式设置</span>
            </el-space>
            <el-space>
              <p>段落:{{ computedLineLength }}</p>
              <p>字数:{{ computedCountLength }}</p>
              <p>字符:{{ computedCharLength }}</p>
            </el-space>
          </div>
        </div>
        <div class="text">
          <el-input class="edit-text" type="textarea" :rows="20"
                    :style="editorStyle"
                    resize="none"
                    v-model="form.content" placeholder="开始你的创作...">

          </el-input>
        </div>
      </div>
    </div>
    <div  class="create-choose" v-if="isSetting&&serialList.length>0">
      <div class="div">

      </div>
      <div style="text-align: right">
        <el-button @click="isSetting=false" plain type="danger" size="small" circle>
          <template #icon>
            <el-icon>
              <CloseBold/>
            </el-icon>
          </template>
        </el-button>
      </div>
      <div class="line-height common">
        <span class="span">行高:</span>
        <el-select style="width: 120px;margin-left:40px;" size="small"
                   v-model="editorSettings.lineHeight">
          <el-option v-for="(item,index) in lineHeightOptions"
                     :label="item.label"
                     :value="item.value"
                     :key="item.value">

          </el-option>
        </el-select>
      </div>
      <div class="font-size common">
        <span class="span">字体大小:</span>
        <el-select style="width: 120px;margin-left:14px;" size="small"
                   v-model="editorSettings.fontSize">
          <el-option v-for="(item,index) in fontSizeOptions"
                     :label="item.label"
                     :value="item.value"
                     :key="item.value">

          </el-option>
        </el-select>
      </div>
      <div class="text-align common">
        <span class="span">对齐方式:</span>
        <el-select style="width: 120px;margin-left:14px;" size="small"
                   v-model="editorSettings.textAlign">
          <el-option v-for="(item,index) in textAlignOptions"
                     :label="item.label"
                     :value="item.value"
                     :key="item.value">

          </el-option>
        </el-select>
      </div>
      <div class="text-indent common">
        <span class="span">缩进大小:</span>
        <el-select style="width: 120px;margin-left:14px;" size="small"
                   v-model="editorSettings.textIndent">
          <el-option v-for="(item,index) in indentOptions"
                     :label="item.label"
                     :value="item.value"
                     :key="item.value">
          </el-option>
        </el-select>
      </div>
      <div class="letting common">
        <span class="span">字体间距:</span>
        <el-select v-model='editorSettings.letterSpacing' style="width: 120px;margin-left:14px;" size="small">
          <el-option v-for="(item,index) in spacingOptions"
                     :label="item.label"
                     :value="item.value"
                     :key="item.value">

          </el-option>
        </el-select>
      </div>
      <hr style="border: 1px solid #ddd;border-radius: 1px">
      <div class="submit" style="text-align: right;margin-top: 10px">
        <el-space>
          <el-button size="small" type="default" @click="apply">应用格式</el-button>
          <el-button size="small" type="default" @click="resetSetting">重置设置</el-button>
        </el-space>
      </div>
    </div>
    <div v-if="!isShow" class="create_newBook">
      <el-card style="width:100%;min-height: 90vh;padding: 20px">
        <h3 style="margin-bottom: 20px">创建新书</h3>
        <el-form :rules="rules" ref="ruleFormRef"
                 class="form" label-position="top" :model="ruleForm"
                 label-width="auto"
                 style="width: 100%">
          <el-form-item label="作品标题" prop="title">
            <el-input clearable v-model="ruleForm.title" placeholder="请输入文章标题"/>
          </el-form-item>
          <el-form-item label="作品简介" prop="description">
            <el-mention
                v-model="ruleForm.description"
                type="textarea"
                style="width: 320px"
                :maxlength="500"
                show-word-limit="show-word-limit"
                :rows="6"
                placeholder="请输入500字以内任意字符"
            />
          </el-form-item>
          <el-form-item label="作品封面" prop="coverImage">
            <el-upload
                ref="uploadRef"
                class="upload-demo"
                @change="uploadChange"
                :auto-upload="false"
                list-type="picture"
            >
              <el-button type="primary">点击上传小说封面</el-button>
            </el-upload>
          </el-form-item>
          <el-form-item label="小说类型" prop="category">
            <el-select
                v-model="ruleForm.category"
                multiple
                clearable
                placeholder="请选择小说类型"
                style="width: 240px"
            >
              <el-option
                  v-for="item in categoryList"
                  :key="item"
                  :label="item"
                  :value="item"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="作品标签" prop="tag">
            <el-input-tag
                v-model="ruleForm.tag"
                clearable
                placeholder="输入后按回车添加"
            />
          </el-form-item>
          <el-space :wrap="true">
            <el-tag type="success" @click="pushTag(item)" v-for="item in tagList">{{ item }}</el-tag>
          </el-space>
          <el-form-item style="margin-top:40px;">
            <el-button @click="saveWorker" type="primary">
              保存作品
            </el-button>
            <el-button type="default" @click="goBack">返回</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
    <el-dialog
        v-model="dialogVisible"
        title="章节预览"
        width="800"
        :before-close="handleClose"
    >
      <div class="chapter_view">
        <h2 style="text-align: center;margin-bottom: 20px">{{form.title}}</h2>
        <div class="preview-text"
             v-html="form.content.replace(/\n/g, '<br>')
             .replace(/\n\n/g, '<br><br>')"
              :style="editorStyle">
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmSend();">
            确认发布
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
#authorCreator {
  width: 100%;
  min-height: 100vh;
  padding: 20px;
  background-color: #fff;
  --creator-letter-spacing:3px;
}

#authorCreator .create-center {
  width: 90%;
  margin: auto;
}

#authorCreator .create-center .title {
  display: flex;
  width: 100%;
  justify-content: space-between;
  height: 50px;
  border-bottom: 2px solid #f2f2f2;
  margin-bottom: 20px;
}

#authorCreator .create-center .header {
  width: 100%;
  height: 200px;
  background-color: #f9f9f9;
  padding: 20px;
  border-radius: 16px;

}

#authorCreator .content {
  width: 100%;
  min-height: 600px;
  background-color: #f9f9f9;
  margin-top: 30px;
  border-radius: 16px;
  padding: 20px;
}

#authorCreator .content .p-style p {
  font-size: 13px;
  color: #686868;
}

#authorCreator .content .text {
  width: 100%;
  min-height: 500px;
  background-color: #fff;
  padding: 30px;
}

#authorCreator .content .text .edit-text {
  font-family: 'Microsoft YaHei', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
  min-height: 500px;
}

#authorCreator .content .text .edit-text:focus {
  outline: none !important;
  box-shadow: none !important;
}

#authorCreator .create-center :deep(.el-textarea__inner) {
  border: none;
  letter-spacing:;
  resize: vertical;
  line-height: inherit;
  font-size: inherit;
  text-align: inherit;
  background: transparent;
  font-family: inherit;
  letter-spacing: var(--creator-letter-spacing);
}

#authorCreator .create-center :deep(.el-textarea__inner):focus {
  outline: none;
  box-shadow: none;

}

#authorCreator .create-choose {
  width: 300px;
  height: 300px;
  background-color: #fff;
  position: fixed;
  top: 50px;
  right: 165px;
  border-radius: 10px;
  padding: 20px;
  animation: setting .75s ease-in-out;
  backdrop-filter: blur(12px) saturate(180%);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15),
  0 5px 15px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(255, 255, 255, 0.1);
}

@keyframes setting {
  0% {
    opacity: 0;
    transform: translateY(-10px);
  }
  100% {
    opacity: 1;
    transform: translateY(0px);
  }
}

#authorCreator .create-choose .div {
  width: 10px;
  height: 10px;
  transform: translateY(-25px) rotate(45deg);
  background-color: #fff;
  margin: auto;
  backdrop-filter: blur(12px) saturate(180%);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15),
  0 5px 15px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(255, 255, 255, 0.1);
}

#authorCreator .common {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

#authorCreator .span {
  flex-shrink: 0;
  font-size: 13px;
  color: #66686c;
}

#authorCreator .create_newBook{
  width: 80%;
  margin:auto;
}


#authorCreator .upload-demo {
  width: 100%;
  max-height: 600px;
}

#authorCreator .el-icon--upload {
  font-size: 26px;
}

#authorCreator :deep(.el-tag.el-tag--info) {
  --el-tag-text-color: var(--el-color-success);
  --el-tag-bg-color: var(--el-color-success-light-9);
  --el-tag-border-color: var(--el-color-success-light-8);
  --el-tagg-hover-color: var(--el-color-success);
}
#authorCreator .preview-text{
  font-family: 'Microsoft YaHei', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
  margin-bottom: 30px;
  text-indent: 0em !important;
  white-space: pre-wrap;
}
</style>