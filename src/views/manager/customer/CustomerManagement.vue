<template>
  <div class="position-relative">
    <div v-if="notification.message" :class="`alert alert-${notification.type} alert-dismissible fade show shadow-sm mb-3`" role="alert">
      <i :class="notification.type === 'success' ? 'fas fa-check-circle me-2' : 'fas fa-exclamation-triangle me-2'" aria-hidden="true"></i>
      {{ notification.message }}
      <button type="button" class="btn-close" @click="notification.message = ''" aria-label="Đóng"></button>
    </div>

    <!-- KHỐI QUẢN LÝ DANH SÁCH -->
    <div class="card border-0 shadow-sm rounded-4 bg-body-tertiary">
      
      <!-- HEADER: THANH LỌC, SẮP XẾP & ĐỒNG BỘ TRỰC QUAN -->
      <div class="card-header bg-transparent border-bottom-0 pt-4 pb-3">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <h5 class="fw-bold mb-0 text-primary">
              <i class="fas fa-users-viewfinder me-2" aria-hidden="true"></i>Danh sách Khách hàng
            </h5>
            <span class="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-3 py-1 fw-semibold">
              Hiển thị {{ filteredAndSortedCustomers.length }} / {{ dashboardData.customers?.length || 0 }} khách
            </span>
          </div>

          <div class="d-flex align-items-center gap-2">
            <button v-if="searchQuery || filterTier !== 'ALL' || filterStatus !== 'ALL' || sortOption !== 'SPENDING_DESC'" @click="resetFilters" class="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-semibold" type="button">
              <i class="fas fa-rotate-left me-1" aria-hidden="true"></i>Đặt lại
            </button>
            <button @click="syncAllTiers" class="btn btn-sm btn-success fw-bold rounded-pill px-3 shadow-sm d-inline-flex align-items-center" style="min-height: 36px;" :disabled="isSyncing" title="Đồng bộ hạng thẻ theo tổng hóa đơn mới nhất">
              <i class="fas fa-sync-alt me-2" :class="{'fa-spin': isSyncing}" aria-hidden="true"></i>Đồng bộ hạng thẻ
            </button>
          </div>
        </div>

        <div class="d-flex align-items-center gap-2 flex-wrap">
          <div class="input-group input-group-sm shadow-sm" style="width: 280px;">
            <span class="input-group-text bg-body border-secondary-subtle text-secondary">
              <i class="fas fa-search" aria-hidden="true"></i>
            </span>
            <input type="text" v-model="searchQuery" class="form-control bg-body border-secondary-subtle border-start-0 ps-0 shadow-none text-body-emphasis" placeholder="Tìm theo Tên, SĐT, Email, Mã...">
          </div>

          <select v-model="filterTier" class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm" style="min-width: 155px;" aria-label="Lọc theo hạng thẻ">
            <option value="ALL">Mọi hạng thẻ</option>
            <option value="NONE">Chưa cấp thẻ</option>
            <option v-for="t in dashboardData.tierCustomers" :key="t.id" :value="t.id">Hạng {{ t.name }}</option>
          </select>

          <select v-model="filterStatus" class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm" style="min-width: 165px;" aria-label="Lọc trạng thái tài khoản">
            <option value="ALL">Mọi trạng thái TK</option>
            <option value="ACTIVE">Đang hoạt động</option>
            <option value="BOOKING_BLOCKED">Cấm đặt phòng</option>
            <option value="LOCKED">Bị khóa</option>
          </select>

          <select v-model="sortOption" class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm" style="min-width: 185px;" aria-label="Sắp xếp khách hàng">
            <option value="SPENDING_DESC">Chi tiêu: Cao → Thấp</option>
            <option value="SPENDING_ASC">Chi tiêu: Thấp → Cao</option>
            <option value="NAME_ASC">Tên khách: A → Z</option>
          </select>
        </div>
      </div>

      <!-- BODY: BẢNG DỮ LIỆU -->
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table align-middle mb-0 custom-table">
            <thead class="table-light text-body-secondary" style="font-size: 0.75rem;">
              <tr>
                <th class="px-4 py-3 fw-bold border-0 text-uppercase">#</th>
                <th class="py-3 fw-bold border-0 text-uppercase">Khách hàng</th>
                <th class="py-3 fw-bold border-0 text-uppercase">Liên hệ</th>
                <th class="py-3 fw-bold border-0 text-uppercase text-center">Hạng thẻ</th>
                <th class="py-3 fw-bold border-0 text-uppercase text-center">Trạng thái TK</th>
                <th class="py-3 fw-bold border-0 text-uppercase text-end">Tổng chi tiêu (VNĐ)</th>
                <th class="py-3 fw-bold border-0 text-end px-4"></th>
              </tr>
            </thead>
            <tbody class="bg-body border-top-0">
              <tr v-if="isLoading">
                <td colspan="7" class="text-center py-5 text-body-secondary">
                  <div class="spinner-border text-primary spinner-border-sm me-2" role="status"></div> Đang tải...
                </td>
              </tr>
              <tr v-else-if="filteredAndSortedCustomers.length === 0">
                <td colspan="7" class="text-center py-5 text-body-secondary">
                  <i class="fas fa-search-minus fs-2 mb-3 opacity-50"></i>
                  <p class="mb-0">Không tìm thấy khách hàng phù hợp.</p>
                </td>
              </tr>
              
              <tr v-else v-for="(c, index) in filteredAndSortedCustomers" :key="c.id" class="table-row-hover border-bottom border-secondary-subtle">
                <td class="px-4 fw-bold text-body-emphasis">{{ String(index + 1).padStart(2, '0') }}</td>
                <td>
                  <span class="fw-bold text-body-emphasis d-block">{{ c.user?.lastName }} {{ c.user?.firstName }}</span>
                  <span class="text-body-secondary small">Mã: {{ c.id }}</span>
                </td>
                <td>
                  <div class="text-body-secondary small"><i class="fas fa-envelope me-1"></i> {{ c.user?.email }}</div>
                  <div class="text-body-secondary small"><i class="fas fa-phone-alt me-1"></i> {{ c.user?.phoneNumber || 'N/A' }}</div>
                </td>
                <td class="text-center">
                  <span class="badge rounded-pill shadow-sm" :class="getTierBadgeClass(getTier(c.id)?.name)">
                    {{ getTier(c.id) ? getTier(c.id).name : 'Chưa cấp' }}
                  </span>
                </td>
                <td class="text-center">
                  <span class="fw-bold small" :class="getAccountStatusClass(getAccountStatus(c.id))">
                    <i :class="getAccountStatusIcon(getAccountStatus(c.id))"></i> 
                    {{ getAccountStatusText(getAccountStatus(c.id)) }}
                  </span>
                </td>
                <td class="text-end fw-bold text-success fs-5">
                  {{ formatPrice(getSpending(c.id)) }}
                </td>
                <td class="text-end px-4">
                  <!-- Nút hành động dạng Dropdown -->
                  <div class="dropdown">
                    <button class="btn btn-link text-body-secondary p-0 shadow-none fs-5" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                      <i class="fas fa-list"></i>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end shadow-sm border-secondary-subtle rounded-3">
                      <li>
                        <button class="dropdown-item fw-semibold text-info py-2" @click="viewDetails(c)">
                          <i class="fas fa-eye me-2"></i> Xem chi tiết
                        </button>
                      </li>
                      <li v-if="getAccountStatus(c.id) === 'LOCKED' || getAccountStatus(c.id) === 'BOOKING_BLOCKED'">
                        <button class="dropdown-item fw-semibold text-success py-2" @click="toggleLock(c.id)">
                          <i class="fas fa-unlock me-2"></i> Mở khóa / Gỡ phạt
                        </button>
                      </li>
                      <li v-else>
                        <button class="dropdown-item fw-semibold text-danger py-2" @click="toggleLock(c.id)">
                          <i class="fas fa-lock me-2"></i> Khóa tài khoản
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

    <!-- MODAL CHI TIẾT KHÁCH HÀNG -->
    <div v-if="showDetailModal" class="modal fade show" tabindex="-1" style="display: block; background: rgba(0,0,0,0.5); z-index: 1060;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg rounded-4 bg-body-tertiary">
          <div class="modal-header bg-info text-white">
            <h5 class="modal-title fw-bold"><i class="fas fa-id-card me-2"></i>Chi tiết Hồ sơ Khách hàng</h5>
            <button type="button" class="btn-close btn-close-white" @click="showDetailModal = false"></button>
          </div>
          <div class="modal-body p-4" v-if="selectedCustomer">
            <div class="row g-3">
              <div class="col-12"><p class="mb-0"><strong>Mã ID:</strong> <span class="text-body-secondary">{{ selectedCustomer.id }}</span></p></div>
              <div class="col-12"><p class="mb-0"><strong>Họ và tên:</strong> <span class="text-body-secondary">{{ selectedCustomer.user?.lastName }} {{ selectedCustomer.user?.firstName }}</span></p></div>
              <div class="col-12">
                 <p class="mb-0"><strong>Hạng thẻ hiện tại:</strong> 
                    <span class="badge rounded-pill ms-2 shadow-sm" :class="getTierBadgeClass(getTier(selectedCustomer.id)?.name)">
                        {{ getTier(selectedCustomer.id) ? getTier(selectedCustomer.id).name : 'Chưa cấp' }}
                    </span>
                 </p>
              </div>
              <div class="col-12"><p class="mb-0"><strong>Tổng chi tiêu:</strong> <span class="text-success fw-bold ms-1">{{ formatPrice(getSpending(selectedCustomer.id)) }}</span></p></div>
              
              <div class="col-md-6"><p class="mb-0"><strong>Giới tính:</strong> <span class="text-body-secondary">{{ selectedCustomer.user?.sex === 'MALE' ? 'Nam' : (selectedCustomer.user?.sex === 'FEMALE' ? 'Nữ' : 'Khác') }}</span></p></div>
              <div class="col-md-6"><p class="mb-0"><strong>Ngày sinh:</strong> <span class="text-body-secondary">{{ formatDate(selectedCustomer.user?.dateOfBirth) }}</span></p></div>
              
              <div class="col-12"><p class="mb-0"><strong>Email:</strong> <span class="text-body-secondary">{{ selectedCustomer.user?.email }}</span></p></div>
              <div class="col-md-6"><p class="mb-0"><strong>Số điện thoại:</strong> <span class="text-body-secondary">{{ selectedCustomer.user?.phoneNumber || 'Chưa cập nhật' }}</span></p></div>
              <div class="col-md-6"><p class="mb-0"><strong>CCCD/Hộ chiếu:</strong> <span class="text-body-secondary">{{ selectedCustomer.user?.pid || 'Chưa cập nhật' }}</span></p></div>
              <div class="col-12"><p class="mb-0"><strong>Quốc tịch:</strong> <span class="text-body-secondary">{{ selectedCustomer.user?.nationality || 'Chưa cập nhật' }}</span></p></div>
              <div class="col-12"><p class="mb-0"><strong>Ngày tạo tài khoản:</strong> <span class="text-body-secondary">{{ formatDateTime(selectedCustomer.user?.createDate) }}</span></p></div>
              
              <div class="col-12">
                <hr class="my-2 border-secondary-subtle">
                <p class="mb-0">
                  <strong>Trạng thái Tài khoản:</strong> 
                  <span class="badge ms-2" :class="getAccountStatusClass(getAccountStatus(selectedCustomer.id))">
                    {{ getAccountStatusText(getAccountStatus(selectedCustomer.id)) }}
                  </span>
                </p>
                <p class="mb-0" v-if="getAccountStatus(selectedCustomer.id) !== 'ACTIVE'">
                  <strong>Lý do:</strong> 
                  <span class="text-danger fw-semibold ms-2">{{ getAccountStatusReason(selectedCustomer.id) }}</span>
                </p>
              </div>
            </div>
          </div>
          <div class="modal-footer bg-body border-0 rounded-bottom-4">
            <button type="button" class="btn btn-secondary fw-semibold" @click="showDetailModal = false">Đóng</button>
          </div>
        </div>
      </div>
    </div>

  </div>

  <!-- MODAL CONFIRM XÁC NHẬN (CUSTOM) -->
    <div v-if="showConfirmModal" class="modal fade show" tabindex="-1" style="display: block; background: rgba(0,0,0,0.5); z-index: 1080;">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow-lg rounded-4 bg-body-tertiary">
          <div class="modal-header border-0 pb-0 justify-content-center mt-3">
            <div :class="'text-' + confirmConfig.type" style="font-size: 3rem;">
              <i :class="confirmConfig.icon"></i>
            </div>
          </div>
          <div class="modal-body text-center pt-2 pb-4 px-4">
            <h5 class="fw-bold mb-3 text-body-emphasis">{{ confirmConfig.title }}</h5>
            <p class="text-body-secondary mb-0" style="font-size: 0.95rem;" v-html="confirmConfig.message"></p>
          </div>
          <div class="modal-footer bg-body border-0 d-flex justify-content-center rounded-bottom-4 py-3 gap-2">
            <button type="button" class="btn btn-secondary px-4 fw-semibold" @click="closeConfirm" :disabled="isProcessingConfirm">Hủy</button>
            <button type="button" class="btn px-4 fw-bold" :class="'btn-' + confirmConfig.type" @click="executeConfirm" :disabled="isProcessingConfirm">
              <span v-if="isProcessingConfirm" class="spinner-border spinner-border-sm me-1"></span> Xác nhận
            </button>
          </div>
        </div>
      </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../../../utils/axios'

