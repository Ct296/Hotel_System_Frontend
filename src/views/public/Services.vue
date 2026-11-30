<template>
  <div class="public-page min-vh-100 pb-5">
    <!-- BANNER ĐẦU TRANG GỌN GÀNG TRÊN MOBILE -->
    <section class="position-relative hero-section d-flex align-items-center justify-content-center text-center text-white">
      <div class="hero-overlay" aria-hidden="true"></div>
      <div class="container position-relative z-2 px-3">
        <span class="hero-eyebrow d-inline-flex align-items-center text-uppercase tracking-wider mb-2 px-3 py-1 rounded-pill">
          Phục vụ tận phòng
        </span>
        <h1 class="hero-title fw-bold mb-2 font-serif">Dịch Vụ &amp; Tiện Ích</h1>
        <p class="hero-subtitle mb-0 mx-auto">Nâng tầm trải nghiệm nghỉ dưỡng trọn vẹn tại ITHotel</p>
      </div>
    </section>

    <div class="container px-3 mt-4">
      <div class="row g-4">
        <!-- CỘT TRÁI (9 CỘT): DANH SÁCH DỊCH VỤ -->
        <div class="col-12 col-lg-9">
          <div class="surface-card p-3 mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div class="fw-bold text-body-emphasis small">
              <i class="fas fa-concierge-bell text-primary me-2" aria-hidden="true"></i>Danh mục dịch vụ tại phòng ({{ filteredServices.length }})
            </div>
            <div class="input-group service-search-wrap">
              <span class="input-group-text search-addon" aria-hidden="true">
                <i class="fas fa-search"></i>
              </span>
              <input
                type="text"
                v-model="searchQuery"
                class="form-control search-input"
                placeholder="Tìm tên dịch vụ..."
                aria-label="Tìm tên dịch vụ"
              >
              <button v-if="searchQuery" class="btn btn-outline-secondary" type="button" @click="searchQuery = ''" aria-label="Xóa tìm kiếm">
                <i class="fas fa-times" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <!-- Loading -->
          <div v-if="isLoading" class="text-center py-5">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Đang tải...</span>
            </div>
            <p class="mt-3 text-body-secondary fw-semibold small">Đang tải danh sách dịch vụ...</p>
          </div>

          <!-- Lưới thẻ dịch vụ (2 cột gọn trên điện thoại, 3 cột trên Tablet/Desktop) -->
          <div v-else class="row g-2 g-sm-3">
            <div v-for="(svc, index) in filteredServices" :key="svc.id || index" class="col-6 col-md-4">
              <article class="card h-100 service-card overflow-hidden">
                <div class="position-relative overflow-hidden">
                  <img
                    :src="resolveImageUrl(svc.imagePath, DEFAULT_IMAGES.SERVICE)"
                    class="card-img-top object-fit-cover service-img"
                    :alt="svc.name"
                    loading="lazy"
                    @error="handleImageError($event, DEFAULT_IMAGES.SERVICE)"
                  >
                  <span class="unit-badge badge rounded-pill px-2 py-1">
                    ĐVT: {{ svc.unit }}
                  </span>
                </div>

                <div class="card-body d-flex flex-column p-2 p-sm-3">
                  <div class="flex-grow-1">
                    <h2 class="svc-title fw-bold text-body-emphasis mb-1 line-clamp-2" :title="svc.name">
                      {{ svc.name }}
                    </h2>
                    <p class="text-body-secondary mb-0 line-clamp-2 svc-desc" :title="svc.description">
                      {{ svc.description || 'Đang cập nhật chi tiết dịch vụ.' }}
                    </p>
                  </div>

                  <div class="mt-2 pt-2 border-top d-flex justify-content-between align-items-center">
                    <span v-if="svc.basePrice > 0" class="fw-bold text-danger svc-price">
                      {{ formatPrice(svc.basePrice) }}<small class="text-body-secondary fw-normal">/{{ svc.unit }}</small>
                    </span>
                    <span v-else class="badge bg-success-subtle text-success px-2 py-1 fw-bold">
                      Miễn phí
                    </span>
                  </div>
                </div>
              </article>
            </div>

            <div v-if="filteredServices.length === 0" class="col-12">
              <div class="surface-card text-center py-5 px-3 text-body-secondary">
                <i class="fas fa-concierge-bell fs-2 opacity-50 mb-2 d-block" aria-hidden="true"></i>
                <h3 class="fs-6 fw-bold text-body-emphasis">Không tìm thấy dịch vụ phù hợp</h3>
                <p class="small mb-0">Vui lòng thử lại với từ khóa khác.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- CỘT PHẢI (3 CỘT): HƯỚNG DẪN ĐẶT DỊCH VỤ -->
        <div class="col-12 col-lg-3">
          <aside class="guide-side-rail surface-card p-3 p-xl-4">
            <h2 class="fs-6 fw-bold text-body-emphasis mb-3 pb-2 border-bottom">
              <i class="fas fa-info-circle me-2 text-primary" aria-hidden="true"></i>Hướng dẫn gọi dịch vụ
            </h2>

            <ul class="list-unstyled text-body-secondary small mb-0 d-flex flex-column gap-3">
              <li class="d-flex align-items-start gap-2">
                <span class="step-dot text-primary" aria-hidden="true"><i class="fas fa-phone-alt"></i></span>
                <div>
                  <strong class="d-block text-body-emphasis">Bước 1: Liên hệ Lễ tân</strong>
                  Nhấc điện thoại bàn trong phòng và bấm phím <strong class="text-primary">0</strong>.
                </div>
              </li>
              <li class="d-flex align-items-start gap-2">
                <span class="step-dot text-warning" aria-hidden="true"><i class="fas fa-concierge-bell"></i></span>
                <div>
                  <strong class="d-block text-body-emphasis">Bước 2: Yêu cầu dịch vụ</strong>
                  Báo tên dịch vụ và số lượng mong muốn cho nhân viên.
                </div>
              </li>
              <li class="d-flex align-items-start gap-2">
                <span class="step-dot text-success" aria-hidden="true"><i class="fas fa-door-open"></i></span>
                <div>
                  <strong class="d-block text-body-emphasis">Bước 3: Nhận tại phòng</strong>
                  Nhân viên chuẩn bị và giao tận cửa phòng trong ít phút.
                </div>
              </li>
              <li class="d-flex align-items-start gap-2">
                <span class="step-dot text-danger" aria-hidden="true"><i class="fas fa-file-invoice-dollar"></i></span>
                <div>
                  <strong class="d-block text-body-emphasis">Tất toán khi Check-out</strong>
                  Chi phí tự động hạch toán vào hóa đơn phòng cuối kỳ.
                </div>
              </li>
            </ul>

            <div class="hotline-box p-2 px-3 mt-3 text-center small">
              <span class="text-body-secondary">Hotline lễ tân 24/7: </span>
              <a href="tel:0901000001" class="fw-bold text-primary text-decoration-none">0901 000 001</a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../../utils/axios'
