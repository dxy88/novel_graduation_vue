import {defineStore} from "pinia";
import {ref} from "vue";
import request from "@/utils/request.js";
import {ElMessage} from "element-plus";

export const messagesInfo = defineStore("unreadMessage", () => {
    let unreadList = ref([])
    let allList = ref([])
    let readList = ref([])

    async function setUnreadMessage(id) {
        const result = await request.get(`/messages/unread/list/${id}`)
        if (result.code === 200) {
            unreadList.value = result.data
        } else {
            ElMessage.error(result.msg ?? "消息获取失败")
        }
    }

    async function setAllMessage(id) {
        const result = await request.get(`/messages/all/list/${id}`)
        if (result.code === 200) {
            allList.value = result.data
        } else {
            ElMessage.error(result.msg ?? "消息获取失败")
        }
    }

    async function setReadMessage(id) {
        const result = await request.get(`/messages/read/list/${id}`)
        if (result.code === 200) {
            readList.value = result.data
        } else {
            ElMessage.error(result.msg ?? "消息获取失败")
        }
    }

    return {
        unreadList,
        setUnreadMessage,
        readList,
        allList,
        setReadMessage,
        setAllMessage
    }
})