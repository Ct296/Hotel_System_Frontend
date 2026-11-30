<template>
  <div class="rooms-page min-vh-100" :class="{ 'has-selection-padding': selectedRooms.length > 0 }">
    <!-- BANNER ĐẦU TRANG (Gọn gàng trên di động để ưu tiên bộ lọc & danh sách phòng) -->
    <section class="position-relative hero-section d-flex align-items-center justify-content-center text-center text-white">
      <div class="hero-overlay" aria-hidden="true"></div>
      <div class="container position-relative z-2 px-3">
        <span class="hero-eyebrow d-inline-flex align-items-center text-uppercase tracking-wider mb-2 px-3 py-1 rounded-pill">
          Lựa chọn kỳ nghỉ
        </span>
        <h1 class="hero-title fw-bold mb-0 font-serif">Danh Sách Phòng Nghỉ</h1>
      </div>
    </section>

    <div class="container px-3 pb-5">
      <!-- BỘ CHỌN THỜI GIAN NHẬN/TRẢ PHÒNG & HÌNH THỨC THUÊ -->
      <div class="surface-card filter-panel p-3 p-md-4 mb-3 position-relative z-3">
        <!-- CHỌN HÌNH THỨC THUÊ (Segmented Control chuẩn ngữ nghĩa bàn phím & cảm ứng) -->
        <div class="d-flex justify-content-center mb-3">
          <div class="rental-segmented" role="tablist" aria-label="Chọn hình thức thuê phòng">
            <button
              type="button"
              role="tab"
              :aria-selected="rentalType === 'HOURLY'"
              class="rental-seg-btn"
              :class="{ 'is-active': rentalType === 'HOURLY' }"
              @click="rentalType = 'HOURLY'; handleRentalTypeChange()"
            >
              <i class="fas fa-clock me-2" aria-hidden="true"></i>Theo giờ
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="rentalType === 'DAILY'"
              class="rental-seg-btn"
              :class="{ 'is-active': rentalType === 'DAILY' }"
              @click="rentalType = 'DAILY'; handleRentalTypeChange()"
            >
              <i class="fas fa-moon me-2" aria-hidden="true"></i>Qua đêm / Ngày
            </button>
          </div>
        </div>

        <div class="row align-items-end g-2 g-md-3">
          <!-- Số đêm lưu trú (DAILY) -->
          <div class="col-12 col-sm-4 col-lg-2" v-if="rentalType === 'DAILY'">
            <label for="roomsNights" class="form-label field-label">Số đêm lưu trú</label>
            <input
              id="roomsNights"
              type="number"
              class="form-control filter-input fw-semibold"
              min="1"
              v-model="numberOfNights"
              @change="handleNightsChange"
              required
            >
          </div>

          <!-- Giờ nhận phòng -->
          <div :class="rentalType === 'DAILY' ? 'col-12 col-sm-8 col-lg-4' : 'col-12 col-sm-6 col-lg-5'">
            <label for="roomsCheckIn" class="form-label field-label">
              Giờ nhận <span v-if="rentalType === 'DAILY'" class="text-primary fw-normal">(Từ 14:00)</span>
            </label>

            <div v-if="rentalType === 'DAILY'" class="input-group flex-nowrap">
              <input
                id="roomsCheckIn"
                type="date"
                class="form-control filter-input fw-semibold"
                style="min-width: 0;"
                v-model="dailyCheckInDate"
                @change="handleDailyCheckInChange"
                required
              >
              <span class="input-group-text fixed-time-addon fw-bold">14:00</span>
            </div>

            <input
              v-else
              id="roomsCheckIn"
              type="datetime-local"
              class="form-control filter-input fw-semibold"
              v-model="checkInDate"
              @change="applyTimeFilter"
              required
            >
          </div>

          <!-- Giờ trả phòng -->
          <div :class="rentalType === 'DAILY' ? 'col-12 col-sm-8 col-lg-4' : 'col-12 col-sm-6 col-lg-5'">
            <label for="roomsCheckOut" class="form-label field-label">
              Giờ trả <span v-if="rentalType === 'DAILY'" class="text-danger fw-normal">(Lúc 12:00)</span>
            </label>
            <input
              v-if="rentalType === 'DAILY'"
              id="roomsCheckOut"
              type="datetime-local"
              class="form-control filter-input filter-input-readonly fw-semibold"
              v-model="checkOutDate"
              readonly
              required
            >
            <input
              v-else
              id="roomsCheckOut"
              type="datetime-local"
              class="form-control filter-input fw-semibold"
              v-model="checkOutDate"
              @change="applyTimeFilter"
              required
            >
          </div>

          <!-- Nút Kiểm tra -->
          <div :class="rentalType === 'DAILY' ? 'col-12 col-sm-4 col-lg-2' : 'col-12 col-lg-2'">
            <button @click="applyTimeFilter" type="button" class="btn btn-primary w-100 filter-submit-btn fw-bold">
              <i class="fas fa-search me-2" aria-hidden="true"></i>Kiểm tra
            </button>
          </div>
        </div>
      </div>

      <!-- THANH TÌM KIẾM, LỌC SỨC CHỨA & SẮP XẾP (Chia 2 cột gọn trên điện thoại) -->
      <div class="surface-card p-3 mb-4">
        <div class="row g-2 align-items-center">
          <div class="col-12 col-md-5">
            <label for="roomKeyword" class="visually-hidden">Tìm theo tên hoặc loại phòng</label>
            <div class="input-group">
              <span class="input-group-text search-addon" aria-hidden="true">
                <i class="fas fa-search"></i>
              </span>
              <input
                id="roomKeyword"
                type="text"
                v-model="searchQuery"
                class="form-control search-toolbar-control"
                placeholder="Tìm số phòng, hạng phòng..."
              >
            </div>
          </div>

          <div class="col-6 col-md-3">
            <label for="roomCapacity" class="visually-hidden">Lọc theo sức chứa</label>
            <select id="roomCapacity" v-model="filterAdults" class="form-select search-toolbar-control">
              <option value="0">Mọi sức chứa</option>
              <option value="1">Từ 1 Người lớn</option>
              <option value="2">Từ 2 Người lớn</option>
              <option value="4">Từ 4 Người lớn</option>
              <option value="6">Từ 6 Người lớn</option>
            </select>
          </div>

          <div class="col-6 col-md-4">
            <label for="roomSort" class="visually-hidden">Sắp xếp kết quả</label>
            <select id="roomSort" v-model="sortOption" class="form-select search-toolbar-control">
              <option value="default">Sắp xếp mặc định</option>
              <option value="price_asc">Giá: Thấp đến Cao</option>
              <option value="price_desc">Giá: Cao đến Thấp</option>
              <option value="capacity_desc">Sức chứa lớn nhất</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Trạng thái Loading -->
      <div v-if="isLoading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Đang tải...</span>
        </div>
        <p class="mt-3 text-body-secondary fw-semibold small">Đang tìm kiếm phòng trống...</p>
      </div>

      <!-- Báo lỗi API -->
      <div v-else-if="errorMsg" class="alert alert-danger d-flex align-items-center justify-content-center gap-2 shadow-sm rounded-3" role="alert">
        <i class="fas fa-exclamation-triangle" aria-hidden="true"></i>
        <span>{{ errorMsg }}</span>
      </div>

      <!-- Lưới Danh sách phòng -->
      <div v-else class="row g-3 g-md-4">
        <div v-for="item in filteredAndSortedRooms" :key="item.id" class="col-12 col-md-6 col-lg-4">
          <article
            class="card h-100 room-card overflow-hidden"
            :class="{ 'room-card-selected': isSelected(item.id) }"
          >
            <!-- KHUNG ẢNH KÈM NÚT CHUYỂN SLIDE -->
            <div class="position-relative overflow-hidden room-slider-container">
              <img
                :src="getCurrentImage(item)"
                class="card-img-top room-img"
                :alt="`Phòng ${item.name} - ${item.roomType?.name || 'Phòng tiêu chuẩn'}`"
                loading="lazy"
                @error="handleImageError"
              >

              <!-- Nhãn Đã chọn rõ ràng mà không làm tối ảnh phòng -->
              <span v-if="isSelected(item.id)" class="selected-pill badge rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1">
                <i class="fas fa-check-circle" aria-hidden="true"></i>Đã chọn
              </span>

              <template v-if="getImageList(item).length > 1">
                <button
                  type="button"
                  class="slider-btn slider-btn-prev"
                  @click.stop.prevent="prevImage(item)"
                  :aria-label="`Ảnh trước của phòng ${item.name}`"
                >
                  <i class="fas fa-chevron-left" aria-hidden="true"></i>
                </button>
                <button
                  type="button"
                  class="slider-btn slider-btn-next"
                  @click.stop.prevent="nextImage(item)"
                  :aria-label="`Ảnh tiếp theo của phòng ${item.name}`"
                >
                  <i class="fas fa-chevron-right" aria-hidden="true"></i>
                </button>
                <span class="slider-counter badge rounded-pill px-2 py-1">
                  {{ (activeImageIndex[item.id] || 0) + 1 }} / {{ getImageList(item).length }}
                </span>
              </template>
            </div>

            <div class="card-body p-3 p-md-4 d-flex flex-column h-100">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <h2
                  class="fw-bold text-body-emphasis mb-0 font-serif fs-4 text-truncate room-title-trigger"
                  role="button"
                  tabindex="0"
                  @click="openQuickView(item)"
                  @keydown.enter="openQuickView(item)"
                >
                  {{ item.roomType?.name || 'Phòng Tiêu Chuẩn' }}
                </h2>
                <span class="room-number-badge flex-shrink-0">P.{{ item.name || 'N/A' }}</span>
              </div>

              <!-- Thông số cơ bản -->
              <div class="d-flex flex-wrap gap-2 mb-3">
                <span class="spec-chip">
                  <i class="fas fa-bed me-1" aria-hidden="true"></i>{{ item.roomType?.bed || '1 Giường' }}
                </span>
                <span class="spec-chip">
                  <i class="fas fa-ruler-combined me-1" aria-hidden="true"></i>{{ item.roomType?.area || 0 }}m&sup2;
                </span>
                <span class="spec-chip">
                  <i class="fas fa-user-friends me-1" aria-hidden="true"></i>{{ item.roomType?.adultMax || 0 }} NL, {{ item.roomType?.childrenMax || 0 }} TE
                </span>
              </div>

              <!-- Tiện ích phòng (Bấm +X tiện ích để mở Popup xem trọn bộ) -->
              <div class="small text-body-secondary mb-3">
                <div v-if="item.roomType?.roomAmenities && item.roomType.roomAmenities.length > 0" class="d-flex flex-wrap align-items-center gap-2">
                  <span v-for="ra in item.roomType.roomAmenities.slice(0, 4)" :key="ra.amenity?.id" class="d-inline-flex align-items-center">
                    <i class="fas fa-check text-success me-1" aria-hidden="true"></i>{{ ra.amenity?.name }}
                  </span>
                  <button
                    v-if="item.roomType.roomAmenities.length > 4"
                    type="button"
                    class="amenity-more-btn"
                    @click="openQuickView(item)"
                  >
                    +{{ item.roomType.roomAmenities.length - 4 }} tiện ích khác
                    <i class="fas fa-up-right-and-down-left-from-center ms-1" style="font-size: 0.65rem;" aria-hidden="true"></i>
                  </button>
                  <button
                    v-else
                    type="button"
                    class="amenity-more-btn"
                    @click="openQuickView(item)"
                  >
                    Xem chi tiết
                  </button>
                </div>
                <div v-else class="fst-italic opacity-75">Đang cập nhật tiện ích...</div>
              </div>

              <!-- Mô tả phòng -->
              <p class="room-desc text-body-secondary mb-3 flex-grow-1 pt-2 border-top">
                {{ item.roomType?.description || 'Không gian lưu trú tinh tế, tiện nghi, mang lại giấc ngủ ngon tuyệt đối.' }}
              </p>

              <!-- GIÁ & NÚT CHỌN -->
              <div class="mt-auto pt-3 border-top">
                <div v-if="item.surchargeAmount && item.surchargeAmount !== 0">
                  <span class="badge mb-2 px-2 py-1" :class="item.surchargeAmount < 0 ? 'bg-success' : 'bg-warning text-dark'">
                    <i class="fas fa-tag me-1" aria-hidden="true"></i>{{ item.eventName }}
                  </span>
                  <div class="text-body-secondary text-decoration-line-through mb-2" style="font-size: 0.8125rem;">
                    Gốc: {{ formatPrice(item.basePrice) }}/giờ · {{ formatPrice(getDailyPrice(item.roomType)) }}/đêm
                  </div>
                  <div class="d-flex justify-content-between align-items-end gap-2">
                    <div>
                      <div class="lh-sm mb-1">
                        <span class="text-danger fw-bold fs-4 price-num">{{ formatPrice(item.displayPrice) }}</span>
                        <span class="text-body-secondary small fw-medium"> / giờ</span>
                      </div>
                      <div class="lh-sm">
                        <span class="text-danger fw-bold fs-6 price-num">{{ formatPrice(getDiscountedDailyPrice(item)) }}</span>
                        <span class="text-body-secondary small"> / đêm (22h)</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      @click="toggleSelect(item)"
                      :aria-pressed="isSelected(item.id)"
                      class="btn rounded-pill px-4 select-room-btn"
                      :class="isSelected(item.id) ? 'btn-danger' : 'btn-primary'"
                    >
                      <i :class="isSelected(item.id) ? 'fas fa-times me-1' : 'fas fa-plus me-1'" aria-hidden="true"></i>
                      <span>{{ isSelected(item.id) ? 'Bỏ chọn' : 'Chọn phòng' }}</span>
                    </button>
                  </div>
                </div>

                <div v-else class="d-flex justify-content-between align-items-end gap-2">
                  <div>
                    <div class="lh-sm mb-1">
                      <span class="text-primary fw-bold fs-4 price-num">{{ formatPrice(item.displayPrice || item.basePrice) }}</span>
                      <span class="text-body-secondary small fw-medium"> / giờ</span>
                    </div>
                    <div class="lh-sm">
                      <span class="text-body-emphasis fw-bold fs-6 price-num">{{ formatPrice(getDailyPrice(item.roomType)) }}</span>
                      <span class="text-body-secondary small"> / đêm (22h)</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    @click="toggleSelect(item)"
                    :aria-pressed="isSelected(item.id)"
                    class="btn rounded-pill px-4 select-room-btn"
                    :class="isSelected(item.id) ? 'btn-danger' : 'btn-primary'"
                  >
                    <i :class="isSelected(item.id) ? 'fas fa-times me-1' : 'fas fa-plus me-1'" aria-hidden="true"></i>
                    <span>{{ isSelected(item.id) ? 'Bỏ chọn' : 'Chọn phòng' }}</span>
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>

        <!-- Trạng thái khi không tìm thấy phòng -->
        <div v-if="filteredAndSortedRooms.length === 0 && !isLoading" class="col-12 text-center py-5 text-body-secondary">
          <div class="empty-state-icon rounded-circle d-inline-flex justify-content-center align-items-center mb-3">
            <i class="fas fa-search-minus fs-3" aria-hidden="true"></i>
          </div>
          <h3 class="fw-bold font-serif fs-5 text-body-emphasis">Không tìm thấy phòng phù hợp</h3>
          <p class="mb-0 small">Vui lòng thử điều chỉnh thời gian nhận/trả phòng hoặc bộ lọc tìm kiếm.</p>
        </div>
      </div>
    </div>

    <!-- THANH ĐẶT PHÒNG NỔI (Nằm ngay trên Bottom Tab Bar ở Mobile, không che điều hướng) -->
    <div v-if="selectedRooms.length > 0" class="selection-sticky-bar slide-up" role="region" aria-label="Tóm tắt phòng đã chọn">
      <div class="container px-3">
        <div class="selection-bar-inner d-flex justify-content-between align-items-center gap-3 px-3 py-2 py-md-3">
          <div class="min-w-0">
            <div class="fw-bold text-body-emphasis d-flex align-items-center gap-2">
              <span class="selected-count-dot d-inline-flex align-items-center justify-content-center">
                {{ selectedRooms.length }}
              </span>
              <span class="text-truncate">phòng đã chọn</span>
            </div>
            <div class="text-body-secondary d-none d-sm-block" style="font-size: 0.8125rem;">
              Bạn có thể chọn nhiều phòng trong cùng một lần đặt.
            </div>
          </div>

          <button @click="proceedToBooking" type="button" class="btn btn-accent fw-bold px-3 px-sm-4 proceed-btn flex-shrink-0">
            <span>Tiếp tục đặt</span>
            <i class="fas fa-arrow-right ms-2" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- POPUP XEM NHANH CHI TIẾT PHÒNG & TOÀN BỘ TIỆN ÍCH -->
    <RoomDetailModal
      :show="Boolean(quickViewRoom)"
      :item="quickViewRoom"
      mode="rooms"
      :is-selected="quickViewRoom ? isSelected(quickViewRoom.id) : false"
      @close="quickViewRoom = null"
      @primary-action="handleModalToggleRoom"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../../utils/axios'
