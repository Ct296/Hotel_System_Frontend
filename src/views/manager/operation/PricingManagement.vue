<template>
  <div class="position-relative">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold text-body-emphasis mb-1">Quản lý Chiến lược Giá</h3>
        <p class="text-body-secondary small mb-0">Thiết lập các chương trình Giảm giá/Phụ thu và thời gian áp dụng.</p>
      </div>
    </div>

    <!-- Thông báo Alert -->
    <div v-if="notification.message" :class="`alert alert-${notification.type} alert-dismissible fade show shadow-sm`" role="alert">
      <i :class="notification.type === 'success' ? 'fas fa-check-circle me-2' : 'fas fa-exclamation-triangle me-2'"></i>
      {{ notification.message }}
      <button type="button" class="btn-close" @click="notification.message = ''"></button>
    </div>

    <!-- Bảng Tabs điều khiển bằng Vue State -->
    <ul class="nav nav-pills mb-4 gap-2 flex-nowrap overflow-x-auto" role="tablist">
      <li class="nav-item" role="presentation">
        <button class="nav-link fw-bold px-4 rounded-pill text-nowrap d-inline-flex align-items-center gap-2" :class="{ active: activeMainTab === 'events' }" type="button" role="tab" @click="activeMainTab = 'events'">
          <span><i class="fas fa-tags me-2" aria-hidden="true"></i>1. Sự kiện / Chương trình</span>
          <span class="badge rounded-pill" :class="activeMainTab === 'events' ? 'bg-white text-primary' : 'bg-primary-subtle text-primary'">
            {{ priceRates.length }}
          </span>
        </button>
      </li>
      <li class="nav-item" role="presentation">
        <button class="nav-link fw-bold px-4 rounded-pill text-nowrap d-inline-flex align-items-center gap-2" :class="{ active: activeMainTab === 'periods' }" type="button" role="tab" @click="activeMainTab = 'periods'">
          <span><i class="fas fa-calendar-alt me-2" aria-hidden="true"></i>2. Kỳ áp dụng</span>
          <span class="badge rounded-pill" :class="activeMainTab === 'periods' ? 'bg-white text-primary' : 'bg-primary-subtle text-primary'">
            {{ appliedPeriods.length }}
          </span>
        </button>
      </li>
    </ul>

    <div class="tab-content">
      
      <!-- TAB 1: SỰ KIỆN / CHƯƠNG TRÌNH -->
      <div v-if="activeMainTab === 'events'" role="tabpanel">
        <div class="row g-4">
          <!-- Form tạo sự kiện -->
          <div class="col-lg-4">
            <div class="card border-0 shadow-sm rounded-4 bg-body-tertiary">
              <div class="card-header bg-transparent border-bottom-0 pt-4 pb-0 d-flex justify-content-between align-items-center">
                <h5 class="fw-bold text-primary mb-0">
                  <i :class="isEditModePR ? 'fas fa-edit' : 'fas fa-plus-circle'" class="me-2"></i>
                  {{ isEditModePR ? 'Cập nhật Chương trình' : 'Tạo Chương trình mới' }}
                </h5>
                <button v-if="isEditModePR" @click="cancelEditPR" class="btn btn-sm btn-outline-secondary rounded-circle" title="Hủy sửa"><i class="fas fa-times"></i></button>
              </div>
              <div class="card-body p-4">
                <form @submit.prevent="submitPriceRate">
                  <div class="mb-3">
                    <label class="form-label fw-semibold text-body-secondary">Tên / Chiến dịch <span class="text-danger">*</span></label>
                    <input v-model="prForm.eventName" type="text" class="form-control bg-body" required placeholder="VD: Lễ 30/4, Flash Sale...">
                  </div>
                  <div class="mb-3">
                    <label class="form-label fw-semibold text-body-secondary">Hình thức <span class="text-danger">*</span></label>
                    <select v-model="prForm.type" class="form-select bg-body border-primary text-primary fw-bold" required>
                      <option value="DISCOUNT">Giảm giá (Khuyến mãi)</option>
                      <option value="SURCHARGE">Tăng giá (Phụ thu)</option>
                    </select>
                  </div>
                  <div class="mb-4">
                    <label class="form-label fw-semibold text-body-secondary">Mức điều chỉnh (%) <span class="text-danger">*</span></label>
                    <div class="input-group">
                      <input v-model="prForm.amount" type="number" min="0" max="100" step="0.1" class="form-control bg-body fw-bold text-end" required placeholder="VD: 15">
                      <span class="input-group-text bg-body-secondary fw-bold">%</span>
                    </div>
                    <small class="text-body-secondary" v-if="prForm.type === 'DISCOUNT'">Hệ thống sẽ giảm <b>{{ prForm.amount }}%</b> so với giá gốc.</small>
                    <small class="text-body-secondary" v-else>Hệ thống sẽ tăng <b>{{ prForm.amount }}%</b> so với giá gốc.</small>
                  </div>
                  <button type="submit" class="btn w-100 fw-bold rounded-3 shadow-sm" :class="isEditModePR ? 'btn-primary' : 'btn-success'" :disabled="isProcessing">
                    <span v-if="isProcessing" class="spinner-border spinner-border-sm me-1"></span> 
                    <i v-else :class="isEditModePR ? 'fas fa-save me-1' : 'fas fa-check me-1'"></i> 
                    {{ isEditModePR ? 'Lưu Thay Đổi' : 'Xác nhận Tạo' }}
                  </button>
                </form>
              </div>
            </div>
          </div>

          <!-- Bảng danh sách sự kiện -->
          <div class="col-lg-8">
            <div class="card border-0 shadow-sm rounded-4 h-100 bg-body-tertiary">
              <div class="card-header bg-transparent border-bottom-0 pt-4 pb-2 d-flex justify-content-between align-items-center flex-wrap gap-2">
                <span class="fw-bold text-body-emphasis">Danh sách Chương trình ({{ filteredPriceRates.length }})</span>
                <div class="d-flex align-items-center gap-2 flex-wrap">
                  <select v-model="prTypeFilter" class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm" style="min-width: 155px;" aria-label="Lọc loại chương trình">
                    <option value="ALL">Mọi hình thức</option>
                    <option value="DISCOUNT">Giảm giá (-%)</option>
                    <option value="SURCHARGE">Phụ thu (+%)</option>
                  </select>
                  <div class="input-group input-group-sm shadow-sm" style="width: 220px;">
                    <span class="input-group-text bg-body border-secondary-subtle"><i class="fas fa-search text-body-secondary" aria-hidden="true"></i></span>
                    <input type="text" v-model="prSearchQuery" class="form-control bg-body text-body-emphasis border-secondary-subtle" placeholder="Tìm tên chiến dịch...">
                  </div>
                </div>
              </div>
              <div class="card-body p-0 mt-2">
                <div class="table-responsive">
                  <table class="table table-hover align-middle mb-0">
                    <thead class="table-secondary">
                      <tr>
                        <th class="px-4 py-3">Tên chiến dịch</th>
                        <th class="py-3 text-center">Phân loại</th>
                        <th class="py-3 text-end">Mức điều chỉnh</th>
                        <th class="py-3 text-end px-4">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-if="filteredPriceRates.length === 0"><td colspan="4" class="text-center py-4 text-body-secondary">Không có chương trình phù hợp.</td></tr>
                      <tr v-else v-for="pr in filteredPriceRates" :key="pr.id" :class="{'table-active': prForm.priceRateId === pr.id}">
                        <td class="px-4 fw-bold text-body-emphasis">{{ pr.eventName }}</td>
                        <td class="text-center">
                          <span v-if="pr.surchargeAmount < 0" class="badge rounded-pill bg-success-subtle text-success border border-success-subtle">Khuyến mãi</span>
                          <span v-else-if="pr.surchargeAmount > 0" class="badge rounded-pill bg-warning-subtle text-warning-emphasis border border-warning-subtle">Phụ thu</span>
                          <span v-else class="badge rounded-pill bg-secondary-subtle text-secondary-emphasis">Tiêu chuẩn</span>
                        </td>
                        <td class="text-end fw-bold" :class="pr.surchargeAmount < 0 ? 'text-success' : (pr.surchargeAmount > 0 ? 'text-danger' : 'text-body-secondary')">
                          {{ pr.surchargeAmount < 0 ? `-${Math.abs(pr.surchargeAmount)}%` : (pr.surchargeAmount > 0 ? `+${Math.abs(pr.surchargeAmount)}%` : '0%') }}
                        </td>
                        <td class="text-end px-4">
                          <template v-if="canEditOrDeletePR(pr.id)">
                            <div class="dropdown">
                              <button class="btn btn-sm btn-link text-body-secondary p-1" type="button" data-bs-toggle="dropdown" data-bs-popper-config='{"strategy":"fixed"}' aria-expanded="false">
                                <i class="fas fa-bars fs-6"></i>
                              </button>
                              <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0">
                                <li>
                                  <button class="dropdown-item text-primary fw-medium py-2" @click="editPriceRate(pr)">
                                    <i class="fas fa-edit me-2"></i>Chỉnh sửa
                                  </button>
                                </li>
                                <li>
                                  <button class="dropdown-item text-danger fw-medium py-2" @click="deletePriceRate(pr.id)">
                                    <i class="fas fa-trash me-2"></i>Xóa chương trình
                                  </button>
                                </li>
                              </ul>
                            </div>
                          </template>
                          <template v-else>
                            <span class="badge bg-secondary" title="Sự kiện đã kết thúc, không thể thay đổi lịch sử">Đã khóa</span>
                          </template>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: KỲ ÁP DỤNG -->
      <div v-if="activeMainTab === 'periods'" role="tabpanel">
        <div class="row g-4">
          <!-- Form tạo kỳ áp dụng -->
          <div class="col-lg-4">
            <div class="card border-0 shadow-sm rounded-4 bg-body-tertiary">
              <div class="card-header bg-transparent border-bottom-0 pt-4 pb-0 d-flex justify-content-between align-items-center">
                <h5 class="fw-bold mb-0" :class="isEditModeAP ? 'text-primary' : 'text-success'">
                  <i :class="isEditModeAP ? 'fas fa-edit' : 'fas fa-clock'" class="me-2"></i> 
                  {{ isEditModeAP ? 'Cập nhật Áp dụng' : 'Áp dụng Chương trình' }}
                </h5>
                <button v-if="isEditModeAP" @click="cancelEditAP" class="btn btn-sm btn-outline-secondary rounded-circle" title="Hủy sửa"><i class="fas fa-times"></i></button>
              </div>
              <div class="card-body p-4">
                <form @submit.prevent="submitAppliedPeriod">
                  <div class="mb-3">
                    <label class="form-label fw-semibold text-body-secondary">Chương trình <span class="text-danger">*</span></label>
                    <select v-model="apForm.priceRateId" class="form-select bg-body" required>
                      <option value="" disabled>-- Chọn chương trình --</option>
                      <option v-for="pr in priceRates" :key="pr.id" :value="pr.id">{{ pr.eventName }} ({{ pr.surchargeAmount < 0 ? 'Giảm' : 'Tăng' }} {{ Math.abs(pr.surchargeAmount) }}%)</option>
                    </select>
                  </div>
                  <div class="mb-3">
                    <label class="form-label fw-semibold text-body-secondary">Áp dụng cho Hạng phòng <span class="text-danger">*</span></label>
                    <select v-model="apForm.roomTypeId" class="form-select bg-body" required>
                      <option value="" disabled>-- Chọn hạng phòng --</option>
                      <option v-for="rt in roomTypes" :key="rt.id" :value="rt.id">{{ rt.name }} (Giá gốc: {{ formatPrice(rt.basePrice) }})</option>
                    </select>
                  </div>
                  <div class="mb-3">
                    <label class="form-label fw-semibold text-body-secondary">Bắt đầu từ <span class="text-danger">*</span></label>
                    <input v-model="apForm.startDate" type="datetime-local" class="form-control bg-body" required>
                  </div>
                  <div class="mb-4">
                    <label class="form-label fw-semibold text-body-secondary">Kết thúc vào <span class="text-danger">*</span></label>
                    <input v-model="apForm.endDate" type="datetime-local" class="form-control bg-body" required>
                  </div>
                  <button type="submit" class="btn w-100 fw-bold rounded-3 shadow-sm" :class="isEditModeAP ? 'btn-primary' : 'btn-success'" :disabled="isProcessing">
                    <span v-if="isProcessing" class="spinner-border spinner-border-sm me-1"></span> 
                    {{ isEditModeAP ? 'Lưu Thay Đổi' : 'Kích hoạt' }}
                  </button>
                </form>
              </div>
            </div>
          </div>

          <!-- Bảng danh sách kỳ áp dụng -->
          <div class="col-lg-8">
            <div class="card border-0 shadow-sm rounded-4 h-100 bg-body-tertiary">
              <div class="card-header bg-transparent border-bottom-0 pt-4 pb-2 d-flex justify-content-between align-items-center flex-wrap gap-3">
                <!-- NAV NGANG NHỎ KÈM BỘ ĐẾM SỐ LƯỢNG NHANH -->
                <ul class="nav nav-pills custom-nav-pills small gap-1" id="period-filter-tabs">
                  <li class="nav-item">
                    <button class="nav-link rounded-pill py-1 px-3 fw-bold d-inline-flex align-items-center gap-2" :class="{ 'active': periodFilter === 'ACTIVE' }" type="button" @click="periodFilter = 'ACTIVE'">
                      <span>Đang áp dụng</span>
                      <span class="badge rounded-pill" :class="periodFilter === 'ACTIVE' ? 'bg-white text-primary' : 'bg-success-subtle text-success'">
                        {{ periodCounts.active }}
                      </span>
                    </button>
                  </li>
                  <li class="nav-item">
                    <button class="nav-link rounded-pill py-1 px-3 fw-bold d-inline-flex align-items-center gap-2" :class="{ 'active': periodFilter === 'UPCOMING' }" type="button" @click="periodFilter = 'UPCOMING'">
                      <span>Sắp diễn ra</span>
                      <span class="badge rounded-pill" :class="periodFilter === 'UPCOMING' ? 'bg-white text-primary' : 'bg-info-subtle text-info-emphasis'">
                        {{ periodCounts.upcoming }}
                      </span>
                    </button>
                  </li>
                  <li class="nav-item">
                    <button class="nav-link rounded-pill py-1 px-3 fw-bold d-inline-flex align-items-center gap-2" :class="{ 'active': periodFilter === 'EXPIRED' }" type="button" @click="periodFilter = 'EXPIRED'">
                      <span>Đã kết thúc</span>
                      <span class="badge rounded-pill" :class="periodFilter === 'EXPIRED' ? 'bg-white text-primary' : 'bg-secondary-subtle text-secondary-emphasis'">
                        {{ periodCounts.expired }}
                      </span>
                    </button>
                  </li>
                </ul>
                <!-- THANH TÌM KIẾM -->
                <div class="input-group input-group-sm" style="width: 250px;">
                  <span class="input-group-text bg-body border-secondary-subtle"><i class="fas fa-search text-body-secondary"></i></span>
                  <input type="text" v-model="periodSearchQuery" class="form-control bg-body border-secondary-subtle" placeholder="Tìm tên CT hoặc Hạng phòng...">
                </div>
              </div>
              <div class="card-body p-0 mt-2">
                <div class="table-responsive">
                  <table class="table table-hover align-middle mb-0">
                    <thead class="table-secondary">
                      <tr>
                        <th class="px-4 py-3">Chương trình</th>
                        <th class="py-3">Hạng phòng</th>
                        <th class="py-3">Từ ngày</th>
                        <th class="py-3">Đến ngày</th>
                        <th class="py-3 text-end px-4">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-if="filteredAppliedPeriods.length === 0"><td colspan="5" class="text-center py-5 text-body-secondary">Không có dữ liệu phù hợp.</td></tr>
                      <tr v-else v-for="ap in filteredAppliedPeriods" :key="ap.id" :class="{'table-active': apForm.appliedPeriodId === ap.id}">
                        <td class="px-4 fw-bold text-primary">{{ ap.priceRate?.eventName }}</td>
                        <td class="fw-semibold text-body-emphasis">{{ ap.roomType?.name }}</td>
                        <td class="text-body-secondary small">{{ formatDate(ap.startDate) }}</td>
                        <td class="text-body-secondary small">{{ formatDate(ap.endDate) }}</td>
                        <td class="text-end px-4">
                          <template v-if="new Date(ap.endDate).getTime() >= new Date().getTime()">
                            <div class="dropdown">
                              <button class="btn btn-sm btn-link text-body-secondary p-1" type="button" data-bs-toggle="dropdown" data-bs-popper-config='{"strategy":"fixed"}' aria-expanded="false">
                                <i class="fas fa-bars fs-6"></i>
                              </button>
                              <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0">
                                <li>
                                  <button class="dropdown-item text-primary fw-medium py-2" @click="editAppliedPeriod(ap)">
                                    <i class="fas fa-edit me-2"></i>Chỉnh sửa
                                  </button>
                                </li>
                                <li>
                                  <button class="dropdown-item text-danger fw-medium py-2" @click="deleteAppliedPeriod(ap.id)">
                                    <i class="fas fa-trash me-2"></i>Hủy áp dụng
                                  </button>
                                </li>
                              </ul>
                            </div>
                          </template>
                          <template v-else>
                            <span class="badge bg-secondary" title="Kỳ áp dụng đã kết thúc">Đã khóa</span>
                          </template>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- HỘP THOẠI XÁC NHẬN CUSTOM (Giao diện) -->
    <div v-if="showConfirmModal" class="modal fade show" tabindex="-1" style="display: block; background: rgba(0,0,0,0.5); z-index: 1060;">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow-lg rounded-4 bg-body-tertiary">
          <div class="modal-header border-0 pb-0 justify-content-center mt-3">
            <div :class="'text-' + confirmConfig.type" style="font-size: 3rem;">
              <i :class="confirmConfig.icon"></i>
            </div>
          </div>
          <div class="modal-body text-center pt-2 pb-4 px-4">
            <h5 class="fw-bold mb-3 text-body-emphasis">{{ confirmConfig.title }}</h5>
            <p class="text-body-secondary mb-0" style="font-size: 0.95rem;">{{ confirmConfig.message }}</p>
          </div>
          <div class="modal-footer bg-body border-0 d-flex justify-content-center rounded-bottom-4 py-3 gap-2">
            <button type="button" class="btn btn-secondary px-4 fw-semibold" @click="closeConfirm">Hủy</button>
            <button type="button" class="btn px-4 fw-bold" :class="'btn-' + confirmConfig.type" @click="executeConfirm">Đồng ý</button>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../../../utils/axios'

