<template>
  <div class="auth-page d-flex align-items-center justify-content-center min-vh-100 py-4 px-3">
    <div class="surface-card auth-card p-4 p-sm-5 w-100" style="max-width: 440px;">
      <!-- HEADER ĐỘNG THEO CHẾ ĐỘ -->
      <div class="text-center mb-4">
        <router-link to="/home" class="d-inline-flex align-items-center gap-2 text-decoration-none mb-2">
          <span class="auth-brand-badge d-inline-flex align-items-center justify-content-center" aria-hidden="true">
            <i class="fas fa-hotel"></i>
          </span>
          <span class="font-serif fw-bold fs-3 text-body-emphasis">
            <span class="text-accent">IT</span>Hotel
          </span>
        </router-link>
        <p class="text-body-secondary small mb-0" v-if="mode === 'LOGIN'">Đăng nhập tài khoản Khách hàng</p>
        <p class="text-body-secondary small mb-0" v-else-if="mode === 'FORGOT_INFO'">Khôi phục mật khẩu · Xác minh thông tin</p>
        <p class="text-body-secondary small mb-0" v-else-if="mode === 'FORGOT_OTP'">Khôi phục mật khẩu · Nhập mã OTP</p>
        <p class="text-body-secondary small mb-0" v-else-if="mode === 'FORGOT_RESET'">Khôi phục mật khẩu · Đặt mật khẩu mới</p>
      </div>

      <!-- THÔNG BÁO LỖI / THÀNH CÔNG -->
      <div v-if="errorMsg" class="alert alert-danger py-2 px-3 text-center small fw-semibold shadow-sm" role="alert">
        <i class="fas fa-exclamation-triangle me-1" aria-hidden="true"></i>{{ errorMsg }}
      </div>
      <div v-if="successMsg" class="alert alert-success py-2 px-3 text-center small fw-semibold shadow-sm" role="status">
        <i class="fas fa-check-circle me-1" aria-hidden="true"></i>{{ successMsg }}
      </div>

      <!-- ==================== 1. FORM ĐĂNG NHẬP ==================== -->
      <form v-if="mode === 'LOGIN'" @submit.prevent="handleLogin">
        <div class="mb-3">
          <label for="loginEmail" class="form-label auth-label">Email</label>
          <input
            id="loginEmail"
            v-model="email"
            type="email"
            autocomplete="email"
            class="form-control auth-input"
            placeholder="name@example.com"
            required
          >
        </div>

        <div class="mb-2">
          <label for="loginPassword" class="form-label auth-label">Mật khẩu</label>
          <div class="input-group">
            <input
              id="loginPassword"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              class="form-control auth-input border-end-0"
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

        <div class="d-flex justify-content-end mb-4">
          <button type="button" @click="switchMode('FORGOT_INFO')" class="btn btn-link p-0 text-decoration-none small fw-semibold text-primary">
            Quên mật khẩu?
          </button>
        </div>

        <button type="submit" class="btn btn-primary w-100 auth-submit-btn fw-bold rounded-pill shadow-sm" :disabled="isLoading">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          <span>Đăng nhập</span>
        </button>
      </form>

      <!-- ==================== 2. BƯỚC 1: NHẬP EMAIL, SĐT, CCCD ==================== -->
      <form v-else-if="mode === 'FORGOT_INFO'" @submit.prevent="handleRequestOtp">
        <div class="mb-3">
          <label for="forgotEmail" class="form-label auth-label">Email đăng ký <span class="text-danger">*</span></label>
          <input
            id="forgotEmail"
            v-model="forgotForm.email"
            type="email"
            autocomplete="email"
            class="form-control auth-input"
            placeholder="Nhập đúng email tài khoản..."
            required
          >
        </div>

        <div class="mb-3">
          <label for="forgotPhone" class="form-label auth-label">Số điện thoại <span class="text-danger">*</span></label>
          <input
            id="forgotPhone"
            v-model="forgotForm.phoneNumber"
            type="tel"
            inputmode="tel"
            autocomplete="tel"
            class="form-control auth-input"
            placeholder="Nhập số điện thoại (9 - 11 số)..."
            required
          >
        </div>

        <div class="mb-4">
          <label for="forgotPid" class="form-label auth-label">Số CCCD / CMND <span class="text-danger">*</span></label>
          <input
            id="forgotPid"
            v-model="forgotForm.pid"
            type="text"
            class="form-control auth-input"
            placeholder="Nhập số CCCD/CMND đã đăng ký..."
            required
          >
        </div>

        <button type="submit" class="btn btn-primary w-100 auth-submit-btn fw-bold rounded-pill shadow-sm mb-3" :disabled="isLoading">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          <span>Nhận mã OTP</span>
        </button>

        <div class="text-center">
          <button type="button" @click="switchMode('LOGIN')" class="btn btn-link p-0 text-decoration-none small fw-semibold text-body-secondary">
            <i class="fas fa-arrow-left me-1" aria-hidden="true"></i>Quay lại đăng nhập
          </button>
        </div>
      </form>

      <!-- ==================== 3. BƯỚC 2: NHẬP MÃ OTP 6 SỐ ==================== -->
      <form v-else-if="mode === 'FORGOT_OTP'" @submit.prevent="handleVerifyOtp">
        <div class="text-center mb-3">
          <span class="badge bg-primary-subtle text-primary px-3 py-2 rounded-pill">
            <i class="fas fa-clock me-1" aria-hidden="true"></i>Thời hạn mã: <strong>{{ formattedCountdown }}</strong>
          </span>
        </div>

        <div class="mb-4">
          <label for="forgotOtpInput" class="form-label auth-label d-block text-center">
            Nhập mã OTP 6 chữ số đã gửi về Email
          </label>
          <input
            id="forgotOtpInput"
            v-model="otpCode"
            type="text"
            inputmode="numeric"
            autocomplete="one-time-code"
            maxlength="6"
            class="form-control otp-input text-center fw-bold fs-4"
            placeholder="000000"
            required
          >
        </div>

        <button type="submit" class="btn btn-primary w-100 auth-submit-btn fw-bold rounded-pill shadow-sm mb-3" :disabled="isLoading || countdown <= 0">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          <span>Xác thực OTP</span>
        </button>

        <div class="d-flex justify-content-between align-items-center small">
          <button type="button" @click="switchMode('FORGOT_INFO')" class="btn btn-link p-0 text-decoration-none text-body-secondary small">
            <i class="fas fa-arrow-left me-1" aria-hidden="true"></i>Nhập lại thông tin
          </button>
          <button type="button" @click="handleResendOtp" class="btn btn-link p-0 text-decoration-none fw-bold text-primary small" :disabled="isLoading">
            Gửi lại mã OTP
          </button>
        </div>
      </form>

      <!-- ==================== 4. BƯỚC 3: ĐẶT MẬT KHẨU MỚI ==================== -->
      <form v-else-if="mode === 'FORGOT_RESET'" @submit.prevent="handleResetPassword">
        <div class="mb-3">
          <label for="newPass" class="form-label auth-label">Mật khẩu mới <span class="text-danger">*</span></label>
          <input
            id="newPass"
            v-model="resetForm.newPassword"
            type="password"
            autocomplete="new-password"
            minlength="8"
            class="form-control auth-input"
            placeholder="Tối thiểu 8 ký tự..."
            required
          >
        </div>

        <div class="mb-4">
          <label for="confirmNewPass" class="form-label auth-label">Nhập lại mật khẩu mới <span class="text-danger">*</span></label>
          <input
            id="confirmNewPass"
            v-model="resetForm.confirmPassword"
            type="password"
            autocomplete="new-password"
            minlength="8"
            class="form-control auth-input"
            placeholder="Xác nhận mật khẩu mới..."
            required
          >
        </div>

        <button type="submit" class="btn btn-accent w-100 auth-submit-btn fw-bold rounded-pill shadow-sm mb-3" :disabled="isLoading">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          <span>Cập nhật mật khẩu</span>
        </button>

        <div class="text-center">
          <button type="button" @click="switchMode('LOGIN')" class="btn btn-link p-0 text-decoration-none small text-body-secondary">
            Hủy và quay về đăng nhập
          </button>
        </div>
      </form>

      <!-- FOOTER CHUNG -->
      <div v-if="mode === 'LOGIN'" class="text-center mt-4 pt-3 border-top">
        <span class="text-body-secondary small">Chưa có tài khoản? </span>
        <router-link to="/register" class="text-decoration-none fw-bold small text-primary">Đăng ký ngay</router-link>
      </div>
      <div class="text-center mt-3">
        <router-link to="/home" class="back-home-link text-decoration-none small d-inline-flex align-items-center gap-1">
          <i class="fas fa-arrow-left" aria-hidden="true"></i>
          <span>Quay lại trang chủ</span>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'
