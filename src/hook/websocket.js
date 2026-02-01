import dayjs from "dayjs";

let websocket=null


export function connectSocket(userId,onMessage){
    if(websocket){
        websocket.close()
    }
    websocket=new WebSocket(`ws://localhost:8888/ws/user/${userId}`)
    websocket.onopen=()=>{
        // console.log('websocket连接成功...')
    }
    websocket.onerror=()=>{
        // console.log('websocket异常...')
    }
    websocket.onclose=()=>{
        // console.log('websocket已关闭...')
    }
    websocket.onmessage=(e)=>{
        try{
            onMessage(JSON.parse(e.data))
        }catch(e){
            onMessage({code:500,content:"消息错误",
                localDateTime:dayjs().format("YYYY-MM-DD HH:mm:ss")})
        }
    }
}
export  function  closeSocket(){
    if(websocket){
        websocket.close()
        websocket=null
    }
}
