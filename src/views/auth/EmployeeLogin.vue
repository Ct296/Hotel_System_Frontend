<template>
  <div class="employee-login-page d-flex align-items-center justify-content-center min-vh-100 px-3 py-4">
    <div class="surface-card login-card p-4 p-sm-5 w-100" style="max-width: 420px;">
      <div class="text-center mb-4">
        <div class="emp-emblem d-inline-flex justify-content-center align-items-center mb-3" aria-hidden="true">
          <i class="fas fa-user-tie fs-4"></i>
        </div>
        <div class="font-serif fw-bold fs-4 text-body-emphasis mb-1">
          <span class="text-accent">IT</span>Hotel Workspace
        </div>
        <h1 class="fs-6 fw-semibold text-body-secondary mb-0">Cổng Nội Bộ · Staff, Manager &amp; Admin</h1>
      </div>

      <div v-if="errorMsg" class="alert alert-danger py-2 px-3 fw-semibold text-center small shadow-sm" role="alert">
        <i class="fas fa-exclamation-triangle me-1" aria-hidden="true"></i>{{ errorMsg }}
      </div>

      <form @submit.prevent="handleLogin">
        <div class="mb-3">
          <label for="empEmail" class="form-label emp-label">Email làm việc</label>
          <input
            id="empEmail"
            v-model="email"
            type="email"
            autocomplete="username"
            class="form-control emp-input"
            placeholder="admin@ithotel.vn"
            required
          >
        </div>

        <div class="mb-4">
          <label for="empPassword" class="form-label emp-label">Mật khẩu</label>
          <div class="input-group">
            <input
              id="empPassword"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              class="form-control emp-input border-end-0"
              placeholder="Nhập mật khẩu..."
              required
            >
            <button
              type="button"
              class="btn pass-toggle-btn"
              @click="showPassword = !showPassword"
              :aria-label="showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
            >
              <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        <button type="submit" class="btn btn-primary w-100 emp-submit-btn fw-bold rounded-pill shadow-sm" :disabled="isLoading">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          <span>Đăng nhập hệ thống</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'
import api from '../../utils/axios'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const errorMsg = ref('')
const isLoading = ref(false)

const handleLogin = async () => {
  errorMsg.value = ''
  isLoading.value = true
  try {
    const response = await api.post('/api/auth/login', {
      email: email.value,
      password: password.value,
      employee: true
    })

    authStore.setAuth(response.data)
    const role = response.data.role

    if (role === 'ADMIN') {
      router.push('/employee/admin')
    } else if (role === 'MANAGER') {
      const title = response.data.user.title
      if (title === 'HR_MANAGER') {
        router.push('/employee/manager/staffs')
      } else if (title === 'CUSTOMER_MANAGER') {
        router.push('/employee/manager/customer-dashboard')
      } else {
        router.push('/employee/manager/dashboard')
      }
    } else if (role === 'STAFF') {
      router.push('/employee/staff/overview')
    } else {
      router.push('/')
    }
  } catch (error) {
    errorMsg.value = error.response?.data?.error || 'Đăng nhập thất bại!'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.employee-login-page {
  background: radial-gradient(circle at top right, #1e3a8a 0%, #0f172a 62%, #0b1120 100%);
}

.login-card {
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

.emp-emblem {
  width: 60px;
  height: 60px;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  color: #1e3a8a;
  box-shadow: var(--shadow-sm);
}

.emp-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-text-muted);
  margin-bottom: 0.35rem;
}

.emp-input {
  min-height: 46px;
  font-size: 1rem;
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  color: var(--color-text);
}

.pass-toggle-btn {
  min-width: 46px;
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-left: 0;
  color: var(--color-text-muted);
}

.pass-toggle-btn:hover {
  color: var(--color-primary-text);
}

.emp-submit-btn {
  min-height: 48px;
}
</style>