import { formatPrice, handleImageError, getDailyPrice, getDiscountedDailyPrice } from '../../utils/formatters'
import { useRoomImageSlider } from '../../composables/useRoomImageSlider'
import RoomDetailModal from '../../components/RoomDetailModal.vue'

const { activeImageIndex, getImageList, getCurrentImage, prevImage, nextImage } = useRoomImageSlider()

const route = useRoute()
const router = useRouter()

const rooms = ref([])
const selectedRooms = ref([])
const checkInDate = ref('')
const checkOutDate = ref('')
const isLoading = ref(true)
const errorMsg = ref('')

const searchQuery = ref('')
const filterAdults = ref('0')
const sortOption = ref('default')
const quickViewRoom = ref(null)

const openQuickView = (roomItem) => {
  quickViewRoom.value = roomItem
}

const handleModalToggleRoom = (roomItem) => {
  if (!roomItem) return
  toggleSelect(roomItem)
  quickViewRoom.value = null
}

// Biến cho hình thức thuê
const rentalType = ref('HOURLY')
const dailyCheckInDate = ref('')
const numberOfNights = ref(1)

// Thông báo cho Chatbot nâng vị trí lên khi thanh chọn phòng hiển thị
watch(
  () => selectedRooms.value.length,
  (count) => {
    document.body.classList.toggle('has-booking-bar', count > 0)
  }
)

