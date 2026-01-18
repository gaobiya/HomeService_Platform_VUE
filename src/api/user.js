import request from '../utils/request'

/**
 * 用户登录
 */
export function login(username, password) {
  return request({
    url: '/user/dispatcher/login',
    method: 'post',
    params: { username, password }
  })
}

/**
 * 获取用户信息
 */
export function getUserInfo(userId) {
  return request({
    url: '/user/info',
    method: 'get',
    params: { userId }
  })
}