const dashboardData = ref({})
const isLoading = ref(true)
const isSyncing = ref(false)
const notification = ref({ type: '', message: '' })

const showNotification = (type, message) => {
  notification.value = { type, message }
  setTimeout(() => { notification.value.message = '' }, 4500)
}

const showDetailModal = ref(false)
const selectedCustomer = ref(null)

// Các biến lọc
const searchQuery = ref('')
const filterTier = ref('ALL')
const filterStatus = ref('ALL')
const sortOption = ref('SPENDING_DESC')

// Hàm làm mới bộ lọc (Reset button)
const resetFilters = () => {
  searchQuery.value = ''
  filterTier.value = 'ALL'
  filterStatus.value = 'ALL'
  sortOption.value = 'SPENDING_DESC'
}

const formatPrice = (price) => new Intl.NumberFormat('vi-VN').format(price || 0)

const formatDate = (dateString) => {
  if (!dateString) return 'Chưa cập nhật'
  const d = new Date(dateString)
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

const formatDateTime = (val) => {
  if (!val) return 'N/A'
  return new Date(val).toLocaleString('vi-VN')
}

// CSS Badge cho Hạng Thẻ (không phân biệt hoa thường tên hạng từ CSDL)
const getTierBadgeClass = (tierName) => {
  const n = (tierName || '').trim().toLowerCase()
  if (!n || n.includes('đồng')) return 'bg-secondary text-white'
  if (n.includes('bạc')) return 'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle'
  if (n.includes('vàng')) return 'bg-warning text-dark'
  if (n.includes('bạch kim')) return 'bg-info text-dark'
  if (n.includes('kim cương')) return 'bg-primary text-white'
  return 'bg-primary text-white'
}

const getTier = (id) => dashboardData.value.currentTierByCustomerId?.[id]
const getSpending = (id) => dashboardData.value.totalSpendingByCustomerId?.[id] || 0
const getAccountStatus = (id) => dashboardData.value.accountStatusByCustomerId?.[id] || 'ACTIVE'

// Logic xử lý hiển thị trạng thái tài khoản
const getAccountStatusClass = (status) => {
  if (status === 'ACTIVE') return 'text-success'
  if (status === 'BOOKING_BLOCKED') return 'text-warning text-dark'
  return 'text-danger'
}

const getAccountStatusIcon = (status) => {
  if (status === 'ACTIVE') return 'fas fa-unlock'
  if (status === 'BOOKING_BLOCKED') return 'fas fa-ban'
  return 'fas fa-lock'
}

const getAccountStatusText = (status) => {
  if (status === 'ACTIVE') return 'Đang mở'
  if (status === 'BOOKING_BLOCKED') return 'Cấm đặt phòng'
  return 'Bị khóa'
}

// Logic Lọc & Sắp xếp Khách hàng
const filteredAndSortedCustomers = computed(() => {
  if (!dashboardData.value.customers) return []
  let result = dashboardData.value.customers

  // Lọc theo Hạng thẻ
  if (filterTier.value !== 'ALL') {
    if (filterTier.value === 'NONE') {
      result = result.filter(c => !getTier(c.id))
    } else {
      result = result.filter(c => getTier(c.id)?.id === filterTier.value)
    }
  }

  // Lọc theo Trạng thái
  if (filterStatus.value !== 'ALL') {
    result = result.filter(c => getAccountStatus(c.id) === filterStatus.value)
  }

  // Lọc theo Tìm kiếm
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim()
    result = result.filter(c => 
      c.user?.lastName?.toLowerCase().includes(q) || 
      c.user?.firstName?.toLowerCase().includes(q) ||
      c.user?.email?.toLowerCase().includes(q) ||
      c.user?.phoneNumber?.toLowerCase().includes(q)
    )
  }

  // Sắp xếp
  if (sortOption.value === 'SPENDING_DESC') {
    result = result.slice().sort((a, b) => getSpending(b.id) - getSpending(a.id))
  } else if (sortOption.value === 'SPENDING_ASC') {
    result = result.slice().sort((a, b) => getSpending(a.id) - getSpending(b.id))
  } else if (sortOption.value === 'NAME_ASC') {
    result = result.slice().sort((a, b) => {
      const nameA = (a.user?.firstName || '').toLowerCase()
      const nameB = (b.user?.firstName || '').toLowerCase()
      return nameA.localeCompare(nameB)
    })
  }

  return result
})