import api from '../../utils/axios'

const router = useRouter()
const authStore = useAuthStore()

const mode = ref('LOGIN')
const showPassword = ref(false)

const email = ref('')
const password = ref('')
const errorMsg = ref('')
const successMsg = ref('')
const isLoading = ref(false)

const forgotForm = ref({
  email: '',
  phoneNumber: '',
  pid: ''
})
const otpCode = ref('')
const resetForm = ref({
  newPassword: '',
  confirmPassword: ''
})

const countdown = ref(300)
let timerInterval = null

const formattedCountdown = computed(() => {
  const m = String(Math.floor(countdown.value / 60)).padStart(2, '0')
  const s = String(countdown.value % 60).padStart(2, '0')
  return `${m}:${s}`
})

const startCountdown = (seconds = 300) => {
  stopCountdown()
  countdown.value = seconds
  timerInterval = setInterval(() => {
    if (countdown.value > 0) {
      countdown.value--
    } else {
      stopCountdown()
      errorMsg.value = 'Mã OTP đã hết hạn (5 phút). Vui lòng bấm Gửi lại mã OTP!'
    }
  }, 1000)
}

const stopCountdown = () => {
  if (timerInterval) {
    clearInterval(timerInterval)
    timerInterval = null
  }
}

onUnmounted(() => {
  stopCountdown()
})

