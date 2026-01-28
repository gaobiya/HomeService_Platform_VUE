import request from '../utils/request'

/**
 * 获取待审核订单列表
 */
export function getPendingOrders() {
  return request({
    url: '/order/list/pending',
    method: 'get'
  })
}

/**
 * 获取所有订单列表（支持按状态筛选）
 */
export function getAllOrders(status) {
  return request({
    url: '/order/list/all',
    method: 'get',
    params: status ? { status } : {}
  })
}

/**
 * 获取所有订单列表（分页，支持按状态筛选）
 */
export function getAllOrdersPage(status, pageNum, pageSize) {
  return request({
    url: '/order/list/all/page',
    method: 'get',
    params: { status, pageNum, pageSize }
  })
}

/**
 * 获取订单详情
 */
export function getOrderDetail(orderId) {
  return request({
    url: `/order/${orderId}`,
    method: 'get'
  })
}

/**
 * 审核订单
 */
export function reviewOrder(orderId, approved) {
  return request({
    url: '/order/review',
    method: 'put',
    params: { orderId, approved }
  })
}

/**
 * 获取可用于派单的服务员列表（包含评分）
 */
export function getAvailableWorkers(orderId, sortByRating = false) {
  return request({
    url: '/order/assign/workers',
    method: 'get',
    params: { orderId, sortByRating }
  })
}

/**
 * 派单
 */
export function assignOrder(orderId, workerId) {
  return request({
    url: '/order/assign',
    method: 'put',
    params: { orderId, workerId }
  })
}
