<script setup>
import ManagerCard from "@/components/common/ManagerCard.vue";
import '@wangeditor/editor/dist/css/style.css'
import '@/style/css/wangeditor/wang.css'
import {Editor, Toolbar} from '@wangeditor/editor-for-vue'
import request from "@/utils/request.js";
import {computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch} from 'vue'
import {ElMessage} from "element-plus";
import {readStatic} from '@/utils/read.js'
import dayjs from "dayjs";
import {Delete, Edit} from "@element-plus/icons-vue";

let form = ref({
  title: "",
  category: [],
  tag: [],
  status: null
})
let params = ref({
  current: 1,
  size: 3,
  orderBy: "asc",
  orderField: "create_time"
})
let total=ref(0)
let categoryList=ref([])
let tagList=ref([])
let  tableData=ref([])
const getList=async ()=>{
  const result=  await request.get("/novels/page/list",{
    params:{
      ...form.value,
      ...params.value
    }
  })
  if(result.code===200){
    tableData.value=result.data.pageList
    total.value=result.data.total
  }else{
    ElMessage.error(result.msg??"数据获取失败")
  }
}

const getTypeList=async ()=>{
  const result= await request.get("/type/list",)
  if(result.code===200){
    categoryList.value= result.data.categoryList
    tagList.value=result.data.tagList
  }else{
    ElMessage.error(result.msg??"获取类型失败")
  }
}
onMounted(async ()=>{
  await getList()
  await  getTypeList()
})
let statusOptions = ref([
  {label: "未禁用", value: 0},
  {label: "已禁用", value: 1},
])
const searchForm=async ()=>{
  await getList()
}
let formRef=ref(null)
const clearForm=async ()=>{
  await  nextTick()
  await formRef.value.resetFields()
}
let showDescription=ref(false)
let tempDescription=ref()
let showDescriptionChange=(row)=>{
  tempDescription.value=row.description
  showDescription.value=true
}
const changeStatus=async (row)=>{
 const result= await request.put("/novels/update/status",null,{
    params:{
      id:row.id,
      status:row.status
    }
  })
  if(result.code===200){
    await getList()
  }else{
    ElMessage.error(result.msg??"状态修改失败")
  }
}
const deleteNovels=async (row)=>{
    let {id}=row
    const result= await request.delete(`/novels/delete/${id}`)
    if(result.code===200){
      ElMessage.success("删除成功")
      await getList()
    }else{
      ElMessage.error(result.msg??"删除失败")
    }
}
let drawerVisible=ref(false)
let editFormRef=ref(null)
let editFormData=ref({

})
const editNovels=async (row)=>{
  let {id}=row
  drawerVisible.value=true
  const result= await request.get(`/novels/get/${id}`)
  if(result.code===200){
    editFormData.value=result.data
    editFormData.value.description=editFormData.value.description==null?'':editFormData.value.description
  }else{
    ElMessage.error(result.msg??"获取小说信息失败")
  }
}
watch(drawerVisible,(newValue)=>{
   if(!newValue){
     editFormData.value.description=''
   }
})
const handleSizeChange=async (value)=>{
   await getList()
}
const handleCurrentChange=async(value)=>{
  await getList()
}
const uploadChange=async (file)=>{
  let f=file.raw
  let formData= new FormData()
  formData.append("file",f)
  const result= await request.post('/novels/upload/cover',formData)
  if(result.code===200){
    editFormData.value.coverImage=result.data
  }else{
    ElMessage.error(result.msg??"封面上传失败")
  }
}
/**
 * 富文本编辑器内容区域
 */
let editorRef=shallowRef()
let toolbarConfig={

}
const mode=ref('default')
let editorConfig = {
  placeholder: "请输入内容",
  autoFocus: false,
  onPaste: (editor, e) => {
    e.preventDefault()

    const html = e.clipboardData.getData('text/html')
    const text = e.clipboardData.getData('text/plain')

    if (html) {
      editor.insertHtml(html)
    } else {
      const formattedText = text
          .split('\n')
          .map(line => line.trim() ? `<p>${line}</p>` : '<p><br></p>')
          .join('')
      editor.insertHtml(formattedText)
    }
  }
}
const handleCreated=(editor)=>{
  editorRef.value=editor
}
onBeforeUnmount(()=>{
  let editor=editorRef.value
  if(editor==null){
      return
  }
  editor.destroy()
})