const fetchDashboard = async () => {
  isLoading.value = true
  try { 
    dashboardData.value = (await api.get('/api/manager/customer/dashboard')).data 
  } 
  catch (error) { console.error(error) } 
  finally { isLoading.value = false }
}

const syncAllTiers = async () => {
  isSyncing.value = true
  try {
    await api.post('/api/manager/customer/sync-tiers')
    showNotification('success', 'Đã đồng bộ hạng thẻ toàn bộ khách hàng thành công.')
    fetchDashboard()
  }
  catch (error) {
    showNotification('danger', error.response?.data?.error || 'Không thể đồng bộ hạng thẻ.')
  }
  finally { isSyncing.value = false }
}

const viewDetails = (customer) => {
  selectedCustomer.value = customer
  showDetailModal.value = true
}

// --- QUẢN LÝ MODAL XÁC NHẬN CUSTOM ---
const showConfirmModal = ref(false)
const isProcessingConfirm = ref(false)
const confirmConfig = ref({ title: '', message: '', type: 'danger', icon: 'fas fa-exclamation-triangle', action: null })

const openConfirm = (title, message, type, icon, actionCallback) => {
  confirmConfig.value = { title, message, type, icon, action: actionCallback }
  showConfirmModal.value = true
}

const closeConfirm = () => {
  showConfirmModal.value = false
  confirmConfig.value.action = null
}

