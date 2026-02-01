<template>
  <el-container class="layout-container">
    <el-header class="layout-header">
      <div class="header-left">
        <img src="../assets/loge.jpg" class="header-logo" alt="Logo">
        <h2>家政服务预约与派单平台</h2>
      </div>
      <div class="header-right">
        <el-avatar :size="32" :src="avatarUrl" class="user-avatar">
          {{ username ? username.charAt(0).toUpperCase() : 'A' }}
        </el-avatar>
        <span class="welcome-text">欢迎，{{ username }}</span>
        <el-button type="text" class="logout-btn" @click="handleLogout">退出</el-button>
      </div>
    </el-header>
    <el-container>
      <el-aside width="200px" class="layout-aside">
        <el-menu
          :default-active="activeMenu"
          router
          class="sidebar-menu"
        >
          <el-menu-item index="/orders">
            <i class="el-icon-document"></i>
            <span>订单管理</span>
          </el-menu-item>
          <el-menu-item index="/users">
            <i class="el-icon-user"></i>
            <span>用户管理</span>
          </el-menu-item>
          <el-menu-item index="/ratings">
            <i class="el-icon-star-on"></i>
            <span>评价管理</span>
          </el-menu-item>
          <el-menu-item index="/profile">
            <i class="el-icon-user-solid"></i>
            <span>个人中心</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-main class="layout-main">
        <router-view></router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
import { getUserInfo } from '../api/user'

export default {
  name: 'AppLayout',
  data() {
    return {
      username: localStorage.getItem('username') || '管理员',
      avatarUrl: ''
    }
  },
  mounted() {
    this.fetchUserInfo()
  },
  computed: {
    activeMenu() {
      return this.$route.path
    }
  },
  methods: {
    fetchUserInfo() {
      const userId = localStorage.getItem('userId')
      if (userId) {
        getUserInfo(userId).then(response => {
          if (response.code === 200 && response.data.avatarUrl) {
            this.avatarUrl = this.getFullAvatarUrl(response.data.avatarUrl)
          }
        })
      }
    },
    getFullAvatarUrl(path) {
      if (!path) return ''
      if (path.startsWith('http')) return path
      return `http://localhost:8080${path}`
    },
    handleLogout() {
      localStorage.removeItem('token')
      localStorage.removeItem('userId')
      localStorage.removeItem('username')
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

.layout-header {
  background: #1890FF;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-logo {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: white;
  object-fit: contain;
}

.header-left h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  border: 2px solid rgba(255, 255, 255, 0.5);
  background-color: #40a9ff;
}

.welcome-text {
  font-size: 14px;
}

.logout-btn {
  color: rgba(255, 255, 255, 0.8) !important;
  margin-left: 8px;
}

.logout-btn:hover {
  color: white !important;
}

.layout-aside {
  background: #f5f5f5;
}

.sidebar-menu {
  border-right: none;
}

.layout-main {
  background: #fff;
  padding: 20px;
}
</style>
