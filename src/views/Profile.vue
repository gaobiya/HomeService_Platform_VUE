<template>
  <div class="profile">
    <div class="page-header">
      <h3>个人中心</h3>
    </div>
    
    <el-row :gutter="20">
      <!-- 左侧：用户信息展示 -->
      <el-col :span="8">
        <el-card class="user-card">
          <div class="avatar-section">
            <el-upload
              class="avatar-uploader"
              action="#"
              :show-file-list="false"
              :before-upload="beforeAvatarUpload"
              :http-request="handleAvatarUpload"
            >
              <img v-if="userInfo.avatarUrl" :src="getAvatarUrl(userInfo.avatarUrl)" class="avatar" />
              <i v-else class="el-icon-plus avatar-uploader-icon"></i>
            </el-upload>
            <p class="upload-tip">点击上传头像</p>
          </div>
          <div class="user-basic-info">
            <h4>{{ userInfo.username || '未设置' }}</h4>
            <el-tag :type="userInfo.role === 'dispatcher' ? 'success' : 'primary'">
              {{ getRoleName(userInfo.role) }}
            </el-tag>
            <p class="register-time">注册时间：{{ formatDateTime(userInfo.createdAt) }}</p>
          </div>
        </el-card>
      </el-col>
      
      <!-- 右侧：编辑表单 -->
      <el-col :span="16">
        <el-card>
          <div slot="header">
            <span>个人信息</span>
          </div>
          
          <el-form :model="editForm" label-width="120px" :rules="rules" ref="editForm">
            <el-form-item label="用户ID">
              <el-input v-model="userInfo.id" disabled></el-input>
            </el-form-item>
            
            <el-form-item label="用户名" prop="username">
              <el-input v-model="editForm.username" maxlength="20"></el-input>
            </el-form-item>
            
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="editForm.phone" maxlength="11"></el-input>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="saveUserInfo" :loading="saving">保存</el-button>
            </el-form-item>
          </el-form>
        </el-card>
        
        <el-card style="margin-top: 20px;">
          <div slot="header">
            <span>修改密码</span>
          </div>
          
          <el-form :model="passwordForm" label-width="120px" :rules="passwordRules" ref="passwordForm">
            <el-form-item label="原密码" prop="oldPassword">
              <el-input 
                v-model="passwordForm.oldPassword" 
                type="password" 
                show-password
                maxlength="20"
              ></el-input>
            </el-form-item>
            
            <el-form-item label="新密码" prop="newPassword">
              <el-input 
                v-model="passwordForm.newPassword" 
                type="password" 
                show-password
                maxlength="20"
              ></el-input>
            </el-form-item>
            
            <el-form-item label="确认新密码" prop="confirmPassword">
              <el-input 
                v-model="passwordForm.confirmPassword" 
                type="password" 
                show-password
                maxlength="20"
              ></el-input>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="changePassword" :loading="changingPassword">修改密码</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { getUserInfo, updateUserInfo, changePassword } from '../api/user'
import axios from 'axios'

