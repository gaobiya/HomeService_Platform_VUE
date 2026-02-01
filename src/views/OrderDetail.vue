<template>
  <div class="order-detail">
    <div class="page-header">
      <el-button @click="$router.back()">返回</el-button>
      <h3>订单详情</h3>
    </div>
    
    <el-card v-loading="loading">
      <div v-if="order">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单ID">{{ order.id }}</el-descriptions-item>
          <el-descriptions-item label="服务类型">
            {{ getServiceTypeName(order.serviceType) }}
          </el-descriptions-item>
          <el-descriptions-item label="服务地址" :span="2">
            {{ order.address }}
          </el-descriptions-item>
          <el-descriptions-item label="服务时间">
            {{ formatDateTime(order.serviceTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="订单状态">
            <el-tag :type="getStatusType(order.status)">
              {{ getStatusName(order.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="订单金额">
            <span style="color: #1890FF; font-weight: bold; font-size: 16px;">
              ¥{{ formatAmount(order.amount) }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="支付状态">
            <el-tag :type="order.paid === 1 ? 'success' : 'warning'">
              {{ order.paid === 1 ? '已支付' : '未支付' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="服务说明" :span="2">
            {{ order.description || '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ formatDateTime(order.createdAt) }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">
            {{ formatDateTime(order.updatedAt) }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-card>
  </div>
</template>

<script>
import { getOrderDetail } from '../api/order'

export default {
  name: 'OrderDetail',
  data() {
    return {
      order: null,
      loading: false
    }
  },
  mounted() {
    this.loadOrderDetail()
  },
  methods: {
    loadOrderDetail() {
      const orderId = this.$route.params.id
      this.loading = true
      getOrderDetail(orderId)
        .then(response => {
          if (response.code === 200) {
            this.order = response.data
          }
        })
        .catch(error => {
          console.error('加载订单详情失败:', error)
        })
        .finally(() => {
          this.loading = false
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
        'APPROVED': '已审核待派单',
        'ASSIGNED': '待接单',
        'IN_PROGRESS': '进行中',
        'COMPLETED': '已完成',
        'CANCELLED': '已取消',
        'REJECTED': '已驳回'
      }
      return map[status] || status
    },
    getStatusType(status) {
      const map = {
        'PENDING': 'warning',
        'APPROVED': 'info',
        'ASSIGNED': 'warning',
        'IN_PROGRESS': 'primary',
        'COMPLETED': 'success',
        'CANCELLED': 'info',
        'REJECTED': 'danger'
      }
      return map[status] || ''
    },
    formatDateTime(dateTime) {
      if (!dateTime) return ''
      return new Date(dateTime).toLocaleString('zh-CN')
    },
    formatAmount(amount) {
      if (!amount && amount !== 0) return '0.00'
      return parseFloat(amount).toFixed(2)
    }
  }
}
</script>

<style scoped>
.order-detail {
  padding: 20px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.page-header h3 {
  margin: 0;
}
</style>
