<template>
  <div class="d-flex flex-column min-vh-100 customer-shell">
    <!-- ===================================================================
         HEADER / NAVBAR (Gọn gàng trên Mobile, Đầy đủ trên Desktop >= 992px)
         =================================================================== -->
    <nav
      class="navbar navbar-expand-lg navbar-dark sticky-top customer-navbar"
      :class="{ 'is-scrolled': isScrolled }"
      aria-label="Điều hướng chính"
    >
      <div class="container customer-nav-inner">
        <!-- Khu vực 1: Brand Logo (Playfair Display nhận diện thương hiệu 5 sao) -->
        <router-link class="navbar-brand fw-bold d-flex align-items-center gap-2 py-0 me-0 flex-shrink-0" to="/home">
          <span class="brand-emblem d-inline-flex align-items-center justify-content-center" aria-hidden="true">
            <i class="fas fa-hotel"></i>
          </span>
          <span class="d-flex flex-column lh-1">
            <span class="font-serif brand-wordmark">IT<span class="brand-accent">Hotel</span></span>
            <span class="brand-sublabel d-none d-xxl-inline">Luxury Stay</span>
          </span>
        </router-link>

        <!-- Cụm nút nhanh trên Mobile (< 992px): Đổi giao diện Sáng/Tối + Mở Drawer Menu -->
        <div class="d-flex align-items-center gap-2 d-lg-none">
          <button
            type="button"
            class="btn header-icon-btn d-inline-flex align-items-center justify-content-center"
            @click="themeStore.toggleTheme()"
            :aria-label="themeStore.isDarkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'"
          >
            <i :class="themeStore.isDarkMode ? 'fas fa-sun text-warning' : 'fas fa-moon'" aria-hidden="true"></i>
          </button>

          <button
            type="button"
            class="btn header-icon-btn d-inline-flex align-items-center justify-content-center"
            :aria-expanded="isDrawerOpen"
            aria-controls="customerMobileDrawer"
            aria-label="Mở menu mở rộng"
            @click="isDrawerOpen = true"
          >
            <i class="fas fa-bars fs-5" aria-hidden="true"></i>
          </button>
        </div>

        <!-- Menu Ngang chỉ hiển thị trên Desktop (>= 992px) -->
        <div class="d-none d-lg-flex align-items-center flex-grow-1 min-w-0">
          <!-- Khu vực 2: Điều hướng chính (Typographic links + Thanh chỉ báo ánh vàng) -->
          <ul class="navbar-nav customer-nav-list mx-auto align-items-center">
            <li class="nav-item">
              <router-link class="nav-link nav-menu-link" to="/home">Trang chủ</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link nav-menu-link" to="/rooms">Phòng nghỉ</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link nav-menu-link" to="/services">Dịch vụ</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link nav-menu-link" to="/guide">Hướng dẫn</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link nav-menu-link" to="/about">Về chúng tôi</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link nav-menu-link" to="/reviews">Đánh giá</router-link>
            </li>
          </ul>

          <!-- Khu vực 3: Tiện ích (Weather + Theme) & Xác thực tài khoản -->
          <div class="d-flex align-items-center gap-2 flex-shrink-0">
            <div class="d-flex align-items-center gap-2">
              <WeatherWidget />

              <button
                type="button"
                class="btn header-icon-btn header-icon-btn-desktop d-inline-flex align-items-center justify-content-center"
                @click="themeStore.toggleTheme()"
                :aria-label="themeStore.isDarkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'"
                :title="themeStore.isDarkMode ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối'"
              >
                <i :class="themeStore.isDarkMode ? 'fas fa-sun text-warning' : 'fas fa-moon'" aria-hidden="true"></i>
              </button>
            </div>

            <span class="nav-vertical-divider" aria-hidden="true"></span>

            <!-- CHƯA ĐĂNG NHẬP: Nút phụ Ghost + 1 Nút chính Vàng Champagne nổi bật -->
            <div v-if="!authStore.isAuthenticated" class="d-flex align-items-center gap-1">
              <router-link to="/login" class="btn btn-nav-ghost rounded-pill px-3">
                Đăng nhập
              </router-link>
              <router-link to="/register" class="btn btn-nav-cta rounded-pill px-3 px-xl-4">
                Đăng ký
              </router-link>
            </div>

            <!-- ĐÃ ĐĂNG NHẬP -->
            <template v-else>
              <div class="dropdown">
                <button
                  class="btn user-pill-btn dropdown-toggle d-inline-flex align-items-center rounded-pill ps-1 pe-3 py-1"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <span class="user-avatar-wrap d-inline-flex align-items-center justify-content-center rounded-circle overflow-hidden me-2">
                    <img
                      v-if="authStore.user?.avatar"
                      :src="getImageUrl(authStore.user.avatar)"
                      alt=""
                      class="w-100 h-100 object-fit-cover"
                      @error="handleImageError"
                    >
                    <i v-else class="fas fa-user" aria-hidden="true"></i>
                  </span>
                  <span class="fw-semibold text-truncate" style="max-width: 130px;">
                    {{ authStore.user?.fullName || 'Tài khoản' }}
                  </span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end mt-2 py-2">
                  <li class="px-3 py-1 border-bottom mb-1">
                    <div class="text-xs text-body-secondary">Xin chào</div>
                    <div class="fw-bold text-body-emphasis small text-truncate" style="max-width: 190px;">
                      {{ authStore.user?.fullName || 'Quý khách' }}
                    </div>
                  </li>
                  <li>
                    <router-link class="dropdown-item py-2 fw-medium d-flex align-items-center gap-2" to="/customer/profile">
                      <i class="fas fa-id-card text-primary" style="width: 18px;" aria-hidden="true"></i>
                      <span>Hồ sơ cá nhân</span>
                    </router-link>
                  </li>
                  <li>
                    <router-link class="dropdown-item py-2 fw-medium d-flex align-items-center gap-2" to="/customer/settings">
                      <i class="fas fa-sliders-h text-primary" style="width: 18px;" aria-hidden="true"></i>
                      <span>Cài đặt giao diện</span>
                    </router-link>
                  </li>
                  <li><hr class="dropdown-divider my-1"></li>
                  <li>
                    <button type="button" class="dropdown-item py-2 fw-semibold text-danger d-flex align-items-center gap-2" @click="handleLogout">
                      <i class="fas fa-sign-out-alt" style="width: 18px;" aria-hidden="true"></i>
                      <span>Đăng xuất</span>
                    </button>
                  </li>
                </ul>
              </div>
            </template>
          </div>
        </div>
      </div>
    </nav>

    <!-- ===================================================================
         NGĂN KÉO MENU TRƯỢT TRÊN MOBILE / TABLET (< 992px)
         =================================================================== -->
    <div
      v-if="isDrawerOpen"
      class="mobile-drawer-backdrop d-lg-none"
      @click="isDrawerOpen = false"
      aria-hidden="true"
    ></div>

    <aside
      id="customerMobileDrawer"
      class="mobile-drawer d-flex flex-column d-lg-none"
      :class="{ 'is-open': isDrawerOpen }"
      aria-label="Menu khách hàng trên di động"
    >
      <!-- Đầu Drawer -->
      <div class="mobile-drawer-header d-flex align-items-center justify-content-between px-3 py-3">
        <span class="font-serif fw-bold fs-5 text-body-emphasis">
          <span class="text-accent">IT</span>Hotel Menu
        </span>
        <button
          type="button"
          class="btn drawer-close-btn d-inline-flex align-items-center justify-content-center"
          @click="isDrawerOpen = false"
          aria-label="Đóng menu"
        >
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>

      <!-- Nội dung cuộn của Drawer -->
      <div class="mobile-drawer-body flex-grow-1 p-3 d-flex flex-column gap-3">
        <!-- Khối Tài khoản / Đăng nhập -->
        <div v-if="authStore.isAuthenticated" class="drawer-user-card p-3 d-flex align-items-center gap-3">
          <span class="drawer-avatar rounded-circle overflow-hidden d-inline-flex align-items-center justify-content-center flex-shrink-0">
            <img
              v-if="authStore.user?.avatar"
              :src="getImageUrl(authStore.user.avatar)"
              alt=""
              class="w-100 h-100 object-fit-cover"
              @error="handleImageError"
            >
            <i v-else class="fas fa-user" aria-hidden="true"></i>
          </span>
          <div class="min-w-0 flex-grow-1">
            <div class="fw-bold text-body-emphasis text-truncate">
              {{ authStore.user?.fullName || 'Khách hàng' }}
            </div>
            <router-link to="/customer/profile" class="small text-primary text-decoration-none fw-semibold">
              Xem hồ sơ & đặt phòng <i class="fas fa-chevron-right ms-1" style="font-size: 0.7rem;" aria-hidden="true"></i>
            </router-link>
          </div>
        </div>

        <div v-else class="d-grid grid-cols-2 gap-2">
          <div class="row g-2">
            <div class="col-6">
              <router-link to="/login" class="btn btn-outline-primary w-100 drawer-cta-btn">
                Đăng nhập
              </router-link>
            </div>
            <div class="col-6">
              <router-link to="/register" class="btn btn-accent w-100 drawer-cta-btn">
                Đăng ký
              </router-link>
            </div>
          </div>
        </div>

        <!-- Thời tiết hiển thị gọn đẹp trong Drawer -->
        <WeatherWidget drawer />

        <!-- Danh sách liên kết đầy đủ (Vùng chạm >= 48px) -->
        <div>
          <div class="drawer-section-title">Khám phá</div>
          <nav class="d-flex flex-column gap-1">
            <router-link to="/home" class="drawer-nav-link">
              <i class="fas fa-compass drawer-nav-icon" aria-hidden="true"></i>
              <span>Trang chủ</span>
            </router-link>
            <router-link to="/rooms" class="drawer-nav-link">
              <i class="fas fa-bed drawer-nav-icon" aria-hidden="true"></i>
              <span>Phòng nghỉ & Đặt phòng</span>
            </router-link>
            <router-link to="/services" class="drawer-nav-link">
              <i class="fas fa-concierge-bell drawer-nav-icon" aria-hidden="true"></i>
              <span>Dịch vụ khách sạn</span>
            </router-link>
            <router-link to="/reviews" class="drawer-nav-link">
              <i class="fas fa-star drawer-nav-icon" aria-hidden="true"></i>
              <span>Đánh giá từ khách hàng</span>
            </router-link>
            <router-link to="/guide" class="drawer-nav-link">
              <i class="fas fa-book-open drawer-nav-icon" aria-hidden="true"></i>
              <span>Hướng dẫn đặt phòng</span>
            </router-link>
            <router-link to="/about" class="drawer-nav-link">
              <i class="fas fa-building drawer-nav-icon" aria-hidden="true"></i>
              <span>Về chúng tôi</span>
            </router-link>
          </nav>
        </div>

        <div>
          <div class="drawer-section-title">Tiện ích & Chính sách</div>
          <nav class="d-flex flex-column gap-1">
            <router-link v-if="authStore.isAuthenticated" to="/customer/settings" class="drawer-nav-link">
              <i class="fas fa-sliders-h drawer-nav-icon" aria-hidden="true"></i>
              <span>Cài đặt tài khoản</span>
            </router-link>
            <button type="button" class="drawer-nav-link text-start border-0 bg-transparent w-100" @click="themeStore.toggleTheme()">
              <i :class="themeStore.isDarkMode ? 'fas fa-sun text-warning' : 'fas fa-moon'" class="drawer-nav-icon" aria-hidden="true"></i>
              <span>Giao diện: {{ themeStore.isDarkMode ? 'Chế độ Tối' : 'Chế độ Sáng' }}</span>
            </button>
            <router-link to="/policy" class="drawer-nav-link">
              <i class="fas fa-shield-alt drawer-nav-icon" aria-hidden="true"></i>
              <span>Điều khoản & Chính sách</span>
            </router-link>
          </nav>
        </div>
      </div>

      <!-- Chân Drawer (Nút Đăng xuất khi đã đăng nhập) -->
      <div v-if="authStore.isAuthenticated" class="mobile-drawer-footer p-3">
        <button
          type="button"
          class="btn btn-outline-danger w-100 drawer-cta-btn d-flex align-items-center justify-content-center gap-2"
          @click="handleLogout"
        >
          <i class="fas fa-sign-out-alt" aria-hidden="true"></i>
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>

    <!-- ===================================================================
         MAIN CONTENT
         =================================================================== -->
    <main class="flex-grow-1 customer-main">
      <router-view />
    </main>

    <!-- ===================================================================
         FOOTER (ẨN KHI Ở TRANG PROFILE/SETTINGS)
         =================================================================== -->
    <footer v-if="!isDashboardRoute" class="customer-footer pt-5 pb-4 mt-auto">
      <div class="container">
        <div class="row g-4">
          <!-- Cột 1: Thương hiệu -->
          <div class="col-lg-4 col-md-12">
            <h4 class="fw-bold mb-2 font-serif text-white">
              <span class="footer-brand-accent">IT</span>Hotel
            </h4>
            <p class="footer-text mb-3" style="max-width: 380px;">
              Hệ thống đặt phòng & quản trị lưu trú tiêu chuẩn 5 sao — trải nghiệm thanh lịch, nhanh chóng và minh bạch.
            </p>
            <div class="d-flex gap-2">
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                class="footer-social-btn d-inline-flex align-items-center justify-content-center rounded-circle"
                aria-label="Theo dõi ITHotel trên Facebook"
              >
                <i class="fab fa-facebook-f" aria-hidden="true"></i>
              </a>
              <a
                href="https://www.tiktok.com/"
                target="_blank"
                rel="noopener noreferrer"
                class="footer-social-btn d-inline-flex align-items-center justify-content-center rounded-circle"
                aria-label="Theo dõi ITHotel trên TikTok"
              >
                <i class="fab fa-tiktok" aria-hidden="true"></i>
              </a>
            </div>
          </div>

          <!-- Cột 2: Chính sách & Liên kết (Chia 2 cột gọn trên Mobile >= 576px) -->
          <div class="col-lg-4 col-sm-6">
            <h5 class="footer-heading text-uppercase fw-bold mb-3">Chính sách & Pháp lý</h5>
            <ul class="list-unstyled mb-0 d-flex flex-column gap-2">
              <li>
                <router-link to="/policy#dieu-khoan" class="footer-link">
                  Điều khoản dịch vụ
                </router-link>
              </li>
              <li>
                <router-link to="/policy#huy-phong" class="footer-link">
                  Chính sách hủy phòng
                </router-link>
              </li>
              <li>
                <router-link to="/policy#phu-thu" class="footer-link">
                  Chính sách phụ thu
                </router-link>
              </li>
              <li>
                <router-link to="/business-license" class="footer-link">
                  Giấy phép kinh doanh
                </router-link>
              </li>
            </ul>
          </div>

          <!-- Cột 3: Thông tin liên hệ -->
          <div class="col-lg-4 col-sm-6">
            <h5 class="footer-heading text-uppercase fw-bold mb-3">Liên hệ</h5>
            <ul class="list-unstyled mb-0 d-flex flex-column gap-2 footer-text">
              <li class="d-flex align-items-start gap-2">
                <i class="fas fa-map-marker-alt footer-icon mt-1" aria-hidden="true"></i>
                <span>Đường 3/2, Quận Ninh Kiều, Cần Thơ</span>
              </li>
              <li class="d-flex align-items-center gap-2">
                <i class="fas fa-phone-alt footer-icon" aria-hidden="true"></i>
                <a href="tel:+84909999999" class="footer-link">(+84) 0909 999 999</a>
              </li>
              <li class="d-flex align-items-center gap-2">
                <i class="fas fa-envelope footer-icon" aria-hidden="true"></i>
                <a href="mailto:support@ithotel.vn" class="footer-link">support@ithotel.vn</a>
              </li>
            </ul>
          </div>
        </div>

        <hr class="footer-divider my-4">
        <div class="text-center footer-copyright">
          &copy; 2026 ITHotel. Designed by IT Group.
        </div>
      </div>
    </footer>

    <!-- ===================================================================
         THANH ĐIỀU HƯỚNG ĐÁY CHO MOBILE / TABLET (< 992px, <= 5 MỤC CHUẨN APP)
         =================================================================== -->
    <nav class="mobile-bottom-nav d-lg-none" aria-label="Điều hướng nhanh trên di động">
      <router-link to="/home" class="bottom-nav-item" :class="{ 'is-active': route.path === '/home' || route.path === '/' }">
        <i class="fas fa-compass bottom-nav-icon" aria-hidden="true"></i>
        <span class="bottom-nav-label">Trang chủ</span>
      </router-link>

      <router-link to="/rooms" class="bottom-nav-item" :class="{ 'is-active': route.path.startsWith('/rooms') || route.path.startsWith('/booking') }">
        <i class="fas fa-bed bottom-nav-icon" aria-hidden="true"></i>
        <span class="bottom-nav-label">Đặt phòng</span>
      </router-link>

      <router-link to="/services" class="bottom-nav-item" :class="{ 'is-active': route.path.startsWith('/services') }">
        <i class="fas fa-concierge-bell bottom-nav-icon" aria-hidden="true"></i>
        <span class="bottom-nav-label">Dịch vụ</span>
      </router-link>

      <router-link to="/reviews" class="bottom-nav-item" :class="{ 'is-active': route.path.startsWith('/reviews') }">
        <i class="fas fa-star bottom-nav-icon" aria-hidden="true"></i>
        <span class="bottom-nav-label">Đánh giá</span>
      </router-link>

      <router-link
        :to="authStore.isAuthenticated ? '/customer/profile' : '/login'"
        class="bottom-nav-item"
        :class="{ 'is-active': route.path.startsWith('/customer') || route.path === '/login' || route.path === '/register' }"
      >
        <i class="fas fa-user bottom-nav-icon" aria-hidden="true"></i>
        <span class="bottom-nav-label">{{ authStore.isAuthenticated ? 'Hồ sơ' : 'Tài khoản' }}</span>
      </router-link>
    </nav>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useAuthStore } from '../stores/authStore'
