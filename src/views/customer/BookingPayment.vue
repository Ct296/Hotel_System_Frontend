<template>
  <div class="payment-page py-4 py-md-5">
    <div class="container px-3">
      <div class="row justify-content-center">
        <div class="col-12 col-md-8 col-lg-5">
          <div v-if="errorMsg" class="alert alert-danger d-flex align-items-center justify-content-center gap-2 shadow-sm fw-semibold" role="alert">
            <i class="fas fa-exclamation-triangle" aria-hidden="true"></i>
            <span>{{ errorMsg }}</span>
          </div>

          <div v-else class="surface-card p-4 p-md-5 text-center">
            <div class="payment-icon-wrap rounded-circle d-inline-flex align-items-center justify-content-center mb-3" aria-hidden="true">
              <i class="fas fa-credit-card fa-2x"></i>
            </div>

            <h1 class="fs-4 fw-bold font-serif text-body-emphasis mb-2">Thanh toán cọc đặt phòng</h1>
            <p class="text-body-secondary mb-3">
              Mã đơn: <strong class="text-primary">{{ rentalId }}</strong>
            </p>

            <div class="hold-notice p-3 small fw-medium mb-4 text-start d-flex align-items-start gap-2">
              <i class="fas fa-clock mt-1 flex-shrink-0" aria-hidden="true"></i>
              <span>Vui lòng hoàn tất thanh toán đặt cọc trong vòng <strong>15 phút</strong> để giữ phòng.</span>
            </div>

            <p class="text-body-secondary small mb-4">
              Hệ thống sẽ chuyển hướng an toàn đến cổng thanh toán <strong>VNPay</strong> để xử lý giao dịch của bạn.
            </p>

            <button @click="payVnPay" type="button" class="btn btn-accent w-100 pay-submit-btn fw-bold text-uppercase tracking-wider shadow-sm" :disabled="isProcessing">
              <span v-if="isProcessing" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
              <i v-else class="fas fa-wallet me-2" aria-hidden="true"></i>
              <span>Thanh toán qua VNPay</span>
            </button>

            <div class="mt-4 pt-2 border-top">
              <router-link to="/customer/profile" class="later-link d-inline-flex align-items-center gap-2 text-decoration-none small fw-semibold">
                <span>Thanh toán sau (Quản lý tại Hồ sơ cá nhân)</span>
                <i class="fas fa-arrow-right" aria-hidden="true"></i>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../../utils/axios'

const route = useRoute()
const rentalId = ref(route.query.rentalId || '')
const isProcessing = ref(false)
const errorMsg = ref('')

const payVnPay = async () => {
  if (!rentalId.value) return
  isProcessing.value = true
  errorMsg.value = ''
  try {
    const res = await api.post('/api/customer/booking/payment/vnpay', { rentalId: rentalId.value })
    window.location.href = res.data.paymentUrl
  } catch (error) {
    errorMsg.value = error.response?.data?.error || 'Lỗi khởi tạo thanh toán VNPay.'
  } finally {
    isProcessing.value = false
  }
}

onMounted(() => {
  if (!rentalId.value) {
    errorMsg.value = 'Không tìm thấy mã đặt phòng hợp lệ.'
  }
})
</script>

<style scoped>
.payment-page {
  background-color: var(--color-bg);
}

.payment-icon-wrap {
  width: 72px;
  height: 72px;
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
}

.hold-notice {
  background-color: var(--color-accent-subtle);
  color: var(--color-accent-text);
  border: 1px solid var(--color-accent-border);
  border-radius: var(--radius-md);
}

.pay-submit-btn {
  min-height: 50px;
  font-size: 0.95rem;
}

.border-top {
  border-color: var(--color-border) !important;
}

.later-link {
  min-height: 40px;
  color: var(--color-text-muted);
}

.later-link:hover {
  color: var(--color-primary-text);
}
</style>
