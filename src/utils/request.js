import axios from 'axios'
import {ElMessage} from "element-plus";
import router from '@/router'
const request= axios.create({
    baseURL:'http://localhost:8888',
    timeout:3600000,
    withCredentials:true
})
request.interceptors.request.use(function (config){
    let token= localStorage.getItem("token")
    if(token!==null&&token!=='') {
        config.headers['Authorization'] = `${token}`
    }
    return config
},function (error){
    return Promise.reject(error)
})
request.interceptors.response.use(function (response){
    let {data}= response
    if(data.code===200){
        return response.data;
    }else{
        if(data.code===40101){
            ElMessage.error('登录已经过期，请重新的登录')
            localStorage.removeItem('token')
            window.location.replace('/user/login')
            return Promise.reject(new Error('登录已经过期'))
        }
        return response.data
    }
},function (error){
    if(error.response){
        const { status } = error.response
        if(status === 401 || status === 40101){
            ElMessage.error('登录已经过期，请重新登录')
            localStorage.removeItem('token')
            window.location.replace('/user/login')
        } else if(status === 403){
            ElMessage.error('没有权限访问')
        }else if(status===404){
            ElMessage.error('404 not found')
        }else{
            ElMessage.error('服务器内部错误')
        }
    } else {
        ElMessage.error('网络错误或请求超时')
    }
    return Promise.reject(error)
})
export  default  request
