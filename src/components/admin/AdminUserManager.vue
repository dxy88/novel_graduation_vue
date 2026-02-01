<script setup>
import '@wangeditor/editor/dist/css/style.css'
import '@/style/css/wangeditor/wang.css'
import {onBeforeUnmount, ref, shallowRef, onMounted, watch, computed, nextTick} from 'vue'
import {Editor, Toolbar} from '@wangeditor/editor-for-vue'
import ManagerCard from "@/components/common/ManagerCard.vue";
import request from "@/utils/request.js";
import {ElMessage} from "element-plus";
import {userInfo} from "@/stores/user.js";
import dayjs from "dayjs";
import {Edit,Delete} from "@element-plus/icons-vue";
import {storeToRefs} from "pinia";
let users=userInfo()
let {user}=storeToRefs(users)
let {setUserInfo} =users
onMounted(async () => {
  await nextTick()
  await setUserInfo()
})


let form = ref({
  name: '',
  status: null,
  role: '',
  gender: '',
})
let options = ref([
  {label: '管理员', value: "admin"},
  {label: "用户", value: "user"},
  {label: "作者", value: "author"}
])
let genderOptions = ref([
  {label: "未禁用", value: 0},
  {label: "已禁用", value: 1},
])
const searchList = async () => {
  await getList()
}
const clearForm = () => {
  form.value = {
    name: "",
    status: null,
    role: "",
    gender: ""
  }
}
const tableData = ref([])
let total = ref(0)
let params = ref({
  current: 1,
  size: 6,
  orderBy: 'asc',
  orderField: "create_time"
})
const getList = async () => {
  const result = await request.get("/user/get/list", {
    params: {
      ...form.value,
      ...params.value
    }
  })
  if (result.code === 200) {
    tableData.value = result.data.pageList
    total.value = result.data.total
  } else {
    ElMessage.error(result.msg ?? "获取用户失败")
  }
}
onMounted(async () => {
  await getList()
})
const changeStatus = async (row) => {
  if(!user.value){
    return
  }
  const result = await request.put(`/user/update/status`, null, {
    params: {
      id: row.id,
      status: row.status,
      sendId:user.value.id
    }
  })
  if (result.code === 200) {
    // ElMessage.success('修改状态成功')
  } else {
    ElMessage.error(result.msg ?? '更新状态失败')
  }
  await getList()
}
let editData = ref({})
const editUser = async (row) => {
  let {id} = row
  const result = await request.get(`/user/get/${id}`)
  if (result.code === 200) {
    editData.value = result.data
    editData.value.introduce=(editData.value.introduce==null)?'':editData.value.introduce
    drawerVisible.value=true;
  } else {
    ElMessage.error(result.msg ?? "获取用户失败")
  }

}
const del = async (row) => {
  let {id} = row
  const result = await request.delete(`/user/delete/${id}`)
  if (result.code === 200) {
    ElMessage.success("删除成功")
    await getList()
  } else {
    ElMessage.error(result.msg ?? "删除失败")
  }
}
let drawerVisible = ref(false)
const handleSizeChange = async (value) => {
  await getList()
}
const handleCurrentChange = async (value) => {
  await getList()
}
const getIndex = (index) => {
  return  (computedNumber.value+index+1)
}
let computedNumber=computed(()=>{
  return (params.value.current - 1) * (params.value.size)
})
let formRef = ref(null)

