<template>
  <div class="home-page pb-4">
    <!-- HERO SECTION -->
    <section class="position-relative hero-section d-flex align-items-center justify-content-center">
      <div class="hero-overlay" aria-hidden="true"></div>

      <div class="container position-relative z-2 text-center text-white px-3">
        <span class="hero-eyebrow d-inline-flex align-items-center rounded-pill px-3 py-2 mb-3 text-uppercase tracking-wider">
          <i class="fas fa-star me-2" aria-hidden="true"></i>Trải nghiệm thượng lưu
        </span>
        <h1 class="hero-title fw-bold mb-3 font-serif">
          Nơi khoảnh khắc <br class="d-none d-sm-inline"> trở thành ký ức
        </h1>
        <p class="hero-subtitle mx-auto mb-0">
          Không gian lưu trú đẳng cấp 5 sao, tiện nghi tinh tế và đặt phòng linh hoạt theo giờ hoặc qua đêm chỉ trong vài chạm.
        </p>
      </div>
    </section>

    <!-- FLOATING BOOKING SEARCH BAR (Tối ưu thao tác trên điện thoại & máy tính) -->
    <div class="container position-relative z-3 booking-bar-wrapper px-3">
      <div class="surface-card booking-bar-card p-3 p-lg-3">
        <form @submit.prevent="searchRooms" class="row g-2 g-lg-3 align-items-end m-0">
          <div class="col-12 col-sm-6 col-lg-3">
            <label for="homeCheckIn" class="form-label search-field-label">
              <i class="fas fa-calendar-plus me-1 text-primary" aria-hidden="true"></i>Nhận phòng
            </label>
            <input
              id="homeCheckIn"
              type="datetime-local"
              v-model="searchForm.checkIn"
              class="form-control search-input"
              required
            >
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <label for="homeCheckOut" class="form-label search-field-label">
              <i class="fas fa-calendar-check me-1 text-primary" aria-hidden="true"></i>Trả phòng
            </label>
            <input
              id="homeCheckOut"
              type="datetime-local"
              v-model="searchForm.checkOut"
              class="form-control search-input"
              required
            >
          </div>

          <div class="col-12 col-lg-3">
            <label for="homeRoomType" class="form-label search-field-label">
              <i class="fas fa-layer-group me-1 text-primary" aria-hidden="true"></i>Hạng phòng (Tùy chọn)
            </label>
            <select id="homeRoomType" v-model="searchForm.typeId" class="form-select search-input text-truncate">
              <option value="">Tất cả hạng phòng</option>
              <option v-for="type in homeData.roomTypes" :key="type.id" :value="type.id">
                {{ type.name }}
              </option>
            </select>
          </div>

          <div class="col-12 col-lg-3">
            <button type="submit" class="btn btn-accent w-100 search-submit-btn fw-bold text-uppercase tracking-wider">
              <i class="fas fa-search me-2" aria-hidden="true"></i>Tìm phòng trống
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- DẢI TIỆN ÍCH CAM KẾT NHANH (Tạo niềm tin trước danh sách phòng) -->
    <section class="container mt-4 pt-2 px-3" aria-label="Cam kết dịch vụ">
      <div class="row g-2 g-md-3">
        <div class="col-12 col-md-4">
          <div class="trust-item d-flex align-items-center gap-3 p-3">
            <span class="trust-icon d-inline-flex align-items-center justify-content-center flex-shrink-0" aria-hidden="true">
              <i class="fas fa-clock"></i>
            </span>
            <div>
              <div class="fw-bold text-body-emphasis" style="font-size: 0.9375rem;">Thuê linh hoạt</div>
              <div class="text-body-secondary" style="font-size: 0.8125rem;">Theo giờ hoặc qua đêm minh bạch</div>
            </div>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="trust-item d-flex align-items-center gap-3 p-3">
            <span class="trust-icon d-inline-flex align-items-center justify-content-center flex-shrink-0" aria-hidden="true">
              <i class="fas fa-shield-halved"></i>
            </span>
            <div>
              <div class="fw-bold text-body-emphasis" style="font-size: 0.9375rem;">Giữ phòng tức thì</div>
              <div class="text-body-secondary" style="font-size: 0.8125rem;">Thanh toán cọc an toàn qua VNPay</div>
            </div>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="trust-item d-flex align-items-center gap-3 p-3">
            <span class="trust-icon d-inline-flex align-items-center justify-content-center flex-shrink-0" aria-hidden="true">
              <i class="fas fa-concierge-bell"></i>
            </span>
            <div>
              <div class="fw-bold text-body-emphasis" style="font-size: 0.9375rem;">Phục vụ 24/7</div>
              <div class="text-body-secondary" style="font-size: 0.8125rem;">Lễ tân & Trợ lý AI hỗ trợ liên tục</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- DANH SÁCH PHÒNG CAO CẤP -->
    <section class="py-5" v-if="homeData.luxuryRoomTypes?.length > 0">
      <div class="container px-3">
        <div class="text-center mb-4 mb-md-5">
          <span class="badge badge-luxury rounded-pill px-3 py-2 mb-2 tracking-wider text-uppercase">
            Tuyển chọn đặc biệt
          </span>
          <h2 class="section-heading fw-bold text-body-emphasis font-serif mb-2">
            Phòng VIP &amp; Cao Cấp
          </h2>
          <div class="section-divider mx-auto"></div>
        </div>

        <div class="row g-3 g-md-4">
          <div class="col-12 col-md-6 col-lg-4" v-for="type in homeData.luxuryRoomTypes" :key="type.id">
            <article class="card h-100 room-card overflow-hidden">
              <!-- KHUNG ẢNH KÈM NÚT CHUYỂN SLIDE (Hiển thị rõ trên màn hình cảm ứng) -->
              <div class="position-relative overflow-hidden room-slider-container">
                <img
                  :src="getCurrentImage(type)"
                  :alt="`Hình ảnh ${type.name}`"
                  loading="lazy"
                  class="card-img-top room-img"
                  @error="handleImageError"
                >

                <template v-if="getImageList(type).length > 1">
                  <button
                    type="button"
                    class="slider-btn slider-btn-prev"
                    @click.stop.prevent="prevImage(type)"
                    :aria-label="`Ảnh trước của ${type.name}`"
                  >
                    <i class="fas fa-chevron-left" aria-hidden="true"></i>
                  </button>
                  <button
                    type="button"
                    class="slider-btn slider-btn-next"
                    @click.stop.prevent="nextImage(type)"
                    :aria-label="`Ảnh tiếp theo của ${type.name}`"
                  >
                    <i class="fas fa-chevron-right" aria-hidden="true"></i>
                  </button>
                  <span class="slider-counter badge rounded-pill px-2 py-1">
                    {{ (activeImageIndex[type.id] || 0) + 1 }} / {{ getImageList(type).length }}
                  </span>
                </template>
              </div>

              <div class="card-body p-3 p-md-4 d-flex flex-column h-100">
                <h3 class="fw-bold text-body-emphasis mb-2 font-serif fs-4">{{ type.name }}</h3>

                <!-- Thông số cơ bản -->
                <div class="d-flex flex-wrap gap-2 mb-3">
                  <span class="spec-chip">
                    <i class="fas fa-bed me-1" aria-hidden="true"></i>{{ type.bed || '1 Giường' }}
                  </span>
                  <span class="spec-chip">
                    <i class="fas fa-ruler-combined me-1" aria-hidden="true"></i>{{ type.area }}m&sup2;
                  </span>
                  <span class="spec-chip">
                    <i class="fas fa-user-friends me-1" aria-hidden="true"></i>{{ type.adultMax || 0 }} NL, {{ type.childrenMax || 0 }} TE
                  </span>
                </div>

                <!-- Tiện ích -->
                <div class="small text-body-secondary mb-3">
                  <div v-if="type.roomAmenities && type.roomAmenities.length > 0" class="d-flex flex-wrap gap-2">
                    <span v-for="ra in type.roomAmenities.slice(0, 4)" :key="ra.amenity?.id" class="d-inline-flex align-items-center">
                      <i class="fas fa-check text-success me-1" aria-hidden="true"></i>{{ ra.amenity?.name }}
                    </span>
                    <span v-if="type.roomAmenities.length > 4" class="fst-italic opacity-75">
                      +{{ type.roomAmenities.length - 4 }} tiện ích
                    </span>
                  </div>
                  <div v-else class="fst-italic opacity-75">Đang cập nhật tiện ích...</div>
                </div>

                <!-- Mô tả -->
                <p class="room-desc text-body-secondary mb-3 flex-grow-1 pt-2 border-top">
                  {{ type.description || 'Không gian lưu trú sang trọng, đẳng cấp với nội thất hiện đại và tiện nghi bậc nhất.' }}
                </p>

                <!-- GIÁ & NÚT CHI TIẾT -->
                <div class="mt-auto pt-3 border-top">
                  <div v-if="type.surchargeAmount && type.surchargeAmount !== 0">
                    <span class="badge mb-2 px-2 py-1" :class="type.surchargeAmount < 0 ? 'bg-success' : 'bg-warning text-dark'">
                      <i class="fas fa-tag me-1" aria-hidden="true"></i>{{ type.eventName }}
                    </span>
                    <div class="text-body-secondary text-decoration-line-through mb-2" style="font-size: 0.8125rem;">
                      Gốc: {{ formatPrice(type.basePrice) }}/giờ · {{ formatPrice(getDailyPrice(type)) }}/đêm
                    </div>
                    <div class="d-flex justify-content-between align-items-end gap-2">
                      <div>
                        <div class="lh-sm mb-1">
                          <span class="text-danger fw-bold fs-4 price-num">{{ formatPrice(type.displayPrice) }}</span>
                          <span class="text-body-secondary small fw-medium"> / giờ</span>
                        </div>
                        <div class="lh-sm">
                          <span class="text-danger fw-bold fs-6 price-num">{{ formatPrice(getDiscountedDailyPrice(type)) }}</span>
                          <span class="text-body-secondary small"> / đêm (22h)</span>
                        </div>
                      </div>
                      <router-link :to="`/rooms?typeId=${type.id}`" class="btn btn-primary rounded-pill px-4 room-cta-btn">
                        Xem phòng
                      </router-link>
                    </div>
                  </div>

                  <div v-else class="d-flex justify-content-between align-items-end gap-2">
                    <div>
                      <div class="lh-sm mb-1">
                        <span class="text-primary fw-bold fs-4 price-num">{{ formatPrice(type.displayPrice || type.basePrice) }}</span>
                        <span class="text-body-secondary small fw-medium"> / giờ</span>
                      </div>
                      <div class="lh-sm">
                        <span class="text-body-emphasis fw-bold fs-6 price-num">{{ formatPrice(getDailyPrice(type)) }}</span>
                        <span class="text-body-secondary small"> / đêm (22h)</span>
                      </div>
                    </div>
                    <router-link :to="`/rooms?typeId=${type.id}`" class="btn btn-primary rounded-pill px-4 room-cta-btn">
                      Xem phòng
                    </router-link>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../utils/axios'
