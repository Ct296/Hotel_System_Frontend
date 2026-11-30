<template>
  <div class="container-fluid py-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold text-body-emphasis mb-1">Cài đặt hệ thống</h3>
        <p class="text-body-secondary small mb-0">Quản lý tùy chọn hiển thị và hồ sơ cá nhân.</p>
      </div>
    </div>

    <div v-if="notification.message" :class="`alert alert-${notification.type} shadow-sm fw-bold alert-dismissible fade show`">
      <i :class="notification.type === 'success' ? 'fas fa-check-circle me-1' : 'fas fa-exclamation-triangle me-1'"></i>
      {{ notification.message }}
      <button type="button" class="btn-close" @click="notification.message = ''"></button>
    </div>

    <div class="row g-4 align-items-start">
      <!-- Cột Trái: Menu Cài đặt -->
      <div class="col-lg-3">
        <div class="card border-0 shadow-sm rounded-4 bg-body-tertiary sticky-top" style="top: 90px; z-index: 10;">
          <div class="card-body p-3">
            <div class="nav flex-column nav-pills gap-2" role="tablist" aria-orientation="vertical">
              
              <!-- Nhóm 1: Trải nghiệm -->
              <button class="nav-link text-start fw-semibold py-3" :class="{ active: activeTab === 'preferences' }" @click="activeTab = 'preferences'">
                <i class="fas fa-desktop me-3 text-center" style="width: 20px;"></i>Hiển thị & Giao diện
              </button>
              <button class="nav-link text-start fw-semibold py-3" :class="{ active: activeTab === 'notifications' }" @click="activeTab = 'notifications'">
                <i class="fas fa-bell me-3 text-center" style="width: 20px;"></i>Âm báo & Thông báo
              </button>

              <hr class="my-2 text-secondary opacity-25">

              <!-- Nhóm 2: Tài khoản -->
              <button class="nav-link text-start fw-semibold py-3" :class="{ active: activeTab === 'profile' }" @click="activeTab = 'profile'">
                <i class="fas fa-user-edit me-3 text-center" style="width: 20px;"></i>Hồ sơ cá nhân
              </button>
              <button class="nav-link text-start fw-semibold py-3" :class="{ active: activeTab === 'password' }" @click="activeTab = 'password'">
                <i class="fas fa-key me-3 text-center" style="width: 20px;"></i>Đổi mật khẩu
              </button>

              <hr class="my-2 text-secondary opacity-25">

              <!-- Nhóm 3: Lịch sử -->
              <button class="nav-link text-start fw-semibold py-3" :class="{ active: activeTab === 'account_status' }" @click="activeTab = 'account_status'">
                <i class="fas fa-history me-3 text-center" style="width: 20px;"></i>Lịch sử trạng thái
              </button>

            </div>
          </div>
        </div>
      </div>

      <!-- Cột Phải: Nội dung Cài đặt -->
      <div class="col-lg-9">
        
        <!-- TAB HỒ SƠ CÁ NHÂN -->
        <div v-if="activeTab === 'profile'" class="card border-0 shadow-sm rounded-4 bg-body-tertiary">
          <div class="card-header bg-transparent border-bottom-0 pt-4 pb-2">
            <h5 class="fw-bold text-primary mb-0">Thông tin cá nhân</h5>
          </div>
          <div class="card-body p-4">
            <div v-if="isLoading" class="text-center py-4"><div class="spinner-border text-primary"></div></div>
            <form v-else @submit.prevent="submitProfile">
              <div class="row g-4">
                
                <div class="col-12 d-flex flex-wrap align-items-center gap-3 gap-sm-4 mb-2 border-bottom border-secondary-subtle pb-4">
                  <img :src="avatarPreview || getImageUrl(profileForm.avatar)" 
                       class="rounded-circle border border-2 shadow-sm object-fit-cover bg-white" 
                       style="width: 90px; height: 90px;" 
                       @error="handleImageError" alt="Ảnh đại diện">
                  <div class="flex-grow-1" style="min-width: 220px;">
                    <label class="fw-semibold mb-2 text-body-emphasis">Ảnh đại diện mới (Không bắt buộc)</label>
                    <input type="file" @change="handleAvatarUpload" class="form-control bg-body w-100" style="max-width: 360px;" accept="image/*">
                    <small class="text-body-secondary mt-1 d-block">Định dạng JPG, PNG. Tối đa 2MB.</small>
                  </div>
                </div>

                <div class="col-md-6"><label class="fw-semibold mb-1 text-body-secondary">Họ & Tên lót <span class="text-danger">*</span></label><input v-model="profileForm.lastName" type="text" class="form-control bg-body text-body-emphasis" required></div>
                <div class="col-md-6"><label class="fw-semibold mb-1 text-body-secondary">Tên <span class="text-danger">*</span></label><input v-model="profileForm.firstName" type="text" class="form-control bg-body text-body-emphasis" required></div>
                
                <div class="col-md-6"><label class="fw-semibold mb-1 text-body-secondary">Số điện thoại <span class="text-danger">*</span></label><input v-model="profileForm.phoneNumber" type="text" class="form-control bg-body text-body-emphasis" required></div>
                <div class="col-md-6"><label class="fw-semibold mb-1 text-body-secondary">CCCD / CMND <span class="text-danger">*</span></label><input v-model="profileForm.pid" type="text" class="form-control bg-body text-body-emphasis" required></div>
                
                <div class="col-md-4">
                  <label class="fw-semibold mb-1 text-body-secondary">Giới tính <span class="text-danger">*</span></label>
                  <select v-model="profileForm.sex" class="form-select bg-body text-body-emphasis" required>
                    <option value="MALE">Nam</option><option value="FEMALE">Nữ</option><option value="UNSPECIFIED">Không xác định</option>
                  </select>
                </div>
                
                <div class="col-md-4">
                  <label class="fw-semibold mb-1 text-body-secondary">Quốc tịch <span class="text-danger">*</span></label>
                  <select v-model="profileForm.nationality" class="form-select bg-body text-body-emphasis" required>
                    <option value="" disabled>-- Chọn quốc gia --</option>
                    <option v-for="country in countries" :key="country" :value="country">{{ country }}</option>
                  </select>
                </div>

                <div class="col-md-4"><label class="fw-semibold mb-1 text-body-secondary">Ngày sinh <span class="text-danger">*</span></label><input v-model="profileForm.dateOfBirth" type="date" class="form-control bg-body text-body-emphasis" required></div>
              </div>
              <div class="text-end mt-4 pt-3 border-top border-secondary-subtle">
                <button type="submit" class="btn btn-primary fw-bold px-4 py-2 rounded-3 shadow-sm" :disabled="isProcessing">
                  <span v-if="isProcessing" class="spinner-border spinner-border-sm me-2"></span> <i v-else class="fas fa-save me-2"></i> Lưu Cập Nhật
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- TAB ĐỔI MẬT KHẨU -->
        <div v-if="activeTab === 'password'" class="card border-0 shadow-sm rounded-4 bg-body-tertiary">
          <div class="card-header bg-transparent border-bottom-0 pt-4 pb-2">
            <h5 class="fw-bold text-primary mb-0">Đổi mật khẩu</h5>
          </div>
          <div class="card-body p-4">
            <form @submit.prevent="submitPassword">
              <div class="mb-3">
                <label class="fw-semibold mb-1 text-body-secondary">Mật khẩu hiện tại <span class="text-danger">*</span></label>
                <input v-model="passwordForm.oldPass" type="password" class="form-control bg-body text-body-emphasis" required>
              </div>
              <div class="row g-3 mb-4">
                <div class="col-md-6">
                  <label class="fw-semibold mb-1 text-body-secondary">Mật khẩu mới <span class="text-danger">*</span></label>
                  <input v-model="passwordForm.newPass" type="password" minlength="8" class="form-control bg-body text-body-emphasis" required>
                </div>
                <div class="col-md-6">
                  <label class="fw-semibold mb-1 text-body-secondary">Xác nhận mật khẩu mới <span class="text-danger">*</span></label>
                  <input v-model="passwordForm.confirmPass" type="password" minlength="8" class="form-control bg-body text-body-emphasis" required>
                </div>
              </div>
              <div class="text-end border-top border-secondary-subtle pt-3">
                <button type="submit" class="btn btn-warning fw-bold px-4 py-2 rounded-3 shadow-sm text-dark" :disabled="isProcessing">
                  <span v-if="isProcessing" class="spinner-border spinner-border-sm me-2"></span> <i v-else class="fas fa-key me-2"></i> Cập Nhật Mật Khẩu
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- TAB HIỂN THỊ & GIAO DIỆN -->
        <div v-if="activeTab === 'preferences'" class="card border-0 shadow-sm rounded-4 bg-body-tertiary">
          <div class="card-header bg-transparent border-bottom-0 pt-4 pb-2">
            <h5 class="fw-bold text-primary mb-0">Hiển thị & Giao diện</h5>
          </div>
          <div class="card-body p-4">
            <div class="d-flex justify-content-between align-items-center mb-4 p-4 border border-secondary-subtle rounded-4 bg-body">
              <div>
                <h6 class="fw-bold mb-1 text-body-emphasis"><i class="fas fa-moon me-2 text-warning"></i>Giao diện Không gian làm việc</h6>
                <p class="text-body-secondary small mb-0">Kích hoạt chế độ Dark Mode cho bảng điều khiển, sơ đồ phòng và báo cáo.</p>
              </div>
              <div class="form-check form-switch mb-0" style="transform: scale(1.3); margin-right: 10px;">
                <input class="form-check-input cursor-pointer shadow-sm" type="checkbox" role="switch"
                       aria-label="Bật hoặc tắt chế độ tối"
                       :checked="themeStore.isDarkMode" @change="themeStore.toggleTheme()">
              </div>
            </div>
          </div>
        </div>

        <!-- TAB LỊCH SỬ TRẠNG THÁI -->
        <div v-if="activeTab === 'account_status'" class="card border-0 shadow-sm rounded-4 bg-body-tertiary">
          <div class="card-header bg-transparent border-bottom-0 pt-4 pb-2">
            <h5 class="fw-bold text-primary mb-0"><i class="fas fa-history me-2"></i>Lịch sử trạng thái tài khoản</h5>
          </div>
          <div class="card-body p-4">
            <div v-if="isLoadingStatuses" class="text-center py-4"><div class="spinner-border text-primary"></div></div>
            <div v-else-if="accountStatuses.length === 0" class="text-center text-muted py-4">Chưa có dữ liệu lịch sử trạng thái.</div>
            <div v-else class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-secondary">
                  <tr>
                    <th>Trạng thái</th>
                    <th>Thời gian bắt đầu</th>
                    <th>Thời gian kết thúc</th>
                    <th>Ghi chú / Lý do</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="status in accountStatuses" :key="status.id">
                    <td>
                      <span class="badge" :class="status.name === 'ACTIVE' ? 'bg-success' : 'bg-danger'">
                        {{ status.name === 'ACTIVE' ? 'Đang hoạt động' : 'Bị Khóa' }}
                      </span>
                    </td>
                    <td class="small">{{ formatDateTime(status.startTime) }}</td>
                    <td class="small">
                      <span v-if="status.endTime">{{ formatDateTime(status.endTime) }}</span>
                      <span v-else class="text-success fw-bold">Hiện tại</span>
                    </td>
                    <td class="text-body-secondary small">{{ status.reason || 'Không có ghi chú' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- CÁC TAB ĐANG PHÁT TRIỂN -->
        <div v-if="['notifications'].includes(activeTab)" class="card border-0 shadow-sm rounded-4 h-100 bg-body-tertiary">
          <div class="card-body d-flex flex-column align-items-center justify-content-center py-5 text-muted">
            <div class="bg-body border border-secondary-subtle rounded-circle d-flex align-items-center justify-content-center mb-3 shadow-sm" style="width: 80px; height: 80px;">
              <i class="fas fa-tools fs-1 text-primary"></i>
            </div>
            <h4 class="fw-bold text-body-emphasis">Tính năng đang phát triển</h4>
            <p class="text-body-secondary">Phần cài đặt này sẽ được cập nhật trong các phiên bản tiếp theo.</p>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import { useThemeStore } from '../../stores/themeStore'
import api from '../../utils/axios'

const authStore = useAuthStore()
const themeStore = useThemeStore()
const activeTab = ref('preferences') // Để hiển thị mục đầu tiên mặc định
const isLoading = ref(true)
const isProcessing = ref(false)
const notification = ref({ type: '', message: '' })
const countries = ref([]) 

const profileForm = ref({
  avatar: '', lastName: '', firstName: '', phoneNumber: '', pid: '', sex: 'MALE', nationality: '', dateOfBirth: ''
})
const avatarFile = ref(null)
const avatarPreview = ref(null) 

const passwordForm = ref({
  oldPass: '', newPass: '', confirmPass: ''
})

// Các biến cho Lịch sử trạng thái
const accountStatuses = ref([])
const isLoadingStatuses = ref(false)

// Format ngày giờ
const formatDateTime = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleString('vi-VN', { 
    day: '2-digit', month: '2-digit', year: 'numeric', 
    hour: '2-digit', minute: '2-digit', hour12: false 
  })
}

const fetchAccountStatuses = async () => {
  isLoadingStatuses.value = true
  try {
    const res = await api.get('/api/profile/account-statuses')
    accountStatuses.value = res.data || []
  } catch (error) {
    showNotification('danger', 'Không thể tải lịch sử trạng thái.')
  } finally {
    isLoadingStatuses.value = false
  }
}

// Lắng nghe chuyển tab
watch(activeTab, (newTab) => {
  if (newTab === 'account_status' && accountStatuses.value.length === 0) {
    fetchAccountStatuses()
  }
})

const getImageUrl = (path) => {
  if (!path) return 'https://placehold.co/100x100?text=Avatar'
  return path.startsWith('http') ? path : `https://api.ct296.id.vn${path}`
}

const handleImageError = (e) => {
  e.target.src = 'https://placehold.co/100x100?text=Avatar'
}

const showNotification = (type, message) => {
  notification.value = { type, message }
  setTimeout(() => notification.value.message = '', 5000)
}

const fetchCountries = async () => {
  try {
    // Sử dụng jsDelivr CDN, tốc độ cao và không bị lỗi CORS
    const res = await fetch('https://cdn.jsdelivr.net/gh/umpirsky/country-list@master/data/vi/country.json')
    const data = await res.json()
    
    // Dữ liệu trả về là Object { "VN": "Việt Nam", "US": "Hoa Kỳ", ... }
    // Ta dùng Object.values() để lấy mảng tên và sắp xếp theo bảng chữ cái
    let countryList = Object.values(data).sort((a, b) => a.localeCompare(b))
    
    // (Tùy chọn) Đưa Việt Nam lên đầu danh sách cho tiện
    const vnIndex = countryList.indexOf('Việt Nam')
    if (vnIndex > -1) {
      countryList.splice(vnIndex, 1)
      countryList.unshift('Việt Nam')
    }
    
    countries.value = countryList
  } catch (error) {
    // Dự phòng nếu mất mạng hoàn toàn
    countries.value = ['Việt Nam', 'Mỹ', 'Anh', 'Nhật Bản', 'Hàn Quốc', 'Trung Quốc', 'Úc', 'Pháp']
  }
}

const fetchProfile = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/profile')
    const user = res.data
    profileForm.value = {
      avatar: user.avatar || '',
      lastName: user.lastName || '',
      firstName: user.firstName || '',
      phoneNumber: user.phoneNumber || '',
      pid: user.pid || '',
      sex: user.sex || 'MALE',
      nationality: user.nationality || 'Việt Nam',
      dateOfBirth: user.dateOfBirth || ''
    }
  } catch (error) {
    showNotification('danger', 'Lỗi tải dữ liệu.')
  } finally {
    isLoading.value = false
  }
}