export default {
  name: 'UserProfile',
  data() {
    const validatePhone = (rule, value, callback) => {
      if (value && !/^1[3-9]\d{9}$/.test(value)) {
        callback(new Error('手机号格式不正确'))
      } else {
        callback()
      }
    }
    
    const validateConfirmPassword = (rule, value, callback) => {
      if (value !== this.passwordForm.newPassword) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    }
    
    return {
      userInfo: {},
      editForm: {
        username: '',
        phone: ''
      },
      passwordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      saving: false,
      changingPassword: false,
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
        ],
        phone: [
          { validator: validatePhone, trigger: 'blur' }
        ]
      },
      passwordRules: {
        oldPassword: [
          { required: true, message: '请输入原密码', trigger: 'blur' }
        ],
        newPassword: [
          { required: true, message: '请输入新密码', trigger: 'blur' },
          { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请再次输入新密码', trigger: 'blur' },
          { validator: validateConfirmPassword, trigger: 'blur' }
        ]
      }
    }
  },
  mounted() {
    this.loadUserInfo()
  },
  methods: {
    loadUserInfo() {
      const userId = localStorage.getItem('userId')
      if (!userId) {
        this.$router.push('/login')
        return
      }
      
      getUserInfo(userId)
        .then(response => {
          if (response.code === 200) {
            this.userInfo = response.data
            this.editForm.username = response.data.username || ''
            this.editForm.phone = response.data.phone || ''
          }
        })
        .catch(error => {
          console.error('加载用户信息失败:', error)
          this.$message.error('加载用户信息失败')
        })
    },
    beforeAvatarUpload(file) {
      const isJPG = file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/jpg'
      const isLt2M = file.size / 1024 / 1024 < 2

      if (!isJPG) {
        this.$message.error('头像图片只能是 JPG/PNG 格式!')
        return false
      }
      if (!isLt2M) {
        this.$message.error('头像图片大小不能超过 2MB!')
        return false
      }
      return true
    },
    handleAvatarUpload(options) {
      const formData = new FormData()
      formData.append('file', options.file)
      formData.append('userId', this.userInfo.id)
      
      const token = localStorage.getItem('token')
      const baseURL = process.env.VUE_APP_BASE_API || 'http://localhost:8080/api'
      
      axios.post(`${baseURL}/user/upload-avatar`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': token ? `Bearer ${token}` : ''
        }
      })
        .then(response => {
          if (response.data.code === 200) {
            this.$message.success('头像上传成功')
            this.userInfo.avatarUrl = response.data.data.avatarUrl
            this.loadUserInfo()
          } else {
            this.$message.error(response.data.message || '上传失败')
          }
        })
        .catch(error => {
          console.error('上传失败:', error)
          this.$message.error(error.response?.data?.message || '头像上传失败')
        })
    },
    getAvatarUrl(avatarUrl) {
      if (!avatarUrl) return ''
      if (avatarUrl.startsWith('http')) {
        return avatarUrl
      }
      return `http://localhost:8080${avatarUrl}`
    },
    saveUserInfo() {
      this.$refs.editForm.validate((valid) => {
        if (valid) {
          this.saving = true
          const updateData = {
            id: this.userInfo.id,
            username: this.editForm.username,
            phone: this.editForm.phone,
            avatarUrl: this.userInfo.avatarUrl
          }
          
          updateUserInfo(updateData)
            .then(response => {
              if (response.code === 200) {
                this.$message.success('保存成功')
                localStorage.setItem('username', this.editForm.username)
                this.loadUserInfo()
              }
            })
            .catch(error => {
              console.error('保存失败:', error)
              this.$message.error(error.message || '保存失败')
            })
            .finally(() => {
              this.saving = false
            })
        }
      })
    },
    changePassword() {
      this.$refs.passwordForm.validate((valid) => {
        if (valid) {
          this.changingPassword = true
          changePassword({
            userId: this.userInfo.id,
            oldPassword: this.passwordForm.oldPassword,
            newPassword: this.passwordForm.newPassword
          })
            .then(response => {
              if (response.code === 200) {
                this.$message.success('密码修改成功')
                this.passwordForm = {
                  oldPassword: '',
                  newPassword: '',
                  confirmPassword: ''
                }
                this.$refs.passwordForm.resetFields()
              }
            })
            .catch(error => {
              console.error('修改密码失败:', error)
              this.$message.error(error.message || '修改密码失败')
            })
            .finally(() => {
              this.changingPassword = false
            })
        }
      })
    },
    getRoleName(role) {
      const map = {
        'customer': '客户',
        'worker': '服务员',
        'dispatcher': '派单员'
      }
      return map[role] || role
    },
    formatDateTime(dateTime) {
      if (!dateTime) return ''
      return new Date(dateTime).toLocaleString('zh-CN')
    }
  }
}
</script>

<style scoped>
.profile {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h3 {
  margin: 0;
}

.user-card {
  text-align: center;
}

.avatar-section {
  margin-bottom: 20px;
}

.avatar-uploader {
  display: inline-block;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 120px;
  height: 120px;
  line-height: 120px;
  text-align: center;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
}

.avatar {
  width: 120px;
  height: 120px;
  display: block;
  border-radius: 6px;
}

.upload-tip {
  margin-top: 10px;
  color: #999;
  font-size: 12px;
}

.user-basic-info h4 {
  margin: 20px 0 10px;
  font-size: 18px;
}

.register-time {
  margin-top: 10px;
  color: #999;
  font-size: 12px;
}
</style>
