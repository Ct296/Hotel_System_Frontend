<template>
  <div class="auth-page d-flex align-items-center justify-content-center min-vh-100 py-4 px-3">
    <div class="surface-card auth-card p-4 p-sm-5 w-100" style="max-width: 620px;">
      <div class="text-center mb-4">
        <router-link to="/home" class="d-inline-flex align-items-center gap-2 text-decoration-none mb-2">
          <span class="auth-brand-badge d-inline-flex align-items-center justify-content-center" aria-hidden="true">
            <i class="fas fa-hotel"></i>
          </span>
          <span class="font-serif fw-bold fs-3 text-body-emphasis">
            <span class="text-accent">IT</span>Hotel
          </span>
        </router-link>
        <h1 class="fs-5 fw-bold text-body-emphasis mb-1">Đăng ký thành viên</h1>
        <p class="text-body-secondary small mb-0">Tích điểm hạng thẻ &amp; quản lý đặt phòng trực tuyến</p>
      </div>

      <div v-if="errorMsg" class="alert alert-danger py-2 px-3 text-center small fw-semibold shadow-sm" role="alert">
        <i class="fas fa-exclamation-triangle me-1" aria-hidden="true"></i>{{ errorMsg }}
      </div>
      <div v-if="successMsg" class="alert alert-success py-2 px-3 text-center small fw-semibold shadow-sm" role="status">
        <i class="fas fa-check-circle me-1" aria-hidden="true"></i>{{ successMsg }}
      </div>

      <!-- BƯỚC 1: ĐIỀN THÔNG TIN -->
      <form v-if="step === 1" @submit.prevent="handleRegister">
        <!-- THÔNG BÁO ĐỒNG BỘ ĐIỂM TÍCH LŨY -->
        <div class="loyalty-notice p-3 small mb-4 d-flex align-items-start gap-2">
          <i class="fas fa-crown mt-1 flex-shrink-0" aria-hidden="true"></i>
          <span>
            <strong>Lưu ý:</strong> Nếu bạn đã từng nghỉ tại ITHotel, hãy nhập đúng <strong>CCCD</strong> và <strong>SĐT</strong> để hệ thống tự động đồng bộ điểm tích lũy.
          </span>
        </div>

        <div class="row g-3 mb-2">
          <div class="col-6">
            <label for="regLastName" class="form-label auth-label">Họ &amp; Tên đệm</label>
            <input id="regLastName" v-model="form.lastName" type="text" autocomplete="family-name" class="form-control auth-input" required>
          </div>
          <div class="col-6">
            <label for="regFirstName" class="form-label auth-label">Tên</label>
            <input id="regFirstName" v-model="form.firstName" type="text" autocomplete="given-name" class="form-control auth-input" required>
          </div>

          <div class="col-12">
            <label for="regEmail" class="form-label auth-label">Email</label>
            <input id="regEmail" v-model="form.email" type="email" autocomplete="email" class="form-control auth-input" placeholder="name@example.com" required>
          </div>

          <div class="col-12 col-sm-6">
            <label for="regPhone" class="form-label auth-label">Số điện thoại</label>
            <input id="regPhone" v-model="form.phoneNumber" type="tel" inputmode="tel" autocomplete="tel" class="form-control auth-input" required>
          </div>
          <div class="col-12 col-sm-6">
            <label for="regPid" class="form-label auth-label">CCCD / Hộ chiếu</label>
            <input id="regPid" v-model="form.pid" type="text" class="form-control auth-input" required>
          </div>

          <div class="col-6 col-sm-4">
            <label for="regDob" class="form-label auth-label">Ngày sinh</label>
            <input id="regDob" v-model="form.dateOfBirth" type="date" autocomplete="bday" class="form-control auth-input" required>
          </div>
          <div class="col-6 col-sm-4">
            <label for="regSex" class="form-label auth-label">Giới tính</label>
            <select id="regSex" v-model="form.sex" class="form-select auth-input" required>
              <option value="MALE">Nam</option>
              <option value="FEMALE">Nữ</option>
              <option value="UNSPECIFIED">Khác</option>
            </select>
          </div>
          <div class="col-12 col-sm-4">
            <label for="regNationality" class="form-label auth-label">Quốc tịch</label>
            <input id="regNationality" v-model="form.nationality" type="text" autocomplete="country-name" class="form-control auth-input" required placeholder="Việt Nam">
          </div>

          <div class="col-12 col-sm-6">
            <label for="regPassword" class="form-label auth-label">Mật khẩu</label>
            <input id="regPassword" v-model="form.password" type="password" autocomplete="new-password" class="form-control auth-input" minlength="8" placeholder="Tối thiểu 8 ký tự" required>
          </div>
          <div class="col-12 col-sm-6">
            <label for="regConfirmPassword" class="form-label auth-label">Xác nhận mật khẩu</label>
            <input id="regConfirmPassword" v-model="form.confirmPassword" type="password" autocomplete="new-password" class="form-control auth-input" minlength="8" placeholder="Nhập lại mật khẩu" required>
          </div>
        </div>

        <button type="submit" class="btn btn-accent w-100 auth-submit-btn fw-bold rounded-pill shadow-sm mt-3" :disabled="isLoading">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          <span>Đăng ký tài khoản</span>
        </button>
      </form>

      <!-- BƯỚC 2: NHẬP MÃ OTP -->
      <form v-if="step === 2" @submit.prevent="handleVerify">
        <div class="otp-sent-box p-3 small text-center mb-4">
          Mã xác thực 6 chữ số đã được gửi tới email <br>
          <strong class="text-body-emphasis">{{ form.email }}</strong>.<br>
          Vui lòng kiểm tra hộp thư của bạn.
        </div>

        <div class="mb-4 text-center">
          <label for="regOtpInput" class="form-label auth-label mb-2">Nhập mã OTP</label>
          <input
            id="regOtpInput"
            v-model="otp"
            type="text"
            inputmode="numeric"
            autocomplete="one-time-code"
            class="form-control otp-input text-center fw-bold fs-4"
            maxlength="6"
            placeholder="000000"
            required
          >
        </div>

        <button type="submit" class="btn btn-primary w-100 auth-submit-btn fw-bold rounded-pill shadow-sm" :disabled="isLoading">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          <span>Xác thực đăng ký</span>
        </button>

        <div class="text-center mt-3">
          <button type="button" class="btn btn-link text-decoration-none small text-primary fw-semibold" @click="resendOtp" :disabled="isLoading">
            Gửi lại mã OTP
          </button>
        </div>
      </form>

      <div v-if="step === 1" class="text-center mt-4 pt-3 border-top">
        <span class="text-body-secondary small">Đã có tài khoản? </span>
        <router-link to="/login" class="text-decoration-none fw-bold small text-primary">Đăng nhập</router-link>
      </div>
      <div class="text-center mt-3">
        <router-link to="/home" class="back-home-link text-decoration-none small d-inline-flex align-items-center gap-1">
          <i class="fas fa-arrow-left" aria-hidden="true"></i>
          <span>Quay lại trang chủ</span>
        </router-link>
      </div>
    </div>

    <!-- MODAL ĐĂNG KÝ THÀNH CÔNG -->
    <div v-if="showSuccessModal" class="modal fade show" tabindex="-1" role="dialog" aria-modal="true" style="display: block; background: rgba(2, 6, 23, 0.6); backdrop-filter: blur(3px); z-index: 1080;">
      <div class="modal-dialog modal-dialog-centered modal-sm px-2">
        <div class="modal-content border-0 shadow-lg rounded-4">
          <div class="modal-header border-0 pb-0 justify-content-center mt-3">
            <div class="success-icon-circle rounded-circle d-inline-flex align-items-center justify-content-center" aria-hidden="true">
              <i class="fas fa-check-circle"></i>
            </div>
          </div>
          <div class="modal-body text-center pt-3 pb-4 px-4">
            <h5 class="fw-bold mb-2 text-body-emphasis">Đăng ký thành công!</h5>
            <p class="text-body-secondary small mb-0">{{ successModalMsg }}</p>
          </div>
          <div class="modal-footer border-0 pt-0 pb-4 px-4">
            <button type="button" class="btn btn-primary w-100 fw-bold py-2 rounded-pill shadow-sm" @click="goToLogin">
              Đăng nhập ngay <i class="fas fa-arrow-right ms-1" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../utils/axios'