onBeforeUnmount(() => {
  document.body.classList.remove('has-booking-bar')
})

const filteredAndSortedRooms = computed(() => {
  let result = rooms.value

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim()
    result = result.filter(r =>
      (r.name && r.name.toLowerCase().includes(q)) ||
      (r.roomType?.name && r.roomType.name.toLowerCase().includes(q))
    )
  }

  const minAdults = parseInt(filterAdults.value)
  if (minAdults > 0) {
    result = result.filter(r => (r.roomType?.adultMax || 0) >= minAdults)
  }

  if (sortOption.value === 'price_asc') {
    result = result.slice().sort((a, b) => (a.displayPrice || 0) - (b.displayPrice || 0))
  } else if (sortOption.value === 'price_desc') {
    result = result.slice().sort((a, b) => (b.displayPrice || 0) - (a.displayPrice || 0))
  } else if (sortOption.value === 'capacity_desc') {
    result = result.slice().sort((a, b) => (b.roomType?.adultMax || 0) - (a.roomType?.adultMax || 0))
  }

  return result
})

const isSelected = (roomId) => selectedRooms.value.some(r => r.id === roomId)

const toggleSelect = (room) => {
  const idx = selectedRooms.value.findIndex(r => r.id === room.id)
  if (idx > -1) {
    selectedRooms.value.splice(idx, 1)
  } else {
    selectedRooms.value.push(room)
  }
}

