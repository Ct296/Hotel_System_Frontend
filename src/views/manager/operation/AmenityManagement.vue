<template>
  <div class="position-relative">
    <!-- Header toàn khung đồng bộ với Quản lý Loại phòng / Phòng vật lý -->
    <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
      <div>
        <h3 class="fw-bold text-body-emphasis mb-1">Quản lý Tiện Ích</h3>
        <p class="text-body-secondary small mb-0">Danh sách và thiết lập các trang thiết bị, tiện nghi đi kèm trong các hạng phòng.</p>
      </div>
      <button @click="openCreateModal" class="btn btn-primary fw-bold px-4 shadow-sm" style="min-height: 40px;">
        <i class="fas fa-plus me-2" aria-hidden="true"></i>THÊM TIỆN ÍCH
      </button>
    </div>

    <!-- Thông báo Alert -->
    <div v-if="notification.message" :class="`alert alert-${notification.type} alert-dismissible fade show shadow-sm`" role="alert">
      <i :class="notification.type === 'success' ? 'fas fa-check-circle me-2' : 'fas fa-exclamation-triangle me-2'" aria-hidden="true"></i>
      {{ notification.message }}
      <button type="button" class="btn-close" @click="notification.message = ''" aria-label="Đóng"></button>
    </div>

    <!-- BẢNG DANH SÁCH TIỆN ÍCH TOÀN KHUNG (100% WIDTH) -->
    <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-body-tertiary">
      <div class="card-header bg-transparent border-bottom-0 pt-4 pb-3">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <h5 class="fw-bold text-body-emphasis mb-0">
              <i class="fas fa-wifi me-2 text-primary" aria-hidden="true"></i>Danh sách Tiện Ích
            </h5>
            <span class="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-3 py-1 fw-semibold">
              Hiển thị {{ filteredAmenities.length }} / {{ amenities.length }} tiện ích
            </span>
          </div>

          <!-- Thanh sắp xếp & tìm kiếm -->
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <select
              v-model="sortOption"
              class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm"
              style="min-width: 165px;"
              aria-label="Sắp xếp tiện ích"
            >
              <option value="ID_ASC">Mã ID: Tăng dần</option>
              <option value="ID_DESC">Mã ID: Mới nhất</option>
              <option value="NAME_ASC">Tên tiện ích: A → Z</option>
              <option value="NAME_DESC">Tên tiện ích: Z → A</option>
            </select>

            <div class="input-group input-group-sm shadow-sm" style="width: 260px;">
              <span class="input-group-text bg-body border-secondary-subtle text-secondary">
                <i class="fas fa-search" aria-hidden="true"></i>
              </span>
              <input
                type="text"
                v-model="searchQuery"
                class="form-control bg-body text-body-emphasis border-secondary-subtle border-start-0 ps-0 shadow-none"
                placeholder="Tìm tên tiện ích hoặc mã ID..."
              >
              <button
                v-if="searchQuery || sortOption !== 'ID_ASC'"
                type="button"
                class="btn btn-outline-secondary bg-body border-secondary-subtle text-body-emphasis"
                title="Đặt lại bộ lọc"
                @click="resetFilters"
              >
                <i class="fas fa-rotate-left" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="card-body p-0 mt-1">
        <div class="table-responsive">
          <table class="table align-middle mb-0 custom-table">
            <thead class="table-light text-body-secondary" style="font-size: 0.75rem;">
              <tr>
                <th class="px-4 py-3 fw-bold border-0 text-uppercase" style="width: 90px;">#</th>
                <th class="py-3 fw-bold border-0 text-uppercase" style="width: 180px;">Mã Tiện Ích</th>
                <th class="py-3 fw-bold border-0 text-uppercase">Tên Tiện Ích &amp; Trang Thiết Bị</th>
                <th class="py-3 fw-bold border-0 text-uppercase text-end px-4" style="width: 110px;">Thao tác</th>
              </tr>
            </thead>
            <tbody class="bg-body border-top-0">
              <tr v-if="isLoading">
                <td colspan="4" class="text-center py-5 text-body-secondary">
                  <div class="spinner-border spinner-border-sm text-primary me-2" role="status"></div>Đang tải...
                </td>
              </tr>
              <tr v-else-if="filteredAmenities.length === 0">
                <td colspan="4" class="text-center py-5 text-body-secondary">
                  <i class="fas fa-search-minus fs-2 mb-3 opacity-50" aria-hidden="true"></i>
                  <p class="mb-0">Không tìm thấy tiện ích phù hợp.</p>
                </td>
              </tr>
              <tr
                v-else
                v-for="(am, idx) in filteredAmenities"
                :key="am.id"
                class="table-row-hover border-bottom border-secondary-subtle"
              >
                <td class="px-4 fw-bold text-body-secondary">{{ String(idx + 1).padStart(2, '0') }}</td>
                <td>
                  <span class="badge bg-body-tertiary text-body-emphasis border border-secondary-subtle fw-semibold px-2 py-1">
                    {{ am.id }}
                  </span>
                </td>
                <td class="fw-bold text-body-emphasis">
                  <i class="fas fa-check-circle text-success me-2 opacity-75" aria-hidden="true"></i>{{ am.name }}
                </td>
                <td class="text-end px-4">
                  <!-- Menu 3 gạch ngang đồng bộ với các trang quản lý khác -->
                  <div class="dropdown">
                    <button
                      class="btn btn-link text-body-secondary p-0 shadow-none fs-5"
                      type="button"
                      data-bs-toggle="dropdown"
                      data-bs-popper-config='{"strategy":"fixed"}'
                      aria-expanded="false"
                      aria-label="Mở danh sách thao tác"
                    >
                      <i class="fas fa-list" aria-hidden="true"></i>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end shadow-sm border-secondary-subtle rounded-3">
                      <li>
                        <button class="dropdown-item fw-semibold text-info py-2" type="button" @click="openEditModal(am)">
                          <i class="fas fa-edit me-2" aria-hidden="true"></i>Chỉnh sửa tiện ích
                        </button>
                      </li>
                      <li>
                        <button class="dropdown-item fw-semibold text-danger py-2" type="button" @click="deleteAmenity(am.id)">
                          <i class="fas fa-trash me-2" aria-hidden="true"></i>Xóa tiện ích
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

    <!-- MODAL THÊM / CẬP NHẬT TIỆN ÍCH -->
    <div v-if="showModal" class="modal fade show" tabindex="-1" style="display: block; background: rgba(0,0,0,0.5); z-index: 1050;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg rounded-4 bg-body-tertiary">
          <div class="modal-header bg-primary text-white">
            <h5 class="modal-title fw-bold">
              <i :class="isEditMode ? 'fas fa-edit' : 'fas fa-plus-circle'" class="me-2" aria-hidden="true"></i>
              {{ isEditMode ? 'Cập nhật Tiện Ích' : 'Thêm Tiện Ích Mới' }}
            </h5>
            <button type="button" class="btn-close btn-close-white" @click="closeModal" aria-label="Đóng"></button>
          </div>

          <form @submit.prevent="submitForm">
            <div class="modal-body p-4">
              <div v-if="isEditMode" class="mb-3">
                <label class="form-label small fw-semibold text-body-secondary">Mã tiện ích</label>
                <input :value="form.amenityId" type="text" class="form-control bg-body-secondary text-body-secondary" disabled>
              </div>
              <div>
                <label class="form-label fw-semibold text-body-secondary small">
                  Tên tiện ích / Trang thiết bị <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.name"
                  type="text"
                  class="form-control bg-body text-body-emphasis"
                  required
                  placeholder="VD: Smart TV 4K 65 inch, Bồn tắm sục Jacuzzi..."
                >
              </div>
            </div>

            <div class="modal-footer bg-body border-0 rounded-bottom-4">
              <button type="button" class="btn btn-secondary fw-semibold px-4" @click="closeModal" :disabled="isProcessing">
                Hủy bỏ
              </button>
              <button type="submit" class="btn btn-primary fw-bold px-4" :disabled="isProcessing">
                <span v-if="isProcessing" class="spinner-border spinner-border-sm me-1"></span>
                <i v-else :class="isEditMode ? 'fas fa-save me-1' : 'fas fa-check me-1'" aria-hidden="true"></i>
                {{ isEditMode ? 'Lưu thay đổi' : 'Xác nhận thêm' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- HỘP THOẠI XÁC NHẬN CUSTOM (Dành cho Xóa) -->
    <div v-if="showConfirmModal" class="modal fade show" tabindex="-1" style="display: block; background: rgba(0,0,0,0.5); z-index: 1060;">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow-lg rounded-4 bg-body-tertiary">
          <div class="modal-header border-0 pb-0 justify-content-center mt-3">
            <div class="text-danger" style="font-size: 3rem;">
              <i class="fas fa-exclamation-circle" aria-hidden="true"></i>
            </div>
          </div>
          <div class="modal-body text-center pt-2 pb-4 px-4">
            <h5 class="fw-bold mb-3 text-body-emphasis">Xác nhận xóa</h5>
            <p class="text-body-secondary mb-0" style="font-size: 0.95rem;">
              Bạn chắc chắn muốn xóa tiện ích này? Nếu tiện ích đang được gán cho loại phòng thì hệ thống sẽ từ chối.
            </p>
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

const amenities = ref([])
const isLoading = ref(true)
const isProcessing = ref(false)
const notification = ref({ type: '', message: '' })

// Quản lý Modal Thêm / Sửa
const showModal = ref(false)
const isEditMode = ref(false)
const form = ref({ amenityId: '', name: '' })

// Chức năng Tìm kiếm & Sắp xếp
const searchQuery = ref('')
const sortOption = ref('ID_ASC')

const resetFilters = () => {
  searchQuery.value = ''
  sortOption.value = 'ID_ASC'
}

const filteredAmenities = computed(() => {
  let list = [...amenities.value]
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim()
    list = list.filter(am =>
      am.name?.toLowerCase().includes(q) || am.id?.toLowerCase().includes(q)
    )
  }
  return list.sort((a, b) => {
    if (sortOption.value === 'ID_DESC') return (b.id || '').localeCompare(a.id || '')
    if (sortOption.value === 'NAME_ASC') return (a.name || '').localeCompare(b.name || '', 'vi')
    if (sortOption.value === 'NAME_DESC') return (b.name || '').localeCompare(a.name || '', 'vi')
    return (a.id || '').localeCompare(b.id || '')
  })
})

// Quản lý Confirm Modal
const showConfirmModal = ref(false)
const confirmAction = ref(null)

const showNotification = (type, message) => {
  notification.value = { type, message }
  setTimeout(() => (notification.value.message = ''), 5000)
}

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

const fetchAmenities = async () => {
  isLoading.value = true
  try {
    const response = await api.get('/api/manager/operation/dashboard')
    amenities.value = response.data.allAmenities || []
  } catch (error) {
    showNotification('danger', 'Không thể tải danh sách tiện ích.')
  } finally {
    isLoading.value = false
  }
}

const openCreateModal = () => {
  isEditMode.value = false
  form.value = { amenityId: '', name: '' }
  showModal.value = true
}

const openEditModal = (am) => {
  isEditMode.value = true
  form.value = { amenityId: am.id, name: am.name }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const submitForm = async () => {
  isProcessing.value = true
  try {
    await api.post('/api/manager/operation/amenities', form.value)
    showNotification('success', isEditMode.value ? 'Cập nhật tiện ích thành công!' : 'Thêm mới tiện ích thành công!')
    closeModal()
    fetchAmenities()
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Có lỗi xảy ra khi lưu.')
  } finally {
    isProcessing.value = false
  }
}

const deleteAmenity = (id) => {
  openConfirm(async () => {
    try {
      await api.delete(`/api/manager/operation/amenities/${id}`)
      showNotification('success', 'Đã xóa tiện ích thành công.')
      fetchAmenities()
    } catch (error) {
      showNotification('danger', error.response?.data?.error || 'Không thể xóa tiện ích này vì đang được sử dụng.')
    }
  })
}

onMounted(() => fetchAmenities())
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
</style>