const showSuccessModal = ref(false)
const successModalMsg = ref('')

const router = useRouter()

const goToLogin = () => {
  showSuccessModal.value = false
  router.push('/login')
}

const step = ref(1)
const isLoading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const otp = ref('')

const form = reactive({
  lastName: '',
  firstName: '',
  email: '',
  phoneNumber: '',
  pid: '',
  sex: 'MALE',
  dateOfBirth: '',
  nationality: 'Việt Nam',
  password: '',
  confirmPassword: ''
})

const handleRegister = async () => {
  errorMsg.value = ''
  successMsg.value = ''
  isLoading.value = true

  try {
    const res = await api.post('/api/auth/register', form)
    successMsg.value = res.data.message
    step.value = 2
  } catch (error) {
    errorMsg.value = error.response?.data?.error || 'Lỗi đăng ký. Vui lòng kiểm tra lại!'
  } finally {
    isLoading.value = false
  }
}

const handleVerify = async () => {
  errorMsg.value = ''
  isLoading.value = true

  try {
    const response = await api.post('/api/auth/register/verify', { otp: otp.value })
    successModalMsg.value = response.data?.message || 'Đăng ký thành công! Vui lòng đăng nhập.'
    showSuccessModal.value = true
  } catch (error) {
    errorMsg.value = error.response?.data?.error || 'Mã OTP không hợp lệ hoặc đã hết hạn.'
  } finally {
    isLoading.value = false
  }
}

const resendOtp = async () => {
  errorMsg.value = ''
  successMsg.value = ''
  isLoading.value = true

  try {
    const res = await api.post('/api/auth/register/resend-otp')
    successMsg.value = res.data.message
  } catch (error) {
    errorMsg.value = error.response?.data?.error || 'Lỗi gửi lại mã OTP.'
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

.loyalty-notice {
  background-color: var(--color-accent-subtle);
  color: var(--color-accent-text);
  border: 1px solid var(--color-accent-border);
  border-radius: var(--radius-md);
}

.otp-sent-box {
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  border: 1px solid rgba(59, 130, 246, 0.25);
  border-radius: var(--radius-md);
}

.auth-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-text-muted);
  margin-bottom: 0.3rem;
}

.auth-input {
  min-height: 46px;
  font-size: 1rem;
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  color: var(--color-text);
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

.success-icon-circle {
  width: 68px;
  height: 68px;
  font-size: 2rem;
  background-color: rgba(21, 128, 61, 0.14);
  color: var(--color-success-text);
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
