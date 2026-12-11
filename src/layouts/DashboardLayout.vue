<template>
  <div class="dashboard-shell d-flex">
    <!-- LỚP PHỦ MỜ KHI MỞ MENU TRÊN MOBILE / TABLET (< 992px) -->
    <div
      v-if="isSidebarOpen"
      class="sidebar-backdrop d-lg-none"
      @click="isSidebarOpen = false"
      aria-hidden="true"
    ></div>

    <!-- THANH MENU TRÁI (SIDEBAR: Cố định/Thu gọn trên Desktop & iPad ngang, Ngăn kéo trượt trên iPad dọc/Mobile) -->
    <aside
      id="dashboardSidebar"
      class="sidebar-container d-flex flex-column"
      :class="{ 'is-open': isSidebarOpen, 'is-collapsed-desktop': isDesktopCollapsed }"
      aria-label="Menu quản trị hệ thống"
    >
      <!-- Header thương hiệu trong Sidebar -->
      <div class="sidebar-header d-flex align-items-center justify-content-between px-3 py-3">
        <div class="d-flex align-items-center gap-2">
          <span class="sidebar-logo d-inline-flex align-items-center justify-content-center" aria-hidden="true">
            <i class="fas fa-hotel"></i>
          </span>
          <div class="lh-sm">
            <div class="font-serif fw-bold text-white fs-5">
              <span class="sidebar-brand-accent">IT</span>Hotel
            </div>
            <div class="sidebar-subtitle">Workspace</div>
          </div>
        </div>

        <!-- Nút đóng Drawer trên Mobile -->
        <button
          type="button"
          class="btn sidebar-close-btn d-lg-none d-inline-flex align-items-center justify-content-center"
          @click="isSidebarOpen = false"
          aria-label="Đóng menu điều hướng"
        >
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>

      <!-- Danh sách Menu chính (Cuộn độc lập) -->
      <nav class="sidebar-nav flex-grow-1 px-3 py-3">
        <ul class="nav flex-column gap-1">
          <!-- MENU CHỈ DÀNH CHO ADMIN -->
          <template v-if="authStore.isAdmin">
            <li class="sidebar-section-label">Quản trị hệ thống</li>
            <li class="nav-item">
              <router-link to="/employee/admin" class="nav-link menu-item">
                <i class="fas fa-chart-pie menu-icon" aria-hidden="true"></i>
                <span>Tổng quan</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/accounts" class="nav-link menu-item">
                <i class="fas fa-users menu-icon" aria-hidden="true"></i>
                <span>Quản lý Tài khoản</span>
              </router-link>
            </li>
          </template>

          <!-- MENU CHỈ DÀNH CHO MANAGER: VẬN HÀNH (OPERATION) -->
          <template v-if="authStore.isManager && (authStore.user?.jobTitle === 'OPERATION_MANAGER' || authStore.user?.title === 'OPERATION_MANAGER')">
            <li class="sidebar-section-label">Vận hành (Operation)</li>
            <li class="nav-item">
              <router-link to="/employee/manager/dashboard" class="nav-link menu-item">
                <i class="fas fa-chart-line menu-icon" aria-hidden="true"></i>
                <span>Tổng quan</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/manager/rentals" class="nav-link menu-item">
                <i class="fas fa-file-invoice menu-icon" aria-hidden="true"></i>
                <span>Quản lý Đơn đặt</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/manager/room-types" class="nav-link menu-item">
                <i class="fas fa-layer-group menu-icon" aria-hidden="true"></i>
                <span>QL Loại phòng</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/manager/rooms" class="nav-link menu-item">
                <i class="fas fa-door-open menu-icon" aria-hidden="true"></i>
                <span>QL Phòng vật lý</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/manager/amenities" class="nav-link menu-item">
                <i class="fas fa-wifi menu-icon" aria-hidden="true"></i>
                <span>QL Tiện ích</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/manager/pricing" class="nav-link menu-item">
                <i class="fas fa-tags menu-icon" aria-hidden="true"></i>
                <span>QL Giá & Ưu đãi</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/manager/services" class="nav-link menu-item">
                <i class="fas fa-concierge-bell menu-icon" aria-hidden="true"></i>
                <span>QL Dịch vụ</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/manager/incidents" class="nav-link menu-item">
                <i class="fas fa-exclamation-triangle menu-icon" aria-hidden="true"></i>
                <span>QL Sự cố</span>
              </router-link>
            </li>
          </template>

          <!-- MENU CHỈ DÀNH CHO MANAGER: NHÂN SỰ (HR) -->
          <template v-if="authStore.isManager && (authStore.user?.jobTitle === 'HR_MANAGER' || authStore.user?.title === 'HR_MANAGER')">
            <li class="sidebar-section-label">Nhân sự (HR)</li>
            <li class="nav-item">
              <router-link to="/employee/manager/hr-dashboard" class="nav-link menu-item">
                <i class="fas fa-calendar-check menu-icon" aria-hidden="true"></i>
                <span>Lịch & Phân ca</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/manager/staffs" class="nav-link menu-item">
                <i class="fas fa-users-cog menu-icon" aria-hidden="true"></i>
                <span>Hồ sơ Nhân sự</span>
              </router-link>
            </li>
          </template>

          <!-- MENU CHỈ DÀNH CHO MANAGER: KHÁCH HÀNG (CUSTOMER) -->
          <template v-if="authStore.isManager && (authStore.user?.jobTitle === 'CUSTOMER_MANAGER' || authStore.user?.title === 'CUSTOMER_MANAGER')">
            <li class="sidebar-section-label">CRM (Khách hàng)</li>
            <li class="nav-item">
              <router-link to="/employee/manager/customer-dashboard" class="nav-link menu-item">
                <i class="fas fa-chart-pie menu-icon" aria-hidden="true"></i>
                <span>Tổng quan CRM</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/manager/customer-list" class="nav-link menu-item">
                <i class="fas fa-users-viewfinder menu-icon" aria-hidden="true"></i>
                <span>Quản lý Tệp khách</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/manager/tier-config" class="nav-link menu-item">
                <i class="fas fa-gem menu-icon" aria-hidden="true"></i>
                <span>Cấu hình Hạng thẻ</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/manager/reviews-ai" class="nav-link menu-item">
                <i class="fas fa-robot menu-icon" aria-hidden="true"></i>
                <span>Đánh giá AI PhoBERT</span>
              </router-link>
            </li>
          </template>

          <!-- MENU CHÍNH CHO STAFF (LỄ TÂN) -->
          <template v-if="authStore.isStaff">
            <li class="sidebar-section-label">Nghiệp vụ Lễ tân</li>
            <li class="nav-item">
              <router-link to="/employee/staff/overview" class="nav-link menu-item">
                <i class="fas fa-chart-pie menu-icon" aria-hidden="true"></i>
                <span>Tổng quan</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/staff/timeline" class="nav-link menu-item">
                <i class="fas fa-calendar-check menu-icon" aria-hidden="true"></i>
                <span>Timeline & Walk-in</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/staff/bookings" class="nav-link menu-item">
                <i class="fas fa-list-check menu-icon" aria-hidden="true"></i>
                <span>Booking Online</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/staff/stay" class="nav-link menu-item">
                <i class="fas fa-bed menu-icon" aria-hidden="true"></i>
                <span>Khách đang ở</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/staff/history" class="nav-link menu-item">
                <i class="fas fa-clock-rotate-left menu-icon" aria-hidden="true"></i>
                <span>Lịch sử</span>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/employee/staff/rules" class="nav-link menu-item">
                <i class="fas fa-book menu-icon" aria-hidden="true"></i>
                <span>Quy định lễ tân</span>
              </router-link>
            </li>
          </template>
        </ul>
      </nav>

      <!-- Khu vực Cài đặt & Đăng xuất cố định dưới đáy Sidebar -->
      <div class="sidebar-footer p-3">
        <router-link to="/employee/settings" class="nav-link menu-item mb-2">
          <i class="fas fa-cog menu-icon" aria-hidden="true"></i>
          <span>Cài đặt</span>
        </router-link>

        <button @click="handleLogout" type="button" class="btn btn-logout w-100 fw-semibold d-flex align-items-center justify-content-center gap-2">
          <i class="fas fa-sign-out-alt" aria-hidden="true"></i>
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>

    <!-- NỘI DUNG BÊN PHẢI -->
    <div class="content-area d-flex flex-column">
      <!-- HEADER (TOPBAR) -->
      <header class="dashboard-topbar py-2 px-3 px-lg-4 d-flex justify-content-between align-items-center sticky-top z-2">
        <!-- Nút mở/thu gọn Sidebar cho cả Mobile, iPad dọc và iPad ngang/Desktop -->
        <div class="d-flex align-items-center gap-2">
          <!-- Nút mở Drawer trên màn hình < 992px (iPad dọc / Tablet / Mobile) -->
          <button
            type="button"
            class="btn topbar-icon-btn d-lg-none d-inline-flex align-items-center justify-content-center"
            @click="isSidebarOpen = true"
            :aria-expanded="isSidebarOpen"
            aria-controls="dashboardSidebar"
            aria-label="Mở menu điều hướng"
          >
            <i class="fas fa-bars fs-5" aria-hidden="true"></i>
          </button>

          <!-- Nút thu gọn/mở rộng Sidebar trên >= 992px (Rất hữu ích cho iPad xoay ngang khi xem bảng rộng / Timeline) -->
          <button
            type="button"
            class="btn topbar-icon-btn d-none d-lg-inline-flex align-items-center justify-content-center"
            @click="isDesktopCollapsed = !isDesktopCollapsed"
            :aria-expanded="!isDesktopCollapsed"
            aria-controls="dashboardSidebar"
            :aria-label="isDesktopCollapsed ? 'Mở rộng thanh menu trái' : 'Thu gọn thanh menu trái'"
            :title="isDesktopCollapsed ? 'Mở rộng menu' : 'Thu gọn menu để mở rộng không gian bảng'"
          >
            <i :class="isDesktopCollapsed ? 'fas fa-indent' : 'fas fa-outdent'" aria-hidden="true"></i>
          </button>

          <span class="font-serif fw-bold fs-5 d-lg-none text-body-emphasis">
            <span class="text-accent">IT</span>Hotel
          </span>

          <span class="badge role-badge d-none d-sm-inline-flex align-items-center gap-1 px-3 py-2 rounded-pill">
            <i class="fas fa-shield-halved" aria-hidden="true"></i>
            <span>{{ roleDisplayLabel }}</span>
          </span>
        </div>

        <!-- Cụm công cụ phải: Nút Sáng/Tối + Thông tin nhân sự -->
        <div class="d-flex align-items-center gap-2 gap-sm-3">
          <button
            type="button"
            class="btn topbar-icon-btn d-inline-flex align-items-center justify-content-center"
            @click="themeStore.toggleTheme()"
            :aria-label="themeStore.isDarkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'"
            :title="themeStore.isDarkMode ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối'"
          >
            <i :class="themeStore.isDarkMode ? 'fas fa-sun text-warning' : 'fas fa-moon'" aria-hidden="true"></i>
          </button>

          <div class="d-flex align-items-center gap-2 ps-2 border-start border-secondary-subtle">
            <div class="text-end d-none d-md-block lh-sm">
              <div class="fw-semibold text-body-emphasis" style="font-size: 0.9rem;">
                {{ authStore.user?.fullName || 'Nhân sự' }}
              </div>
              <div class="text-body-secondary" style="font-size: 0.78rem;">
                {{ roleDisplayLabel }}
              </div>
            </div>

            <router-link
              to="/employee/settings"
              class="topbar-avatar rounded-circle d-inline-flex justify-content-center align-items-center overflow-hidden text-decoration-none"
              title="Cài đặt tài khoản"
              aria-label="Cài đặt tài khoản"
            >
              <img
                v-if="authStore.user?.avatar"
                :src="resolveImageUrl(authStore.user.avatar, DEFAULT_IMAGES.AVATAR)"
                class="w-100 h-100 object-fit-cover"
                @error="handleImageError($event, DEFAULT_IMAGES.AVATAR)"
                alt=""
              >
              <i v-else class="fas fa-user" aria-hidden="true"></i>
            </router-link>
          </div>
        </div>
      </header>

      <!-- MAIN RENDER VIEW -->
      <main class="dashboard-main p-3 p-md-4 flex-grow-1">
        <router-view></router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useAuthStore } from '../stores/authStore'
