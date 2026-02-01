import FileSaver from 'file-saver'

export const downLoadFile=(url,filename)=>{
    FileSaver.saveAs(url,filename)
}
