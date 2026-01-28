import request from '../utils/request'

/**
 * 获取所有评价列表（分页）- 后台管理使用
 */
export function getAllRatingsPage(pageNum, pageSize) {
  return request({
    url: '/order/rate/list/all/page',
    method: 'get',
    params: { pageNum, pageSize }
  })
}

/**
 * 获取订单评价列表
 */
export function getOrderRatings(orderId) {
  return request({
    url: `/order/rate/order/${orderId}`,
    method: 'get'
  })
}

/**
 * 获取用户评价列表
 */
export function getUserRatings(userId) {
  return request({
    url: `/order/rate/user/${userId}`,
    method: 'get'
  })
}
