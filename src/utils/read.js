export  const readStatic=(value)=>{
    let length=+value
    if(length<10000){
        return length+"次"
    }else{
        return value/10000+"w次"
    }
}