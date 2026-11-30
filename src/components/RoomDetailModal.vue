<template>
  <Teleport to="body">
    <Transition name="room-modal-fade">
      <div
        v-if="show && normalized"
        class="room-quickview-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="`Chi tiết ${normalized.roomTypeName}`"
        @click.self="$emit('close')"
      >
        <div class="room-quickview-dialog surface-card overflow-hidden d-flex flex-column">
          <!-- HEADER GỌN GÀNG TRÊN ĐỈNH MODAL -->
          <div class="quickview-header d-flex justify-content-between align-items-center gap-3 px-3 px-md-4 py-3 border-bottom">
            <div class="d-flex align-items-center gap-2 flex-wrap min-w-0">
              <span v-if="normalized.roomNumber" class="badge bg-primary text-white rounded-pill px-3 py-1">
                Phòng {{ normalized.roomNumber }}
              </span>
              <h2 class="fs-5 fw-bold text-body-emphasis font-serif mb-0 text-truncate">
                {{ normalized.roomTypeName }}
              </h2>
              <span v-if="normalized.depositPercent" class="badge badge-luxury rounded-pill px-2 py-1">
                Đặt cọc {{ normalized.depositPercent }}%
              </span>
            </div>

            <button
              type="button"
              class="btn quickview-close-btn d-inline-flex align-items-center justify-content-center flex-shrink-0"
              @click="$emit('close')"
              aria-label="Đóng cửa sổ chi tiết phòng"
            >
              <i class="fas fa-times" aria-hidden="true"></i>
            </button>
          </div>

          <!-- THÂN MODAL CUỘN MƯỢT (2 cột trên Desktop, 1 cột trên Mobile) -->
          <div class="quickview-body p-3 p-md-4">
            <div class="row g-4">
              <!-- CỘT TRÁI: BỘ SƯU TẬP ẢNH LỚN + THUMBNAILS -->
              <div class="col-12 col-lg-5">
                <div class="position-relative rounded-4 overflow-hidden quickview-main-img-wrap">
                  <img
                    :src="currentPhoto"
                    :alt="normalized.roomTypeName"
                    class="w-100 quickview-main-img object-fit-cover"
                    @error="handleImageError"
                  >

                  <!-- Băng-rôn khuyến mãi / phụ thu -->
                  <span
                    v-if="normalized.surchargeAmount && normalized.surchargeAmount !== 0"
                    class="quickview-promo-badge badge rounded-pill px-3 py-2 shadow-sm"
                    :class="normalized.surchargeAmount < 0 ? 'bg-success text-white' : 'bg-warning text-dark'"
                  >
                    <i class="fas fa-tag me-1" aria-hidden="true"></i>{{ normalized.eventName }}
                  </span>

                  <template v-if="photoList.length > 1">
                    <button
                      type="button"
                      class="qv-nav-btn qv-nav-prev"
                      @click="stepPhoto(-1)"
                      aria-label="Ảnh trước"
                    >
                      <i class="fas fa-chevron-left" aria-hidden="true"></i>
                    </button>
                    <button
                      type="button"
                      class="qv-nav-btn qv-nav-next"
                      @click="stepPhoto(1)"
                      aria-label="Ảnh tiếp theo"
                    >
                      <i class="fas fa-chevron-right" aria-hidden="true"></i>
                    </button>
                    <span class="qv-photo-counter badge rounded-pill px-2 py-1">
                      {{ activePhotoIdx + 1 }} / {{ photoList.length }}
                    </span>
                  </template>
                </div>

                <!-- Dải ảnh thu nhỏ (Thumbnails) -->
                <div v-if="photoList.length > 1" class="qv-thumb-strip d-flex gap-2 mt-2 overflow-x-auto pb-1">
                  <button
                    v-for="(src, idx) in photoList"
                    :key="idx"
                    type="button"
                    class="qv-thumb-btn p-0 rounded-3 overflow-hidden flex-shrink-0"
                    :class="{ 'is-active': activePhotoIdx === idx }"
                    @click="activePhotoIdx = idx"
                    :aria-label="`Xem ảnh ${idx + 1}`"
                  >
                    <img :src="src" alt="" class="w-100 h-100 object-fit-cover" @error="handleImageError">
                  </button>
                </div>

                <!-- 4 Ô thông số kỹ thuật phòng -->
                <div class="row g-2 mt-2">
                  <div class="col-6">
                    <div class="qv-spec-tile p-2 px-3 rounded-3 h-100">
                      <div class="text-body-secondary" style="font-size: 0.72rem;">Cấu hình giường</div>
                      <div class="fw-bold text-body-emphasis small">
                        <i class="fas fa-bed text-primary me-1" aria-hidden="true"></i>{{ normalized.bed }}
                      </div>
                    </div>
                  </div>
                  <div class="col-6">
                    <div class="qv-spec-tile p-2 px-3 rounded-3 h-100">
                      <div class="text-body-secondary" style="font-size: 0.72rem;">Diện tích không gian</div>
                      <div class="fw-bold text-body-emphasis small">
                        <i class="fas fa-ruler-combined text-primary me-1" aria-hidden="true"></i>{{ normalized.area }} m&sup2;
                      </div>
                    </div>
                  </div>
                  <div class="col-6">
                    <div class="qv-spec-tile p-2 px-3 rounded-3 h-100">
                      <div class="text-body-secondary" style="font-size: 0.72rem;">Người lớn tối đa</div>
                      <div class="fw-bold text-body-emphasis small">
                        <i class="fas fa-user text-primary me-1" aria-hidden="true"></i>{{ normalized.adultMax }} người lớn
                      </div>
                    </div>
                  </div>
                  <div class="col-6">
                    <div class="qv-spec-tile p-2 px-3 rounded-3 h-100">
                      <div class="text-body-secondary" style="font-size: 0.72rem;">Trẻ em đi kèm</div>
                      <div class="fw-bold text-body-emphasis small">
                        <i class="fas fa-child text-primary me-1" aria-hidden="true"></i>{{ normalized.childrenMax }} trẻ em
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- CỘT PHẢI: MÔ TẢ ĐẦY ĐỦ & TOÀN BỘ DANH SÁCH TIỆN ÍCH -->
              <div class="col-12 col-lg-7 d-flex flex-column">
                <!-- Mô tả đầy đủ không bị cắt -->
                <div class="mb-4">
                  <h3 class="qv-section-label text-uppercase tracking-wider mb-2">
                    <i class="fas fa-wand-magic-sparkles text-accent me-1" aria-hidden="true"></i>Giới thiệu không gian
                  </h3>
                  <p class="text-body-secondary mb-0 qv-full-desc">
                    {{ normalized.description }}
                  </p>
                </div>

                <!-- Danh sách 100% tiện ích dạng lưới 2 cột rõ nét -->
                <div class="flex-grow-1">
                  <div class="d-flex align-items-center justify-content-between mb-3">
                    <h3 class="qv-section-label text-uppercase tracking-wider mb-0">
                      <i class="fas fa-concierge-bell text-primary me-1" aria-hidden="true"></i>Tất cả tiện ích &amp; Trang bị trong phòng
                    </h3>
                    <span class="badge bg-primary-subtle text-primary rounded-pill px-3 py-1 fw-bold">
                      {{ normalized.amenities.length }} tiện ích
                    </span>
                  </div>

                  <div v-if="normalized.amenities.length > 0" class="row g-2">
                    <div
                      v-for="(amName, idx) in normalized.amenities"
                      :key="idx"
                      class="col-12 col-sm-6"
                    >
                      <div class="qv-amenity-item d-flex align-items-center gap-2 p-2 px-3 rounded-3 h-100">
                        <span class="qv-amenity-icon d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0" aria-hidden="true">
                          <i :class="resolveAmenityIcon(amName)"></i>
                        </span>
                        <span class="small fw-medium text-body-emphasis">{{ amName }}</span>
                      </div>
                    </div>
                  </div>
                  <div v-else class="text-body-secondary small fst-italic">
                    Đầy đủ trang thiết bị tiêu chuẩn khách sạn.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- FOOTER CỐ ĐỊNH: ĐƠN GIÁ & NÚT ĐẶT / CHỌN PHÒNG NGAY -->
          <div class="quickview-footer px-3 px-md-4 py-3 border-top d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div
                v-if="normalized.surchargeAmount && normalized.surchargeAmount !== 0"
                class="text-body-secondary text-decoration-line-through"
                style="font-size: 0.78rem;"
              >
                Gốc: {{ formatPrice(normalized.basePrice) }}/giờ · {{ formatPrice(normalized.dailyPrice) }}/đêm
              </div>
              <div class="d-flex align-items-baseline flex-wrap gap-2">
                <span
                  class="fw-bold fs-4"
                  :class="normalized.surchargeAmount && normalized.surchargeAmount !== 0 ? 'text-danger' : 'text-primary'"
                >
                  {{ formatPrice(normalized.displayPrice) }}<small class="fs-6 fw-normal text-body-secondary">/giờ</small>
                </span>
                <span class="text-body-secondary">·</span>
                <span class="fw-bold text-body-emphasis">
                  {{ formatPrice(normalized.discountedDailyPrice) }}<small class="fw-normal text-body-secondary">/đêm (22h)</small>
                </span>
              </div>
            </div>

            <div class="d-flex align-items-center gap-2 ms-auto">
              <button type="button" class="btn btn-outline-secondary rounded-pill px-3 fw-semibold" @click="$emit('close')">
                Đóng
              </button>

              <!-- Nút hành động tùy theo ngữ cảnh Trang chủ hoặc Trang Phòng nghỉ -->
              <button
                v-if="mode === 'rooms'"
                type="button"
                class="btn rounded-pill px-4 fw-bold qv-cta-btn"
                :class="isSelected ? 'btn-danger' : 'btn-primary'"
                @click="$emit('primary-action', item)"
              >
                <i :class="isSelected ? 'fas fa-times me-2' : 'fas fa-plus me-2'" aria-hidden="true"></i>
                {{ isSelected ? 'Bỏ chọn phòng này' : `Chọn Phòng ${normalized.roomNumber}` }}
              </button>

              <button
                v-else
                type="button"
                class="btn btn-primary rounded-pill px-4 fw-bold qv-cta-btn"
                @click="$emit('primary-action', item)"
              >
                <span>Xem phòng trống hạng này</span>
                <i class="fas fa-arrow-right ms-2" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import {
  formatPrice,
  resolveImageUrl,
  handleImageError,
  getDailyPrice,
  getDiscountedDailyPrice,
  DEFAULT_IMAGES
} from '../utils/formatters'