const activeMainTab = ref('events')
const priceRates = ref([])
const appliedPeriods = ref([])
const roomTypes = ref([])
const isLoading = ref(true)
const isProcessing = ref(false)
const notification = ref({ type: '', message: '' })

// Form 1: Tạo sự kiện (Price Rate)
const isEditModePR = ref(false)
const prForm = ref({ priceRateId: '', eventName: '', type: 'DISCOUNT', amount: 0 })
const prSearchQuery = ref('')
const prTypeFilter = ref('ALL')

const filteredPriceRates = computed(() => {
  let list = [...priceRates.value]
  if (prTypeFilter.value === 'DISCOUNT') {
    list = list.filter(pr => (pr.surchargeAmount || 0) < 0)
  } else if (prTypeFilter.value === 'SURCHARGE') {
    list = list.filter(pr => (pr.surchargeAmount || 0) > 0)
  }
  const q = prSearchQuery.value.trim().toLowerCase()
  if (q) {
    list = list.filter(pr => (pr.eventName || '').toLowerCase().includes(q))
  }
  return list
})

// Form 2: Tạo kỳ áp dụng
const isEditModeAP = ref(false)
const apForm = ref({ appliedPeriodId: '', priceRateId: '', roomTypeId: '', startDate: '', endDate: '' })

