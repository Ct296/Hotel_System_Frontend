<template>
  <div class="position-relative pb-4">
    <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
      <div>
        <h3 class="fw-bold text-body-emphasis mb-1">Tổng quan Khách hàng &amp; Đánh giá</h3>
        <p class="text-body-secondary small mb-0">Theo dõi tệp hội viên, cấu hình hạng thẻ và phân tích cảm xúc đánh giá bằng AI PhoBERT.</p>
      </div>
    </div>

    <!-- KPI CARDS -->
    <div class="row g-3 mb-4">
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm bg-primary text-white h-100 rounded-4">
          <div class="card-body">
            <h6 class="text-uppercase mb-2 opacity-75 small fw-bold">Tổng Khách Hàng</h6>
            <h3 class="mb-0 fw-bold">
              {{ dashboardData.customerCount || 0 }}
              <i class="fas fa-users float-end opacity-50" aria-hidden="true"></i>
            </h3>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm bg-success text-white h-100 rounded-4">
          <div class="card-body">
            <h6 class="text-uppercase mb-2 opacity-75 small fw-bold">Hạng Thẻ Đã Cấu Hình</h6>
            <h3 class="mb-0 fw-bold">
              {{ dashboardData.tierCustomerCount || 0 }}
              <i class="fas fa-medal float-end opacity-50" aria-hidden="true"></i>
            </h3>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm bg-warning text-dark h-100 rounded-4">
          <div class="card-body">
            <h6 class="text-uppercase mb-2 opacity-75 small fw-bold">Thành Viên Active</h6>
            <h3 class="mb-0 fw-bold">
              {{ dashboardData.activeMemberCount || 0 }}
              <i class="fas fa-id-card float-end opacity-50" aria-hidden="true"></i>
            </h3>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm bg-danger text-white h-100 rounded-4">
          <div class="card-body">
            <h6 class="text-uppercase mb-2 opacity-75 small fw-bold">Điểm Đánh Giá TB</h6>
            <h3 class="mb-0 fw-bold">
              {{ formattedAvgRate }}
              <i class="fas fa-star float-end opacity-50" aria-hidden="true"></i>
            </h3>
          </div>
        </div>
      </div>
    </div>

    <!-- BIỂU ĐỒ AI PHOBERT -->
    <div class="row g-4 mb-4">
      <!-- Biểu đồ 1: Doughnut Tỷ lệ Hài lòng Tổng thể -->
      <div class="col-12 col-xl-4">
        <div class="card border-0 shadow-sm rounded-4 h-100 bg-body-tertiary">
          <div class="card-header bg-transparent border-0 pt-4 pb-1">
            <h6 class="fw-bold text-body-emphasis mb-1">
              <i class="fas fa-chart-pie text-primary me-2" aria-hidden="true"></i>Tỷ lệ Hài lòng Tổng thể
            </h6>
            <p class="small text-body-secondary mb-0">Phân bổ sắc thái trên tổng số bài đánh giá đã quét AI</p>
          </div>

          <div class="card-body d-flex flex-column justify-content-center pt-3">
            <template v-if="doughnutChartData && totalReviewedCount > 0">
              <div class="row align-items-center g-3">
                <!-- Vòng Doughnut mảnh kèm Tổng số ở tâm -->
                <div class="col-12 col-sm-6 col-xl-12 d-flex justify-content-center">
                  <div class="crm-donut-box position-relative">
                    <Doughnut :data="doughnutChartData" :options="doughnutOptions" />
                    <div class="crm-donut-center text-center">
                      <div class="fs-3 fw-bold text-body-emphasis lh-1">{{ totalReviewedCount }}</div>
                      <div class="text-body-secondary" style="font-size: 0.75rem;">Đánh giá</div>
                    </div>
                  </div>
                </div>

                <!-- Bảng chi tiết số lượng & tỷ lệ % từng nhóm -->
                <div class="col-12 col-sm-6 col-xl-12">
                  <div class="d-flex flex-column gap-2">
                    <div
                      v-for="item in sentimentBreakdown"
                      :key="item.key"
                      class="sentiment-stat-row d-flex align-items-center justify-content-between px-3 py-2 rounded-3"
                    >
                      <div class="d-flex align-items-center gap-2">
                        <span class="sentiment-dot" :style="{ backgroundColor: item.color }" aria-hidden="true"></span>
                        <span class="small fw-semibold text-body-emphasis">{{ item.label }}</span>
                      </div>
                      <div class="d-flex align-items-center gap-2">
                        <strong class="text-body-emphasis small">{{ item.count }}</strong>
                        <span class="badge rounded-pill sentiment-pct-badge">{{ item.percent }}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <div v-else class="text-center py-5 text-body-secondary small">
              <i class="fas fa-inbox fs-3 mb-2 opacity-50 d-block" aria-hidden="true"></i>
              Chưa có dữ liệu đánh giá được phân tích.
            </div>
          </div>
        </div>
      </div>

      <!-- Biểu đồ 2: Cột Đôi Chi tiết Khen / Chê theo Khía cạnh -->
      <div class="col-12 col-xl-8">
        <div class="card border-0 shadow-sm rounded-4 h-100 bg-body-tertiary">
          <div class="card-header bg-transparent border-0 pt-4 pb-2 d-flex justify-content-between align-items-start flex-wrap gap-3">
            <div>
              <h6 class="fw-bold text-body-emphasis mb-1">
                <i class="fas fa-chart-column text-primary me-2" aria-hidden="true"></i>Chi tiết Khen / Chê theo Khía cạnh Dịch vụ
              </h6>
              <p class="small text-body-secondary mb-0">
                Số lượt khía cạnh được mô hình AI PhoBERT bóc tách từ bình luận khách hàng
              </p>
            </div>

            <div class="d-flex align-items-center gap-3 flex-wrap">
              <!-- Chú giải gọn đẹp trên góc -->
              <div class="d-flex align-items-center gap-3 small fw-semibold">
                <span class="d-inline-flex align-items-center gap-1 text-body-emphasis">
                  <span class="legend-pill" style="background-color: #10b981;"></span>Khen (Tích cực)
                </span>
                <span class="d-inline-flex align-items-center gap-1 text-body-emphasis">
                  <span class="legend-pill" style="background-color: #ef4444;"></span>Chê (Tiêu cực)
                </span>
              </div>

              <button
                @click="exportAiAnalysis"
                type="button"
                class="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold shadow-sm"
                :disabled="isExporting"
              >
                <span v-if="isExporting" class="spinner-border spinner-border-sm me-1"></span>
                <i v-else class="fas fa-sync-alt me-1" aria-hidden="true"></i>
                Cập nhật Dữ liệu
              </button>
            </div>
          </div>

          <div class="card-body d-flex flex-column justify-content-center pt-2">
            <div v-if="barChartData" class="crm-bar-wrapper">
              <Bar :data="barChartData" :options="barOptions" />
            </div>
            <div v-else class="text-body-secondary text-center py-5 small">
              <i class="fas fa-robot fs-3 mb-2 opacity-50 d-block" aria-hidden="true"></i>
              Chưa có dữ liệu bóc tách khía cạnh. Bấm <strong>Cập nhật Dữ liệu</strong> để quét bình luận.
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../../../utils/axios'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement
} from 'chart.js'
import { Doughnut, Bar } from 'vue-chartjs'
import { useThemeStore } from '../../../stores/themeStore'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ArcElement)

