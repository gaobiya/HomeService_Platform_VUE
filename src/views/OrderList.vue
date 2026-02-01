<template>
  <div class="order-list">
    <div class="page-header">
      <h3>订单管理</h3>
      <el-button type="primary" @click="loadOrders">刷新</el-button>
    </div>
    
    <!-- 订单状态Tab -->
    <el-tabs v-model="activeTab" @tab-click="handleTabClick">
      <el-tab-pane label="全部订单" name="all"></el-tab-pane>
      <el-tab-pane label="待审核" name="PENDING"></el-tab-pane>
      <el-tab-pane label="已审核待派单" name="APPROVED"></el-tab-pane>
      <el-tab-pane label="待接单" name="ASSIGNED"></el-tab-pane>
      <el-tab-pane label="进行中" name="IN_PROGRESS"></el-tab-pane>
      <el-tab-pane label="已完成" name="COMPLETED"></el-tab-pane>
      <el-tab-pane label="已取消" name="CANCELLED"></el-tab-pane>
      <el-tab-pane label="已驳回" name="REJECTED"></el-tab-pane>
    </el-tabs>
    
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
            v-if="scope.row.status === 'APPROVED'"
            size="small" 
            type="primary" 
            @click="handleAssign(scope.row.id)"
          >
            派单
          </el-button>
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
    
    <!-- 派单对话框 -->
    <el-dialog title="派单" :visible.sync="assignDialogVisible" width="500px">
      <el-form>
        <el-form-item label="排序方式">
          <el-radio-group v-model="sortByRating" @change="loadWorkers">
            <el-radio :label="false">默认排序</el-radio>
            <el-radio :label="true">按评分从高到低</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="选择服务员">
          <el-select 
            v-model="assignForm.workerId" 
            placeholder="请选择服务员（留空则自动派单）" 
            filterable
            clearable
            style="width: 100%"
            :loading="loadingWorkers"
          >
            <el-option
              v-for="worker in workerList"
              :key="worker.id"
              :label="`${worker.username} - 评分: ${(worker.averageRating || 0).toFixed(1)}`"
              :value="worker.id"
            >
              <span style="float: left">{{ worker.username }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">
                <el-rate
                  :value="worker.averageRating || 0"
                  disabled
                  show-score
                  text-color="#ff9900"
                  :score-template="`${(worker.averageRating || 0).toFixed(1)}`"
                  style="display: inline-block; margin-right: 5px;"
                ></el-rate>
                <span v-if="worker.ratingCount > 0" style="color: #909399;">({{ worker.ratingCount }}条评价)</span>
                <span v-else style="color: #c0c4cc;">(暂无评价)</span>
              </span>
            </el-option>
          </el-select>
          <div style="margin-top: 10px; color: #909399; font-size: 12px;">
            提示：留空将自动派单给评分最高且符合条件的服务员
          </div>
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
import { getAllOrdersPage, reviewOrder, assignOrder, getAvailableWorkers } from '../api/order'

export default {
  name: 'OrderList',
  data() {
    return {
      activeTab: 'all',
      orderList: [],
      loading: false,
      assignDialogVisible: false,
      assignForm: {
        orderId: null,
        workerId: null
      },
      workerList: [],
      loadingWorkers: false,
      sortByRating: false, // 是否按评分排序
      pageNum: 1,
      pageSize: 10,
      total: 0
    }
  },
  mounted() {
    this.loadOrders()
  },
  methods: {
    handleTabClick(tab) {
      this.activeTab = tab.name
      this.pageNum = 1
      this.loadOrders()
    },
    loadOrders() {
      this.loading = true
      const status = this.activeTab === 'all' ? null : this.activeTab
      getAllOrdersPage(status, this.pageNum, this.pageSize)
        .then(response => {
          if (response.code === 200 && response.data) {
            this.orderList = response.data.records || []
            this.total = response.data.total || 0
          }
        })
        .catch(error => {
          console.error('加载订单失败:', error)
          this.$message.error('加载订单失败')
        })
        .finally(() => {
          this.loading = false
        })
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.pageNum = 1
      this.loadOrders()
    },
    handleCurrentChange(val) {
      this.pageNum = val
      this.loadOrders()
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
            this.$message.error('审核失败')
          })
      }).catch(() => {
        // 用户点击取消，不需要做任何处理
      })
    },
    handleAssign(orderId) {
      this.assignForm.orderId = orderId
      this.assignForm.workerId = null
      this.sortByRating = false
      this.assignDialogVisible = true
      this.loadWorkers()
    },
    loadWorkers() {
      if (!this.assignForm.orderId) {
        return
      }
      this.loadingWorkers = true
      getAvailableWorkers(this.assignForm.orderId, this.sortByRating)
        .then(response => {
          if (response.code === 200) {
            this.workerList = response.data || []
            if (this.workerList.length === 0) {
              this.$message.warning('暂无符合条件的服务员（可能都不在可服务时间内）')
            }
          }
        })
        .catch(error => {
          console.error('加载服务员列表失败:', error)
          this.$message.error('加载服务员列表失败')
        })
        .finally(() => {
          this.loadingWorkers = false
        })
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