const props = defineProps({
  show: { type: Boolean, default: false },
  item: { type: Object, default: null },
  mode: { type: String, default: 'home' }, // 'home' | 'rooms'
  isSelected: { type: Boolean, default: false }
})

const emit = defineEmits(['close', 'primary-action'])

const activePhotoIdx = ref(0)

// Chuẩn hóa dữ liệu đầu vào cho cả Home (RoomType) và Rooms (RoomCard)
const normalized = computed(() => {
  if (!props.item) return null
  const isRoomCard = Boolean(props.item.roomType)
  const rt = isRoomCard ? props.item.roomType : props.item

  const rawAmenities = rt?.roomAmenities || []
  const amenities = rawAmenities
    .map(ra => ra?.amenity?.name || ra?.name)
    .filter(Boolean)

  return {
    id: props.item.id,
    roomNumber: isRoomCard ? props.item.name : null,
    roomTypeName: rt?.name || 'Phòng Tiêu Chuẩn',
    bed: rt?.bed || '1 Giường tiêu chuẩn',
    area: rt?.area || 0,
    adultMax: rt?.adultMax || 0,
    childrenMax: rt?.childrenMax || 0,
    depositPercent: rt?.depositPercent ?? null,
    description: rt?.description || 'Không gian lưu trú sang trọng, cách âm tiêu chuẩn 5 sao cùng hệ thống nội thất hiện đại.',
    amenities,
    basePrice: props.item.basePrice ?? rt?.basePrice ?? 0,
    displayPrice: props.item.displayPrice ?? props.item.basePrice ?? rt?.basePrice ?? 0,
    dailyPrice: getDailyPrice(rt),
    discountedDailyPrice: getDiscountedDailyPrice(props.item),
    eventName: props.item.eventName || null,
    surchargeAmount: props.item.surchargeAmount || 0,
    images: props.item.images || []
  }
})

