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

/**
 * 获取用户列表
 */
export function getUserList(role, keyword) {
  return request({
    url: '/user/list',
    method: 'get',
    params: { role, keyword }
  })
}

/**
 * 获取用户列表（分页）
 */
export function getUserListPage(role, keyword, pageNum, pageSize) {
  return request({
    url: '/user/list/page',
    method: 'get',
    params: { role, keyword, pageNum, pageSize }
  })
}

/**
 * 获取用户详情
 */
export function getUserDetail(userId) {
  return request({
    url: `/user/${userId}`,
    method: 'get'
  })
}

/**
 * 更新用户信息
 */
export function updateUserInfo(userInfo) {
  return request({
    url: '/user/update',
    method: 'put',
    data: userInfo
  })
}

/**
 * 删除用户
 */
export function deleteUser(userId) {
  return request({
    url: `/user/${userId}`,
    method: 'delete'
  })
}

/**
 * 修改密码
 */
export function changePassword(passwordData) {
  return request({
    url: '/user/change-password',
    method: 'put',
    data: passwordData
  })
}
