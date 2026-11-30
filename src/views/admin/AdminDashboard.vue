<template>
  <div class="admin-dashboard pb-4">
    <div class="mb-4">
      <h1 class="h3 fw-bold text-body-emphasis mb-1">Bảng điều khiển Quản trị</h1>
      <p class="text-body-secondary small mb-0">Tổng hợp số lượng tài khoản, phân bổ vai trò và tăng trưởng khách hàng mới.</p>
    </div>

    <!-- Trạng thái Loading -->
    <div v-if="isLoading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Đang tải...</span>
      </div>
      <p class="mt-2 text-body-secondary fw-semibold small">Đang tổng hợp dữ liệu hệ thống...</p>
    </div>

    <div v-else>
      <!-- HÀNG 1: 5 Ô THỐNG KÊ (Responsive trên mọi kích thước màn hình) -->
      <div class="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-5 g-3 mb-4">
        <div class="col">
          <div class="surface-card kpi-card kpi-primary p-3 h-100 d-flex justify-content-between align-items-center">
            <div>
              <div class="text-xs fw-bold text-primary text-uppercase mb-1">Tổng tài khoản</div>
              <div class="h4 mb-0 fw-bold text-body-emphasis">{{ stats.totalAccounts }}</div>
            </div>
            <span class="kpi-icon-badge badge-primary" aria-hidden="true">
              <i class="fas fa-users"></i>
            </span>
          </div>
        </div>

        <div class="col">
          <div class="surface-card kpi-card kpi-danger p-3 h-100 d-flex justify-content-between align-items-center">
            <div>
              <div class="text-xs fw-bold text-danger text-uppercase mb-1">Admin</div>
              <div class="h4 mb-0 fw-bold text-body-emphasis">{{ stats.adminCount }}</div>
            </div>
            <span class="kpi-icon-badge badge-danger" aria-hidden="true">
              <i class="fas fa-user-shield"></i>
            </span>
          </div>
        </div>

        <div class="col">
          <div class="surface-card kpi-card kpi-warning p-3 h-100 d-flex justify-content-between align-items-center">
            <div>
              <div class="text-xs fw-bold text-warning text-uppercase mb-1">Manager</div>
              <div class="h4 mb-0 fw-bold text-body-emphasis">{{ stats.managerCount }}</div>
            </div>
            <span class="kpi-icon-badge badge-warning" aria-hidden="true">
              <i class="fas fa-user-tie"></i>
            </span>
          </div>
        </div>

        <div class="col">
          <div class="surface-card kpi-card kpi-info p-3 h-100 d-flex justify-content-between align-items-center">
            <div>
              <div class="text-xs fw-bold text-info text-uppercase mb-1">Staff</div>
              <div class="h4 mb-0 fw-bold text-body-emphasis">{{ stats.staffCount }}</div>
            </div>
            <span class="kpi-icon-badge badge-info" aria-hidden="true">
              <i class="fas fa-concierge-bell"></i>
            </span>
          </div>
        </div>

        <div class="col">
          <div class="surface-card kpi-card kpi-success p-3 h-100 d-flex justify-content-between align-items-center">
            <div>
              <div class="text-xs fw-bold text-success text-uppercase mb-1">Khách đang h.động</div>
              <div class="h4 mb-0 fw-bold text-body-emphasis">{{ stats.activeCustomerCount }}</div>
            </div>
            <span class="kpi-icon-badge badge-success" aria-hidden="true">
              <i class="fas fa-user-check"></i>
            </span>
          </div>
        </div>
      </div>

      <!-- HÀNG 2: BIỂU ĐỒ CỘT (VAI TRÒ) & TRÒN (KHÁCH HÀNG) -->
      <div class="row g-4 mb-4">
        <div class="col-12 col-lg-8">
          <div class="surface-card h-100 d-flex flex-column">
            <div class="p-3 pb-0">
              <h2 class="fs-6 fw-bold text-body-emphasis mb-0">
                <i class="fas fa-chart-bar text-primary me-2" aria-hidden="true"></i>Phân bổ Tài khoản theo Vai trò
              </h2>
            </div>
            <div class="p-3 flex-grow-1">
              <apexchart type="bar" height="310" width="100%" :options="roleBarOptions" :series="roleBarSeries"></apexchart>
            </div>
          </div>
        </div>

        <div class="col-12 col-lg-4">
          <div class="surface-card h-100 d-flex flex-column">
            <div class="p-3 pb-0">
              <h2 class="fs-6 fw-bold text-body-emphasis mb-0">
                <i class="fas fa-chart-pie text-accent me-2" aria-hidden="true"></i>Trạng thái Tài khoản Khách hàng
              </h2>
            </div>
            <div class="p-3 flex-grow-1 d-flex justify-content-center align-items-center">
              <apexchart type="pie" height="310" width="100%" :options="customerPieOptions" :series="customerPieSeries"></apexchart>
            </div>
          </div>
        </div>
      </div>

      <!-- HÀNG 3: BIỂU ĐỒ ĐƯỜNG (KHÁCH HÀNG MỚI THEO THÁNG) -->
      <div class="row">
        <div class="col-12">
          <div class="surface-card">
            <div class="p-3 pb-0">
              <h2 class="fs-6 fw-bold text-body-emphasis mb-0">
                <i class="fas fa-chart-line text-success me-2" aria-hidden="true"></i>Lượng Khách hàng đăng ký mới trong năm nay
              </h2>
            </div>
            <div class="p-3">
              <apexchart type="line" height="340" width="100%" :options="monthlyLineOptions" :series="monthlyLineSeries"></apexchart>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../../utils/axios'