import { formatPrice, handleImageError, getDailyPrice, getDiscountedDailyPrice } from '../../utils/formatters'
import { useRoomImageSlider } from '../../composables/useRoomImageSlider'

const { activeImageIndex, getImageList, getCurrentImage, prevImage, nextImage } = useRoomImageSlider()

const router = useRouter()
const homeData = ref({ roomTypes: [], luxuryRoomTypes: [], budgetRoomTypes: [] })
const searchForm = ref({ checkIn: '', checkOut: '', typeId: '' })

const fetchHomeData = async () => {
  try {
    const res = await api.get('/api/public/home')
    homeData.value = res.data
  } catch (error) {
    console.error(error)
  }
}

const searchRooms = () => {
  router.push({
    path: '/rooms',
    query: {
      checkIn: searchForm.value.checkIn,
      checkOut: searchForm.value.checkOut,
      typeId: searchForm.value.typeId
    }
  })
}

onMounted(() => {
  fetchHomeData()
})
</script>

<style scoped>
/* HERO SECTION (Gọn gàng trên Mobile để thấy ngay thanh Tìm phòng) */
.hero-section {
  padding: 3.75rem 0 5.25rem;
  background: url('https://images.unsplash.com/photo-1542314831-c6a4d1409e1c?auto=format&fit=crop&w=1920&q=80') center center / cover no-repeat;
}