const photoList = computed(() => {
  if (!normalized.value?.images || normalized.value.images.length === 0) {
    return [DEFAULT_IMAGES.ROOM]
  }
  return normalized.value.images.map(img => resolveImageUrl(img, DEFAULT_IMAGES.ROOM))
})

const currentPhoto = computed(() => photoList.value[activePhotoIdx.value] || DEFAULT_IMAGES.ROOM)

const stepPhoto = (dir) => {
  const len = photoList.value.length
  if (len <= 1) return
  activePhotoIdx.value = (activePhotoIdx.value + dir + len) % len
}

// Gán icon ngữ nghĩa phù hợp cho từng tiện ích phòng
const resolveAmenityIcon = (name) => {
  const n = (name || '').toLowerCase()
  if (n.includes('wifi') || n.includes('mạng')) return 'fas fa-wifi'
  if (n.includes('tv') || n.includes('netflix')) return 'fas fa-tv'
  if (n.includes('tủ lạnh') || n.includes('minibar')) return 'fas fa-snowflake'
  if (n.includes('sấy tóc')) return 'fas fa-wind'
  if (n.includes('điều hòa') || n.includes('máy lạnh')) return 'fas fa-temperature-low'
  if (n.includes('bồn tắm') || n.includes('jacuzzi')) return 'fas fa-bath'
  if (n.includes('ban công') || n.includes('panorama')) return 'fas fa-mountain-sun'
  if (n.includes('két sắt')) return 'fas fa-vault'
  if (n.includes('cà phê') || n.includes('espresso')) return 'fas fa-mug-hot'
  if (n.includes('âm thanh') || n.includes('loa') || n.includes('bose')) return 'fas fa-volume-high'
  if (n.includes('đèn') || n.includes('led')) return 'fas fa-lightbulb'
  if (n.includes('rèm') || n.includes('smarthome')) return 'fas fa-sliders'
  if (n.includes('bar') || n.includes('rượu')) return 'fas fa-wine-glass'
  if (n.includes('xông hơi') || n.includes('massage') || n.includes('spa')) return 'fas fa-spa'
  if (n.includes('bàn làm việc') || n.includes('ghế')) return 'fas fa-chair'
  return 'fas fa-check'
}