import { useThemeStore } from '../stores/themeStore'
import { useRouter, useRoute } from 'vue-router'
import api from '../utils/axios'
import WeatherWidget from '../components/WeatherWidget.vue'

const authStore = useAuthStore()
const themeStore = useThemeStore()
const router = useRouter()
const route = useRoute()

const isDrawerOpen = ref(false)
const isScrolled = ref(false)

// Tự động đóng Drawer khi chuyển trang & khóa cuộn nền khi mở Drawer
watch(() => route.fullPath, () => {
  isDrawerOpen.value = false
})

watch(isDrawerOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

const handleKeydown = (e) => {
  if (e.key === 'Escape' && isDrawerOpen.value) {
    isDrawerOpen.value = false
  }
}

const handleScroll = () => {
  isScrolled.value = window.scrollY > 12
}

onMounted(() => {
  handleScroll()
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('scroll', handleScroll)
})

// Ẩn footer khi đang ở trang Profile hoặc Settings
const isDashboardRoute = computed(() => {
  return route.path.includes('/customer/profile') || route.path.includes('/customer/settings')
})

const backendBaseUrl = 'https://api.ct296.id.vn'
const defaultAvatar = `${backendBaseUrl}/image/default_avatar_customer.jpg`

const getImageUrl = (path) => {
  if (!path) return defaultAvatar
  return path.startsWith('http') ? path : `${backendBaseUrl}${path}`
}

const handleImageError = (e) => {
  e.target.src = defaultAvatar
}

const handleLogout = async () => {
  try {
    await api.post('/api/auth/logout')
  } catch (error) {
    console.error('Lỗi khi gọi API logout:', error)
  } finally {
    isDrawerOpen.value = false
    authStore.clearAuth()
    router.push('/login')
  }
}
</script>

<style scoped>
/* ==========================================================================
   TOP NAVBAR (Luxury Hospitality Glass & Safe-area aware)
   ========================================================================== */
.customer-navbar {
  background: linear-gradient(90deg, rgba(14, 27, 66, 0.97) 0%, rgba(23, 45, 105, 0.96) 52%, rgba(16, 33, 80, 0.97) 100%);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(253, 230, 138, 0.18);
  box-shadow: 0 2px 14px -4px rgba(15, 23, 42, 0.22);
  padding-top: max(0.55rem, env(safe-area-inset-top, 0px));
  padding-bottom: 0.55rem;
  min-height: 64px;
  transition: box-shadow var(--duration-normal) var(--ease-standard),
              background var(--duration-normal) var(--ease-standard),
              border-color var(--duration-normal) var(--ease-standard);
}

.customer-navbar.is-scrolled {
  box-shadow: 0 10px 28px -8px rgba(2, 6, 23, 0.42);
  border-bottom-color: rgba(253, 230, 138, 0.28);
}

:global([data-bs-theme="dark"]) .customer-navbar {
  background: linear-gradient(90deg, rgba(9, 14, 28, 0.95) 0%, rgba(15, 23, 42, 0.94) 52%, rgba(11, 18, 35, 0.95) 100%);
  border-bottom-color: rgba(253, 230, 138, 0.14);
}

.customer-nav-inner {
  gap: 0.75rem;
}

@media (min-width: 1200px) {
  .customer-nav-inner {
    gap: 1.25rem;
  }
}

.brand-emblem {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, #fef3c7 0%, #fbbf24 100%);
  border: 1px solid rgba(255, 255, 255, 0.45);
  color: #0f172a;
  font-size: 0.95rem;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.22);
  flex-shrink: 0;
  transition: transform var(--duration-fast) var(--ease-standard);
}