import { useThemeStore } from '../stores/themeStore'
import { useRouter, useRoute } from 'vue-router'
import api from '../utils/axios'
import { resolveImageUrl, handleImageError, DEFAULT_IMAGES } from '../utils/formatters'

const authStore = useAuthStore()
const themeStore = useThemeStore()
const router = useRouter()
const route = useRoute()

const isSidebarOpen = ref(false)
const isDesktopCollapsed = ref(false)

// Tự động thu gọn ngăn kéo menu khi chuyển route trên màn hình nhỏ
watch(() => route.fullPath, () => {
  isSidebarOpen.value = false
})

const handleKeydown = (e) => {
  if (e.key === 'Escape' && isSidebarOpen.value) {
    isSidebarOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})

const roleDisplayLabel = computed(() => {
  if (authStore.isAdmin) return 'Quản trị viên'
  if (authStore.isManager) {
    const title = authStore.user?.jobTitle || authStore.user?.title
    if (title === 'OPERATION_MANAGER') return 'Quản lý Vận hành'
    if (title === 'HR_MANAGER') return 'Quản lý Nhân sự'
    if (title === 'CUSTOMER_MANAGER') return 'Quản lý CRM'
    return 'Quản lý'
  }
  if (authStore.isStaff) return 'Lễ tân'
  return 'Nhân sự'
})

