<template>
  <div class="user-management">
    <div class="page-header">
      <h3>用户管理</h3>
      <el-button type="primary" @click="loadUsers">刷新</el-button>
    </div>
    
    <!-- 搜索和筛选 -->
    <div class="filter-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索用户名或手机号"
        style="width: 300px; margin-right: 20px;"
        clearable
        @clear="handleSearch"
        @keyup.enter.native="handleSearch"
      >
        <el-button slot="append" icon="el-icon-search" @click="handleSearch"></el-button>
      </el-input>
      
      <el-select v-model="filterRole" placeholder="选择角色" style="width: 150px;" clearable @change="handleSearch">
        <el-option label="全部" value=""></el-option>
        <el-option label="客户" value="customer"></el-option>
        <el-option label="服务员" value="worker"></el-option>
      </el-select>
    </div>
    
    <!-- 用户列表 -->
    <el-table :data="userList" v-loading="loading" stripe>
      <el-table-column prop="id" label="用户ID" width="100"></el-table-column>
      <el-table-column prop="username" label="用户名" width="150"></el-table-column>
      <el-table-column prop="role" label="角色" width="100">
        <template slot-scope="scope">
          <el-tag :type="scope.row.role === 'customer' ? 'success' : 'primary'">
            {{ getRoleName(scope.row.role) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="phone" label="手机号" width="150"></el-table-column>
      <el-table-column prop="createdAt" label="注册时间" width="180">
        <template slot-scope="scope">
          {{ formatDateTime(scope.row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="250" fixed="right">
        <template slot-scope="scope">
          <el-button size="small" @click="viewDetail(scope.row)">查看</el-button>
          <el-button size="small" type="primary" @click="editUser(scope.row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 分页组件 -->
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="pageNum"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      style="margin-top: 20px; text-align: right;"
    ></el-pagination>
    
    <!-- 用户详情/编辑对话框 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="500px">
      <el-form :model="currentUser" label-width="100px">
        <el-form-item label="用户ID">
          <el-input v-model="currentUser.id" disabled></el-input>
        </el-form-item>
        <el-form-item label="用户名">
          <el-input v-model="currentUser.username"></el-input>
        </el-form-item>
        <el-form-item label="角色">
          <el-tag>{{ getRoleName(currentUser.role) }}</el-tag>
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="currentUser.phone"></el-input>
        </el-form-item>
        <el-form-item label="注册时间">
          <el-input :value="formatDateTime(currentUser.createdAt)" disabled></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveUser" :loading="saving">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getUserListPage, updateUserInfo, deleteUser } from '../api/user'

export default {
  name: 'UserManagement',
  data() {
    return {
      userList: [],
      loading: false,
      searchKeyword: '',
      filterRole: '',
      dialogVisible: false,
      dialogTitle: '用户详情',
      currentUser: {},
      saving: false,
      pageNum: 1,
      pageSize: 10,
      total: 0
    }
  },
  mounted() {
    this.loadUsers()
  },
  methods: {
    loadUsers() {
      this.loading = true
      getUserListPage(this.filterRole || null, this.searchKeyword || null, this.pageNum, this.pageSize)
        .then(response => {
          if (response.code === 200 && response.data) {
            this.userList = response.data.records || []
            this.total = response.data.total || 0
          }
        })
        .catch(error => {
          console.error('加载用户列表失败:', error)
          this.$message.error('加载用户列表失败')
        })
        .finally(() => {
          this.loading = false
        })
    },
    handleSearch() {
      this.pageNum = 1
      this.loadUsers()
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.pageNum = 1
      this.loadUsers()
    },
    handleCurrentChange(val) {
      this.pageNum = val
      this.loadUsers()
    },
    viewDetail(user) {
      this.dialogTitle = '用户详情'
      this.currentUser = { ...user }
      this.dialogVisible = true
    },
    editUser(user) {
      this.dialogTitle = '编辑用户'
      this.currentUser = { ...user }
      this.dialogVisible = true
    },
    saveUser() {
      this.saving = true
      updateUserInfo(this.currentUser)
        .then(response => {
          if (response.code === 200) {
            this.$message.success('保存成功')
            this.dialogVisible = false
            this.loadUsers()
          }
        })
        .catch(error => {
          console.error('保存失败:', error)
          this.$message.error(error.message || '保存失败')
        })
        .finally(() => {
          this.saving = false
        })
    },
    handleDelete(user) {
      this.$confirm(
        `确定要删除用户"${user.username}"吗？`,
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        deleteUser(user.id)
          .then(response => {
            if (response.code === 200) {
              this.$message.success('删除成功')
              this.loadUsers()
            }
          })
          .catch(error => {
            console.error('删除失败:', error)
            this.$message.error(error.message || '删除失败，该用户可能有未完成的订单')
          })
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
.user-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h3 {
  margin: 0;
}

.filter-bar {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}
</style>