.navbar-brand:hover .brand-emblem {
  transform: translateY(-1px);
}

.brand-wordmark {
  font-size: 1.4rem;
  letter-spacing: 0.02em;
  color: #ffffff;
}

.brand-sublabel {
  font-family: var(--font-body);
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: rgba(253, 230, 138, 0.8);
  margin-top: 2px;
}

@media (min-width: 992px) {
  .brand-emblem {
    width: 38px;
    height: 38px;
  }
  .brand-wordmark {
    font-size: 1.5rem;
  }
}

.brand-accent {
  color: #fde68a;
}

/* Touch targets >= 44x44px trên Mobile, gọn gàng trên Desktop nhưng vẫn mở rộng vùng bấm */
.header-icon-btn {
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-pill);
  border: 1px solid rgba(255, 255, 255, 0.16);
  background-color: rgba(255, 255, 255, 0.07);
  color: rgba(255, 255, 255, 0.92);
}

.header-icon-btn-desktop {
  width: 36px;
  height: 36px;
  font-size: 0.875rem;
}

/* Mở rộng vùng chạm ẩn đạt 44x44px chuẩn WCAG 2.2 / Apple HIG mà không làm thô thanh Nav */
.header-icon-btn-desktop::after {
  content: '';
  position: absolute;
  inset: -4px;
}