const dashboardData = ref({})
const isExporting = ref(false)
const themeStore = useThemeStore()

// Bảng màu thích ứng Sáng / Tối
const chartTextColor = computed(() => (themeStore.isDarkMode ? '#cbd5e1' : '#475569'))
const chartGridColor = computed(() => (themeStore.isDarkMode ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.22)'))
const donutBorderColor = computed(() => (themeStore.isDarkMode ? '#1e293b' : '#ffffff'))

const formattedAvgRate = computed(() => {
  const r = Number(dashboardData.value.averageReviewRate)
  if (!r) return '0'
  return Number.isInteger(r) ? `${r} / 5` : `${r.toFixed(1)} / 5`
})

// Từ điển Việt hóa nhãn khía cạnh PhoBERT (Hotel ABSA) ngắn gọn, dễ đọc trên trục X
const ENTITY_VI = {
  HOTEL: 'Khách sạn',
  ROOMS: 'Phòng nghỉ',
  ROOM_AMENITIES: 'Tiện nghi phòng',
  FACILITIES: 'Cơ sở vật chất',
  SERVICE: 'Phục vụ',
  LOCATION: 'Vị trí',
  'FOOD&DRINKS': 'Ẩm thực'
}

const ATTRIBUTE_VI = {
  GENERAL: 'Tổng quan',
  PRICES: 'Giá cả',
  'DESIGN&FEATURES': 'Thiết kế',
  CLEANLINESS: 'Vệ sinh',
  COMFORT: 'Thoải mái',
  QUALITY: 'Chất lượng',
  'STYLE&OPTIONS': 'Lựa chọn',
  MISCELLANEOUS: 'Khác'
}

const formatAspectShortVi = (rawCode) => {
  if (!rawCode) return ''
  const [entity, attr] = rawCode.split('#')
  const eVi = ENTITY_VI[entity] || entity
  const aVi = ATTRIBUTE_VI[attr] || attr || ''
  return aVi ? `${eVi} · ${aVi}` : eVi
}

const fetchDashboard = async () => {
  try {
    const res = await api.get('/api/manager/customer/dashboard')
    dashboardData.value = res.data
  } catch (error) {
    console.error(error)
  }
}

const exportAiAnalysis = async () => {
  isExporting.value = true
  try {
    await api.post('/api/manager/customer/ai/export')
    await fetchDashboard()
  } catch (error) {
    console.error(error)
  } finally {
    isExporting.value = false
  }
}

// =========================================================================
// 1. BIỂU ĐỒ DOUGHNUT TỶ LỆ HÀI LÒNG TỔNG THỂ
// =========================================================================
const totalReviewedCount = computed(() => {
  const s = dashboardData.value.aiSummary
  if (!s) return 0
  return (s.positiveCount || 0) + (s.negativeCount || 0) + (s.neutralCount || 0)
})

const sentimentBreakdown = computed(() => {
  const s = dashboardData.value.aiSummary || {}
  const pos = s.positiveCount || 0
  const neu = s.neutralCount || 0
  const neg = s.negativeCount || 0
  const total = pos + neu + neg || 1

  return [
    { key: 'pos', label: 'Tích cực (Khen)', count: pos, percent: Math.round((pos / total) * 100), color: '#10b981' },
    { key: 'neu', label: 'Trung tính', count: neu, percent: Math.round((neu / total) * 100), color: '#64748b' },
    { key: 'neg', label: 'Tiêu cực (Chê)', count: neg, percent: Math.round((neg / total) * 100), color: '#ef4444' }
  ]
})

const doughnutChartData = computed(() => {
  const summary = dashboardData.value.aiSummary
  if (!summary) return null
  return {
    labels: ['Tích cực (Khen)', 'Trung tính', 'Tiêu cực (Chê)'],
    datasets: [
      {
        backgroundColor: ['#10b981', '#64748b', '#ef4444'],
        borderColor: donutBorderColor.value,
        borderWidth: 3,
        hoverOffset: 5,
        data: [summary.positiveCount || 0, summary.neutralCount || 0, summary.negativeCount || 0]
      }
    ]
  }
})

const doughnutOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '74%',
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#0f172a',
      titleColor: '#f8fafc',
      bodyColor: '#e2e8f0',
      padding: 10,
      cornerRadius: 8
    }
  }
}))