// Hàm dùng chung để ép cứng giờ nhận (14:00) và trả (12:00)
const applyDailyFixedTimes = () => {
  let datePartCheckIn = ''
  if (dailyCheckInDate.value) {
    datePartCheckIn = dailyCheckInDate.value
  } else if (checkInDate.value) {
    datePartCheckIn = checkInDate.value.split('T')[0]
    dailyCheckInDate.value = datePartCheckIn
  } else {
    return
  }

  checkInDate.value = `${datePartCheckIn}T14:00`

  const ciDate = new Date(datePartCheckIn)
  ciDate.setDate(ciDate.getDate() + numberOfNights.value)

  const year = ciDate.getFullYear()
  const month = String(ciDate.getMonth() + 1).padStart(2, '0')
  const day = String(ciDate.getDate()).padStart(2, '0')
  const datePartCheckOut = `${year}-${month}-${day}`

  checkOutDate.value = `${datePartCheckOut}T12:00`
}

const handleDailyCheckInChange = () => {
  if (dailyCheckInDate.value) {
    applyDailyFixedTimes()
    fetchRooms()
  }
}

const handleRentalTypeChange = () => {
  if (rentalType.value === 'DAILY' && checkInDate.value) {
    applyDailyFixedTimes()
  }
  applyTimeFilter()
}