const handleLogout = async () => {
  try {
    await api.post('/api/auth/logout')
  } catch (e) {}
  authStore.clearAuth()
  router.push('/employee/login')
}
</script>

<style scoped>
/* Khung tổng thể: Khóa cuộn ngoài trên Desktop, tự thích ứng trên Mobile */
.dashboard-shell {
  min-height: 100vh;
  height: 100vh;
  overflow: hidden;
  background-color: var(--color-bg);
}

/* SIDEBAR TRÁI */
.sidebar-container {
  width: 264px;
  min-width: 264px;
  height: 100vh;
  background-color: var(--color-sidebar-bg);
  color: #e2e8f0;
  border-right: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0;
  z-index: 1045;
  transition: transform var(--duration-normal) var(--ease-standard),
              margin-left var(--duration-normal) var(--ease-standard),
              width var(--duration-normal) var(--ease-standard),
              background-color var(--duration-normal) var(--ease-standard);
}

/* Tối ưu chiều rộng Sidebar vừa vặn trên iPad xoay ngang (992px - 1199px) và hỗ trợ thu gọn */
@media (min-width: 992px) and (max-width: 1199.98px) {
  .sidebar-container {
    width: 236px;
    min-width: 236px;
  }
  .sidebar-container.is-collapsed-desktop {
    margin-left: -236px;
  }
}

