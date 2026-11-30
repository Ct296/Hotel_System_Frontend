<template>
  <div class="kiosk-container d-flex flex-column align-items-center justify-content-center min-vh-100 px-3 py-4 text-white">
    <!-- Thương hiệu & Đồng hồ số Tabular -->
    <div class="clock-display mb-4 text-center">
      <div class="d-inline-flex align-items-center gap-2 mb-3 px-3 py-1 rounded-pill kiosk-brand-pill">
        <i class="fas fa-hotel text-warning" aria-hidden="true"></i>
        <span class="font-serif fw-bold">ITHotel</span>
        <span class="opacity-75 small">· Kiosk Chấm Công</span>
      </div>
      <h1 class="kiosk-time fw-bold mb-2">{{ time }}</h1>
      <p class="kiosk-date text-uppercase tracking-wider mb-0">{{ date }}</p>
    </div>

    <!-- Thẻ quét mã nhân sự (Tối ưu cho iPad đặt tại quầy) -->
    <div class="kiosk-card p-4 p-sm-5 w-100" style="max-width: 460px;">
      <div class="text-center mb-4">
        <div class="kiosk-badge-icon mx-auto mb-3 d-inline-flex align-items-center justify-content-center" aria-hidden="true">
          <i class="fas fa-id-badge fs-2"></i>
        </div>
        <h2 class="fs-4 fw-bold text-white mb-1">Xác nhận Ca làm việc</h2>
        <p class="kiosk-subtext small mb-0">Vui lòng quét thẻ từ hoặc nhập mã nhân sự của bạn</p>
      </div>

      <!-- Khung hiển thị thông báo -->
      <div v-if="notification.message" :class="`alert alert-${notification.type} fw-semibold text-center py-2 px-3 shadow-sm`" role="status">
        <i :class="notification.type === 'success' ? 'fas fa-check-circle me-1' : 'fas fa-exclamation-triangle me-1'" aria-hidden="true"></i>
        {{ notification.message }}
      </div>

      <form @submit.prevent="handleSwipe">
        <div class="mb-4">
          <label for="kioskStaffId" class="visually-hidden">Mã nhân viên</label>
          <input
            id="kioskStaffId"
            type="text"
            v-model="staffId"
            class="form-control text-center fw-bold text-uppercase kiosk-input"
            placeholder="VD: USR0000006"
            ref="inputField"
            autofocus
            autocomplete="off"
            :disabled="isLoading"
          >
        </div>
        <button type="submit" class="btn btn-accent w-100 kiosk-submit-btn fw-bold rounded-pill shadow" :disabled="isLoading || !staffId">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          <span>{{ isLoading ? 'Đang ghi nhận...' : 'Xác nhận chấm công' }}</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import api from '../../utils/axios'

const time = ref('')
const date = ref('')
const staffId = ref('')
const isLoading = ref(false)
const notification = ref({ type: '', message: '' })
const inputField = ref(null)

let timer

const updateClock = () => {
  const now = new Date()
  time.value = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
  date.value = now.toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
}

const showNotification = (type, message) => {
  notification.value = { type, message }
  setTimeout(() => {
    notification.value.message = ''
  }, 4000)
}

const handleSwipe = async () => {
  if (!staffId.value) return
  isLoading.value = true
  notification.value.message = ''

  try {
    const res = await api.post('/api/kiosk/swipe', { staffId: staffId.value })
    showNotification('success', res.data.message)
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Lỗi kết nối máy chủ.')
  } finally {
    isLoading.value = false
    staffId.value = ''
    setTimeout(() => {
      if (inputField.value) inputField.value.focus()
    }, 100)
  }
}

onMounted(() => {
  updateClock()
  timer = setInterval(updateClock, 1000)
  if (inputField.value) inputField.value.focus()
})

onUnmounted(() => {
  clearInterval(timer)
})
</script>

<style scoped>
.kiosk-container {
  background: radial-gradient(circle at top, #1e3a8a 0%, #0f172a 58%, #0b1120 100%);
}

.kiosk-brand-pill {
  background-color: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
}

.kiosk-time {
  font-family: var(--font-body);
  font-variant-numeric: tabular-nums;
  font-size: clamp(2.85rem, 8.5vw, 5rem);
  letter-spacing: 0.04em;
  color: #fde68a;
  text-shadow: 0 6px 24px rgba(0, 0, 0, 0.35);
}

.kiosk-date {
  font-size: 0.9rem;
  color: #cbd5e1;
}

.kiosk-card {
  background-color: rgba(30, 41, 59, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-radius: 1.25rem;
  box-shadow: 0 24px 48px rgba(2, 6, 23, 0.55);
}

.kiosk-badge-icon {
  width: 64px;
  height: 64px;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  color: #1e3a8a;
}

.kiosk-subtext {
  color: #94a3b8;
}

.kiosk-input {
  min-height: 56px;
  background-color: rgba(15, 23, 42, 0.65);
  border: 2px solid rgba(148, 163, 184, 0.3);
  border-radius: var(--radius-md);
  color: #ffffff;
  font-size: 1.35rem;
  letter-spacing: 0.14em;
}

.kiosk-input::placeholder {
  color: rgba(148, 163, 184, 0.55);
  letter-spacing: 0.05em;
  font-size: 1.05rem;
}

.kiosk-input:focus {
  background-color: rgba(15, 23, 42, 0.85);
  border-color: #fde68a;
  box-shadow: 0 0 0 0.22rem rgba(253, 230, 138, 0.25);
  color: #ffffff;
}

.kiosk-submit-btn {
  min-height: 52px;
  font-size: 1rem;
  letter-spacing: 0.04em;
}
</style>