const handleNightsChange = () => {
  if (rentalType.value === 'DAILY' && checkInDate.value && numberOfNights.value > 0) {
    applyDailyFixedTimes()
    fetchRooms()
  }
}

const applyTimeFilter = () => {
  if (checkInDate.value && checkOutDate.value) {
    const ci = new Date(checkInDate.value)
    const co = new Date(checkOutDate.value)

    if (co <= ci) {
      errorMsg.value = 'Giờ trả phòng phải sau giờ nhận phòng!'
      return
    }
  }
  fetchRooms()
}

const fetchRooms = async () => {
  isLoading.value = true
  errorMsg.value = ''
  selectedRooms.value = []
  try {
    const params = new URLSearchParams()
    if (route.query.checkIn && !checkInDate.value) {
      checkInDate.value = route.query.checkIn.substring(0, 16)
    }
    if (route.query.checkOut && !checkOutDate.value) {
      checkOutDate.value = route.query.checkOut.substring(0, 16)
    }

    if (checkInDate.value) {
      let ci = checkInDate.value
      if (ci.length === 16) ci += ':00'
      params.append('checkIn', ci)
    }
    if (checkOutDate.value) {
      let co = checkOutDate.value
      if (co.length === 16) co += ':00'
      params.append('checkOut', co)
    }
    if (route.query.typeId) {
      params.append('typeId', route.query.typeId)
    }

    const response = await api.get(`/api/public/rooms?${params.toString()}`)

    rooms.value = response.data.rooms || []

    if (!checkInDate.value) checkInDate.value = response.data.checkIn ? response.data.checkIn.substring(0, 16) : ''
    if (!checkOutDate.value) checkOutDate.value = response.data.checkOut ? response.data.checkOut.substring(0, 16) : ''

    if (checkInDate.value && !dailyCheckInDate.value) {
      dailyCheckInDate.value = checkInDate.value.split('T')[0]
    }
  } catch (error) {
    errorMsg.value = error.response?.data?.error || 'Không thể lấy danh sách phòng lúc này. Vui lòng thử lại sau.'
  } finally {
    isLoading.value = false
  }
}

