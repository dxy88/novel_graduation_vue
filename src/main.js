
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import '@/style/css/main.css'
import '@/style/css/iconfont.css'
import '@/style/css/iconfont.ttf'
import '@/style/css/iconfont.woff'
import '@/style/css/iconfont.woff2'
import 'element-plus/theme-chalk/dark/css-vars.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import Antd from 'ant-design-vue';
import App from './App.vue'
import router from './router'
import zhCn from 'element-plus/es/locale/lang/zh-cn'


const app = createApp(App)
app.use(Antd)
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
}
app.use(createPinia())
app.use(router)
app.use(ElementPlus, {
    locale: zhCn,
})
app.mount('#app')