@media (min-width: 1200px) {
  .sidebar-container.is-collapsed-desktop {
    margin-left: -264px;
  }
}

.sidebar-header {
  min-height: 64px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.sidebar-logo {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-sm);
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  color: #1e3a8a;
  font-size: 1rem;
  flex-shrink: 0;
}

.sidebar-brand-accent {
  color: #fde68a;
}

.sidebar-subtitle {
  font-size: 0.75rem;
  color: #94a3b8;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.sidebar-close-btn {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-sm);
  color: #cbd5e1;
  background-color: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.sidebar-close-btn:hover {
  color: #ffffff;
  background-color: rgba(255, 255, 255, 0.14);
}

.sidebar-nav {
  overflow-y: auto;
}

.sidebar-nav::-webkit-scrollbar {
  width: 4px;
}

.sidebar-nav::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.18);
  border-radius: 4px;
}

.sidebar-section-label {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: #94a3b8;
  padding: 0.85rem 0.75rem 0.35rem;
}

.sidebar-section-label:first-child {
  padding-top: 0.15rem;
}

/* MỤC MENU: Vùng chạm >= 44px, màu active đồng bộ Design System */
.menu-item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-height: 44px;
  padding: 0.55rem 0.85rem;
  border-radius: var(--radius-sm);
  font-size: 0.9375rem;
  font-weight: 500;
  color: #cbd5e1;
  transition: background-color var(--duration-fast) var(--ease-standard),
              color var(--duration-fast) var(--ease-standard);
}

