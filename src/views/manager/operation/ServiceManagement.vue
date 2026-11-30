<template>
  <div class="position-relative">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold text-body-emphasis mb-1">Quản lý Dịch vụ</h3>
        <p class="text-body-secondary small mb-0">Thiết lập danh sách và theo dõi lịch sử sử dụng dịch vụ của khách hàng.</p>
      </div>
      <!-- Nút Thêm Dịch vụ chỉ hiện ở Tab Cấu hình -->
      <button v-if="activeTab === 'services'" @click="openCreateModal" class="btn btn-primary fw-bold px-4 shadow-sm" style="min-height: 40px;">
        <i class="fas fa-plus me-2" aria-hidden="true"></i>THÊM DỊCH VỤ
      </button>
    </div>

    <!-- Thông báo Alert -->
    <div v-if="notification.message" :class="`alert alert-${notification.type} alert-dismissible fade show shadow-sm`" role="alert">
      <i :class="notification.type === 'success' ? 'fas fa-check-circle me-2' : 'fas fa-exclamation-triangle me-2'"></i>
      {{ notification.message }}
      <button type="button" class="btn-close" @click="notification.message = ''"></button>
    </div>

    <!-- Thanh Điều Hướng Ngang (Nav Pills) -->
    <ul class="nav nav-pills mb-4 gap-2" role="tablist">
      <li class="nav-item">
        <button class="nav-link fw-bold px-4 rounded-pill" :class="{ active: activeTab === 'services' }" @click="activeTab = 'services'">
          <i class="fas fa-concierge-bell me-2"></i>Cấu hình Danh sách
        </button>
      </li>
      <li class="nav-item">
        <button class="nav-link fw-bold px-4 rounded-pill" :class="{ active: activeTab === 'history' }" @click="activeTab = 'history'">
          <i class="fas fa-history me-2"></i>Lịch sử Sử dụng
        </button>
      </li>
    </ul>

    <div class="tab-content">
      <!-- TAB 1: CẤU HÌNH DANH SÁCH DỊCH VỤ -->
      <div v-if="activeTab === 'services'" class="card border-0 shadow-sm rounded-4 overflow-hidden bg-body-tertiary">
        <div class="card-header bg-transparent border-bottom-0 pt-4 pb-3">
          <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <h5 class="fw-bold text-body-emphasis mb-0">
                <i class="fas fa-concierge-bell me-2 text-primary" aria-hidden="true"></i>Danh sách Dịch vụ
              </h5>
              <span class="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-3 py-1 fw-semibold">
                Hiển thị {{ filteredAndSortedServices.length }} / {{ services.length }} dịch vụ
              </span>
            </div>
            <button v-if="searchQuery || filterStatus !== 'ALL' || sortOption !== 'NEWEST'" @click="resetFilters" class="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-semibold" type="button">
              <i class="fas fa-rotate-left me-1" aria-hidden="true"></i>Đặt lại
            </button>
          </div>

          <div class="d-flex align-items-center gap-2 flex-wrap">
            <div class="input-group input-group-sm shadow-sm" style="width: 280px;">
              <span class="input-group-text bg-body border-secondary-subtle text-secondary">
                <i class="fas fa-search" aria-hidden="true"></i>
              </span>
              <input type="text" v-model="searchQuery" class="form-control bg-body border-secondary-subtle border-start-0 ps-0 shadow-none text-body-emphasis" placeholder="Tìm tên dịch vụ, mô tả...">
            </div>

            <select v-model="filterStatus" class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm" style="min-width: 160px;" aria-label="Lọc trạng thái dịch vụ">
              <option value="ALL">Mọi trạng thái</option>
              <option v-for="st in serviceStatuses" :key="st" :value="st">{{ st === 'ACTIVE' ? 'Đang mở bán' : 'Tạm ngừng' }}</option>
            </select>

            <select v-model="sortOption" class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm" style="min-width: 175px;" aria-label="Sắp xếp dịch vụ">
              <option value="NEWEST">Tạo mới nhất</option>
              <option value="PRICE_ASC">Đơn giá: Thấp → Cao</option>
              <option value="PRICE_DESC">Đơn giá: Cao → Thấp</option>
              <option value="NAME_ASC">Tên: A → Z</option>
            </select>
          </div>
        </div>

        <div class="card-body p-0 mt-2">
          <div class="table-responsive">
            <table class="table align-middle mb-0 custom-table">
              <thead class="table-light text-body-secondary" style="font-size: 0.75rem;">
                <tr>
                  <th class="px-4 py-3 fw-bold border-0 text-uppercase" style="width: 90px;">Ảnh</th>
                  <th class="py-3 fw-bold border-0 text-uppercase">Tên dịch vụ</th>
                  <th class="py-3 fw-bold border-0 text-uppercase text-end">Đơn giá (VNĐ)</th>
                  <th class="py-3 fw-bold border-0 text-uppercase text-center">Đơn vị tính</th>
                  <th class="py-3 fw-bold border-0 text-uppercase text-center">Trạng thái</th>
                  <th class="py-3 fw-bold border-0 text-end px-4"></th>
                </tr>
              </thead>
              <tbody class="bg-body border-top-0">
                <tr v-if="isLoading">
                  <td colspan="6" class="text-center py-5">
                    <div class="spinner-border text-primary" role="status"></div>
                  </td>
                </tr>
                <tr v-else-if="filteredAndSortedServices.length === 0">
                  <td colspan="6" class="text-center py-5 text-body-secondary">
                    <i class="fas fa-search-minus fs-2 mb-3 opacity-50"></i>
                    <p class="mb-0">Không tìm thấy dịch vụ phù hợp.</p>
                  </td>
                </tr>
                <tr v-else v-for="s in filteredAndSortedServices" :key="s.id" class="table-row-hover border-bottom border-secondary-subtle">
                  <td class="px-4">
                    <img :src="getImageUrl(s.imagePath)" 
                         class="rounded-3 shadow-sm border border-secondary-subtle bg-white" 
                         style="width: 55px; height: 55px; object-fit: cover;"
                         @error="handleImageError" alt="Thumbnail">
                  </td>
                  <td class="fw-bold text-primary">{{ s.name }}
                    <div v-if="s.description" class="text-body-secondary small fw-normal text-truncate" style="max-width: 200px;">{{ s.description }}</div>
                  </td>
                  <td class="text-end fw-bold text-success">{{ formatPrice(s.basePrice) }}</td>
                  <td class="text-center"><span class="badge bg-body-secondary text-body-emphasis border border-secondary-subtle">{{ s.unit }}</span></td>
                  <td class="text-center">
                    <span :class="s.status === 'ACTIVE' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'" class="badge rounded-pill fw-bold">
                      {{ s.status === 'ACTIVE' ? 'ĐANG BÁN' : 'TẠM NGỪNG' }}
                    </span>
                  </td>
                  <td class="text-end px-4">
                    <div class="dropdown">
                      <button class="btn btn-link text-body-secondary p-0 shadow-none fs-5" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                        <i class="fas fa-list"></i>
                      </button>
                      <ul class="dropdown-menu dropdown-menu-end shadow-sm border-secondary-subtle rounded-3">
                        <li>
                          <button class="dropdown-item fw-semibold text-info py-2" @click="openEditModal(s)">
                            <i class="fas fa-edit me-2"></i> Chỉnh sửa
                          </button>
                        </li>
                        <li>
                          <button class="dropdown-item fw-semibold text-danger py-2" @click="deleteService(s.id)">
                            <i class="fas fa-trash me-2"></i> Xóa dịch vụ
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

      <!-- TAB 2: LỊCH SỬ SỬ DỤNG DỊCH VỤ -->
      <div v-if="activeTab === 'history'" class="card border-0 shadow-sm rounded-4 overflow-hidden bg-body-tertiary">
        <div class="card-header bg-transparent border-bottom-0 pt-4 pb-3 d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <h5 class="fw-bold text-primary mb-0"><i class="fas fa-receipt me-2" aria-hidden="true"></i>Lịch sử Phục vụ</h5>
            <span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-3 py-1 fw-bold">
              Tổng cộng: {{ formatPrice(filteredHistoryTotal) }} đ
            </span>
          </div>
          
          <!-- Thanh sắp xếp & tìm kiếm Lịch sử -->
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <select v-model="historySortOption" class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm" style="min-width: 175px;" aria-label="Sắp xếp lịch sử dịch vụ">
              <option value="NEWEST">Thời gian: Mới nhất</option>
              <option value="OLDEST">Thời gian: Cũ nhất</option>
              <option value="AMOUNT_DESC">Thành tiền: Cao → Thấp</option>
            </select>
            <div class="input-group input-group-sm shadow-sm" style="width: 260px;">
              <span class="input-group-text bg-body border-secondary-subtle text-secondary">
                <i class="fas fa-search" aria-hidden="true"></i>
              </span>
              <input type="text" v-model="historySearchQuery" class="form-control bg-body border-secondary-subtle border-start-0 ps-0 shadow-none text-body-emphasis" placeholder="Tìm tên dịch vụ, mã đơn...">
            </div>
          </div>
        </div>
        <div class="card-body p-0 mt-2">
          <div class="table-responsive">
            <table class="table align-middle mb-0 custom-table">
              <thead class="table-light text-body-secondary" style="font-size: 0.75rem;">
                <tr>
                  <th class="px-4 py-3 fw-bold border-0 text-uppercase">Thời gian</th>
                  <th class="py-3 fw-bold border-0 text-uppercase">Mã đơn thuê</th>
                  <th class="py-3 fw-bold border-0 text-uppercase">Tên dịch vụ</th>
                  <th class="py-3 fw-bold border-0 text-uppercase text-center">Số lượng</th>
                  <th class="py-3 fw-bold border-0 text-uppercase text-end px-4">Thành tiền</th>
                </tr>
              </thead>
              <tbody class="bg-body border-top-0">
                <tr v-if="isLoading">
                  <td colspan="5" class="text-center py-5"><div class="spinner-border text-primary" role="status"></div></td>
                </tr>
                <tr v-else-if="filteredHistory.length === 0">
                  <td colspan="5" class="text-center py-5 text-body-secondary">
                    <i class="fas fa-search-minus fs-2 mb-3 opacity-50"></i>
                    <p class="mb-0">Không tìm thấy lịch sử phù hợp.</p>
                  </td>
                </tr>
                <tr v-else v-for="h in filteredHistory" :key="h.id" class="table-row-hover border-bottom border-secondary-subtle">
                  <td class="px-4 text-body-secondary small fw-semibold">{{ formatDate(h.time) }}</td>
                  <td class="fw-semibold text-body-emphasis">{{ h.rentalDetail?.rental?.id || 'N/A' }}</td>
                  <td class="fw-bold text-primary">{{ h.service?.name }}</td>
                  <td class="text-center fw-bold">{{ h.count }} {{ h.service?.unit }}</td>
                  <td class="text-end px-4 fw-bold text-danger">{{ formatPrice((h.count || 0) * (h.unitPrice || 0)) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL THÊM/SỬA DỊCH VỤ -->
    <div v-if="showModal" class="modal fade show" tabindex="-1" style="display: block; background: rgba(0,0,0,0.5); z-index: 1050;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg rounded-4 bg-body-tertiary">
          <div class="modal-header bg-primary text-white">
            <h5 class="modal-title fw-bold">
              <i :class="isEditMode ? 'fas fa-edit' : 'fas fa-plus-circle'" class="me-2"></i>
              {{ isEditMode ? 'Cập nhật Dịch vụ' : 'Thêm Dịch vụ mới' }}
            </h5>
            <button type="button" class="btn-close btn-close-white" @click="closeModal"></button>
          </div>
          <form @submit.prevent="submitForm">
            <div class="modal-body p-4">
              <div class="row g-3">
                <div class="col-12">
                  <label class="form-label fw-semibold text-body-secondary">Tên dịch vụ <span class="text-danger">*</span></label>
                  <input v-model="form.name" type="text" class="form-control bg-body text-body-emphasis" required placeholder="VD: Nước suối Dasani, Giặt ủi...">
                </div>
                
                <div class="col-md-6">
                  <label class="form-label fw-semibold text-body-secondary">Đơn giá (VNĐ) <span class="text-danger">*</span></label>
                  <input v-model="form.basePrice" type="number" min="0" class="form-control bg-body fw-bold text-success text-body-emphasis" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-semibold text-body-secondary">Đơn vị tính <span class="text-danger">*</span></label>
                  <input v-model="form.unit" type="text" class="form-control bg-body text-body-emphasis" required placeholder="VD: Chai, Lon, Kg, Lít...">
                </div>

                <div class="col-12">
                  <label class="form-label fw-semibold text-body-secondary">Trạng thái <span class="text-danger">*</span></label>
                  <select v-model="form.status" class="form-select bg-body text-body-emphasis" required>
                    <option v-for="st in serviceStatuses" :key="st" :value="st">{{ st === 'ACTIVE' ? 'ĐANG BÁN' : 'TẠM NGỪNG' }}</option>
                  </select>
                </div>

                <div class="col-12">
                  <label class="form-label fw-semibold text-body-secondary">Mô tả thêm (Không bắt buộc)</label>
                  <textarea v-model="form.description" class="form-control bg-body text-body-emphasis" rows="2" placeholder="Ghi chú chi tiết..."></textarea>
                </div>

                <div class="col-12 mt-3">
                  <label class="form-label fw-semibold text-body-secondary"><i class="fas fa-image text-primary me-2"></i>Ảnh đại diện</label>
                  
                  <div v-if="isEditMode && currentImagePath" class="d-flex align-items-center mb-2 p-2 border border-secondary-subtle rounded bg-body">
                    <img :src="getImageUrl(currentImagePath)" class="rounded shadow-sm bg-white me-3" style="width: 50px; height: 50px; object-fit: cover;">
                    <span class="small text-body-secondary">Ảnh hiện tại trên hệ thống. Trống khung dưới để giữ nguyên.</span>
                  </div>
                  <input type="file" class="form-control bg-body text-body-emphasis" accept="image/*" @change="handleImage">
                  <small class="text-body-secondary">Định dạng JPG, PNG. {{ isEditMode ? 'Chỉ chọn ảnh mới nếu muốn đổi ảnh cũ.' : '' }}</small>
                </div>
              </div>
            </div>
            <div class="modal-footer bg-body border-0 rounded-bottom-4">
              <button type="button" class="btn btn-secondary fw-semibold" @click="closeModal">Hủy</button>
              <button type="submit" class="btn btn-primary fw-bold" :disabled="isProcessing">
                <span v-if="isProcessing" class="spinner-border spinner-border-sm me-1"></span> 
                {{ isEditMode ? 'Lưu thay đổi' : 'Xác nhận Thêm' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- HỘP THOẠI XÁC NHẬN CUSTOM (Xóa Dịch Vụ) -->
    <div v-if="showConfirmModal" class="modal fade show" tabindex="-1" style="display: block; background: rgba(0,0,0,0.5); z-index: 1060;">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow-lg rounded-4 bg-body-tertiary">
          <div class="modal-header border-0 pb-0 justify-content-center mt-3">
            <div class="text-danger" style="font-size: 3rem;">
              <i class="fas fa-trash-alt"></i>
            </div>
          </div>
          <div class="modal-body text-center pt-2 pb-4 px-4">
            <h5 class="fw-bold mb-3 text-body-emphasis">Xác nhận xóa</h5>
            <p class="text-body-secondary mb-0" style="font-size: 0.95rem;">Bạn chắc chắn muốn xóa dịch vụ này? Nếu dịch vụ đã được khách sử dụng, hệ thống sẽ từ chối xóa.</p>
          </div>
          <div class="modal-footer bg-body border-0 d-flex justify-content-center rounded-bottom-4 py-3 gap-2">
            <button type="button" class="btn btn-secondary px-4 fw-semibold" @click="closeConfirm">Hủy</button>
            <button type="button" class="btn px-4 fw-bold btn-danger" @click="executeConfirm">Đồng ý</button>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../../../utils/axios'

const activeTab = ref('services')
const services = ref([])
const serviceUsages = ref([])
const serviceStatuses = ref([])
const isLoading = ref(true)
const isProcessing = ref(false)
const showModal = ref(false)
const isEditMode = ref(false)
const notification = ref({ type: '', message: '' })

const form = ref({
  serviceId: '', name: '', description: '', unit: '', basePrice: 0, status: 'ACTIVE'
})
const imageFile = ref(null)
const currentImagePath = ref(null)

// Bộ Lọc & Tìm Kiếm Danh Sách Dịch Vụ
const searchQuery = ref('')
const filterStatus = ref('ALL')
const sortOption = ref('NEWEST')

const resetFilters = () => {
  searchQuery.value = ''
  filterStatus.value = 'ALL'
  sortOption.value = 'NEWEST'
}

const filteredAndSortedServices = computed(() => {
  let result = services.value

  if (filterStatus.value !== 'ALL') {
    result = result.filter(s => s.status === filterStatus.value)
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim()
    result = result.filter(s =>
      s.name?.toLowerCase().includes(q) ||
      s.description?.toLowerCase().includes(q)
    )
  }

  if (sortOption.value === 'PRICE_ASC') {
    result = result.slice().sort((a, b) => (a.basePrice || 0) - (b.basePrice || 0))
  } else if (sortOption.value === 'PRICE_DESC') {
    result = result.slice().sort((a, b) => (b.basePrice || 0) - (a.basePrice || 0))
  } else if (sortOption.value === 'NAME_ASC') {
    result = result.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi'))
  } else if (sortOption.value === 'NEWEST') {
    result = result.slice().sort((a, b) => a.createDate && b.createDate ? new Date(b.createDate) - new Date(a.createDate) : 0)
  }

  return result
})

const historySearchQuery = ref('')
const historySortOption = ref('NEWEST')

const filteredHistory = computed(() => {
  let list = [...serviceUsages.value]
  if (historySearchQuery.value.trim()) {
    const q = historySearchQuery.value.toLowerCase().trim()
    list = list.filter(h =>
      h.service?.name?.toLowerCase().includes(q) ||
      h.rentalDetail?.rental?.id?.toLowerCase().includes(q)
    )
  }
  return list.sort((a, b) => {
    if (historySortOption.value === 'AMOUNT_DESC') {
      return ((b.count || 0) * (b.unitPrice || 0)) - ((a.count || 0) * (a.unitPrice || 0))
    }
    const tA = new Date(a.time || 0).getTime()
    const tB = new Date(b.time || 0).getTime()
    return historySortOption.value === 'OLDEST' ? tA - tB : tB - tA
  })
})

const filteredHistoryTotal = computed(() =>
  filteredHistory.value.reduce((sum, h) => sum + ((h.count || 0) * (h.unitPrice || 0)), 0)
)

// Confirm Modal Logic
const showConfirmModal = ref(false)
const confirmAction = ref(null)

const openConfirm = (actionCallback) => {
  confirmAction.value = actionCallback
  showConfirmModal.value = true
}
const closeConfirm = () => {
  showConfirmModal.value = false
  confirmAction.value = null
}
const executeConfirm = () => {
  if (confirmAction.value) confirmAction.value()
  closeConfirm()
}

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

const getImageUrl = (path) => {
  return path ? `https://api.ct296.id.vn${path}` : 'https://placehold.co/100x100?text=No+Image'
}
const handleImageError = (e) => { e.target.src = 'https://placehold.co/100x100?text=Error' }


const fetchData = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/manager/operation/dashboard')
    services.value = res.data.services || []
    serviceStatuses.value = res.data.serviceStatuses || []
    serviceUsages.value = res.data.serviceUsages || []
  } catch (error) {
    showNotification('danger', 'Không thể tải dữ liệu dịch vụ.')
  } finally {
    isLoading.value = false
  }
}

const handleImage = (event) => {
  imageFile.value = event.target.files.length > 0 ? event.target.files[0] : null
}

const openCreateModal = () => {
  isEditMode.value = false
  form.value = { serviceId: '', name: '', description: '', unit: '', basePrice: 0, status: 'ACTIVE' }
  imageFile.value = null
  currentImagePath.value = null
  const fileInput = document.querySelector('input[type="file"]')
  if (fileInput) fileInput.value = ''
  showModal.value = true
}

const openEditModal = (s) => {
  isEditMode.value = true
  form.value = { 
    serviceId: s.id, 
    name: s.name, 
    description: s.description || '', 
    unit: s.unit, 
    basePrice: s.basePrice, 
    status: s.status 
  }
  imageFile.value = null
  currentImagePath.value = s.imagePath
  const fileInput = document.querySelector('input[type="file"]')
  if (fileInput) fileInput.value = ''
  showModal.value = true
}

const closeModal = () => showModal.value = false

const submitForm = async () => {
  isProcessing.value = true
  try {
    const formData = new FormData()
    if (isEditMode.value) formData.append('serviceId', form.value.serviceId)
    formData.append('name', form.value.name)
    if (form.value.description) formData.append('description', form.value.description)
    formData.append('unit', form.value.unit)
    formData.append('basePrice', form.value.basePrice)
    formData.append('status', form.value.status)
    
    if (imageFile.value) {
      formData.append('imageFile', imageFile.value)
    }

    await api.post('/api/manager/operation/services', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    
    showNotification('success', isEditMode.value ? 'Cập nhật dịch vụ thành công!' : 'Thêm dịch vụ mới thành công!')
    closeModal()
    fetchData()
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Có lỗi xảy ra khi lưu.')
  } finally {
    isProcessing.value = false
  }
}

const deleteService = (id) => {
  openConfirm(async () => {
    try {
      await api.delete(`/api/manager/operation/services/${id}`)
      showNotification('success', 'Đã xóa dịch vụ.')
      fetchData()
    } catch (error) {
      showNotification('danger', error.response?.data?.error || 'Không thể xóa dịch vụ này vì đã được sử dụng.')
    }
  })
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
[data-bs-theme="dark"] .nav-pills .nav-link:hover:not(.active) {
  background-color: rgba(255,255,255,0.05);
}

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