@media (min-width: 768px) {
  .hero-section {
    padding: 6.5rem 0 7.5rem;
  }
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.48) 0%, rgba(15, 23, 42, 0.82) 100%);
  z-index: 1;
}

.hero-eyebrow {
  font-size: 0.78rem;
  font-weight: 600;
  background-color: rgba(254, 243, 199, 0.16);
  color: #fde68a;
  border: 1px solid rgba(253, 230, 138, 0.45);
  backdrop-filter: blur(4px);
}

.hero-title {
  font-size: clamp(1.9rem, 5.5vw, 3.35rem);
  line-height: 1.18;
  text-shadow: 0 4px 16px rgba(0, 0, 0, 0.45);
}

.hero-subtitle {
  max-width: 600px;
  font-size: clamp(0.95rem, 2.2vw, 1.125rem);
  line-height: 1.6;
  color: rgba(248, 250, 252, 0.9);
}

/* FLOATING BOOKING BAR */
.booking-bar-wrapper {
  margin-top: -2.75rem;
}

@media (min-width: 768px) {
  .booking-bar-wrapper {
    margin-top: -3.5rem;
  }
}

.booking-bar-card {
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

.search-field-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-text-muted);
  margin-bottom: 0.35rem;
}

/* Cỡ chữ 1rem (16px) tránh iOS tự zoom khi chạm vào ô ngày giờ */
.search-input {
  min-height: 46px;
  font-size: 0.95rem;
  font-weight: 500;
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  color: var(--color-text);
}