.menu-icon {
  width: 20px;
  text-align: center;
  font-size: 0.95rem;
  color: #94a3b8;
  flex-shrink: 0;
  transition: color var(--duration-fast) var(--ease-standard);
}

.menu-item:hover {
  background-color: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.menu-item:hover .menu-icon {
  color: #e2e8f0;
}

.menu-item.router-link-active {
  background-color: #2563eb;
  color: #ffffff !important;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.32);
}

.menu-item.router-link-active .menu-icon {
  color: #ffffff;
}

.sidebar-footer {
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.btn-logout {
  min-height: 44px;
  border-radius: var(--radius-sm);
  background-color: rgba(220, 38, 38, 0.15);
  border: 1px solid rgba(248, 113, 113, 0.35);
  color: #fca5a5;
}

.btn-logout:hover {
  background-color: var(--color-danger);
  border-color: var(--color-danger);
  color: #ffffff;
}

/* VÙNG NỘI DUNG PHẢI */
.content-area {
  flex: 1 1 auto;
  min-width: 0;
  height: 100vh;
  overflow-y: auto;
  background-color: var(--color-bg);
}

.content-area::-webkit-scrollbar {
  width: 8px;
}

.content-area::-webkit-scrollbar-thumb {
  background-color: var(--color-border-strong);
  border-radius: 4px;
}

/* TOPBAR */
.dashboard-topbar {
  min-height: 64px;
  background-color: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-xs);
}

.topbar-icon-btn {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-muted);
  color: var(--color-text);
}

.topbar-icon-btn:hover {
  background-color: var(--color-primary-subtle);
  border-color: var(--color-primary-text);
  color: var(--color-primary-text);
}

.role-badge {
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  border: 1px solid rgba(59, 130, 246, 0.25);
  font-weight: 600;
  font-size: 0.8125rem;
}

.topbar-avatar {
  width: 40px;
  height: 40px;
  border: 2px solid var(--color-primary);
  background-color: var(--color-primary);
  color: #ffffff;
  flex-shrink: 0;
}

/* Nâng lớp bề mặt cho các Card con vốn dùng bg-body-tertiary & chống ép hẹp ô select trong thanh công cụ flex */
.dashboard-main :deep(.card.bg-body-tertiary) {
  background-color: var(--color-surface) !important;
  border: 1px solid var(--color-border) !important;
}

.dashboard-main :deep(.d-flex > .form-select:not([class*="w-"])) {
  width: auto;
  flex-shrink: 0;
}

/* RESPONSIVE DRAWER (< 992px) */
@media (max-width: 991.98px) {
  .sidebar-container {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    transform: translateX(-100%);
    box-shadow: var(--shadow-lg);
  }

  .sidebar-container.is-open {
    transform: translateX(0);
  }

  .sidebar-backdrop {
    position: fixed;
    inset: 0;
    background-color: rgba(2, 6, 23, 0.58);
    backdrop-filter: blur(2px);
    -webkit-backdrop-filter: blur(2px);
    z-index: 1040;
  }
}

.object-fit-cover {
  object-fit: cover;
}
</style>
