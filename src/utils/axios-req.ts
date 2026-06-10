import axios from 'axios'
import { ElLoading, ElMessage, ElMessageBox } from 'element-plus'
import router from '@/router'
import settings from '@/settings.js'
import { useBasicStore } from '@/store/basic'

const service = axios.create()
let loadingInstance: any = null
let authDialogPromise: Promise<unknown> | null = null

const closeLoading = () => {
  if (loadingInstance) {
    loadingInstance.close()
    loadingInstance = null
  }
}

const removePendingRequest = (config?: any) => {
  const requestUrl = config?.requestUrl || config?.url
  if (requestUrl) {
    const basicStore: any = useBasicStore()
    basicStore.remotePromiseArrByReqUrl(requestUrl)
  }
}

const getRedirectPath = () => {
  const currentRoute = router.currentRoute.value
  if (!currentRoute || currentRoute.path === '/login') {
    return ''
  }
  return currentRoute.fullPath || currentRoute.path
}

const handleTokenExpired = () => {
  const basicStore: any = useBasicStore()
  const redirect = getRedirectPath()

  basicStore.resetState()

  if (!settings.isNeedLogin || !redirect) {
    return
  }

  if (!authDialogPromise) {
    authDialogPromise = ElMessageBox.confirm('请重新登录', {
      confirmButtonText: '重新登录',
      closeOnClickModal: false,
      showCancelButton: false,
      showClose: false,
      type: 'warning'
    })
      .then(() => {
        basicStore.resetStateAndToLogin(redirect)
      })
      .finally(() => {
        authDialogPromise = null
      })
  }
}

service.interceptors.request.use(
  (req: any) => {
    const basicStore: any = useBasicStore()
    const { token, axiosPromiseArr } = basicStore

    req.requestUrl = req.url
    req.cancelToken = new axios.CancelToken((cancel) => {
      axiosPromiseArr.push({
        url: req.requestUrl,
        cancel
      })
    })

    req.headers = req.headers || {}
    if (token) req.headers.Authorization = token
    if ('get'.includes(req.method?.toLowerCase()) && !req.params) req.params = req.data

    if (req.reqLoading ?? true) {
      loadingInstance = ElLoading.service({
        lock: true,
        fullscreen: true,
        text: '数据载入中...',
        background: 'rgba(0, 0, 0, 0.1)'
      })
    }
    return req
  },
  (err) => {
    return Promise.reject(err)
  }
)

service.interceptors.response.use(
  (res: any) => {
    removePendingRequest(res.config)
    closeLoading()

    if (res.data?.type?.includes('sheet')) {
      return res
    }

    const { code, msg } = res.data
    const successCode = [0, 200, 20000]
    const noAuthCode = [401, 403]

    if (successCode.includes(code)) {
      return res.data
    }

    if (noAuthCode.includes(code)) {
      handleTokenExpired()
      return Promise.reject(res.data)
    }

    if (!res.config?.isNotTipErrorMsg) {
      ElMessage.error({
        message: msg,
        duration: 2 * 1000
      })
    } else {
      return res
    }

    return Promise.reject(msg)
  },
  (err) => {
    removePendingRequest(err?.config)
    closeLoading()

    if (axios.isCancel(err)) {
      return Promise.reject(err)
    }

    const status = err?.response?.status
    if ([401, 403].includes(status)) {
      handleTokenExpired()
      return Promise.reject(err?.response?.data || err)
    }

    ElMessage.error({
      message: err?.response?.data?.msg || err?.message || err,
      duration: 2 * 1000
    })
    return Promise.reject(err)
  }
)

export default function axiosReq(config: any) {
  return service({
    baseURL: import.meta.env.VITE_APP_BASE_URL,
    timeout: 8000,
    ...config
  })
}
