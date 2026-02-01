<script setup>
import Navigation from "@/components/common/Navigation.vue";
import request from "@/utils/request.js";
import {nextTick, onMounted, ref, } from 'vue'
import {ElMessage} from "element-plus";
import  router from '@/router/index.js'
let form = ref({
  title: "",
  userId: 1,
  description: "",
  coverImage: "",
  category: [],
  tag: []
})

let reviewData = ref({
  id: '',
  imageUrl: ''
})
const formRef = ref(null)
const rules = ref({
  title: [
    {required: true, message: '请输入作品标题', trigger: 'blur'},
    {min: 1, max: 50, message: '标题长度在1到50个字符', trigger: 'blur'}
  ],
  userId: [
    {required: true, message: '请输入作者ID', trigger: 'blur'},
    {type: 'number', message: '作者ID必须为数字', trigger: 'blur'},
    {
      validator: (rule, value, callback) => {
        if (value && value < 1) {
          callback(new Error('作者ID必须大于0'))
        } else {
          callback()
        }
      }, trigger: 'blur'
    }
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
    form.value.coverImage = result.data
    reviewData.value.imageUrl = result.data
  } else {
    ElMessage.error(result.msg ?? "封面上传失败")
  }
}
const typeList = ref({
  categoryList: [],
  tagList: []
})
onMounted(async () => {
  const result = await request.get("/type/list")
  let {categoryList, tagList} = result.data
  typeList.value.categoryList = categoryList
  typeList.value.tagList = tagList
})
const pushTag = (item) => {
  if (form.value.tag.includes(item)) {
    return
  }
  form.value.tag.push(item)
}
const saveWorker = async () => {
  try {
    let valid = await formRef.value.validate()
  } catch (e) {
    ElMessage.error('检验失败')
    return
  }
  const result = await request.post("/novels/save", form.value)
  if (result.code === 200) {
    ElMessage.success("上传成功")
    reviewData.value.id = result.data
  } else {
    ElMessage.error(result.msg ?? "上传失败")
  }
  await clearForm()
}
const clearForm = async () => {
  await nextTick()
  form.value = {
    title: "",
    userId: "",
    description: "",
    coverImage: "",
    category: [],
    tag: []
  }
  uploadRef.value.clearFiles()
}

let uploadRef = ref(null)
const txtMimeTypes = [
  'text/plain',
  'text/plain; charset=utf-8',
  'text/plain;charset=utf-8',
  'text/plain; charset=UTF-8',
  'application/txt',
  'application/text'
]
let uploadNovelRef = ref(null)
const uploadNovelsChange = async (file) => {
  await nextTick()
  if (!reviewData.value.id && !reviewData.value.imageUrl) {
    ElMessage.warning("请先上传图片或填写信息")
    uploadNovelRef.value.clearFiles()
    return
  }
  let type = file.raw.type
  if (!txtMimeTypes.includes(type.toLowerCase())) {
    ElMessage.warning("请上传txt文本格式")
    uploadNovelRef.value.clearFiles()
    return
  }
  let f = file.raw
  let formData = new FormData()
  formData.append("file", f)
  loading.value=true
  const result = await request.post(`/novels/upload/novel/${reviewData.value.id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  })
  if (result.code === 200) {
    loading.value=false
    ElMessage.success("小说上传成功")
    reviewData.value={
      id:'',
      imageUrl: ""
    }
  }else{
    loading.value=false
    ElMessage.error(result.msg??"小说上传失败")
    reviewData.value={
      id:'',
      imageUrl: ""
    }
  }
}
let loading=ref(false)
</script>

<template>
  <div id="adminUpload">
    <navigation></navigation>
    <div class="adminUpload" v-loading="loading"
         element-loading-text="小说正在上传中..."
         element-loading-background="rgba(122, 122, 122, 0.8)">
      <div class="left">
        <h2>作品信息</h2>
        <el-form :rules="rules" ref="formRef" class="form" label-position="top" :model="form" label-width="auto"
                 style="max-width: 600px">
          <el-form-item label="作品标题" prop="title">
            <el-input clearable v-model="form.title" placeholder="请输入文章标题"/>
          </el-form-item>
          <el-form-item label="作品简介" prop="description">
            <el-mention
                v-model="form.description"
                type="textarea"
                style="width: 320px"
                :maxlength="500"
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
                v-model="form.category"
                multiple
                clearable
                placeholder="请选择小说类型"
                style="width: 240px"
            >
              <el-option
                  v-for="item in typeList.categoryList"
                  :key="item"
                  :label="item"
                  :value="item"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="作品标签" prop="tag">
            <el-input-tag
                v-model="form.tag"
                clearable
                placeholder="输入后按回车添加"
            />
          </el-form-item>
          <el-space :wrap="true">
            <el-tag type="success" @click="pushTag(item)" v-for="item in typeList.tagList">{{ item }}</el-tag>
          </el-space>
          <el-form-item style="margin-top: 20px" label="作者唯一标识id" prop="userId">
            <el-input-number :min="1" v-model.number="form.userId" style="width: 60%" placeholder="请输入作者id">
            </el-input-number>
          </el-form-item>
          <el-form-item>
            <el-button icon="CircleCheck"
                       style="width: 40%;border: 0;color:#fff;background-color: #1a2e60"
                       @click="saveWorker">
              保存作品
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div class="right">
        <div class="header">
          <h3>作品概览</h3>
          <div class="novel_cover" v-if="!reviewData.imageUrl">
            <el-watermark :width="130" :gap="[5,5]"
                          :height="30" :content="['图片水印'
            , 'picture watermark','此图片暂时无法显示',]">
              <div style="height: 280px;width: 200px"/>
            </el-watermark>
          </div>
          <div class="novel_cover" v-else>
            <el-image style="width: 200px;height: 280px" :src="reviewData.imageUrl" fit="cover">

            </el-image>
          </div>
          <div class="draft">
            <span>草稿</span>
          </div>
          <div class="ready_upload" style="margin-top:20px">
            <el-upload
                class="upload-demo"
                list-type="text"
                :auto-upload="false"
                ref="uploadNovelRef"
                :on-change="uploadNovelsChange"
            >
              <el-button type="primary" style="width: 210px;">点击上传</el-button>
            </el-upload>
          </div>
        </div>
      </div>
    </div>
    <div class="goManager">
      <span @click="()=>router.push('/admin/manager')"  class="iconfont icon-houtaiguanlixitong"></span>
      <h3>管理员后台</h3>
    </div>
  </div>
</template>

<style scoped>
#adminUpload {
}

#adminUpload .adminUpload {
  display: flex;
  padding: 50px 200px;
  justify-content: space-around;
  width: 100%;
  min-height: calc(100vh - 80px);
  background-color: var(--nav-bg, #f9f9f9);
}

#adminUpload .adminUpload .left {
  min-width: 600px;
  border-radius: 10px;
  border: 2px solid #eee;
  min-height: calc(100vh - 80px);
  padding: 20px;
  background-color: var(--nav-bg, #fff);
}

@media (max-width: 1500px) {
  #adminUpload .adminUpload .left {
    margin-right: 100px;
  }
}

#adminUpload .form {
  margin-top: 20px;
}

#adminUpload .upload-demo {
  width: 100%;
  max-height: 600px;
}

#adminUpload .el-icon--upload {
  font-size: 26px;
}

#adminUpload :deep(.el-tag.el-tag--info) {
  --el-tag-text-color: var(--el-color-success);
  --el-tag-bg-color: var(--el-color-success-light-9);
  --el-tag-border-color: var(--el-color-success-light-8);
  --el-tagg-hover-color: var(--el-color-success);
}

#adminUpload .btn-primary {

}

#adminUpload .right {
  min-width: 400px;
  position: sticky;
  top: 200px;
  height: 600px;
  border: 2px solid #eee;
  border-radius: 10px;
  text-align: center;
  padding: 50px 20px;
  background-color: var(--nav-bg, #fff);
}

#adminUpload .right .header h3 {
  font-size: 20px;
}

#adminUpload .right .novel_cover {
  width: 200px;
  height: 280px;
  border-radius: 6px;
  background-color: #eeeeee;
  margin: 20px auto;
}

#adminUpload .right .draft {
  display: block;
  width: 50px;
  height: 20px;
  line-height: 20px;
  margin: auto;
  border-radius: 4px;
  color: #fff;
  font-size: 13px;
  background-color: #4994ec;
}
#adminUpload .goManager{
  height: 26px;
  text-align: center;
  position: fixed;
  right: 20px;
  top:50%;
}
#adminUpload .goManager span{
  font-size: 26px;
  color: #29a329;
  display: block;
  width: 26px;
  height: 26px;
  margin: auto;
  animation: rotateX 2s linear infinite;
}
@keyframes rotateX {
  0%{
    transform: rotate(0deg);
  }
  100%{
    transform: rotate(180deg);
  }
}
#adminUpload .goManager h3{
  font-width: 400;
  font-size:16px;
}
</style>