.header-icon-btn:hover {
  background-color: rgba(255, 255, 255, 0.16);
  border-color: rgba(253, 230, 138, 0.35);
  color: #ffffff;
}

/* Menu điều hướng Desktop — Typographic Links + Thanh gạch chân Vàng Champagne */
.customer-nav-list {
  gap: 0.15rem;
}

@media (min-width: 1200px) {
  .customer-nav-list {
    gap: 0.35rem;
  }
}

.navbar-nav .nav-menu-link {
  position: relative;
  font-family: var(--font-body);
  font-size: 0.875rem;
  font-weight: 500;
  color: rgba(248, 250, 252, 0.82);
  white-space: nowrap;
  min-height: 40px;
  padding: 0.45rem 0.65rem;
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  transition: color var(--duration-fast) var(--ease-standard),
              background-color var(--duration-fast) var(--ease-standard);
}

@media (min-width: 1200px) {
  .navbar-nav .nav-menu-link {
    font-size: 0.925rem;
    padding: 0.45rem 0.85rem;
  }
}

.navbar-nav .nav-menu-link::after {
  content: '';
  position: absolute;
  left: 0.65rem;
  right: 0.65rem;
  bottom: 4px;
  height: 2px;
  border-radius: var(--radius-pill);
  background: linear-gradient(90deg, #fde68a 0%, #f59e0b 100%);
  transform: scaleX(0);
  transform-origin: center;
  opacity: 0;
  transition: transform var(--duration-normal) var(--ease-standard),
              opacity var(--duration-normal) var(--ease-standard);
}

@media (min-width: 1200px) {
  .navbar-nav .nav-menu-link::after {
    left: 0.85rem;
    right: 0.85rem;
  }
}

.navbar-nav .nav-menu-link:hover {
  color: #ffffff;
  background-color: rgba(255, 255, 255, 0.07);
}

.navbar-nav .nav-menu-link:hover::after {
  transform: scaleX(0.45);
  opacity: 0.65;
}

.navbar-nav .nav-menu-link.router-link-active {
  font-weight: 600;
  color: #ffffff;
  background-color: rgba(253, 230, 138, 0.1);
}

.navbar-nav .nav-menu-link.router-link-active::after {
  transform: scaleX(1);
  opacity: 1;
}

/* Vạch ngăn tinh tế giữa vùng Tiện ích và vùng Tài khoản */
.nav-vertical-divider {
  width: 1px;
  height: 22px;
  background-color: rgba(255, 255, 255, 0.16);
  margin: 0 0.15rem;
  flex-shrink: 0;
}

/* Nút Đăng nhập dạng Ghost (Secondary Action - Không tranh chấp viền với CTA chính) */
.btn-nav-ghost {
  min-height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  background-color: transparent;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 600;
  font-size: 0.875rem;
  white-space: nowrap;
}

.btn-nav-ghost:hover {
  background-color: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.18);
  color: #ffffff;
}

