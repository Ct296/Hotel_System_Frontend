<template>
  <div
    v-if="!isLoading && weatherData"
    class="d-inline-flex align-items-center"
    :class="drawer ? 'weather-drawer-card w-100 px-3 py-2' : 'weather-pill rounded-pill px-3 py-1'"
    role="status"
    :aria-label="`Thời tiết ${weatherData.location}: ${weatherData.temperature} độ C, ${weatherData.description}`"
  >
    <span class="weather-icon me-2" aria-hidden="true">{{ weatherData.iconText }}</span>
    <div class="d-flex flex-column lh-sm text-start min-w-0">
      <span class="weather-temp fw-bold">{{ weatherData.temperature }}°C</span>
      <span class="weather-meta text-truncate">{{ weatherData.location }} · {{ weatherData.description }}</span>
    </div>
  </div>
  <div
    v-else-if="isLoading"
    class="spinner-border spinner-border-sm opacity-75"
    :class="drawer ? 'text-primary' : 'text-white'"
    role="status"
  >
    <span class="visually-hidden">Đang tải thời tiết...</span>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../utils/axios'

defineProps({
  drawer: {
    type: Boolean,
    default: false
  }
})

const weatherData = ref(null)
const isLoading = ref(true)

const fetchWeather = async () => {
  try {
    const res = await api.get('/api/public/weather/current')
    weatherData.value = res.data
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu thời tiết', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchWeather()
})
</script>

<style scoped>
.weather-pill {
  background-color: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #ffffff;
  min-height: 40px;
}

.weather-pill .weather-temp {
  font-size: 0.85rem;
  color: #fde68a;
}

.weather-pill .weather-meta {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.85);
  max-width: 150px;
}

/* Chế độ hiển thị dạng thẻ trong ngăn kéo Mobile (hỗ trợ cả Sáng & Tối) */
.weather-drawer-card {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  min-height: 52px;
}

.weather-drawer-card .weather-temp {
  font-size: 0.9375rem;
  color: var(--color-primary-text);
}

.weather-drawer-card .weather-meta {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.weather-icon {
  font-size: 1.25rem;
  line-height: 1;
  flex-shrink: 0;
}
</style>