const proceedToBooking = () => {
  if (selectedRooms.value.length === 0) return
  const roomIds = selectedRooms.value.map(r => r.id)
  router.push({
    path: '/customer/booking',
    query: {
      roomId: roomIds,
      checkIn: checkInDate.value,
      checkOut: checkOutDate.value,
      rentalType: rentalType.value
    }
  })
}

watch(() => route.query, () => {
  fetchRooms()
})

onMounted(() => {
  if (route.query.rentalType) {
    rentalType.value = route.query.rentalType
  }
  fetchRooms()
})
</script>

<style scoped>
.rooms-page {
  background-color: var(--color-bg);
}

.has-selection-padding {
  padding-bottom: 5.5rem;
}

/* BANNER GỌN GÀNG TRÊN MOBILE */
.hero-section {
  padding: 2.75rem 0 4.5rem;
  background: url('https://images.unsplash.com/photo-1542314831-c6a4d1409e1c?auto=format&fit=crop&w=1920&q=80') center center / cover no-repeat;
}

@media (min-width: 768px) {
  .hero-section {
    padding: 4.75rem 0 5.75rem;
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
  font-size: clamp(1.65rem, 4.8vw, 2.75rem);
  text-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
}

/* PANEL THỜI GIAN & SEGMENTED TABS */
.filter-panel {
  margin-top: -2.5rem;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
}

.rental-segmented {
  display: inline-grid;
  grid-template-columns: 1fr 1fr;
  width: 100%;
  max-width: 420px;
  padding: 4px;
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
}

.rental-seg-btn {
  min-height: 42px;
  padding: 0.45rem 1rem;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--color-text-muted);
  font-size: 0.9rem;
  font-weight: 600;
  transition: background-color var(--duration-fast) var(--ease-standard),
              color var(--duration-fast) var(--ease-standard),
              box-shadow var(--duration-fast) var(--ease-standard);
}

