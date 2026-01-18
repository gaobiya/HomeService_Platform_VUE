<template>
  <div class="order-list">
    <div class="page-header">
      <h3>订单管理</h3>
      <el-button type="primary" @click="loadOrders">刷新</el-button>
    </div>
    
    <el-table :data="orderList" v-loading="loading" stripe>
      <el-table-column prop="id" label="订单ID" width="100"></el-table-column>
      <el-table-column prop="serviceType" label="服务类型" width="120">
        <template slot-scope="scope">
          {{ getServiceTypeName(scope.row.serviceType) }}
        </template>
      </el-table-column>
      <el-table-column prop="address" label="服务地址" show-overflow-tooltip></el-table-column>
      <el-table-column prop="serviceTime" label="服务时间" width="180">
        <template slot-scope="scope">
          {{ formatDateTime(scope.row.serviceTime) }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="120">
        <template slot-scope="scope">
          <el-tag :type="getStatusType(scope.row.status)">
            {{ getStatusName(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="250" fixed="right">
        <template slot-scope="scope">
          <el-button size="small" @click="viewDetail(scope.row.id)">查看</el-button>
          <el-button 
            v-if="scope.row.status === 'PENDING'"
            size="small" 
            type="success" 
            @click="handleReview(scope.row.id, true)"
          >
            通过
          </el-button>
          <el-button 
            v-if="scope.row.status === 'PENDING'"
            size="small" 
            type="warning" 
            @click="handleReview(scope.row.id, false)"
          >
            驳回
          </el-button>
          <el-button 
            v-if="scope.row.status === 'PENDING'"
            size="small" 
            type="primary" 
            @click="handleAssign(scope.row.id)"
          >
            派单
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 派单对话框 -->
    <el-dialog title="派单" :visible.sync="assignDialogVisible" width="400px">
      <el-form>
        <el-form-item label="服务员ID">
          <el-input v-model="assignForm.workerId" placeholder="留空则自动派单"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="assignDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAssign">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getPendingOrders, reviewOrder, assignOrder } from '../api/order'

export default {
  name: 'OrderList',
  data() {
    return {
      orderList: [],
      loading: false,
      assignDialogVisible: false,
      assignForm: {
        orderId: null,
        workerId: null
      }
    }
  },
  mounted() {
    this.loadOrders()
  },
  methods: {
    loadOrders() {
      this.loading = true
      getPendingOrders()
        .then(response => {
          if (response.code === 200) {
            this.orderList = response.data || []
          }
        })
        .catch(error => {
          console.error('加载订单失败:', error)
        })
        .finally(() => {
          this.loading = false
        })
    },
    viewDetail(orderId) {
      this.$router.push(`/order/${orderId}`)
    },
    handleReview(orderId, approved) {
      this.$confirm(
        approved ? '确定审核通过此订单？' : '确定驳回此订单？',
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        reviewOrder(orderId, approved)
          .then(response => {
            if (response.code === 200) {
              this.$message.success(approved ? '审核通过' : '已驳回')
              this.loadOrders()
            }
          })
          .catch(error => {
            console.error('审核失败:', error)
          })
      })
    },
    handleAssign(orderId) {
      this.assignForm.orderId = orderId
      this.assignForm.workerId = null
      this.assignDialogVisible = true
    },
    confirmAssign() {
      assignOrder(this.assignForm.orderId, this.assignForm.workerId || null)
        .then(response => {
          if (response.code === 200) {
            this.$message.success('派单成功')
            this.assignDialogVisible = false
            this.loadOrders()
          }
        })
        .catch(error => {
          console.error('派单失败:', error)
        })
    },
    getServiceTypeName(type) {
      const map = {
        'cleaning': '保洁',
        'repair': '维修',
        'cooking': '做饭',
        'babysitting': '育儿'
      }
      return map[type] || type
    },
    getStatusName(status) {
      const map = {
        'PENDING': '待审核',
        'IN_PROGRESS': '进行中',
        'COMPLETED': '已完成',
        'CANCELLED': '已取消'
      }
      return map[status] || status
    },
    getStatusType(status) {
      const map = {
        'PENDING': 'warning',
        'IN_PROGRESS': 'primary',
        'COMPLETED': 'success',
        'CANCELLED': 'info'
      }
      return map[status] || ''
    },
    formatDateTime(dateTime) {
      if (!dateTime) return ''
      return new Date(dateTime).toLocaleString('zh-CN')
    }
  }
}
</script>

<style scoped>
.order-list {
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
</style>
