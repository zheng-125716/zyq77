<template>
  <div class="login-container columnCC">
    <el-form ref="refLoginForm" class="login-form" :model="subForm" :rules="formRules">
      <div class="title-container">
        <h3 class="title text-center">{{ settings.title }}</h3>
      </div>
      <el-form-item prop="keyword" :rules="formRules.isNotNull('usename不能为空')">
        <div class="rowSC">
          <span class="svg-container">
            <svg-icon icon-class="user" />
          </span>
          <el-input v-model="subForm.keyword" placeholder="用户名(admin)" />
          <div class="show-pwd" />
        </div>
      </el-form-item>
      <el-form-item prop="password" :rules="formRules.isNotNull('密码不能为空')">
        <div class="rowSC flex-1">
          <span class="svg-container">
            <svg-icon icon-class="password" />
          </span>
          <el-input
            :key="passwordType"
            ref="refPassword"
            v-model="subForm.password"
            :type="passwordType"
            name="password"
            placeholder="password(123456)"
            @keyup.enter="handleLogin"
          />
          <span class="show-pwd" @click="showPwd">
            <svg-icon :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'" />
          </span>
        </div>
      </el-form-item>
      <div class="tip-message">{{ tipMessage }}</div>
      <el-button :loading="subLoading" type="primary" class="login-btn" size="default" @click.prevent="handleLogin">
        Login
      </el-button>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { nextTick, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBasicStore } from '@/store/basic'
import { elMessage, useElement } from '@/hooks/use-element'
import { loginReq } from '@/api/user'

const { settings } = useBasicStore()
const formRules = useElement().formRules
const subForm = reactive({
  keyword: 'panda',
  password: '123456'
})
const route = useRoute()
const router = useRouter()
const basicStore = useBasicStore()
const redirect = ref('/')
const subLoading = ref(false)
const tipMessage = ref('')
const refLoginForm = ref()

watch(
  () => route.query.redirect,
  (value) => {
    redirect.value = typeof value === 'string' && value && !value.startsWith('/login') ? value : '/'
  },
  { immediate: true }
)

const loginFunc = () => {
  loginReq(subForm)
    .then((res) => {
      elMessage('登录成功')
      basicStore.setToken(res?.data?.jwtToken)
      router.replace(redirect.value).catch(() => {})
    })
    .catch((err) => {
      tipMessage.value = err?.msg || err?.message || '登录失败'
    })
    .finally(() => {
      subLoading.value = false
    })
}

const handleLogin = () => {
  refLoginForm.value.validate((valid) => {
    if (!valid) {
      subLoading.value = false
      return
    }
    subLoading.value = true
    tipMessage.value = ''
    loginFunc()
  })
}

const passwordType = ref('password')
const refPassword: any = ref(null)
const showPwd = () => {
  passwordType.value = passwordType.value === 'password' ? '' : 'password'
  nextTick(() => {
    refPassword.value.focus()
  })
}
</script>

<style lang="scss" scoped>
$bg: #2d3a4b;
$dark_gray: #889aa4;
$light_gray: #eee;
.login-container {
  height: 100vh;
  width: 100%;
  background-color: #2d3a4b;
  .login-form {
    margin-bottom: 20vh;
    width: 360px;
  }
  .title-container {
    .title {
      font-size: 22px;
      color: #eee;
      margin: 0 auto 25px auto;
      text-align: center;
      font-weight: bold;
    }
  }
}

.svg-container {
  padding-left: 6px;
  color: $dark_gray;
  text-align: center;
  width: 30px;
}

.tip-message {
  color: #e4393c;
  height: 30px;
  margin-top: -12px;
  font-size: 12px;
}
.login-btn {
  width: 100%;
  margin-bottom: 30px;
}
.show-pwd {
  width: 50px;
  font-size: 16px;
  color: $dark_gray;
  cursor: pointer;
  text-align: center;
}
</style>

<style lang="scss">
.login-container {
  .el-input__wrapper {
    background-color: transparent;
    box-shadow: none;
  }
  .el-form-item {
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(0, 0, 0, 0.1);
    border-radius: 5px;
    color: #454545;
  }
  .el-input input {
    background: transparent;
    border: 0px;
    -webkit-appearance: none;
    border-radius: 0px;
    padding: 10px 5px 10px 15px;
    color: #fff;
    height: 42px;
    caret-color: #fff;
  }
  .el-input__inner {
    box-shadow: none !important;
  }
}
</style>
