<template>
  <div class="position-relative">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold text-body-emphasis mb-1">Quản lý Sự cố</h3>
        <p class="text-body-secondary small mb-0">Ghi nhận hư hỏng, phàn nàn và theo dõi trạng thái xử lý.</p>
      </div>
      <button @click="openCreateModal" class="btn btn-danger shadow-sm fw-bold px-4" style="height: 38px;">
        <i class="fas fa-exclamation-triangle me-2"></i> BÁO CÁO SỰ CỐ
      </button>
    </div>

    <!-- Thông báo Alert -->
    <div v-if="notification.message" :class="`alert alert-${notification.type} alert-dismissible fade show shadow-sm`" role="alert">
      <i :class="notification.type === 'success' ? 'fas fa-check-circle me-2' : 'fas fa-exclamation-triangle me-2'"></i>
      {{ notification.message }}
      <button type="button" class="btn-close" @click="notification.message = ''"></button>
    </div>

    <!-- Bảng danh sách Sự cố (Kèm Bộ lọc & Tìm kiếm) -->
    <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-body-tertiary">
      <!-- HEADER: THANH LỌC, SẮP XẾP & TÌM KIẾM TRỰC QUAN -->
      <div class="card-header bg-transparent border-bottom-0 pt-4 pb-3">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <h5 class="fw-bold text-body-emphasis mb-0">
              <i class="fas fa-clipboard-list me-2 text-danger" aria-hidden="true"></i>Danh sách Sự cố
            </h5>
            <span class="badge bg-danger-subtle text-danger border border-danger-subtle rounded-pill px-3 py-1 fw-semibold">
              Hiển thị {{ filteredAndSortedIncidents.length }} / {{ incidents.length }} sự cố
            </span>
          </div>
          <button v-if="searchQuery || filterStatus !== 'ALL' || filterResponsible !== 'ALL' || sortOption !== 'NEWEST'" @click="resetFilters" class="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-semibold" type="button">
            <i class="fas fa-rotate-left me-1" aria-hidden="true"></i>Đặt lại
          </button>
        </div>

        <div class="d-flex align-items-center gap-2 flex-wrap">
          <div class="input-group input-group-sm shadow-sm" style="width: 280px;">
            <span class="input-group-text bg-body border-secondary-subtle text-secondary">
              <i class="fas fa-search" aria-hidden="true"></i>
            </span>
            <input type="text" v-model="searchQuery" class="form-control bg-body border-secondary-subtle border-start-0 ps-0 shadow-none text-body-emphasis" placeholder="Tìm tên sự cố, mô tả, phòng...">
          </div>

          <select v-model="filterStatus" class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm" style="min-width: 155px;" aria-label="Lọc trạng thái sự cố">
            <option value="ALL">Mọi trạng thái</option>
            <option value="PENDING">Chờ xử lý</option>
            <option value="PROCESSING">Đang xử lý</option>
            <option value="RESOLVED">Đã xử lý</option>
          </select>

          <select v-model="filterResponsible" class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm" style="min-width: 165px;" aria-label="Lọc bên chịu trách nhiệm">
            <option value="ALL">Mọi trách nhiệm</option>
            <option value="CUSTOMER">Khách hàng (Phạt)</option>
            <option value="HOTEL">Khách sạn (Đền bù)</option>
            <option value="NONE">Khách quan</option>
          </select>

          <select v-model="sortOption" class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm" style="min-width: 175px;" aria-label="Sắp xếp sự cố">
            <option value="NEWEST">Thời gian: Mới nhất</option>
            <option value="OLDEST">Thời gian: Cũ nhất</option>
            <option value="MONEY_DESC">Số tiền: Cao → Thấp</option>
          </select>
        </div>
      </div>

      <!-- BODY: BẢNG DỮ LIỆU -->
      <div class="card-body p-0 mt-2">
        <div class="table-responsive">
          <table class="table align-middle mb-0 custom-table">
            <thead class="table-light text-body-secondary" style="font-size: 0.75rem;">
              <tr>
                <th class="px-4 py-3 fw-bold border-0 text-uppercase">Sự cố</th>
                <th class="py-3 fw-bold border-0 text-uppercase">Phòng</th>
                <th class="py-3 fw-bold border-0 text-uppercase">Thời gian</th>
                <th class="py-3 fw-bold border-0 text-uppercase text-center">Trách nhiệm</th>
                <th class="py-3 fw-bold border-0 text-uppercase text-end">Phạt / Bồi thường</th>
                <th class="py-3 fw-bold border-0 text-uppercase text-center">Trạng thái</th>
                <th class="py-3 fw-bold border-0 text-end px-4"></th>
              </tr>
            </thead>
            <tbody class="bg-body border-top-0">
              <tr v-if="isLoading">
                <td colspan="7" class="text-center py-5 text-body-secondary">
                  <div class="spinner-border text-danger spinner-border-sm me-2" role="status"></div> Đang tải...
                </td>
              </tr>
              <tr v-else-if="filteredAndSortedIncidents.length === 0">
                <td colspan="7" class="text-center py-5 text-body-secondary">
                  <i class="fas fa-search-minus fs-2 mb-3 opacity-50"></i>
                  <p class="mb-0">Không tìm thấy sự cố phù hợp.</p>
                </td>
              </tr>
              <tr v-else v-for="ic in filteredAndSortedIncidents" :key="ic.id" class="table-row-hover border-bottom border-secondary-subtle">
                <td class="px-4">
                  <span class="fw-bold text-body-emphasis d-block">{{ ic.name }}</span>
                  <span class="text-body-secondary small text-truncate d-block" style="max-width: 200px;" :title="ic.description">{{ ic.description || 'Không có mô tả' }}</span>
                </td>
                <td class="fw-semibold text-primary">{{ ic.roomName || 'N/A' }}</td>
                <td class="text-body-secondary small fw-semibold">{{ formatDate(ic.occurTime) }}</td>
                <td class="text-center">
                  <span class="badge rounded-pill fw-bold" :class="getResponsibleBadgeClass(ic.responsible)">
                    {{ getResponsibleText(ic.responsible) }}
                  </span>
                </td>
                <td class="text-end fw-bold">
                  <span v-if="ic.money > 0 && ic.responsible === 'CUSTOMER'" class="text-danger">+{{ formatPrice(ic.money) }}</span>
                  <span v-else-if="ic.money > 0 && ic.responsible === 'HOTEL'" class="text-success">-{{ formatPrice(ic.money) }}</span>
                  <span v-else class="text-muted">-</span>
                </td>
                <td class="text-center">
                  <span class="badge rounded-pill fw-bold" :class="getStatusBadgeClass(ic.status)">
                    {{ ic.status === 'RESOLVED' ? 'ĐÃ XỬ LÝ' : (ic.status === 'PROCESSING' ? 'ĐANG XỬ LÝ' : 'CHỜ XỬ LÝ') }}
                  </span>
                </td>
                <td class="text-end px-4">
                  <div class="dropdown">
                    <button class="btn btn-link text-body-secondary p-0 shadow-none fs-5" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                      <i class="fas fa-list"></i>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end shadow-sm border-secondary-subtle rounded-3">
                      <li v-if="ic.status !== 'RESOLVED'">
                        <button class="dropdown-item fw-semibold text-primary py-2" @click="openEditModal(ic)">
                          <i class="fas fa-edit me-2"></i> Cập nhật tiến độ
                        </button>
                      </li>
                      <li v-else>
                        <button class="dropdown-item fw-semibold text-secondary py-2" disabled>
                          <i class="fas fa-lock me-2"></i> Phiếu đã đóng
                        </button>
                      </li>
                    </ul>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- MODAL THÊM/SỬA SỰ CỐ -->
    <div v-if="showModal" class="modal fade show" tabindex="-1" style="display: block; background: rgba(0,0,0,0.5); z-index: 1050;">
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content border-0 shadow-lg rounded-4 bg-body-tertiary">
          <div class="modal-header bg-danger text-white">
            <h5 class="modal-title fw-bold">
              <i :class="isEditMode ? 'fas fa-edit' : 'fas fa-exclamation-circle'" class="me-2"></i>
              {{ isEditMode ? 'Cập nhật Sự cố' : 'Ghi nhận Sự cố mới' }}
            </h5>
            <button type="button" class="btn-close btn-close-white" @click="closeModal"></button>
          </div>
          <form @submit.prevent="submitForm">
            <div class="modal-body p-4" style="max-height: 75vh; overflow-y: auto;">
              <div class="row g-3">
                <div class="col-md-7">
                  <label class="form-label fw-semibold text-body-secondary small">Tên sự cố <span class="text-danger">*</span></label>
                  <input v-model="form.name" type="text" class="form-control bg-body text-body-emphasis" required placeholder="VD: Hỏng tivi, Rách ga giường...">
                </div>
                <div class="col-md-5">
                  <label class="form-label fw-semibold text-body-secondary small">Phòng đang lưu trú <span class="text-danger">*</span></label>
                  <select v-model="form.rentalDetailId"
                          class="form-select bg-body text-body-emphasis"
                          :disabled="isEditMode"
                          required>
                    <option value="" disabled>-- Chọn phòng đang ở --</option>
                    <option v-if="isEditMode && selectedRentalInfo && !activeRentals.some(r => r.id === form.rentalDetailId)"
                            :value="form.rentalDetailId">
                      Phòng {{ selectedRentalInfo.roomName }} (#{{ selectedRentalInfo.rentalId }})
                    </option>
                    <option v-for="rt in activeRentals" :key="rt.id" :value="rt.id">
                      P.{{ rt.roomName }} - {{ rt.customerName }} (#{{ rt.rentalId }})
                    </option>
                  </select>
                  <small v-if="!isEditMode && activeRentals.length === 0" class="text-danger" style="font-size: 0.75rem;">
                    Hiện không có phòng nào đang lưu trú chưa tất toán.
                  </small>
                </div>

                <!-- Khung tự động fill thông tin đơn thuê -->
                <div v-if="selectedRentalInfo" class="col-md-12">
                  <div class="p-3 rounded-3 bg-body border border-primary-subtle small">
                    <div class="fw-bold text-primary mb-2">
                      <i class="fas fa-info-circle me-1"></i>Thông tin đơn thuê đã chọn (Tự động điền)
                    </div>
                    <div class="row g-2">
                      <div class="col-md-3">
                        <span class="text-body-secondary d-block">Mã đơn thuê</span>
                        <strong class="text-body-emphasis">#{{ selectedRentalInfo.rentalId || 'N/A' }}</strong>
                      </div>
                      <div class="col-md-3">
                        <span class="text-body-secondary d-block">Phòng</span>
                        <strong class="text-primary">Phòng {{ selectedRentalInfo.roomName || 'N/A' }}</strong>
                      </div>
                      <div class="col-md-3">
                        <span class="text-body-secondary d-block">Khách hàng</span>
                        <strong class="text-body-emphasis">{{ selectedRentalInfo.customerName || 'N/A' }}</strong>
                        <span v-if="selectedRentalInfo.phoneNumber" class="text-body-secondary d-block">{{ selectedRentalInfo.phoneNumber }}</span>
                      </div>
                      <div class="col-md-3">
                        <span class="text-body-secondary d-block">Giờ nhận phòng</span>
                        <strong class="text-success">{{ formatDate(selectedRentalInfo.checkinDate) || 'N/A' }}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="col-md-4">
                  <label class="form-label fw-semibold text-body-secondary small">Thời gian phát hiện <span class="text-danger">*</span></label>
                  <input v-model="form.occurTime" type="datetime-local" class="form-control bg-body text-body-emphasis" required>
                </div>
                <div class="col-md-4">
                  <label class="form-label fw-semibold text-body-secondary small">Bên chịu trách nhiệm</label>
                  <select v-model="form.responsible" class="form-select bg-body text-body-emphasis">
                    <option value="HOTEL">Khách sạn (Bồi thường / Giảm trừ)</option>
                    <option value="CUSTOMER">Khách hàng (Thu tiền phạt)</option>
                    <option value="NONE">Khách quan / Không tính tiền</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label fw-semibold text-body-secondary small">Trạng thái xử lý <span class="text-danger">*</span></label>
                  <select v-model="form.status" class="form-select fw-bold bg-body" :class="getStatusTextClass(form.status)" required>
                    <option value="PENDING">Chờ xử lý</option>
                    <option value="PROCESSING">Đang xử lý (Sửa chữa)</option>
                    <option value="RESOLVED">Đã giải quyết xong</option>
                  </select>
                </div>

                <div class="col-md-12">
                  <label class="form-label fw-semibold text-body-secondary small">Mô tả chi tiết</label>
                  <textarea v-model="form.description" class="form-control bg-body text-body-emphasis" rows="2" placeholder="Tình trạng cụ thể..."></textarea>
                </div>

                <!-- Khu vực đền bù / giảm trừ & Hướng giải quyết -->
                <div class="col-md-12 mt-3 p-3 bg-body border border-secondary-subtle rounded-3">
                  <h6 class="fw-bold text-body-emphasis mb-3"><i class="fas fa-gavel me-2 text-warning"></i>Phương án giải quyết</h6>
                  <div class="row g-3">
                    <div class="col-md-4">
                      <label class="form-label fw-semibold small"
                             :class="form.responsible === 'CUSTOMER' ? 'text-danger' : (form.responsible === 'HOTEL' ? 'text-success' : 'text-secondary')">
                        {{ form.responsible === 'CUSTOMER' ? 'Tiền phạt khách (+ VNĐ)' : (form.responsible === 'HOTEL' ? 'Bồi thường / Giảm trừ (- VNĐ)' : 'Số tiền (Không áp dụng)') }}
                      </label>
                      <input v-model="form.money" type="number" min="0"
                             class="form-control fw-bold bg-body text-body-emphasis"
                             :class="form.responsible === 'CUSTOMER' ? 'border-danger' : (form.responsible === 'HOTEL' ? 'border-success' : '')"
                             :disabled="form.responsible === 'NONE'" placeholder="0">
                      <small class="text-body-secondary" style="font-size: 0.75rem;">
                        <span v-if="form.responsible === 'CUSTOMER'">Cộng (+) vào hóa đơn trả phòng.</span>
                        <span v-else-if="form.responsible === 'HOTEL'">Trừ (-) trực tiếp vào hóa đơn khách.</span>
                        <span v-else>Sự cố khách quan không phát sinh tiền.</span>
                      </small>
                    </div>
                    <div class="col-md-8">
                      <label class="form-label fw-semibold text-body-secondary small">Cách xử lý (Ghi chú)</label>
                      <input v-model="form.handle" type="text" class="form-control bg-body text-body-emphasis" placeholder="VD: Thay mới, Giảm trừ tiền phòng, Đổi phòng cho khách...">
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer bg-body border-0 rounded-bottom-4">
              <button type="button" class="btn btn-secondary fw-semibold" @click="closeModal">Hủy bỏ</button>
              <button type="submit" class="btn btn-danger fw-bold" :disabled="isProcessing">
                <span v-if="isProcessing" class="spinner-border spinner-border-sm me-1"></span>
                {{ isEditMode ? 'Lưu thay đổi' : 'Ghi nhận Sự cố' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../../../utils/axios'

const incidents = ref([])
const activeRentals = ref([])
const isLoading = ref(true)
const isProcessing = ref(false)
const showModal = ref(false)
const isEditMode = ref(false)
const editingIncidentMeta = ref(null)
const notification = ref({ type: '', message: '' })

const searchQuery = ref('')
const filterStatus = ref('ALL')
const filterResponsible = ref('ALL')
const sortOption = ref('NEWEST')

const resetFilters = () => {
  searchQuery.value = ''
  filterStatus.value = 'ALL'
  filterResponsible.value = 'ALL'
  sortOption.value = 'NEWEST'
}

const filteredAndSortedIncidents = computed(() => {
  let result = incidents.value

  if (filterStatus.value !== 'ALL') {
    result = result.filter(ic => ic.status === filterStatus.value)
  }

  if (filterResponsible.value !== 'ALL') {
    result = result.filter(ic => ic.responsible === filterResponsible.value)
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim()
    result = result.filter(ic =>
      ic.name?.toLowerCase().includes(q) ||
      ic.description?.toLowerCase().includes(q) ||
      ic.roomName?.toString().toLowerCase().includes(q)
    )
  }

  if (sortOption.value === 'NEWEST') {
    result = result.slice().sort((a, b) => new Date(b.occurTime) - new Date(a.occurTime))
  } else if (sortOption.value === 'OLDEST') {
    result = result.slice().sort((a, b) => new Date(a.occurTime) - new Date(b.occurTime))
  } else if (sortOption.value === 'MONEY_DESC') {
    result = result.slice().sort((a, b) => (b.money || 0) - (a.money || 0))
  }

  return result
})

const form = ref({
  id: '', name: '', rentalDetailId: '', occurTime: '',
  responsible: 'HOTEL', status: 'PENDING', description: '', money: 0, handle: ''
})

const selectedRentalInfo = computed(() => {
  if (!form.value.rentalDetailId) return null
  const found = activeRentals.value.find(rt => rt.id === form.value.rentalDetailId)
  if (found) return found
  if (isEditMode.value && editingIncidentMeta.value) return editingIncidentMeta.value
  return null
})

const formatPrice = (price) => new Intl.NumberFormat('vi-VN').format(price)
const formatDate = (dateString) => {
  if (!dateString) return ''
  const d = new Date(dateString)
  return d.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const getStatusBadgeClass = (status) => {
  if (status === 'RESOLVED') return 'bg-success-subtle text-success border border-success-subtle'
  if (status === 'PROCESSING') return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'
  return 'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle'
}

const getStatusTextClass = (status) => {
  if (status === 'RESOLVED') return 'text-success'
  if (status === 'PROCESSING') return 'text-warning-emphasis'
  return 'text-body-emphasis'
}

const getResponsibleBadgeClass = (responsible) => {
  if (responsible === 'CUSTOMER') return 'bg-danger-subtle text-danger'
  if (responsible === 'HOTEL') return 'bg-primary-subtle text-primary'
  return 'bg-secondary-subtle text-secondary'
}

const getResponsibleText = (responsible) => {
  if (responsible === 'CUSTOMER') return 'Khách hàng'
  if (responsible === 'HOTEL') return 'Khách sạn'
  return 'Khách quan'
}

const showNotification = (type, message) => {
  notification.value = { type, message }
  setTimeout(() => notification.value.message = '', 5000)
}

const fetchData = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/manager/operation/incidents')
    incidents.value = res.data.incidents || []
    activeRentals.value = res.data.activeRentals || []
  } catch (error) {
    showNotification('danger', 'Không thể tải danh sách sự cố.')
  } finally {
    isLoading.value = false
  }
}

const openCreateModal = () => {
  isEditMode.value = false
  editingIncidentMeta.value = null
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())

  form.value = {
    id: '', name: '', rentalDetailId: '',
    occurTime: now.toISOString().slice(0, 16),
    responsible: 'HOTEL', status: 'PENDING', description: '', money: 0, handle: ''
  }
  showModal.value = true
}

const openEditModal = (ic) => {
  isEditMode.value = true
  editingIncidentMeta.value = {
    roomName: ic.roomName,
    rentalId: ic.rentalId,
    customerName: ic.customerName,
    phoneNumber: ic.phoneNumber,
    checkinDate: ic.checkinDate
  }
  const resp = ['CUSTOMER', 'HOTEL', 'NONE'].includes(ic.responsible) ? ic.responsible : 'NONE'
  form.value = { ...ic, responsible: resp, rentalDetailId: ic.rentalDetailId || '' }
  if (form.value.occurTime) {
    form.value.occurTime = form.value.occurTime.slice(0, 16)
  }
  showModal.value = true
}

const closeModal = () => showModal.value = false

const submitForm = async () => {
  isProcessing.value = true
  try {
    if (form.value.responsible === 'NONE') form.value.money = 0
    await api.post('/api/manager/operation/incidents', form.value)
    showNotification('success', isEditMode.value ? 'Cập nhật thành công!' : 'Đã ghi nhận sự cố!')
    closeModal()
    fetchData()
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Có lỗi xảy ra khi lưu.')
  } finally {
    isProcessing.value = false
  }
}

onMounted(() => fetchData())
</script>

<style scoped>
.custom-table th {
  background-color: transparent !important;
  font-weight: 700;
  color: var(--bs-secondary);
}

.table-row-hover:hover {
  background-color: var(--bs-secondary-bg) !important;
  transition: background-color 0.2s;
}

.dropdown-item:active {
  background-color: var(--bs-secondary-bg);
  color: inherit;
}

.modal-body::-webkit-scrollbar { width: 6px; }
.modal-body::-webkit-scrollbar-thumb { background-color: var(--bs-secondary-bg); border-radius: 4px; }
</style>