// Tính năng Filter & Đếm số lượng theo từng trạng thái cho Kỳ áp dụng
const periodFilter = ref('ACTIVE') // ACTIVE, UPCOMING, EXPIRED
const periodSearchQuery = ref('')

const periodCounts = computed(() => {
  const now = new Date().getTime()
  const q = periodSearchQuery.value.toLowerCase().trim()
  let active = 0
  let upcoming = 0
  let expired = 0

  appliedPeriods.value.forEach(ap => {
    const eventName = ap.priceRate?.eventName || ''
    const roomName = ap.roomType?.name || ''
    if (q && !eventName.toLowerCase().includes(q) && !roomName.toLowerCase().includes(q)) return

    const start = new Date(ap.startDate).getTime()
    const end = new Date(ap.endDate).getTime()
    if (start <= now && end >= now) active++
    else if (start > now) upcoming++
    else if (end < now) expired++
  })

  return { active, upcoming, expired }
})

const filteredAppliedPeriods = computed(() => {
  const now = new Date().getTime()
  const q = periodSearchQuery.value.toLowerCase().trim()
  
  return appliedPeriods.value.filter(ap => {
    const eventName = ap.priceRate?.eventName || ''
    const roomName = ap.roomType?.name || ''
    const matchSearch = eventName.toLowerCase().includes(q) || roomName.toLowerCase().includes(q)
    
    if (!matchSearch) return false

    const start = new Date(ap.startDate).getTime()
    const end = new Date(ap.endDate).getTime()

    if (periodFilter.value === 'ACTIVE') {
      return start <= now && end >= now
    } else if (periodFilter.value === 'UPCOMING') {
      return start > now
    } else if (periodFilter.value === 'EXPIRED') {
      return end < now
    }
    
    return true
  })
})