const updateNovelsInfo=async ()=>{
  const result= await request.post("/novels/update",editFormData.value)
  if(result.code===200){
    ElMessage.success("修改成功")
    await editFormRef.value.resetFields()
    await getList()
  }else{
    ElMessage.error(result.msg??"修改失败")
  }
}
const computedNumber=computed(()=>{
  return (params.value.current-1)*(params.value.size)
})
let getIndex=(index)=>{
  return (computedNumber.value+index+1)
}
</script>

<template>
  <div id="adminNovelManager">
    <manager-card>
      <template #cardTop>
        <p>小说管理</p>
      </template>
      <template #cardBottom>
        <el-form inline :model="form" ref="formRef">
          <el-form-item prop="title" label="小说名:" :model="form" inline>
            <el-input style="width: 200px;" v-model="form.title" placeholder="请输入小说名" clearable ></el-input>
          </el-form-item>
          <el-form-item prop="category"  label="小说分类:">
            <el-select tag-type="success" tag-effect="light"
                       :teleported="false"  collapse-tags collapse-tags-tooltip
                       v-model="form.category" style="width: 240px;" multiple
                       :max-collapse-tags="2"
                       clearable placeholder="请选择小说分类">
              <el-option  v-for="(item,index) in categoryList" :key="item"  :label="item" :value="item">
                {{item}}
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item prop="tag" label="标签:">
            <el-select tag-type="success" tag-effect="light"
                       :teleported="false"  collapse-tags collapse-tags-tooltip
                       :max-collapse-tags="2"
                       v-model="form.tag" style="width: 270px;" multiple
                       clearable placeholder="请选择小说标签">
              <el-option  v-for="(item,index) in tagList" :key="item"  :label="item" :value="item">
                {{item}}
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item prop="status" label="状态:">
            <el-select v-model="form.status" style="width: 100px;" clearable>
              <el-option v-for="(item,index) in statusOptions"
                         :key="item"
                         :value="item.value"
                         :label="item.label">
                {{item.label}}
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-space>
              <el-button type="primary" @click="searchForm">搜索</el-button>
              <el-button type="default" @click="clearForm">清空</el-button>
            </el-space>
          </el-form-item>
        </el-form>
        <el-table  :data="tableData" stripe fit style="width: 100%">
          <el-table-column prop="id" label="小说id" width="80" >
            <template #default="{row,$index}">
              {{getIndex($index)}}
            </template>
          </el-table-column>
          <el-table-column show-overflow-tooltip prop="title" label="小说名" width="100">
            <template #default="{row}">
              <el-text type="success">{{row.title}}</el-text>
            </template>
          </el-table-column>
          <el-table-column show-overflow-tooltip  prop="username" label="作者" width="100">
            <template #default="{row}">
              <el-text type="primary">{{row.username}}</el-text>
            </template>
          </el-table-column>
          <el-table-column prop="category"  label="小说类型" width="200">
            <template #default="{row}">
                <el-space>
                  <el-tag
                      v-for="(item,index) in row.category"
                      :key="item"
                      size="small"
                      type="success"
                      effect="dark"
                  >
                    {{ item }}
                  </el-tag>
                </el-space>
            </template>
          </el-table-column>
          <el-table-column prop="tag" width="300" label="小说标签">
            <template #default="{row}">
              <el-space>
                <el-tag
                    v-for="(item,index) in row.tag"
                    :key="item"
                    size="small"
                    type="primary"
                    effect="dark"
                >
                  {{ item }}
                </el-tag>
              </el-space>
            </template>
          </el-table-column>
          <el-table-column prop="coverImage" width="80" label="封面图片">
            <template #default="{row}">
              <a-image :src="row.coverImage" :preview="true"></a-image>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" width="100">
            <template #default="{row}">
              <el-button @click="showDescriptionChange(row)" type="success" circle >
                <template #icon>
                  <el-icon :size="16"><View/></el-icon>
                </template>
              </el-button>
            </template>
          </el-table-column>
          <el-table-column label="小说状态" >
            <template #default="{row}">
              <el-switch @click="changeStatus(row)"  v-model="row.status" :active-value="0" :inactive-value="1" class="ml-2"></el-switch>
            </template>
          </el-table-column>
          <el-table-column align="center" label="小说相关信息" width="400">
            <template #default="{row}">
              <el-descriptions class="transparent-descriptions" :direction="'horizontal'">
                <el-descriptions-item  label="小说字数:">{{row.words+'w字'}}</el-descriptions-item>
                <el-descriptions-item label="小说浏览:">{{readStatic(row.views)}}</el-descriptions-item>
                <el-descriptions-item label="小说收藏数:">{{readStatic(row.favorites)}}</el-descriptions-item>
                <el-descriptions-item label="小说点赞数:">
                  {{readStatic(row.likes)}}
                </el-descriptions-item>
                <el-descriptions-item label="小说章节数:">
                  {{row.lengths+'章'}}
                </el-descriptions-item>
              </el-descriptions>
            </template>
          </el-table-column>
          <el-table-column  label="创建时间" width="180">
            <template #default="{row}">
              <span>{{dayjs(row.createTime).format('YYYY-MM-DD HH:mm:ss')}}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作"  fixed="right"  width="180" align="center">
            <template #default="{row}">
              <el-space>
                <el-button @click="editNovels(row)" type="primary" circle>
                  <template #icon>
                    <el-icon><Edit/></el-icon>
                  </template>
                </el-button>
                <el-button type="danger" @click="deleteNovels(row)" circle>
                  <template #icon>
                    <el-icon><Delete/></el-icon>
                  </template>
                </el-button>
              </el-space>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
            v-model:current-page="params.current"
            v-model:page-size="params.size"
            :page-sizes="[3, 4, 5,10,15,20,30]"
            background="background"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
        <el-dialog v-model="showDescription" title="小说简介:" width="800">
          <div v-html="tempDescription"></div>
        </el-dialog>
        <el-drawer v-model="drawerVisible" destroy-on-close >
         <template #header>
           <span>编辑小说信息</span>
         </template>
          <template #default>
            <el-form :model="editFormData" ref="editFormRef" style="width: 100%">
              <el-form-item label="小说名:" prop="title">
                <el-input placeholder="请输入小说名" clearable type="text" v-model="editFormData.title"></el-input>
              </el-form-item>
              <el-form-item label="小说分类" prop="category">
                <el-select :max-collapse-tags="3"
                           collapse-tags-tooltip
                           placeholder="请选择小说便签"
                           collapse-tags multiple
                           tag-type="success"
                           clearable v-model="editFormData.category">
                  <el-option v-for="(item,index) in categoryList"
                             :key="item" :label="item" :value="item">
                    {{item}}
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="小说标签" prop="tag">
                <el-select :max-collapse-tags="3"
                           collapse-tags-tooltip
                           placeholder="请选择小说便签"
                           collapse-tags multiple
                           tag-type="success"
                           clearable v-model="editFormData.tag">
                  <el-option v-for="(item,index) in tagList"
                             :key="item" :label="item" :value="item">
                    {{item}}
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="封面图片" prop='coverImage'>
                <el-upload
                    class="avatar-uploader"
                    :show-file-list="false"
                    :auto-upload="false"
                    :on-change="uploadChange"
                >
                  <img v-if="editFormData.coverImage"
                       style="height: 178px;object-fit: cover"
                       :src="editFormData.coverImage"
                       class="avatar" />
                  <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
                </el-upload>
              </el-form-item>
              <el-form-item label="小说描述" prop="description">
                <div style="border: 1px solid #ccc;">
                  <Toolbar
                      style="border-bottom: 1px solid #ccc;width: 100%"
                      :editor="editorRef"
                      :defaultConfig="toolbarConfig"
                      :mode="mode"
                  />
                  <Editor
                      style="height: 300px;width: 100%;overflow-x: hidden; overflow-y: hidden;"
                      v-model="editFormData.description"
                      :defaultConfig="editorConfig"
                      :mode="mode"
                      :key="drawerVisible"
                      @onCreated="handleCreated"
                  />
                </div>
              </el-form-item>
            </el-form>
          </template>
          <template #footer>
            <div class="drawer-footer">
              <el-button @click="drawerVisible = false">取消</el-button>
              <el-button type="primary" @click="updateNovelsInfo">
                确认修改
              </el-button>
            </div>
          </template>
        </el-drawer>
      </template>
    </manager-card>
  </div>
</template>

<style scoped>
#adminNovelManager :deep( .el-pager li.is-active) {
  background-color: #2fdc01 !important;
  color: var(--el-color-white);
}
.avatar-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  text-align: center;
}
#adminNovelManager .avatar-uploader{
  border: 1px dashed #000;
}
#adminNovelManager :deep(.transparent-descriptions .el-descriptions__body) {
  background-color: transparent !important;
}
#adminNovelManager :deep(.transparent-descriptions .el-descriptions__table tr) {
  background-color: transparent !important;
}
</style>