import {defineStore} from 'pinia'
import {ref, computed} from 'vue'
import request from '@/utils/request.js'
import {ElMessage} from "element-plus"
import router from "@/router/index.js";


export  const userInfo = defineStore('userInfo', () => {
    let user = ref({})

    async function setUserInfo() {
        const result = await request.get('/user/get/user')
/*        console.log(result)*/
        if (result.code === 200) {
            user.value = result.data
        /*    ElMessage.success('获取用户信息成功')*/
        } else {
            ElMessage.error(result.msg ?? '获取用户失败')
            await router.push('/user/login')
        }
    }

    function getUserInfo() {
        return user.value
    }

    function removeUserInfo() {
        user.value = {}
    }

    return {
        user,
        setUserInfo,
        getUserInfo,
        removeUserInfo
    }
})