// Kiểm tra xem sự kiện có thể sửa/xóa không (Nếu có áp dụng đã qua thì khóa)
const canEditOrDeletePR = (prId) => {
  const now = new Date().getTime()
  const periods = appliedPeriods.value.filter(ap => ap.priceRate?.id === prId)
  if (periods.length === 0) return true
  
  const hasExpired = periods.some(ap => new Date(ap.endDate).getTime() < now)
  return !hasExpired 
}

// Biến quản lý Custom Confirm Modal
const showConfirmModal = ref(false)
const confirmConfig = ref({ title: '', message: '', type: 'danger', icon: 'fas fa-exclamation-circle', action: null })

const showNotification = (type, message) => {
  notification.value = { type, message }
  setTimeout(() => notification.value.message = '', 5000)
}

const formatPrice = (price) => new Intl.NumberFormat('vi-VN').format(price)
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

// --- LOGIC CUSTOM CONFIRM MODAL ---
const openConfirm = (title, message, type, icon, actionCallback) => {
  confirmConfig.value = { title, message, type, icon, action: actionCallback }
  showConfirmModal.value = true
}

const closeConfirm = () => {
  showConfirmModal.value = false
  confirmConfig.value.action = null
}

const executeConfirm = () => {
  if (confirmConfig.value.action) confirmConfig.value.action()
  closeConfirm()
}

