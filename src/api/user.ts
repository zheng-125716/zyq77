import axiosReq from '@/utils/axios-req'

export const loginReq = (subForm: any) => {
  return axiosReq({
    url: '/mock/login',
    params: subForm,
    method: 'post'
  })
}

export const loginOutReq = () => {
  return axiosReq({
    url: '/mock/loginOut',
    method: 'post'
  })
}