/* Nút Đăng ký Vàng Champagne (Single Primary CTA - Độ tương phản > 8.8:1 chuẩn WCAG AAA) */
.btn-nav-cta {
  min-height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #fde68a 0%, #f59e0b 100%);
  border: 1px solid rgba(254, 243, 199, 0.65);
  color: #0f172a;
  font-weight: 700;
  font-size: 0.875rem;
  white-space: nowrap;
  box-shadow: 0 2px 10px rgba(245, 158, 11, 0.25);
}

.btn-nav-cta:hover,
.btn-nav-cta:focus {
  background: linear-gradient(135deg, #fef3c7 0%, #fbbf24 100%);
  border-color: #fef3c7;
  color: #090d16;
  box-shadow: 0 4px 14px rgba(251, 191, 36, 0.38);
  transform: translateY(-1px);
}

.user-pill-btn {
  min-height: 40px;
  border: 1px solid rgba(253, 230, 138, 0.28);
  background-color: rgba(255, 255, 255, 0.09);
  color: #ffffff;
  font-size: 0.875rem;
}

.user-pill-btn:hover,
.user-pill-btn:focus {
  background-color: rgba(255, 255, 255, 0.16);
  border-color: rgba(253, 230, 138, 0.5);
  color: #ffffff;
}

.user-avatar-wrap {
  width: 30px;
  height: 30px;
  background-color: #fef3c7;
  border: 1.5px solid rgba(253, 230, 138, 0.8);
  color: #0f172a;
  font-size: 0.8rem;
  flex-shrink: 0;
}

/* ==========================================================================
   MOBILE SLIDE-OVER DRAWER (< 992px)
   ========================================================================== */
.mobile-drawer-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(2, 6, 23, 0.6);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  z-index: 1050;
}