.rental-seg-btn.is-active {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  box-shadow: var(--shadow-xs);
}

.field-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-text-muted);
  margin-bottom: 0.3rem;
}

.filter-input {
  min-height: 46px;
  font-size: 0.95rem;
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  color: var(--color-text);
}

@media (max-width: 767.98px) {
  .filter-input,
  .search-toolbar-control {
    font-size: 1rem;
  }
}

.filter-input-readonly {
  opacity: 0.85;
}

.fixed-time-addon {
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  border: 1px solid var(--color-border);
  font-size: 0.875rem;
}

.filter-submit-btn {
  min-height: 46px;
}

/* TOOLBAR TÌM KIẾM & SẮP XẾP */
.search-addon {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-right: 0;
  color: var(--color-text-muted);
}

.search-toolbar-control {
  min-height: 44px;
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  color: var(--color-text);
  font-weight: 500;
  font-size: 0.925rem;
}

/* ROOM CARD */
.room-card {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.room-card-selected {
  border: 2px solid var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-ring), var(--shadow-md);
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
  height: 215px;
  object-fit: cover;
  transition: transform 0.45s var(--ease-standard);
}

@media (min-width: 768px) {
  .room-img {
    height: 240px;
  }
}

.selected-pill {
  position: absolute;
  top: 12px;
  left: 12px;
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  font-size: 0.8rem;
  font-weight: 600;
  box-shadow: var(--shadow-sm);
  z-index: 4;
}

.room-number-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.65rem;
  border-radius: var(--radius-pill);
  font-size: 0.8rem;
  font-weight: 700;
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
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

.room-title-trigger {
  cursor: pointer;
  transition: color var(--duration-fast) var(--ease-standard);
}

.room-title-trigger:hover {
  color: var(--color-primary-text) !important;
}

.amenity-more-btn {
  display: inline-flex;
  align-items: center;
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  border: 1px solid var(--color-primary);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-standard);
}

.amenity-more-btn:hover {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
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

.select-room-btn {
  min-height: 42px;
  font-weight: 600;
  flex-shrink: 0;
}

/* NÚT SLIDER ẢNH (>= 44x44px, luôn hiện trên Mobile) */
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

.empty-state-icon {
  width: 72px;
  height: 72px;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text-muted);
}

/* THANH ĐẶT PHÒNG NỔI */
.selection-sticky-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 16px;
  z-index: 1041;
  pointer-events: none;
}

.selection-bar-inner {
  pointer-events: auto;
  background-color: var(--color-surface-elevated);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

.selected-count-dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  font-size: 0.875rem;
  flex-shrink: 0;
}

.proceed-btn {
  min-height: 44px;
  border-radius: var(--radius-pill);
}

/* Trên Mobile/Tablet: Neo thanh đặt phòng ngay phía trên Bottom Navigation Bar */
@media (max-width: 991.98px) {
  .selection-sticky-bar {
    bottom: calc(70px + env(safe-area-inset-bottom, 0px));
  }
}

.slide-up {
  animation: slideUp var(--duration-normal) var(--ease-standard);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
