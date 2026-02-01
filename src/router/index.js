import { createRouter, createWebHistory } from 'vue-router'
import {ElMessage} from "element-plus";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path:'/',
      redirect:'/welcome'
    },
    {
      path:'/welcome',
      name:"welcome",
      meta:{title: '欢迎来到书香阁'},
      component:()=>import('@/views/Welcome.vue')
    },
    {
      path:'/user/register',
      name:'userRegister',
      meta:{title: '用户注册'},
      component:()=>import('@/components/UserRegister.vue')
    },
    {
      path:"/user/login",
      name:"userLogin",
      meta:{title: '用户登录'},
      component:()=>import('@/components/UserLogin.vue')
    },
    {
      path:"/user/forgetPassword",
      name:"forgetPassword",
      meta:{title: "忘记密码"},
      component:()=>import('@/components/ForgetPassword.vue')
    },
    {
      path:"/:pathMatch(.*)*",
      redirect:"/404"
    },
    {
      path:'/404',
      component:()=>import('@/components/common/404.vue'),
      meta:{"title":'404无法访问'}
    },
    {
      path:'/user/home',
      component:()=>import('@/components/UserHome.vue'),
      meta:{title: '用户主页'}
    },
    {
      path:'/user/edit',
      component:()=>import('@/components/UserEdit.vue'),
      meta:{title:"用户编辑"}
    },
    {
      path:'/admin/upload',
      component:()=>import('@/components/admin/AdminUpload.vue'),
      meta:{title: "管理员上传"}
    },
    {
      path:'/admin/manager',
      redirect:"/admin/manager/user",
      component:()=>import('@/components/admin/AdminManager.vue'),
      meta:{title:"管理员后台管理系统"},
      children:[
        {
          path:"user",
          component:()=>import('@/components/admin/AdminUserManager.vue'),
          meta:{title:"用户管理"}
        },
        {
          path:'novel',
          component:()=>import('@/components/admin/AdminNovelManager.vue'),
          meta:{title: "小说管理"}
        },
        {
          path:"keyboard",
          component:()=>import('@/components/admin/AdminKeyboard.vue'),
          meta:{title:"管理员看板"}
        }
      ]
    },
    {
      path:'/message',
      component:()=>import('@/components/message/Message.vue'),
      meta:{title:"消息通知"},
      redirect:"/message/all",
      children:[
        {
          path:"all",
          component:()=>import('@/views/MessageAll.vue'),
          meta:{title: "全部消息"}
        },
        {
          path:"unread",
          component:()=>import("@/views/MessageUnread.vue"),
          meta:{title:"消息未读"}
        },
        {
          path:"read",
          component:()=>import("@/views/MessageRead.vue"),
          meta: {title:"消息已读"}
        }
      ]
    },
    {
      path:"/novel/search/:searchValue?",
      name:"novelSearch",
      component:()=>import('@/views/NovelSearch.vue'),
      meta:{title:'小说搜索'}
    },
    {
      path:"/novel/read",
      name:'novelRead',
      component:()=>import('@/views/NovelRead.vue'),
      meta:{title:"小说阅读"}
    },
    {
      path:"/user/reader",
      name:"userReader",
      component:()=>import('@/components/common/userReader.vue'),
      meta:{title:"读者阅读"}
    },
    {
      path:'/user/center',
      name:'userCenter',
      component:()=>import('@/components/UserCenter.vue'),
      meta:{title:"个人中心"}
    },
    {
      path:'/author/keyboard',
      name:'authorKeyboard',
      component:()=>import("@/components/author/AuthorKeyboard.vue"),
      meta:{title: "作者看板"}
    },
    {
      path:"/author/creator",
      name:'authorCenter',
      component:()=>import('@/components/author/AuthorCreator.vue'),
      meta:{title:'作家创作'}
    }
  ],
})
router.beforeEach((to, from, next)=>{
  const data=['/user/login',
    '/welcome','/user/register','/user/forgetPassword','/404']
  document.title=to.meta.title
  if(data.includes(to.path)){
     next()
    return
  }
  let token= localStorage.getItem('token')
  if(token==null||token==='') {
    ElMessage.error('请先登录')
    window.location.replace('/user/login')
    return
  }else{
    return  next()
  }
})
export default router