import { formatPrice, resolveImageUrl, handleImageError, DEFAULT_IMAGES } from '../../utils/formatters'

const services = ref([])
const isLoading = ref(true)
const searchQuery = ref('')

const filteredServices = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  if (!q) return services.value
  return services.value.filter(s =>
    (s.name || '').toLowerCase().includes(q) ||
    (s.description || '').toLowerCase().includes(q)
  )
})

const fetchServices = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/public/services')
    services.value = res.data || []
  } catch (error) {
    console.error('Lỗi tải dịch vụ:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchServices()
})
</script>

<style scoped>
.public-page {
  background-color: var(--color-bg);
}

.hero-section {
  padding: 2.75rem 0 3.5rem;
  background: url('https://images.unsplash.com/photo-1542314831-c6a4d1409e1c?auto=format&fit=crop&w=1920&q=80') center center / cover no-repeat;
}

@media (min-width: 768px) {
  .hero-section {
    padding: 4.5rem 0 5.25rem;
  }
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.5) 0%, rgba(15, 23, 42, 0.82) 100%);
  z-index: 1;
}

.hero-eyebrow {
  font-size: 0.75rem;
  font-weight: 600;
  background-color: rgba(254, 243, 199, 0.16);
  color: #fde68a;
  border: 1px solid rgba(253, 230, 138, 0.45);
}

.hero-title {
  font-size: clamp(1.65rem, 4.8vw, 2.65rem);
  text-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
}

.hero-subtitle {
  max-width: 540px;
  font-size: clamp(0.9rem, 2vw, 1.05rem);
  color: rgba(248, 250, 252, 0.88);
}

.service-search-wrap {
  width: 100%;
}

@media (min-width: 576px) {
  .service-search-wrap {
    max-width: 280px;
  }
}

.search-addon {
  background-color: var(--color-surface-muted);
  border-color: var(--color-border);
  color: var(--color-text-muted);
}

.search-input {
  min-height: 42px;
  font-size: 0.95rem;
  background-color: var(--color-surface-muted);
  border-color: var(--color-border);
  color: var(--color-text);
}

@media (max-width: 767.98px) {
  .search-input {
    font-size: 1rem;
  }
}

.service-card {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
}

@media (hover: hover) and (pointer: fine) {
  .service-card:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-md);
  }
  .service-card:hover .service-img {
    transform: scale(1.04);
  }
}

.service-img {
  height: 125px;
  transition: transform 0.4s var(--ease-standard);
}

@media (min-width: 576px) {
  .service-img {
    height: 145px;
  }
}

.unit-badge {
  position: absolute;
  bottom: 8px;
  right: 8px;
  font-size: 0.7rem;
  background-color: rgba(15, 23, 42, 0.76);
  color: #ffffff;
}

.svc-title {
  font-size: 0.925rem;
  line-height: 1.35;
}

.svc-desc {
  font-size: 0.78rem;
  line-height: 1.45;
}

.svc-price {
  font-size: 0.9rem;
  letter-spacing: -0.02em;
}

@media (min-width: 992px) {
  .guide-side-rail {
    position: sticky;
    top: 84px;
  }
}

.step-dot {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  flex-shrink: 0;
}

.hotline-box {
  background-color: var(--color-primary-subtle);
  border-radius: var(--radius-sm);
}

.border-top,
.border-bottom {
  border-color: var(--color-border) !important;
}

.object-fit-cover {
  object-fit: cover;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
