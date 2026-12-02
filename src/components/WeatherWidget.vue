<template>
  <!-- Chế độ hiển thị đầy đủ trong Drawer Mobile -->
  <div
    v-if="!isLoading && weatherData && drawer"
    class="weather-drawer-card d-flex align-items-center w-100 px-3 py-2"
    role="status"
    :aria-label="`Thời tiết ${weatherData.location}: ${weatherData.temperature} độ C, ${weatherData.description}`"
  >
    <span class="weather-drawer-icon d-inline-flex align-items-center justify-content-center rounded-circle me-3 flex-shrink-0" aria-hidden="true">
      <i :class="weatherIconClass"></i>
    </span>
    <div class="d-flex flex-column lh-sm text-start min-w-0">
      <div class="d-flex align-items-baseline gap-2">
        <span class="weather-temp fw-bold">{{ weatherData.temperature }}°C</span>
        <span class="weather-location-badge fw-semibold">{{ weatherData.location }}</span>
      </div>
      <span class="weather-meta text-truncate">{{ weatherData.description }}</span>
    </div>
  </div>

  <!-- Chế độ hiển thị tinh gọn 1 dòng trên Desktop Navbar -->
  <div
    v-else-if="!isLoading && weatherData"
    class="weather-chip d-inline-flex align-items-center rounded-pill"
    role="status"
    :title="`${weatherData.location}: ${weatherData.temperature}°C · ${weatherData.description}`"
    :aria-label="`Thời tiết ${weatherData.location}: ${weatherData.temperature} độ C, ${weatherData.description}`"
  >
    <i :class="[weatherIconClass, 'weather-chip-icon']" aria-hidden="true"></i>
    <span class="weather-chip-temp fw-bold">{{ weatherData.temperature }}°C</span>
    <span class="weather-chip-sep d-none d-xl-inline" aria-hidden="true">·</span>
    <span class="weather-chip-loc d-none d-xl-inline text-truncate">{{ weatherData.location }}</span>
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
import { ref, computed, onMounted } from 'vue'
import api from '../utils/axios'

defineProps({
  drawer: {
    type: Boolean,
    default: false
  }
})

const weatherData = ref(null)
const isLoading = ref(true)

// Ánh xạ sang icon vector FontAwesome đồng bộ hệ thống (thay vì emoji thô)
const weatherIconClass = computed(() => {
  const desc = (weatherData.value?.description || '').toLowerCase()
  const isDay = weatherData.value?.isDay !== false

  if (desc.includes('dông')) return 'fas fa-cloud-bolt text-warning'
  if (desc.includes('tuyết')) return 'fas fa-snowflake text-info'
  if (desc.includes('mưa phùn') || desc.includes('mưa rào')) {
    return isDay ? 'fas fa-cloud-sun-rain weather-gold-tint' : 'fas fa-cloud-moon-rain weather-sky-tint'
  }
  if (desc.includes('mưa')) return 'fas fa-cloud-showers-heavy weather-sky-tint'
  if (desc.includes('sương')) return 'fas fa-smog opacity-75'
  if (desc.includes('ít mây') || desc.includes('rải rác')) {
    return isDay ? 'fas fa-cloud-sun weather-gold-tint' : 'fas fa-cloud-moon weather-sky-tint'
  }
  if (desc.includes('mây')) return 'fas fa-cloud opacity-85'
  return isDay ? 'fas fa-sun weather-gold-tint' : 'fas fa-moon weather-gold-tint'
})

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
/* Chip thời tiết 1 dòng thanh lịch trên Navbar */
.weather-chip {
  height: 36px;
  padding: 0 0.75rem;
  gap: 0.4rem;
  background-color: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: rgba(255, 255, 255, 0.92);
  font-size: 0.8125rem;
  line-height: 1;
  white-space: nowrap;
  user-select: none;
  transition: background-color var(--duration-fast) var(--ease-standard),
              border-color var(--duration-fast) var(--ease-standard);
}

.weather-chip:hover {
  background-color: rgba(255, 255, 255, 0.13);
  border-color: rgba(253, 230, 138, 0.32);
}

.weather-chip-icon {
  font-size: 0.9rem;
  flex-shrink: 0;
}

.weather-gold-tint {
  color: #fde68a;
}

.weather-sky-tint {
  color: #93c5fd;
}

.weather-chip-temp {
  color: #ffffff;
  font-variant-numeric: tabular-nums;
}

.weather-chip-sep {
  color: rgba(255, 255, 255, 0.4);
}

.weather-chip-loc {
  color: rgba(255, 255, 255, 0.78);
  max-width: 90px;
  font-weight: 500;
}

/* Chế độ hiển thị dạng thẻ trong ngăn kéo Mobile (hỗ trợ cả Sáng & Tối) */
.weather-drawer-card {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  min-height: 56px;
}

.weather-drawer-icon {
  width: 38px;
  height: 38px;
  background-color: var(--color-primary);
  color: #fde68a;
  font-size: 1rem;
}

.weather-drawer-card .weather-temp {
  font-size: 0.95rem;
  color: var(--color-primary-text);
  font-variant-numeric: tabular-nums;
}

.weather-location-badge {
  font-size: 0.8rem;
  color: var(--color-text);
}

.weather-drawer-card .weather-meta {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}
</style>