import VueApexCharts from 'vue3-apexcharts'
import { useThemeStore } from '../../stores/themeStore'

const apexchart = VueApexCharts
const themeStore = useThemeStore()

const isLoading = ref(true)

const stats = ref({
  totalAccounts: 0,
  adminCount: 0,
  managerCount: 0,
  staffCount: 0,
  activeCustomerCount: 0
})

// Đồng bộ màu chữ & đường kẻ lưới với bảng màu Slate của Design System
const getChartTextColor = computed(() => (themeStore.isDarkMode ? '#cbd5e1' : '#334155'))
const getGridColor = computed(() => (themeStore.isDarkMode ? '#334155' : '#e2e8f0'))
const getPrimaryLineColor = computed(() => (themeStore.isDarkMode ? '#3b82f6' : '#1e3a8a'))

// === CẤU HÌNH BIỂU ĐỒ CỘT (VAI TRÒ) ===
const roleBarSeries = ref([{ name: 'Số lượng', data: [] }])
const roleBarOptions = computed(() => ({
  chart: {
    fontFamily: 'Inter, system-ui, sans-serif',
    background: 'transparent',
    toolbar: { show: false },
    foreColor: getChartTextColor.value
  },
  colors: ['#dc2626', '#d97706', '#0284c7', '#16a34a'],
  plotOptions: {
    bar: {
      distributed: true,
      borderRadius: 6,
      columnWidth: '48%',
      dataLabels: { position: 'top' }
    }
  },
  dataLabels: {
    enabled: true,
    offsetY: -22,
    style: { fontSize: '13px', fontWeight: 600, colors: [getChartTextColor.value] }
  },
  xaxis: {
    categories: ['Admin', 'Manager', 'Staff', 'Khách hàng'],
    axisBorder: { color: getGridColor.value },
    axisTicks: { color: getGridColor.value }
  },
  grid: { borderColor: getGridColor.value },
  legend: { show: false },
  theme: { mode: themeStore.isDarkMode ? 'dark' : 'light' }
}))

// === CẤU HÌNH BIỂU ĐỒ TRÒN (TRẠNG THÁI KHÁCH HÀNG) ===
const customerPieSeries = ref([])
const customerPieOptions = computed(() => ({
  chart: {
    fontFamily: 'Inter, system-ui, sans-serif',
    background: 'transparent',
    foreColor: getChartTextColor.value
  },
  labels: ['Đang hoạt động', 'Cấm đặt phòng', 'Bị khóa'],
  colors: ['#16a34a', '#f59e0b', '#dc2626'],
  stroke: {
    show: true,
    width: 2,
    colors: [themeStore.isDarkMode ? '#1e293b' : '#ffffff']
  },
  dataLabels: {
    enabled: true,
    formatter: function (val, opts) {
      const realNumber = opts.w.globals.seriesTotals[opts.seriesIndex]
      return realNumber + ' (' + val.toFixed(1) + '%)'
    },
    style: { fontSize: '13px', fontWeight: 600 },
    dropShadow: { enabled: false }
  },
  legend: { position: 'bottom' },
  theme: { mode: themeStore.isDarkMode ? 'dark' : 'light' }
}))

