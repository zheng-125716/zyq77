import router from '@/router'
import { progressClose, progressStart } from '@/hooks/use-permission'
import { useBasicStore } from '@/store/basic'
import { langTitle } from '@/hooks/use-common'
import settings from '@/settings.js'

const whiteList = ['/login', '/404', '/401']

const getRedirectPath = (redirect) => {
  if (typeof redirect !== 'string' || !redirect || redirect.startsWith('/login')) {
    return '/'
  }
  return redirect
}

router.beforeEach(async (to) => {
  progressStart()
  document.title = langTitle(to.meta?.title)
  const basicStore = useBasicStore()

  if (!settings.isNeedLogin) {
    basicStore.setFilterAsyncRoutes([])
    return true
  }

  if (basicStore.token) {
    if (to.path === '/login') {
      return getRedirectPath(to.query?.redirect)
    }
    basicStore.setFilterAsyncRoutes([])
    return true
  }

  if (!whiteList.includes(to.path)) {
    return {
      path: '/login',
      query: {
        redirect: to.fullPath
      }
    }
  }

  return true
})

router.afterEach(() => {
  progressClose()
})