// ----------------------------------
const fetchData = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/manager/operation/dashboard')
    priceRates.value = res.data.priceRates || []
    appliedPeriods.value = res.data.appliedPeriods || []
    roomTypes.value = res.data.roomTypes || []
  } catch (error) {
    showNotification('danger', 'Không thể tải dữ liệu.')
  } finally {
    isLoading.value = false
  }
}

// --- LOGIC TAB 1: SỰ KIỆN GIÁ ---
const editPriceRate = (pr) => {
  isEditModePR.value = true
  prForm.value = {
    priceRateId: pr.id,
    eventName: pr.eventName,
    type: pr.surchargeAmount < 0 ? 'DISCOUNT' : 'SURCHARGE',
    amount: Math.abs(pr.surchargeAmount)
  }
}

const cancelEditPR = () => {
  isEditModePR.value = false
  prForm.value = { priceRateId: '', eventName: '', type: 'DISCOUNT', amount: 0 }
}

const submitPriceRate = () => {
  if (isEditModePR.value) {
    openConfirm(
      'Cảnh báo thay đổi', 
      'Chương trình này có thể đang được áp dụng. Việc thay đổi sẽ cập nhật giá mới cho các lượt book tương lai. Bạn chắc chắn?', 
      'warning', 
      'fas fa-exclamation-triangle',
      executeSubmitPriceRate
    )
  } else {
    executeSubmitPriceRate()
  }
}