// =========================================================================
// 2. BIỂU ĐỒ CỘT ĐÔI KHÍA CẠNH DỊCH VỤ (PHOBERT ABSA)
// =========================================================================
const sortedAspectEntries = computed(() => {
  const summary = dashboardData.value.aiSummary
  if (!summary) return []
  const pos = summary.positiveAspectSummary || {}
  const neg = summary.negativeAspectSummary || {}
  const codes = Array.from(new Set([...Object.keys(pos), ...Object.keys(neg)]))
  return codes
    .map(code => ({
      code,
      label: formatAspectShortVi(code),
      pos: pos[code] || 0,
      neg: neg[code] || 0,
      total: (pos[code] || 0) + (neg[code] || 0)
    }))
    .sort((a, b) => b.total - a.total)
})

const barChartData = computed(() => {
  if (sortedAspectEntries.value.length === 0) return null
  return {
    labels: sortedAspectEntries.value.map(item => item.label),
    datasets: [
      {
        label: 'Khen (Tích cực)',
        backgroundColor: '#10b981',
        hoverBackgroundColor: '#059669',
        borderRadius: 6,
        borderSkipped: false,
        maxBarThickness: 26,
        data: sortedAspectEntries.value.map(item => item.pos)
      },
      {
        label: 'Chê (Tiêu cực)',
        backgroundColor: '#ef4444',
        hoverBackgroundColor: '#dc2626',
        borderRadius: 6,
        borderSkipped: false,
        maxBarThickness: 26,
        data: sortedAspectEntries.value.map(item => item.neg)
      }
    ]
  }
})

const barOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false
  },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#0f172a',
      titleColor: '#f8fafc',
      bodyColor: '#e2e8f0',
      padding: 12,
      cornerRadius: 8,
      callbacks: {
        title: (items) => {
          const idx = items[0]?.dataIndex ?? 0
          const entry = sortedAspectEntries.value[idx]
          return entry ? `${entry.label} (${entry.code})` : ''
        }
      }
    }
  },
  scales: {
    x: {
      grid: { display: false },
      border: { display: false },
      ticks: {
        color: chartTextColor.value,
        font: { size: 11, weight: '600' },
        maxRotation: 25,
        minRotation: 0
      }
    },
    y: {
      beginAtZero: true,
      border: { display: false },
      grid: {
        color: chartGridColor.value
      },
      ticks: {
        color: chartTextColor.value,
        precision: 0,
        stepSize: 1,
        font: { size: 11 }
      }
    }
  }
}))

onMounted(() => fetchDashboard())
</script>

<style scoped>
.crm-donut-box {
  width: 176px;
  height: 176px;
}

.crm-donut-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.sentiment-stat-row {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
}

.sentiment-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.sentiment-pct-badge {
  background-color: var(--color-surface-muted);
  color: var(--color-text-muted);
  border: 1px solid var(--color-border);
  font-weight: 600;
  min-width: 46px;
}

.legend-pill {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  display: inline-block;
}

.crm-bar-wrapper {
  height: 300px;
  width: 100%;
}
</style>
