<template>
  <div class="rating-list">
    <div class="page-header">
      <h3>评价管理</h3>
      <el-button type="primary" @click="loadRatings">刷新</el-button>
    </div>
    
    <el-table :data="ratingList" v-loading="loading" stripe>
      <el-table-column prop="id" label="评价ID" width="100"></el-table-column>
      <el-table-column prop="orderId" label="订单ID" width="100"></el-table-column>
      <el-table-column prop="raterUsername" label="评价人" width="150"></el-table-column>
      <el-table-column prop="rateeUsername" label="被评价人" width="150"></el-table-column>
      <el-table-column prop="rating" label="评分" width="120">
        <template slot-scope="scope">
          <el-rate
            v-model="scope.row.rating"
            disabled
            show-score
            text-color="#ff9900"
            score-template="{value}"
          ></el-rate>
        </template>
      </el-table-column>
      <el-table-column prop="comment" label="评价内容" show-overflow-tooltip min-width="200"></el-table-column>
      <el-table-column prop="createdAt" label="评价时间" width="180">
        <template slot-scope="scope">
          {{ formatDateTime(scope.row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template slot-scope="scope">
          <el-button size="small" @click="viewOrderDetail(scope.row.orderId)">查看订单</el-button>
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
  </div>
</template>

<script>
import { getAllRatingsPage } from '../api/rating'

export default {
  name: 'RatingList',
  data() {
    return {
      ratingList: [],
      loading: false,
      pageNum: 1,
      pageSize: 10,
      total: 0
    }
  },
  mounted() {
    this.loadRatings()
  },
  methods: {
    loadRatings() {
      this.loading = true
      getAllRatingsPage(this.pageNum, this.pageSize)
        .then(response => {
          if (response.code === 200 && response.data) {
            this.ratingList = response.data.records || []
            this.total = response.data.total || 0
          }
        })
        .catch(error => {
          console.error('加载评价失败:', error)
          this.$message.error('加载评价失败')
        })
        .finally(() => {
          this.loading = false
        })
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.pageNum = 1
      this.loadRatings()
    },
    handleCurrentChange(val) {
      this.pageNum = val
      this.loadRatings()
    },
    viewOrderDetail(orderId) {
      this.$router.push(`/order/${orderId}`)
    },
    formatDateTime(dateTime) {
      if (!dateTime) return ''
      return new Date(dateTime).toLocaleString('zh-CN')
    }
  }
}
</script>

<style scoped>
.rating-list {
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