const executeConfirm = async () => {
  if (confirmConfig.value.action) {
    isProcessingConfirm.value = true
    await confirmConfig.value.action()
    isProcessingConfirm.value = false
  }
  closeConfirm()
}

// Bổ sung hàm lấy lý do khóa tài khoản
const getAccountStatusReason = (id) => {
  return dashboardData.value.accountStatusReasonByCustomerId?.[id] || 'Không có ghi chú'
}

// Hàm đổi trạng thái tài khoản (Sử dụng Confirm Modal)
const toggleLock = (customerId) => {
  const currentStatus = getAccountStatus(customerId)
  const isLocked = currentStatus === 'LOCKED' || currentStatus === 'BOOKING_BLOCKED'
  const title = isLocked ? 'Xác nhận Mở khóa/Gỡ phạt' : 'Xác nhận Khóa tài khoản'
  const message = isLocked 
    ? 'Tài khoản này sẽ được khôi phục trạng thái hoạt động bình thường. Bạn chắc chứ?' 
    : 'Hành động này sẽ khóa tài khoản đăng nhập của khách hàng. Bạn chắc chứ?'
  const type = isLocked ? 'success' : 'danger'
  const icon = isLocked ? 'fas fa-unlock' : 'fas fa-lock'

  openConfirm(
    title,
    message,
    type,
    icon,
    async () => {
      try {
        await api.put(`/api/manager/customer/${customerId}/toggle-lock`)
        showNotification('success', 'Đã cập nhật trạng thái tài khoản khách hàng.')
        fetchDashboard()
      } catch (error) {
        showNotification('danger', error.response?.data?.error || 'Lỗi khi cập nhật trạng thái tài khoản.')
      }
    }
  )
}

onMounted(() => fetchDashboard())
</script>

<style scoped>
/* Giao diện Bảng dữ liệu đồng bộ */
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

/* Custom Scrollbar cho Modal dài */
.modal-body::-webkit-scrollbar { width: 6px; }
.modal-body::-webkit-scrollbar-thumb { background-color: var(--bs-secondary-bg); border-radius: 4px; }
</style>