const handleAvatarUpload = (e) => {
  const file = e.target.files.length > 0 ? e.target.files[0] : null
  avatarFile.value = file
  if (file) {
    avatarPreview.value = URL.createObjectURL(file)
  } else {
    avatarPreview.value = null
  }
}

const submitProfile = async () => {
  isProcessing.value = true
  try {
    const formData = new FormData()
    formData.append('firstName', profileForm.value.firstName)
    formData.append('lastName', profileForm.value.lastName)
    formData.append('phoneNumber', profileForm.value.phoneNumber)
    formData.append('pid', profileForm.value.pid)
    formData.append('nationality', profileForm.value.nationality)
    formData.append('sex', profileForm.value.sex)
    formData.append('dateOfBirth', profileForm.value.dateOfBirth)
    if (avatarFile.value) formData.append('avatarFile', avatarFile.value)

    const res = await api.put('/api/profile/update', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    
    showNotification('success', res.data.message)
    authStore.setAuth({ ...authStore.$state, user: { ...authStore.user, avatar: res.data.user.avatar, fullName: res.data.user.fullName } })
    profileForm.value.avatar = res.data.user.avatar
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Lỗi cập nhật hồ sơ.')
  } finally {
    isProcessing.value = false
  }
}

const submitPassword = async () => {
  if (passwordForm.value.newPass !== passwordForm.value.confirmPass) {
    return showNotification('danger', 'Xác nhận mật khẩu mới không khớp.')
  }
  isProcessing.value = true
  try {
    const res = await api.put('/api/profile/change-password', passwordForm.value)
    showNotification('success', res.data.message)
    passwordForm.value = { oldPass: '', newPass: '', confirmPass: '' }
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Lỗi đổi mật khẩu.')
  } finally {
    isProcessing.value = false
  }
}

onMounted(() => {
  fetchCountries()
  fetchProfile()
})
</script>

<style scoped>
/* KHÓA CỨNG THANH MENU BÊN TRÁI */
@media (min-width: 992px) {
  .settings-sidebar {
    position: sticky;
    top: 90px;
    z-index: 10;
    max-height: calc(100vh - 120px);
    overflow-y: auto;
  }
  
  /* Làm gọn thanh cuộn của Menu (nếu màn hình bị lùn) */
  .settings-sidebar::-webkit-scrollbar {
    width: 4px;
  }
  .settings-sidebar::-webkit-scrollbar-thumb {
    background-color: var(--bs-secondary-bg);
    border-radius: 4px;
  }
}

.nav-pills .nav-link {
  color: var(--color-text);
  border-radius: var(--radius-sm);
  min-height: 46px;
  transition: background-color var(--duration-fast) var(--ease-standard),
              color var(--duration-fast) var(--ease-standard);
}
.nav-pills .nav-link:hover:not(.active) {
  background-color: var(--color-surface-muted);
}
.nav-pills .nav-link.active {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  box-shadow: var(--shadow-xs);
}
.cursor-pointer {
  cursor: pointer;
}
.object-fit-cover {
  object-fit: cover;
}
</style>