// === CẤU HÌNH BIỂU ĐỒ ĐƯỜNG (KHÁCH MỚI THEO THÁNG) ===
const monthlyLineSeries = ref([{ name: 'Khách hàng mới', data: [] }])
const monthlyLineOptions = computed(() => ({
  chart: {
    fontFamily: 'Inter, system-ui, sans-serif',
    background: 'transparent',
    toolbar: { show: false },
    foreColor: getChartTextColor.value
  },
  stroke: { curve: 'smooth', width: 3 },
  colors: [getPrimaryLineColor.value],
  markers: { size: 5, hover: { size: 7 } },
  dataLabels: {
    enabled: true,
    background: {
      borderRadius: 4,
      foreColor: themeStore.isDarkMode ? '#0f172a' : '#ffffff'
    },
    style: { fontSize: '12px', fontWeight: 600 }
  },
  xaxis: {
    categories: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'],
    axisBorder: { color: getGridColor.value },
    axisTicks: { color: getGridColor.value }
  },
  yaxis: { min: 0, forceNiceScale: true },
  grid: { borderColor: getGridColor.value },
  theme: { mode: themeStore.isDarkMode ? 'dark' : 'light' }
}))

const fetchDashboard = async () => {
  try {
    const response = await api.get('/api/admin/dashboard')
    const accounts = response.data.accounts || []

    let adminCount = 0
    let managerCount = 0
    let staffCount = 0
    let customerCount = 0
    let lockedCustomerCount = 0
    let blockedCustomerCount = 0
    const currentYear = new Date().getFullYear()
    const monthlyCustomers = Array(12).fill(0)

    accounts.forEach(acc => {
      if (acc.role === 'ADMIN') adminCount++
      else if (acc.role === 'MANAGER') managerCount++
      else if (acc.role === 'STAFF') staffCount++
      else if (acc.role === 'CUSTOMER') {
        customerCount++
        if (acc.state === 'LOCKED') lockedCustomerCount++
        else if (acc.state === 'BOOKING_BLOCKED') blockedCustomerCount++

        if (acc.createDate) {
          const date = new Date(acc.createDate)
          if (date.getFullYear() === currentYear) {
            monthlyCustomers[date.getMonth()]++
          }
        }
      }
    })

    const activeCustomerCount = customerCount - lockedCustomerCount - blockedCustomerCount

    stats.value = {
      totalAccounts: response.data.totalUsers,
      adminCount,
      managerCount,
      staffCount,
      activeCustomerCount
    }
    roleBarSeries.value[0].data = [adminCount, managerCount, staffCount, customerCount]
    customerPieSeries.value = customerCount === 0 ? [0, 0, 0] : [activeCustomerCount, blockedCustomerCount, lockedCustomerCount]
    monthlyLineSeries.value[0].data = monthlyCustomers
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => fetchDashboard())
</script>

<style scoped>
.kpi-card {
  border-left-width: 4px;
  border-left-style: solid;
}

.kpi-primary {
  border-left-color: var(--color-primary);
}
.kpi-danger {
  border-left-color: var(--color-danger);
}
.kpi-warning {
  border-left-color: var(--color-warning);
}
.kpi-info {
  border-left-color: var(--color-info);
}
.kpi-success {
  border-left-color: var(--color-success);
}

.kpi-icon-badge {
  width: 42px;
  height: 42px;
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.05rem;
  flex-shrink: 0;
}

.badge-primary {
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
}
.badge-danger {
  background-color: rgba(220, 38, 38, 0.12);
  color: var(--color-danger-text);
}
.badge-warning {
  background-color: var(--color-accent-subtle);
  color: var(--color-warning-text);
}
.badge-info {
  background-color: rgba(2, 132, 199, 0.12);
  color: var(--color-info-text);
}
.badge-success {
  background-color: rgba(21, 128, 61, 0.12);
  color: var(--color-success-text);
}
</style>
