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
 * 派单
 */
export function assignOrder(orderId, workerId) {
  return request({
    url: '/order/assign',
    method: 'put',
    params: { orderId, workerId }
  })
}