@media (max-width: 767.98px) {
  .search-input {
    font-size: 1rem;
  }
}

.search-submit-btn {
  min-height: 46px;
  border-radius: var(--radius-sm);
  font-size: 0.9rem;
}

/* DẢI CAM KẾT */
.trust-item {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
}

.trust-icon {
  width: 42px;
  height: 42px;
  border-radius: var(--radius-sm);
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  font-size: 1.05rem;
}

/* SECTION HEADING */
.section-heading {
  font-size: clamp(1.6rem, 4vw, 2.25rem);
}

.section-divider {
  width: 56px;
  height: 3px;
  border-radius: 3px;
  background-color: var(--color-accent);
}

/* ROOM CARD */
.room-card {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

@media (hover: hover) and (pointer: fine) {
  .room-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
  }
  .room-card:hover .room-img {
    transform: scale(1.04);
  }
}

.room-img {
  height: 220px;
  object-fit: cover;
  transition: transform 0.45s var(--ease-standard);
}

@media (min-width: 768px) {
  .room-img {
    height: 240px;
  }
}

.spec-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.6rem;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-text-muted);
  background-color: var(--color-surface-muted);
  border-radius: var(--radius-xs);
}

.room-desc {
  font-size: 0.875rem;
  line-height: 1.55;
  border-color: var(--color-border) !important;
}

.border-top {
  border-color: var(--color-border) !important;
}

.price-num {
  letter-spacing: -0.02em;
}

.room-cta-btn {
  min-height: 42px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* NÚT SLIDER ẢNH (>= 44x44px cho thao tác cảm ứng, luôn hiện trên Mobile) */
.slider-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: rgba(15, 23, 42, 0.62);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 1;
  transition: background-color var(--duration-fast) var(--ease-standard),
              opacity var(--duration-fast) var(--ease-standard);
  z-index: 5;
}

@media (hover: hover) and (pointer: fine) {
  .slider-btn {
    opacity: 0;
  }
  .room-slider-container:hover .slider-btn,
  .slider-btn:focus-visible {
    opacity: 1;
  }
}

.slider-btn:hover {
  background: rgba(15, 23, 42, 0.88);
}

.slider-btn-prev {
  left: 10px;
}

.slider-btn-next {
  right: 10px;
}

.slider-counter {
  position: absolute;
  bottom: 10px;
  right: 12px;
  font-size: 0.75rem;
  background-color: rgba(15, 23, 42, 0.72);
  color: #ffffff;
  z-index: 4;
}
</style>
