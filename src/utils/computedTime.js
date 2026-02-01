import dayjs from "dayjs";

export  function computedTimeFunction(time){
    let timer=dayjs(time)
    let nowTime=dayjs()
    let diffTime= nowTime.diff(timer,'minute')
    if(diffTime<1){
        return '刚刚'
    }else if(diffTime<60){
       return Math.floor(diffTime)+'分钟前'
    }else if(diffTime<1440){
        return Math.floor(diffTime/60)+"小时前"
    }else if(diffTime<60*24*365){
        return Math.floor(diffTime/60/24)+"天前"
    }
    else{
        return Math.floor(diffTime/60/24/365)+"年前"
    }
}