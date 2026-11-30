<template>
  <div class="error-page d-flex flex-column align-items-center justify-content-center min-vh-100 px-3 py-5 text-center">
    <div class="surface-card p-4 p-md-5 w-100" style="max-width: 500px;">
      <div class="error-badge rounded-circle d-inline-flex justify-content-center align-items-center mb-3" aria-hidden="true">
        <i class="fas fa-exclamation-triangle fs-2"></i>
      </div>

      <h1 class="display-3 fw-bold font-serif text-primary mb-2">{{ errorCode }}</h1>
      <h2 class="fs-4 mb-3 text-body-emphasis fw-bold">{{ errorTitle }}</h2>
      <p class="text-body-secondary mb-4 mx-auto" style="line-height: 1.6;">
        {{ errorMessage }}
      </p>

      <button @click="goHome" type="button" class="btn btn-primary px-4 py-2 rounded-pill fw-bold" style="min-height: 46px;">
        <i class="fas fa-home me-2" aria-hidden="true"></i>Trở về trang chính
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const errorCode = computed(() => route.query.code || '404')
const errorTitle = computed(() => route.query.title || 'Không tìm thấy trang yêu cầu')
const errorMessage = computed(() => route.query.message || 'Trang bạn đang tìm kiếm không tồn tại, đã bị di chuyển hoặc bạn không có quyền truy cập.')

const goHome = () => {
  if (authStore.isEmployee) {
    if (authStore.isAdmin) {
      router.push('/employee/admin')
    } else if (authStore.isManager) {
      router.push('/employee/manager/dashboard')
    } else {
      router.push('/employee/staff/overview')
    }
  } else {
    router.push('/home')
  }
}
</script>

<style scoped>
.error-page {
  background-color: var(--color-bg);
}

.error-badge {
  width: 72px;
  height: 72px;
  background-color: rgba(220, 38, 38, 0.12);
  color: var(--color-danger-text);
}
</style>