const rules = ref({
  name: [{required: true, message: "请输入用户名", trigger: "blur"},
    {min: 6, max: 20, message: "请输入6-20位字符或数字", trigger: "blur"}],
  email: [{required: true, message: "请输入邮箱", trigger: "blur"},
    {
      pattern: /^[a-zA-Z0-9]+([._-]?[a-zA-Z0-9]+)*@[a-zA-Z0-9]+([.-]?[a-zA-Z0-9]+)*\.[a-zA-Z]{2,}$/,
      message: "邮箱格式校验失败",
      trigger: "blur"
    }],
  phone: [{required: true, message: "请输入手机号", trigger: 'blur'},
    {pattern: /^1[3-9]\d{9}$/, message: '手机号格式校验失败', trigger: 'blur'}],
})
const uploadChange = async (file) => {
  let f = file.raw
  let formData = new FormData()
  formData.append("file", f)
  const result = await request.post("/image/upload", formData)
  if (result.code === 200) {
    editData.value.avatarUrl = result.data
  } else {
    ElMessage.error(result.msg ?? "用户头像上传失败")
  }
}
const updateUserInfo =async () => {
  const result= await  request.post("/user/update",editData.value)
  if(result.code===200){
    ElMessage.success("更新成功")
    editData.value={}
    await getList()
  }else{
    ElMessage.error(result.msg??"用户更新失败")
  }
}


/**
 * 富文本编辑器的内容
 */
let editorRef = shallowRef()
let toolbarConfig = {}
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
let mode = ref('default')
let handleCreated = (editor) => {
  editorRef.value = editor
}
onBeforeUnmount(() => {
  let editor = editorRef.value
  if (editor ==null) {
    return
  }
  editor.destroy()
})
let showIntroduce = ref(false)
let currentIntroduce = ref('')
const showIntroduceChange = (row) => {
  let {introduce} = row
  currentIntroduce.value = introduce
  showIntroduce.value = true
}
watch(drawerVisible,(newValue)=>{
  if(!newValue){
    editData.value.introduce=''
  }
})
</script>

