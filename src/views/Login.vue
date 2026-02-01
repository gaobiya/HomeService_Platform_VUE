<template>
  <div class="login-wrapper">
    <!-- 背景层 -->
    <div class="background-overlay"></div>
    
    <div class="login-container">
      <div class="login-card">
        <!-- 左侧：品牌视觉区 -->
        <div class="login-visual">
          <div class="visual-content">
            <img src="../assets/loge.jpg" class="login-logo" alt="Logo">
            <h1 class="animate-title">欢迎回来</h1>
            <p class="animate-desc">家政服务预约与派单管理系统</p>
            <div class="visual-decor"></div>
          </div>
        </div>

        <!-- 右侧：登录操作区 -->
        <div class="login-form-section">
          <div class="form-header">
            <h2>账号登录</h2>
            <span class="sub-title">请填写您的凭证以访问系统</span>
          </div>

          <el-form :model="loginForm" :rules="rules" ref="loginForm" class="custom-form">
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                placeholder="请输入用户名"
                prefix-icon="el-icon-user"
              ></el-input>
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                prefix-icon="el-icon-lock"
                show-password
                @keyup.enter.native="handleLogin"
              ></el-input>
            </el-form-item>
            

            <el-form-item>
              <el-button 
                type="primary" 
                class="submit-btn" 
                @click="handleLogin" 
                :loading="loading"
              >
                立即进入系统
              </el-button>
            </el-form-item>
          </el-form>

          <div class="login-footer">
            <div class="test-account">
              <span class="label">测试账号：</span>
              <code>admin / admin123</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { login } from '../api/user'

export default {
  name: 'UserLogin',
  data() {
    return {
      loginForm: {
        username: '',
        password: ''
      },
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
      },
      loading: false
    }
  },
  methods: {
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true
          login(this.loginForm.username, this.loginForm.password)
            .then(response => {
              if (response.code === 200) {
                localStorage.setItem('token', response.data.token)
                localStorage.setItem('userId', response.data.userId)
                localStorage.setItem('username', response.data.username)
                this.$message({
                  message: '登录成功，欢迎使用系统',
                  type: 'success',
                  customClass: 'custom-message'
                })
                this.$router.push('/')
              }
            })
            .catch(error => {
              console.error('登录异常:', error)
            })
            .finally(() => {
              this.loading = false
            })
        }
      })
    }
  }
}
</script>

<style scoped>
/* 核心包装器 */
.login-wrapper {
  position: relative;
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  /* 使用用户指定的背景图 */
  background: url('../assets/image/login.jpg') no-repeat center center;
  background-size: cover;
}

/* 浅淡背景遮罩 - 增加透明度让整体更显白 */
.background-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(4px);
}

.login-container {
  position: relative;
  z-index: 10;
  width: 95%;
  max-width: 960px;
  perspective: 1000px;
}

/* 登录卡片 - 增强白色质感 */
.login-card {
  display: flex;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(25px);
  border-radius: 28px;
  box-shadow: 0 40px 100px -20px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.6);
  animation: cardEnter 0.8s cubic-bezier(0.16, 1, 0.3, 1);
}

/* 左侧：视觉区域 - 修改为蓝白色调 */
.login-visual {
  flex: 1.1;
  background: linear-gradient(135deg, #1890ff 0%, #bae7ff 100%);
  padding: 80px 50px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: white;
  position: relative;
  overflow: hidden;
}

/* 装饰性光晕 - 修改为浅白光感 */
.login-visual::before {
  content: '';
  position: absolute;
  top: -20%;
  right: -20%;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 70%);
  border-radius: 50%;
}

.visual-content {
  position: relative;
  z-index: 2;
  /* 阴影增加文字在浅色背景下的清晰度 */
  text-shadow: 0 2px 10px rgba(24, 144, 255, 0.2);
}

.login-logo {
  width: 80px;
  height: 80px;
  border-radius: 20px;
  margin-bottom: 24px;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
  border: 4px solid rgba(255, 255, 255, 0.3);
  background: white;
  object-fit: contain;
  animation: logoFade 1.2s ease-out;
}

@keyframes logoFade {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-title {
  font-size: 42px;
  font-weight: 800;
  margin-bottom: 20px;
  letter-spacing: -0.5px;
  color: #ffffff;
}

.animate-desc {
  font-size: 18px;
  opacity: 0.95;
  line-height: 1.6;
  max-width: 300px;
  color: #ffffff;
}

.visual-decor {
  margin-top: 40px;
  width: 60px;
  height: 4px;
  background: white;
  border-radius: 20px;
  opacity: 0.8;
}

/* 右侧：表单区域 - 纯净浅白 */
.login-form-section {
  flex: 1;
  padding: 60px 60px;
  background: white;
}

.form-header {
  margin-bottom: 45px;
}

.form-header h2 {
  font-size: 30px;
  color: #1890ff; /* 标题改用主题蓝 */
  margin-bottom: 12px;
  font-weight: 700;
}

.sub-title {
  color: #8c96a3;
  font-size: 15px;
}

/* 表单组件深度定制 */
.custom-form >>> .el-input__inner {
  height: 54px;
  border-radius: 14px;
  background: #f0f7ff; /* 极浅的蓝色背景 */
  border: 1px solid #e1ebf7;
  padding-left: 48px;
  font-size: 15px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.custom-form >>> .el-input__inner:focus {
  background: white;
  border-color: #1890ff;
  box-shadow: 0 0 0 4px rgba(24, 144, 255, 0.1);
}

.custom-form >>> .el-input__prefix {
  left: 18px;
  font-size: 20px;
  line-height: 54px;
  color: #90b8f0;
}

/* 按钮动画 - 统一蓝白色调 */
.submit-btn {
  width: 100%;
  height: 54px;
  border-radius: 14px;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 1.5px;
  background: linear-gradient(90deg, #1890ff, #36a3ff);
  border: none;
  box-shadow: 0 12px 20px -8px rgba(24, 144, 255, 0.3);
  transition: all 0.3s;
}

.submit-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 18px 25px -10px rgba(24, 144, 255, 0.4);
}

.login-footer {
  margin-top: 40px;
  display: flex;
  justify-content: center;
}

.test-account {
  display: inline-flex;
  align-items: center;
  padding: 10px 20px;
  background: #f0f7ff;
  border-radius: 12px;
  border: 1px dashed #cedef2;
}

.test-account .label {
  font-size: 13px;
  color: #7a94b5;
}

.test-account code {
  color: #1890ff;
  font-weight: 700;
  margin-left: 10px;
}

/* 进场动画 */
@keyframes cardEnter {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(30px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

/* 响应式适配 */
@media (max-width: 850px) {
  .login-visual {
    display: none;
  }
  .login-card {
    max-width: 480px;
    margin: 0 auto;
  }
}
</style>