const executeSubmitPriceRate = async () => {
  isProcessing.value = true
  try {
    const finalAmount = prForm.value.type === 'DISCOUNT' ? -Math.abs(prForm.value.amount) : Math.abs(prForm.value.amount)
    
    await api.post('/api/manager/operation/price-rates', {
      priceRateId: prForm.value.priceRateId,
      eventName: prForm.value.eventName,
      surchargeAmount: finalAmount
    })
    showNotification('success', isEditModePR.value ? 'Cập nhật chương trình giá thành công!' : 'Tạo chương trình giá thành công!')
    cancelEditPR()
    fetchData()
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Có lỗi xảy ra.')
  } finally {
    isProcessing.value = false
  }
}

const deletePriceRate = (id) => {
  openConfirm(
    'Xác nhận xóa', 
    'Bạn chắc chắn muốn xóa chương trình giá này? Hành động này không thể hoàn tác.', 
    'danger', 
    'fas fa-trash-alt',
    async () => {
      try {
        await api.delete(`/api/manager/operation/price-rates/${id}`)
        showNotification('success', 'Đã xóa chương trình giá thành công.')
        fetchData()
      } catch (error) {
        showNotification('danger', error.response?.data?.error || 'Không thể xóa chương trình giá này.')
      }
    }
  )
}