.mobile-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(86vw, 340px);
  background-color: var(--color-surface);
  color: var(--color-text);
  border-left: 1px solid var(--color-border);
  box-shadow: var(--shadow-lg);
  z-index: 1055;
  transform: translateX(100%);
  transition: transform var(--duration-normal) var(--ease-standard),
              background-color var(--duration-normal) var(--ease-standard);
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

.mobile-drawer.is-open {
  transform: translateX(0);
}

.mobile-drawer-header {
  border-bottom: 1px solid var(--color-border);
  min-height: 60px;
}

.drawer-close-btn {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-muted);
  color: var(--color-text);
}

.mobile-drawer-body {
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.drawer-user-card {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.drawer-avatar {
  width: 46px;
  height: 46px;
  background-color: var(--color-primary);
  color: #ffffff;
}

.drawer-cta-btn {
  min-height: 46px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.drawer-section-title {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--color-text-muted);
  padding: 0.25rem 0.5rem 0.4rem;
}

.drawer-nav-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 48px;
  padding: 0.6rem 0.75rem;
  border-radius: var(--radius-sm);
  color: var(--color-text);
  text-decoration: none;
  font-size: 0.9375rem;
  font-weight: 500;
  transition: background-color var(--duration-fast) var(--ease-standard),
              color var(--duration-fast) var(--ease-standard);
}

.drawer-nav-icon {
  width: 22px;
  text-align: center;
  color: var(--color-text-muted);
  font-size: 1rem;
  flex-shrink: 0;
}

.drawer-nav-link:hover {
  background-color: var(--color-surface-muted);
  color: var(--color-primary-text);
}

.drawer-nav-link.router-link-active {
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  font-weight: 600;
}

.drawer-nav-link.router-link-active .drawer-nav-icon {
  color: var(--color-primary-text);
}

.mobile-drawer-footer {
  border-top: 1px solid var(--color-border);
}

/* ==========================================================================
   MAIN CONTENT & MOBILE BOTTOM TAB BAR COEXISTENCE
   ========================================================================== */
.customer-main {
  background-color: var(--color-bg);
}

/* Chừa khoảng trống đáy trên Mobile/Tablet để nội dung & Footer không bị Bottom Nav che khuất */
@media (max-width: 991.98px) {
  .customer-shell {
    padding-bottom: calc(64px + env(safe-area-inset-bottom, 0px));
  }
}

/* ==========================================================================
   MOBILE BOTTOM NAVIGATION BAR (<= 5 mục, chuẩn thao tác ngón cái)
   ========================================================================== */
.mobile-bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1040;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  background-color: var(--color-surface);
  border-top: 1px solid var(--color-border);
  box-shadow: 0 -4px 16px rgba(15, 23, 42, 0.08);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

.bottom-nav-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-height: 62px;
  padding: 6px 4px;
  text-decoration: none;
  color: var(--color-text-muted);
  transition: color var(--duration-fast) var(--ease-standard),
              background-color var(--duration-fast) var(--ease-standard);
}