const switchMode = (targetMode) => {
  errorMsg.value = ''
  successMsg.value = ''
  mode.value = targetMode
  if (targetMode !== 'FORGOT_OTP') {
    stopCountdown()
  }
}

const handleLogin = async () => {
  errorMsg.value = ''
  successMsg.value = ''
  isLoading.value = true
  try {
    const response = await api.post('/api/auth/login', {
      email: email.value,
      password: password.value,
      isEmployee: false
    })

    authStore.setAuth(response.data)
    router.push('/home')
  } catch (error) {
    errorMsg.value = error.response?.data?.error || 'Đăng nhập thất bại. Vui lòng thử lại!'
  } finally {
    isLoading.value = false
  }
}

const handleRequestOtp = async () => {
  errorMsg.value = ''
  successMsg.value = ''
  isLoading.value = true
  try {
    const res = await api.post('/api/auth/forgot-password/request', {
      email: forgotForm.value.email.trim(),
      phoneNumber: forgotForm.value.phoneNumber.trim(),
      pid: forgotForm.value.pid.trim()
    })
    otpCode.value = ''
    mode.value = 'FORGOT_OTP'
    successMsg.value = res.data.message || 'Mã OTP đã được gửi đến email của bạn.'
    startCountdown(300)
  } catch (error) {
    errorMsg.value = error.response?.data?.error || 'Thông tin xác minh không chính xác!'
  } finally {
    isLoading.value = false
  }
}

const handleVerifyOtp = async () => {
  errorMsg.value = ''
  successMsg.value = ''
  if (!/^\d{6}$/.test(otpCode.value.trim())) {
    errorMsg.value = 'Vui lòng nhập đúng 6 chữ số OTP!'
    return
  }
  isLoading.value = true
  try {
    const res = await api.post('/api/auth/forgot-password/verify-otp', {
      otp: otpCode.value.trim()
    })
    stopCountdown()
    resetForm.value = { newPassword: '', confirmPassword: '' }
    mode.value = 'FORGOT_RESET'
    successMsg.value = res.data.message || 'Xác thực OTP thành công!'
  } catch (error) {
    errorMsg.value = error.response?.data?.error || 'Mã OTP không hợp lệ!'
  } finally {
    isLoading.value = false
  }
}

const handleResendOtp = async () => {
  errorMsg.value = ''
  successMsg.value = ''
  isLoading.value = true
  try {
    const res = await api.post('/api/auth/forgot-password/resend-otp')
    otpCode.value = ''
    successMsg.value = res.data.message || 'Đã gửi lại mã OTP mới!'
    startCountdown(300)
  } catch (error) {
    errorMsg.value = error.response?.data?.error || 'Không thể gửi lại OTP. Vui lòng thử lại!'
  } finally {
    isLoading.value = false
  }
}

const handleResetPassword = async () => {
  errorMsg.value = ''
  successMsg.value = ''
  if (resetForm.value.newPassword !== resetForm.value.confirmPassword) {
    errorMsg.value = 'Mật khẩu xác nhận không khớp!'
    return
  }
  isLoading.value = true
  try {
    const res = await api.post('/api/auth/forgot-password/reset', {
      newPassword: resetForm.value.newPassword,
      confirmPassword: resetForm.value.confirmPassword
    })
    email.value = forgotForm.value.email.trim()
    password.value = ''
    mode.value = 'LOGIN'
    successMsg.value = res.data.message || 'Đổi mật khẩu thành công! Hãy đăng nhập.'
  } catch (error) {
    errorMsg.value = error.response?.data?.error || 'Đổi mật khẩu thất bại!'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.auth-page {
  background-color: var(--color-bg);
}

.auth-card {
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

.auth-brand-badge {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-sm);
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  color: #1e3a8a;
  font-size: 1.05rem;
}

.auth-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-text-muted);
  margin-bottom: 0.35rem;
}

.auth-input {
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

.otp-input {
  min-height: 52px;
  letter-spacing: 0.45rem;
  background-color: var(--color-surface-muted);
  border: 2px solid var(--color-primary);
  color: var(--color-text);
}

.auth-submit-btn {
  min-height: 48px;
}

.border-top {
  border-color: var(--color-border) !important;
}

.back-home-link {
  color: var(--color-text-muted);
  min-height: 36px;
}

.back-home-link:hover {
  color: var(--color-primary-text);
}
</style>