// --- LOGIC TAB 2: KỲ ÁP DỤNG ---
const editAppliedPeriod = (ap) => {
  isEditModeAP.value = true
  apForm.value = {
    appliedPeriodId: ap.id,
    priceRateId: ap.priceRate?.id || '',
    roomTypeId: ap.roomType?.id || '',
    startDate: ap.startDate.substring(0, 16),
    endDate: ap.endDate.substring(0, 16)
  }
}

const cancelEditAP = () => {
  isEditModeAP.value = false
  apForm.value = { appliedPeriodId: '', priceRateId: '', roomTypeId: '', startDate: '', endDate: '' }
}

const submitAppliedPeriod = async () => {
  isProcessing.value = true
  try {
    const payload = {
      appliedPeriodId: apForm.value.appliedPeriodId,
      priceRateId: apForm.value.priceRateId,
      roomTypeId: apForm.value.roomTypeId,
      startDate: apForm.value.startDate + (apForm.value.startDate.length === 16 ? ':00' : ''),
      endDate: apForm.value.endDate + (apForm.value.endDate.length === 16 ? ':00' : '')
    }
    
    await api.post('/api/manager/operation/applied-periods', payload)
    showNotification('success', isEditModeAP.value ? 'Cập nhật thành công!' : 'Đã kích hoạt áp dụng thành công!')
    cancelEditAP()
    fetchData()
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Lỗi áp dụng chương trình.')
  } finally {
    isProcessing.value = false
  }
}

const deleteAppliedPeriod = (id) => {
  openConfirm(
    'Hủy áp dụng', 
    'Hành động này sẽ mang giá phòng về mức gốc cho các lượt book trong thời gian tới. Bạn muốn tiếp tục?', 
    'danger', 
    'fas fa-calendar-times',
    async () => {
      try {
        await api.delete(`/api/manager/operation/applied-periods/${id}`)
        showNotification('success', 'Đã hủy áp dụng.')
        fetchData()
      } catch (error) {
        showNotification('danger', 'Có lỗi xảy ra khi hủy.')
      }
    }
  )
}

onMounted(() => fetchData())
</script>

<style scoped>
.nav-pills .nav-link {
  color: var(--bs-body-color);
  background-color: transparent;
  border: 1px solid transparent;
  transition: all 0.2s ease-in-out;
}
.nav-pills .nav-link.active {
  color: var(--color-on-primary);
  background-color: var(--color-primary);
  box-shadow: var(--shadow-sm);
}
.nav-pills .nav-link:hover:not(.active) {
  background-color: var(--bs-secondary-bg);
}

/* Nav ngang nhỏ tùy chỉnh */
.custom-nav-pills .nav-link {
  color: var(--bs-body-color);
  border: 1px solid var(--bs-border-color);
  background-color: var(--bs-body-bg);
  margin-right: 5px;
}
.custom-nav-pills .nav-link.active {
  color: var(--color-on-primary);
  background-color: var(--color-primary);
  border-color: var(--color-primary);
}
.custom-nav-pills .nav-link:hover:not(.active) {
  background-color: var(--bs-secondary-bg);
}

/* Dark Mode Hover Fix */
[data-bs-theme="dark"] .nav-pills .nav-link:hover:not(.active) {
  background-color: rgba(255,255,255,0.05);
}
</style>