const handleKeydown = (e) => {
  if (!props.show) return
  if (e.key === 'Escape') emit('close')
  if (e.key === 'ArrowLeft') stepPhoto(-1)
  if (e.key === 'ArrowRight') stepPhoto(1)
}

watch(
  () => props.show,
  (isOpen) => {
    if (isOpen) {
      activePhotoIdx.value = 0
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  }
)

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = ''
})
</script>

<style scoped>
.room-quickview-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1085;
  background-color: rgba(15, 23, 42, 0.68);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 0;
}

@media (min-width: 768px) {
  .room-quickview-backdrop {
    align-items: center;
    padding: 1.25rem;
  }
}

.room-quickview-dialog {
  width: 100%;
  max-width: 940px;
  max-height: 92dvh;
  border-radius: 1.25rem 1.25rem 0 0;
  box-shadow: var(--shadow-lg);
}

@media (min-width: 768px) {
  .room-quickview-dialog {
    max-height: 88dvh;
    border-radius: var(--radius-lg);
  }
}

.room-modal-fade-enter-active,
.room-modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.room-modal-fade-enter-active .room-quickview-dialog,
.room-modal-fade-leave-active .room-quickview-dialog {
  transition: transform 0.22s ease;
}

.room-modal-fade-enter-from,
.room-modal-fade-leave-to {
  opacity: 0;
}

.room-modal-fade-enter-from .room-quickview-dialog,
.room-modal-fade-leave-to .room-quickview-dialog {
  transform: translateY(20px);
}

.quickview-header,
.quickview-footer {
  background-color: var(--color-surface);
  border-color: var(--color-border) !important;
  flex-shrink: 0;
}

.quickview-close-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  color: var(--color-text);
}

.quickview-close-btn:hover {
  background-color: var(--color-danger);
  border-color: var(--color-danger);
  color: #ffffff;
}

.quickview-body {
  overflow-y: auto;
  flex: 1 1 auto;
  background-color: var(--color-surface);
}

.quickview-body::-webkit-scrollbar {
  width: 6px;
}

.quickview-body::-webkit-scrollbar-thumb {
  background-color: var(--color-border-strong);
  border-radius: 999px;
}

.quickview-main-img-wrap {
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-muted);
}

.quickview-main-img {
  height: 230px;
}

@media (min-width: 768px) {
  .quickview-main-img {
    height: 270px;
  }
}

.quickview-promo-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 3;
  font-size: 0.75rem;
}

.qv-nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(15, 23, 42, 0.62);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  z-index: 3;
}

.qv-nav-btn:hover {
  background: rgba(15, 23, 42, 0.88);
}

.qv-nav-prev { left: 10px; }
.qv-nav-next { right: 10px; }

.qv-photo-counter {
  position: absolute;
  bottom: 10px;
  right: 12px;
  background: rgba(15, 23, 42, 0.74);
  color: #ffffff;
  font-size: 0.74rem;
}

.qv-thumb-btn {
  width: 62px;
  height: 46px;
  border: 2px solid transparent;
  opacity: 0.65;
  transition: opacity 0.15s ease, border-color 0.15s ease;
}

.qv-thumb-btn.is-active,
.qv-thumb-btn:hover {
  opacity: 1;
  border-color: var(--color-primary);
}

.qv-spec-tile {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
}

.qv-section-label {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--color-text-muted);
}

.qv-full-desc {
  font-size: 0.925rem;
  line-height: 1.65;
}

.qv-amenity-item {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
}

.qv-amenity-icon {
  width: 30px;
  height: 30px;
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  font-size: 0.8rem;
}

.qv-cta-btn {
  min-height: 42px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
