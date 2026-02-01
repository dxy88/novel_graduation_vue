
import request from '@/utils/request.js'
import {ElMessage} from "element-plus";
let key="unReadMessage"
export async function  getUnReadMessage(id){
   const result= await  request.get(`/messages/unread/list/${id}`)
    if(result.code===200){
        return result.data
    }else{
        ElMessage.error(result.msg??"获取消息失败")
    }
}
/*
export  function addUnReadMessage(msg){
    let data=getUnReadMessage()
    data.unshift(msg)
    localStorage.setItem(key,JSON.stringify(data))
}
export  function  removeUnreadMessage(id){
    let data= getUnReadMessage()
    data=data?.filter(item=>item.id!==id)
    localStorage.setItem(key,JSON.stringify(data))
}
export  function  clearUnreadMessage(){
    localStorage.removeItem(key)
}
export  function getUUid(){
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}*/