<template>
  <div id="adminUserManager">
    <manager-card>
      <template #cardTop>
        <p>用户管理</p>
      </template>
      <template #cardBottom>
        <el-form inline :model="form" class="demo-form-inline">
          <el-form-item label="用户名:" prop="name">
            <el-input style="width: 200px" v-model="form.name" placeholder="请输入用户名" clearable/>
          </el-form-item>
          <el-form-item label="用户类型:" prop="role">
            <el-select clearable style="width: 200px" v-model="form.role" placeholder="请选择类型">
              <el-option
                  v-for="(item,index) in options"
                  :key="item.label"
                  :label="item.label"
                  :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="用户性别:" prop="gender">
            <el-radio-group v-model="form.gender">
              <el-radio label="男" value="男"></el-radio>
              <el-radio label="女" value="女"></el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="用户状态:" prop="status">
            <el-select style="width: 200px" clearable v-model="form.status">
              <el-option v-for="(item,index) in genderOptions" :key="item.label"
                         :label="item.label" :value="item.value"/>
            </el-select>
          </el-form-item>
          <el-form-item label="操作">
            <el-button type="primary" @click="searchList">搜索</el-button>
            <el-button type="default" @click="clearForm">清空</el-button>
          </el-form-item>
        </el-form>
        <el-table  :data="tableData" style="width: 100%">
          <el-table-column type="index" label="用户编号" width="120">
            <template #default="{row,$index}">
              <el-text type="primary">{{ getIndex($index) }}</el-text>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="用户名" width="180">
            <template #default="{row}">
              <el-text type="success">{{ row.name }}</el-text>
            </template>
          </el-table-column>
          <el-table-column prop="gender" label="性别" w="80">

          </el-table-column>
          <el-table-column prop="avatarUrl" label="用户头像" width="180">
            <template #default="{row}">
              <el-image fit="cover" style="height: 60px;"
                        :src="row.avatarUrl"
                        :preview-teleported="true"
                        :preview-src-list="[row.avatarUrl]"></el-image>
            </template>
          </el-table-column>
          <el-table-column prop="phone" label="手机号" width="180"></el-table-column>
          <el-table-column :show-overflow-tooltip="true" prop="email" label="邮箱" width="180"></el-table-column>
          <el-table-column prop="introduce" label="用户介绍" width="180">
            <template #default="{row}">
              <el-button type="success"
                         @click="showIntroduceChange(row)">查看个人简介&nbsp;
                <template #icon="prefix">
                  <el-icon>
                    <View/>
                  </el-icon>
                </template>
              </el-button>
            </template>
          </el-table-column>
          <el-table-column prop="role" label="用户角色" width="180">
            <template #default="{row}">
              <el-tag :type="row.role==='admin'?'success':row.role==='author'?'primary':'warning'">
                {{ row.role === 'admin' ? '管理员' : row.role === 'author' ? '作者' : "普通用户" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="用户状态" width="180">
            <template #default="{row}">
              <el-switch @click="changeStatus(row)" v-model="row.status" :inactive-value="1" :active-value="0"
                         class="ml-2"/>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" width="180">
            <template #default="{row}">
              {{ dayjs(row.createTime).format("YYYY-MM-DD HH:mm:ss") }}
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" width="160" align="center">
            <template #default="{row}">
              <el-space>
                <el-button type="primary" circle :icon="Edit" @click="editUser(row)"></el-button>
                <el-button type="danger" circle :icon="Delete"  @click="del(row)"></el-button>
              </el-space>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
            v-model:current-page="params.current"
            v-model:page-size="params.size"
            :page-sizes="[4, 5, 6,10,15,20,30]"
            :size="'default'"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
        <el-drawer
            v-model="drawerVisible"
            title="编辑用户"
            destroy-on-close
            class="demo-drawer"
        >
          <div class="demo-drawer__content">
            <el-form :model="editData" ref="formRef" :rules="rules">
              <el-form-item label="用户名:" prop="name">
                <el-input v-model="editData.name" clearable autocomplete="off"/>
              </el-form-item>
              <el-form-item label="手机号:" prop="phone">
                <el-input v-model.number="editData.phone" clearable></el-input>
              </el-form-item>
              <el-form-item label="邮箱号:" prop="email">
                <el-input v-model="editData.email" clearable></el-input>
              </el-form-item>
              <el-form-item label="用户角色:">
                <el-select v-model="editData.role" clearable>
                  <el-option label="管理员" value="admin">管理员</el-option>
                  <el-option label="作者" value="author">作者</el-option>
                  <el-option label="普通用户" value="user">用户</el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="头像信息">
                <el-upload
                    class="avatar-uploader"
                    :show-file-list="false"
                    :auto-upload="false"
                    :on-change="uploadChange"
                >
                  <img v-if="editData.avatarUrl" :src="editData.avatarUrl" class="avatar"/>
                  <el-icon v-else class="avatar-uploader-icon">
                    <Plus/>
                  </el-icon>
                </el-upload>
              </el-form-item>
              <el-form-item label="用户简介:" prop="introduce">
                <div style="border: 1px solid #ccc">
                  <Toolbar
                      style="border-bottom: 1px solid #ccc;width: 100%;"
                      :editor="editorRef"
                      :defaultConfig="toolbarConfig"
                      :mode="mode"
                  />
                  <Editor
                      style="height: 300px; width:100%;overflow-y: hidden;overflow-x:hidden"
                      v-model="editData.introduce"
                      :defaultConfig="editorConfig"
                      :mode="mode"
                      :key="drawerVisible"
                      @onCreated="handleCreated"
                  />
                </div>
              </el-form-item>
            </el-form>
          </div>
          <template #footer>
            <div class="demo-drawer__footer">
              <el-button @click="drawerVisible=false">取消</el-button>
              <el-button type="primary" @click="updateUserInfo">
                更新用户信息
              </el-button>
            </div>
          </template>
        </el-drawer>
        <el-dialog
            v-model="showIntroduce"
            class="editor-content-view"
            title="用户简介"
            width="30%"
        >
          <div v-html="currentIntroduce==null?'<h3>当前用户无个人简介</h3>':currentIntroduce">
          </div>
        </el-dialog>
      </template>
    </manager-card>
  </div>
</template>

<style scoped>
#adminUserManager :deep( .el-pager li.is-active) {
  background-color: #2fdc01 !important;
  color: var(--el-color-white);
}

#adminUserManager .avatar-uploader {
  border: 1px dashed #000;
}

#adminUserManager .avatar-uploader .avatar {
  width: 178px;
  height: 178px;
  display: block;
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

</style>