.bottom-nav-item:active {
  background-color: var(--color-surface-muted);
}

.bottom-nav-icon {
  font-size: 1.1rem;
  line-height: 1;
}

.bottom-nav-label {
  font-size: 0.72rem;
  font-weight: 500;
  line-height: 1.15;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.bottom-nav-item.is-active {
  color: var(--color-primary-text);
}

.bottom-nav-item.is-active .bottom-nav-label {
  font-weight: 700;
}

.bottom-nav-item.is-active::before {
  content: '';
  position: absolute;
  top: 0;
  left: 25%;
  right: 25%;
  height: 3px;
  border-radius: 0 0 4px 4px;
  background-color: var(--color-primary-text);
}

/* ==========================================================================
   FOOTER (WCAG AA >= 4.5:1)
   ========================================================================== */
.customer-footer {
  background-color: var(--color-footer-bg);
  color: #e2e8f0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.footer-brand-accent {
  color: #fbbf24;
}

.footer-heading {
  font-family: var(--font-body);
  font-size: 0.875rem;
  letter-spacing: 0.08em;
  color: #fbbf24;
}

.footer-text {
  font-size: 0.9375rem;
  line-height: 1.6;
  color: #cbd5e1;
}

.footer-icon {
  color: #fbbf24;
  width: 18px;
  text-align: center;
  flex-shrink: 0;
}

.footer-link {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  color: #cbd5e1;
  text-decoration: none;
  font-size: 0.9375rem;
  transition: color var(--duration-fast) var(--ease-standard);
}

.footer-link:hover {
  color: #ffffff;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.footer-social-btn {
  width: 44px;
  height: 44px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background-color: rgba(255, 255, 255, 0.06);
  color: #f8fafc;
  text-decoration: none;
  transition: background-color var(--duration-fast) var(--ease-standard),
              border-color var(--duration-fast) var(--ease-standard),
              color var(--duration-fast) var(--ease-standard);
}

.footer-social-btn:hover {
  background-color: var(--color-accent);
  border-color: var(--color-accent);
  color: #ffffff;
}

.footer-divider {
  border-color: rgba(255, 255, 255, 0.14);
}

.footer-copyright {
  font-size: 0.875rem;
  color: #94a3b8;
}

.object-fit-cover {
  object-fit: cover;
}
</style>
