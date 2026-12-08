<template>
  <div class="public-page min-vh-100 pb-5">
    <!-- BANNER ĐẦU TRANG -->
    <section class="position-relative hero-section d-flex align-items-center justify-content-center text-center text-white">
      <div class="hero-overlay" aria-hidden="true"></div>
      <div class="container position-relative z-2 px-3">
        <span class="hero-eyebrow d-inline-flex align-items-center text-uppercase tracking-wider mb-2 px-3 py-1 rounded-pill">
          Phản hồi thực tế
        </span>
        <h1 class="hero-title fw-bold mb-2 font-serif">Đánh Giá Từ Khách Hàng</h1>
        <p class="hero-subtitle mb-0 mx-auto">Trải nghiệm thực tế của quý khách là thước đo chất lượng của ITHotel</p>
      </div>
    </section>

    <div class="container px-3 my-4 my-md-5">
      <!-- Thông báo -->
      <div v-if="notification.message" :class="`alert alert-${notification.type} shadow-sm fw-semibold alert-dismissible fade show text-center mb-4`" role="alert">
        <i :class="notification.type === 'success' ? 'fas fa-check-circle me-1' : 'fas fa-exclamation-triangle me-1'" aria-hidden="true"></i>
        {{ notification.message }}
        <button type="button" class="btn-close" @click="notification.message = ''" aria-label="Đóng thông báo"></button>
      </div>

      <div class="row g-4 review-layout-row">
        <!-- CỘT TRÁI (GHIM CỐ ĐỊNH KHI CUỘN TRÊN DESKTOP): TỔNG QUAN SAO & FORM GỬI ĐÁNH GIÁ -->
        <div class="col-12 col-lg-4">
          <aside class="review-side-rail d-flex flex-column gap-3" aria-label="Tổng quan điểm và biểu mẫu đánh giá">
            <!-- Thẻ tóm tắt điểm đánh giá trung bình & Phân bổ 5 -> 1 sao -->
            <div v-if="summary.totalReviews > 0" class="surface-card p-3">
              <div class="d-flex align-items-center gap-3 pb-2 mb-2 border-bottom">
                <div class="avg-score-box d-flex flex-column align-items-center justify-content-center flex-shrink-0">
                  <span class="h4 fw-bold mb-0 lh-1">{{ formattedAverageRating }}</span>
                  <span class="text-xs opacity-75">/ 5.0</span>
                </div>
                <div>
                  <div class="text-warning mb-1" aria-hidden="true">
                    <i
                      v-for="n in 5"
                      :key="'avg-' + n"
                      class="fas fa-star me-1"
                      :class="n <= Math.round(Number(summary.averageRating)) ? 'star-filled' : 'star-empty'"
                    ></i>
                  </div>
                  <div class="fw-bold text-body-emphasis small">Mức độ hài lòng</div>
                  <div class="text-body-secondary text-xs">Dựa trên {{ summary.totalReviews }} đánh giá xác thực</div>
                </div>
              </div>

              <!-- Thanh phân bổ sao (Bấm để lọc nhanh) -->
              <div class="d-flex flex-column gap-1" role="group" aria-label="Lọc nhanh theo mức sao">
                <button
                  v-for="star in [5, 4, 3, 2, 1]"
                  :key="'dist-' + star"
                  type="button"
                  class="star-dist-row d-flex align-items-center gap-2 w-100 text-start"
                  :class="{ 'is-active': selectedRate === star }"
                  :aria-pressed="selectedRate === star"
                  @click="toggleRateFilter(star)"
                >
                  <span class="star-dist-label fw-semibold small text-nowrap">
                    {{ star }} <i class="fas fa-star star-filled ms-1" aria-hidden="true"></i>
                  </span>
                  <span class="star-dist-track flex-grow-1 rounded-pill overflow-hidden" aria-hidden="true">
                    <span class="star-dist-fill d-block h-100 rounded-pill" :style="{ width: `${getStarPercent(star)}%` }"></span>
                  </span>
                  <span class="star-dist-count text-body-secondary text-xs text-end">
                    {{ getStarCount(star) }}
                  </span>
                </button>
              </div>
            </div>

            <!-- Khối gửi / cập nhật đánh giá -->
            <div class="surface-card p-3 p-xl-4">
              <!-- TH 1: Chưa đăng nhập -->
              <div v-if="!authStore.isAuthenticated" class="text-center py-2">
                <div class="lock-icon-circle rounded-circle d-inline-flex align-items-center justify-content-center mb-3" aria-hidden="true">
                  <i class="fas fa-lock fs-5"></i>
                </div>
                <h2 class="fs-5 fw-bold text-body-emphasis mb-2 font-serif">Bạn đã từng lưu trú?</h2>
                <p class="text-body-secondary small mb-3">Vui lòng đăng nhập để chia sẻ cảm nhận của bạn với chúng tôi.</p>
                <router-link to="/login" class="btn btn-primary w-100 fw-bold rounded-pill" style="min-height: 44px; display: inline-flex; align-items: center; justify-content: center;">
                  Đăng nhập ngay
                </router-link>
              </div>

              <!-- TH 2: Tài khoản nội bộ -->
              <div v-else-if="authStore.role !== 'CUSTOMER'" class="text-center py-2">
                <i class="fas fa-info-circle text-primary fs-2 mb-2 d-block" aria-hidden="true"></i>
                <h2 class="fs-6 fw-bold text-body-emphasis">Tính năng dành cho Khách hàng</h2>
                <p class="text-body-secondary small mb-0">Tài khoản nhân sự nội bộ không gửi đánh giá công khai.</p>
              </div>

              <!-- TH 3: Khách hàng -->
              <div v-else>
                <h2 class="fs-6 fw-bold text-body-emphasis mb-2 pb-2 border-bottom font-serif">
                  <i class="fas fa-pen-nib text-primary me-2" aria-hidden="true"></i>
                  {{ hasMyReview ? 'Cập nhật đánh giá' : 'Gửi đánh giá của bạn' }}
                </h2>

                <form @submit.prevent="submitFeedback">
                  <div class="mb-2 text-center">
                    <span class="form-label fw-semibold text-body-secondary text-xs d-block mb-1">Chạm để chọn mức điểm</span>
                    <div class="d-inline-flex gap-1" role="radiogroup" aria-label="Chọn số sao đánh giá">
                      <button
                        v-for="n in 5"
                        :key="n"
                        type="button"
                        class="star-rate-btn d-inline-flex align-items-center justify-content-center"
                        :aria-label="`${n} sao`"
                        :aria-pressed="reviewForm.rate === n"
                        @click="reviewForm.rate = n"
                        @mouseenter="hoverRate = n"
                        @mouseleave="hoverRate = 0"
                      >
                        <i
                          class="fas fa-star"
                          :class="n <= (hoverRate || reviewForm.rate) ? 'star-filled' : 'star-empty'"
                          aria-hidden="true"
                        ></i>
                      </button>
                    </div>
                  </div>

                  <div class="mb-3">
                    <label for="reviewContent" class="form-label fw-semibold text-body-secondary text-xs mb-1">Nội dung chia sẻ</label>
                    <textarea
                      id="reviewContent"
                      v-model="reviewForm.description"
                      class="form-control review-textarea"
                      rows="3"
                      required
                      placeholder="Chia sẻ trải nghiệm của bạn về không gian phòng, sự sạch sẽ và thái độ phục vụ..."
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    class="btn w-100 fw-bold rounded-pill submit-review-btn"
                    :class="hasMyReview ? 'btn-primary' : 'btn-accent'"
                    :disabled="isSubmitting || reviewForm.rate === 0"
                  >
                    <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                    <i v-else :class="hasMyReview ? 'fas fa-save me-2' : 'fas fa-paper-plane me-2'" aria-hidden="true"></i>
                    <span>{{ hasMyReview ? 'Lưu cập nhật' : 'Gửi đánh giá' }}</span>
                  </button>
                </form>
              </div>
            </div>
          </aside>
        </div>

        <!-- CỘT PHẢI: BỘ LỌC, DANH SÁCH ĐÁNH GIÁ & THANH PHÂN TRANG OFFSET -->
        <div ref="feedTopRef" class="col-12 col-lg-8 review-feed-anchor">
          <!-- Thanh công cụ lọc số sao & sắp xếp -->
          <div v-if="summary.totalReviews > 0" class="surface-card p-3 mb-3">
            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
              <!-- Cụm chip lọc sao -->
              <div class="d-flex align-items-center flex-wrap gap-1" role="group" aria-label="Bộ lọc mức sao">
                <button
                  type="button"
                  class="btn filter-chip-btn rounded-pill"
                  :class="{ 'is-active': selectedRate === null }"
                  :aria-pressed="selectedRate === null"
                  @click="selectRateFilter(null)"
                >
                  Tất cả ({{ summary.totalReviews }})
                </button>
                <button
                  v-for="star in [5, 4, 3, 2, 1]"
                  :key="'chip-' + star"
                  type="button"
                  class="btn filter-chip-btn rounded-pill"
                  :class="{ 'is-active': selectedRate === star }"
                  :aria-pressed="selectedRate === star"
                  @click="toggleRateFilter(star)"
                >
                  {{ star }} <i class="fas fa-star star-filled ms-1" aria-hidden="true"></i>
                  <span class="opacity-75 ms-1">({{ getStarCount(star) }})</span>
                </button>
              </div>

              <!-- Chọn thứ tự sắp xếp -->
              <div class="d-flex align-items-center gap-2 ms-auto">
                <label for="reviewSortSelect" class="text-body-secondary text-xs fw-semibold text-nowrap mb-0">
                  Sắp xếp:
                </label>
                <select
                  id="reviewSortSelect"
                  v-model="sortOption"
                  class="form-select form-select-sm review-sort-select"
                  @change="handleSortChange"
                >
                  <option value="NEWEST">Mới nhất</option>
                  <option value="RATE_DESC">Điểm cao → thấp</option>
                  <option value="RATE_ASC">Điểm thấp → cao</option>
                  <option value="OLDEST">Cũ nhất</option>
                </select>
              </div>
            </div>

            <!-- Dòng trạng thái hiển thị phân trang (aria-live) -->
            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-2 pt-2 border-top text-xs text-body-secondary" aria-live="polite">
              <span>
                <template v-if="totalItems > 0">
                  Hiển thị <strong class="text-body-emphasis">{{ rangeStart }}–{{ rangeEnd }}</strong> trong tổng số <strong class="text-body-emphasis">{{ totalItems }}</strong> đánh giá
                  <span v-if="selectedRate !== null"> ({{ selectedRate }} sao)</span>
                </template>
                <template v-else>
                  Không có đánh giá nào ở mức {{ selectedRate }} sao
                </template>
              </span>
              <div class="d-flex align-items-center gap-2">
                <label for="pageSizeSelect" class="mb-0">Mỗi trang:</label>
                <select
                  id="pageSizeSelect"
                  v-model.number="pageSize"
                  class="form-select form-select-sm page-size-select"
                  @change="handlePageSizeChange"
                >
                  <option :value="5">5 đánh giá</option>
                  <option :value="10">10 đánh giá</option>
                  <option :value="15">15 đánh giá</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Đang tải -->
          <div v-if="isLoading" class="surface-card text-center py-5">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Đang tải...</span>
            </div>
            <p class="mt-2 mb-0 text-body-secondary fw-semibold small">Đang tải danh sách đánh giá...</p>
          </div>

          <!-- Chưa có bất kỳ đánh giá nào trong hệ thống -->
          <div v-else-if="summary.totalReviews === 0" class="surface-card text-center py-5 px-3">
            <i class="fas fa-comments fs-2 text-body-secondary opacity-50 mb-3 d-block" aria-hidden="true"></i>
            <h3 class="fs-5 fw-bold text-body-emphasis font-serif">Chưa có đánh giá nào</h3>
            <p class="text-body-secondary small mb-0">Hãy là vị khách đầu tiên chia sẻ trải nghiệm tại ITHotel.</p>
          </div>

          <!-- Có đánh giá nhưng bộ lọc hiện tại trống -->
          <div v-else-if="pagedReviews.length === 0" class="surface-card text-center py-5 px-3">
            <i class="fas fa-filter fs-3 text-body-secondary opacity-50 mb-3 d-block" aria-hidden="true"></i>
            <h3 class="fs-6 fw-bold text-body-emphasis mb-2">Chưa có đánh giá {{ selectedRate }} sao</h3>
            <p class="text-body-secondary small mb-3">Hãy chọn mức sao khác hoặc xem toàn bộ phản hồi từ khách hàng.</p>
            <button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold" @click="selectRateFilter(null)">
              Xem tất cả đánh giá
            </button>
          </div>

          <!-- Danh sách thẻ đánh giá trên trang hiện tại -->
          <div v-else class="d-flex flex-column gap-3">
            <article v-for="review in pagedReviews" :key="review.id" class="surface-card p-3 p-md-4 review-card">
              <div class="d-flex align-items-start justify-content-between gap-3 mb-3">
                <div class="d-flex align-items-center gap-3 min-w-0">
                  <img
                    :src="resolveImageUrl(review.customer?.user?.avatar, DEFAULT_IMAGES.AVATAR)"
                    width="48"
                    height="48"
                    loading="lazy"
                    class="rounded-circle border object-fit-cover flex-shrink-0 review-avatar"
                    @error="handleImageError($event, DEFAULT_IMAGES.AVATAR)"
                    alt=""
                  >
                  <div class="min-w-0">
                    <div class="d-flex align-items-center flex-wrap gap-2 mb-1">
                      <h3 class="fw-bold text-body-emphasis mb-0 fs-6 text-truncate">
                        {{ review.customer?.user?.lastName }} {{ review.customer?.user?.firstName }}
                      </h3>
                      <span class="verified-guest-badge rounded-pill px-2 py-0 text-xs">
                        <i class="fas fa-check-circle me-1" aria-hidden="true"></i>Khách lưu trú
                      </span>
                    </div>
                    <div class="d-flex align-items-center flex-wrap gap-2 small">
                      <span :aria-label="`${review.rate} trên 5 sao`">
                        <i
                          v-for="n in 5"
                          :key="n"
                          class="fas fa-star me-1"
                          :class="n <= review.rate ? 'star-filled' : 'star-empty'"
                          aria-hidden="true"
                        ></i>
                      </span>
                      <span class="text-body-secondary text-xs">· {{ formatDate(review.updateDate) }}</span>
                    </div>
                  </div>
                </div>

                <span class="rate-score-pill fw-bold rounded-pill px-2 py-1 text-xs flex-shrink-0">
                  {{ Number(review.rate).toFixed(1) }}
                </span>
              </div>

              <p class="text-body-secondary mb-0 review-quote">
                “{{ review.description }}”
              </p>
            </article>

            <!-- THANH ĐIỀU HƯỚNG PHÂN TRANG OFFSET -->
            <nav
              v-if="totalPages > 1"
              class="surface-card p-3 mt-1 d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3"
              aria-label="Phân trang danh sách đánh giá"
            >
              <span class="text-xs text-body-secondary fw-medium">
                Trang <strong class="text-body-emphasis">{{ currentPage }}</strong> / {{ totalPages }}
              </span>

              <ul class="pagination review-pagination mb-0 flex-wrap justify-content-center gap-1">
                <li class="page-item" :class="{ disabled: currentPage <= 1 }">
                  <button
                    type="button"
                    class="page-link page-nav-btn"
                    :disabled="currentPage <= 1"
                    aria-label="Trang trước"
                    @click="goToPage(currentPage - 1)"
                  >
                    <i class="fas fa-chevron-left me-1" aria-hidden="true"></i>
                    <span class="d-none d-sm-inline">Trước</span>
                  </button>
                </li>

                <li
                  v-for="(item, idx) in paginationItems"
                  :key="'pg-' + idx"
                  class="page-item"
                  :class="{ active: item === currentPage, disabled: item === '...' }"
                >
                  <span v-if="item === '...'" class="page-link page-ellipsis" aria-hidden="true">…</span>
                  <button
                    v-else
                    type="button"
                    class="page-link page-num-btn"
                    :aria-label="`Trang ${item}`"
                    :aria-current="item === currentPage ? 'page' : undefined"
                    @click="goToPage(item)"
                  >
                    {{ item }}
                  </button>
                </li>

                <li class="page-item" :class="{ disabled: currentPage >= totalPages }">
                  <button
                    type="button"
                    class="page-link page-nav-btn"
                    :disabled="currentPage >= totalPages"
                    aria-label="Trang tiếp theo"
                    @click="goToPage(currentPage + 1)"
                  >
                    <span class="d-none d-sm-inline">Sau</span>
                    <i class="fas fa-chevron-right ms-1" aria-hidden="true"></i>
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'
import api from '../../utils/axios'
import { formatDate, resolveImageUrl, handleImageError, DEFAULT_IMAGES } from '../../utils/formatters'

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()

const feedTopRef = ref(null)
const isLoading = ref(true)
const isSubmitting = ref(false)
const notification = ref({ type: '', message: '' })

// Trạng thái phân trang Offset (1-based trên UI, chuyển thành 0-based page cho Backend PageRequest)
const initialPage = Math.max(1, parseInt(route.query.page, 10) || 1)
const currentPage = ref(initialPage)
const pageSize = ref(5)
const selectedRate = ref(null)
const sortOption = ref('NEWEST')

// Chế độ dữ liệu: ưu tiên Server-side Offset Pagination; tự động fallback sang Client-side Offset nếu server chưa cập nhật API mới
const isServerPaginated = ref(false)
const serverItems = ref([])
const serverTotalItems = ref(0)
const serverTotalPages = ref(1)
const fallbackAllReviews = ref([])

const summary = ref({
  totalReviews: 0,
  averageRating: 5.0,
  starCounts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
})

const hoverRate = ref(0)
const hasMyReview = ref(false)
const reviewForm = ref({
  rate: 0,
  description: ''
})

const formattedAverageRating = computed(() => {
  return Number(summary.value.averageRating || 5.0).toFixed(1)
})

const getStarCount = (star) => {
  return Number(summary.value.starCounts?.[star] ?? summary.value.starCounts?.[String(star)] ?? 0)
}

const getStarPercent = (star) => {
  const total = Number(summary.value.totalReviews) || 0
  if (total === 0) return 0
  return Math.round((getStarCount(star) / total) * 100)
}

// Xử lý lọc & sắp xếp dự phòng phía Client (khi Backend trả về mảng đầy đủ chưa qua PageRequest)
const filteredFallbackReviews = computed(() => {
  let list = [...fallbackAllReviews.value]
  if (selectedRate.value !== null) {
    list = list.filter(r => Number(r.rate) === selectedRate.value)
  }

  list.sort((a, b) => {
    const timeA = new Date(a.updateDate || 0).getTime()
    const timeB = new Date(b.updateDate || 0).getTime()
    if (sortOption.value === 'OLDEST') return timeA - timeB
    if (sortOption.value === 'RATE_DESC') return (Number(b.rate) - Number(a.rate)) || (timeB - timeA)
    if (sortOption.value === 'RATE_ASC') return (Number(a.rate) - Number(b.rate)) || (timeB - timeA)
    return timeB - timeA
  })

  return list
})

const totalItems = computed(() => {
  return isServerPaginated.value ? serverTotalItems.value : filteredFallbackReviews.value.length
})

const totalPages = computed(() => {
  if (isServerPaginated.value) {
    return Math.max(1, serverTotalPages.value)
  }
  return Math.max(1, Math.ceil(filteredFallbackReviews.value.length / pageSize.value))
})

// Cắt trang theo đúng công thức Offset = (currentPage - 1) * pageSize
const pagedReviews = computed(() => {
  if (isServerPaginated.value) {
    return serverItems.value
  }
  const offset = (currentPage.value - 1) * pageSize.value
  return filteredFallbackReviews.value.slice(offset, offset + pageSize.value)
})

const rangeStart = computed(() => {
  if (totalItems.value === 0) return 0
  return (currentPage.value - 1) * pageSize.value + 1
})

const rangeEnd = computed(() => {
  return Math.min(currentPage.value * pageSize.value, totalItems.value)
})

// Hiển thị dãy số trang thông minh có dấu "…" khi nhiều trang
const paginationItems = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, '...', total]
  }
  if (current >= total - 3) {
    return [1, '...', total - 4, total - 3, total - 2, total - 1, total]
  }
  return [1, '...', current - 1, current, current + 1, '...', total]
})

const syncUrlQuery = (page) => {
  const nextQuery = { ...route.query }
  if (page > 1) {
    nextQuery.page = String(page)
  } else {
    delete nextQuery.page
  }
  router.replace({ query: nextQuery }).catch(() => {})
}

const scrollToFeedTop = async () => {
  await nextTick()
  if (feedTopRef.value) {
    feedTopRef.value.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

const buildFallbackSummary = (allList) => {
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  let sum = 0
  for (const r of allList) {
    const rate = Number(r.rate) || 0
    if (rate >= 1 && rate <= 5) counts[rate] += 1
    sum += rate
  }
  summary.value = {
    totalReviews: allList.length,
    averageRating: allList.length > 0 ? Number((sum / allList.length).toFixed(1)) : 5.0,
    starCounts: counts
  }
}

const showNotification = (type, message) => {
  notification.value = { type, message }
  setTimeout(() => (notification.value.message = ''), 5000)
}

const fetchReviews = async () => {
  isLoading.value = true
  try {
    const params = {
      page: Math.max(0, currentPage.value - 1),
      size: pageSize.value,
      sort: sortOption.value
    }
    if (selectedRate.value !== null) {
      params.rate = selectedRate.value
    }

    const res = await api.get('/api/public/feedback', { params })
    const data = res.data

    // TH1: Backend trả về cấu trúc phân trang Offset { items, page, size, offset, totalItems, totalPages, summary }
    if (data && !Array.isArray(data) && Array.isArray(data.items)) {
      isServerPaginated.value = true
      serverItems.value = data.items
      serverTotalItems.value = Number(data.totalItems) || 0
      serverTotalPages.value = Math.max(1, Number(data.totalPages) || 1)

      if (data.summary) {
        summary.value = {
          totalReviews: Number(data.summary.totalReviews) || 0,
          averageRating: Number(data.summary.averageRating) || 5.0,
          starCounts: data.summary.starCounts || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
        }
      }

      // Nếu URL truyền page vượt quá tổng số trang thực tế thì kéo về trang cuối hợp lệ
      if (currentPage.value > serverTotalPages.value) {
        currentPage.value = serverTotalPages.value
        syncUrlQuery(currentPage.value)
        return fetchReviews()
      }
    } else {
      // TH2: Tương thích ngược nếu API trên server chưa deploy bản mới và vẫn trả về mảng đầy đủ
      isServerPaginated.value = false
      const list = Array.isArray(data) ? data : []
      fallbackAllReviews.value = list
      buildFallbackSummary(list)

      if (currentPage.value > totalPages.value) {
        currentPage.value = totalPages.value
        syncUrlQuery(currentPage.value)
      }
    }
  } catch (error) {
    console.error('Lỗi khi lấy danh sách đánh giá:', error)
  } finally {
    isLoading.value = false
  }
}

const goToPage = async (page) => {
  const target = Math.min(Math.max(1, page), totalPages.value)
  if (target === currentPage.value) return
  currentPage.value = target
  syncUrlQuery(target)
  if (isServerPaginated.value) {
    await fetchReviews()
  }
  scrollToFeedTop()
}

const selectRateFilter = async (rate) => {
  if (selectedRate.value === rate) return
  selectedRate.value = rate
  currentPage.value = 1
  syncUrlQuery(1)
  if (isServerPaginated.value) {
    await fetchReviews()
  }
}

const toggleRateFilter = (star) => {
  selectRateFilter(selectedRate.value === star ? null : star)
}

const handleSortChange = async () => {
  currentPage.value = 1
  syncUrlQuery(1)
  if (isServerPaginated.value) {
    await fetchReviews()
  }
}

const handlePageSizeChange = async () => {
  currentPage.value = 1
  syncUrlQuery(1)
  if (isServerPaginated.value) {
    await fetchReviews()
  }
}

const fetchMyReview = async () => {
  if (!authStore.isAuthenticated || authStore.role !== 'CUSTOMER') return
  try {
    const res = await api.get('/api/customer/feedback/my')
    if (res.data.myReview && res.data.myReview !== '') {
      hasMyReview.value = true
      reviewForm.value.rate = res.data.myReview.rate
      reviewForm.value.description = res.data.myReview.description
    }
  } catch (error) {
    console.error('Lỗi khi lấy đánh giá cá nhân:', error)
  }
}

const submitFeedback = async () => {
  if (reviewForm.value.rate === 0) {
    return showNotification('danger', 'Vui lòng chọn số sao đánh giá.')
  }
  isSubmitting.value = true
  try {
    if (hasMyReview.value) {
      await api.put('/api/customer/feedback', reviewForm.value)
      showNotification('success', 'Đã cập nhật đánh giá thành công.')
    } else {
      await api.post('/api/customer/feedback', reviewForm.value)
      showNotification('success', 'Cảm ơn bạn đã gửi đánh giá.')
      hasMyReview.value = true
    }
    selectedRate.value = null
    sortOption.value = 'NEWEST'
    currentPage.value = 1
    syncUrlQuery(1)
    await fetchReviews()
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Không thể gửi đánh giá lúc này.')
  } finally {
    isSubmitting.value = false
  }
}

onMounted(() => {
  fetchReviews()
  fetchMyReview()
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
  max-width: 560px;
  font-size: clamp(0.9rem, 2vw, 1.05rem);
  color: rgba(248, 250, 252, 0.88);
}

/* Giữ vị trí cuộn không bị thanh Sticky Navbar che khuất */
.review-feed-anchor {
  scroll-margin-top: 84px;
}

/* Quan trọng: .review-layout-row giữ align-items: stretch mặc định để cột .col-lg-4 cao bằng cột phải,
   nhờ đó khối .review-side-rail bên trong mới có đường trượt để ghim đứng yên (sticky) suốt chiều dài danh sách */
@media (min-width: 992px) {
  .review-side-rail {
    position: -webkit-sticky;
    position: sticky;
    top: 80px;
    z-index: 5;
    max-height: calc(100vh - 96px);
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }
}

.avg-score-box {
  width: 58px;
  height: 58px;
  border-radius: var(--radius-md);
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  font-variant-numeric: tabular-nums;
}

/* Thanh phân bổ 5 -> 1 sao */
.star-dist-row {
  border: 1px solid transparent;
  border-radius: var(--radius-xs);
  background: transparent;
  padding: 0.22rem 0.45rem;
  color: var(--color-text);
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--ease-standard),
              border-color var(--duration-fast) var(--ease-standard);
}

.star-dist-row:hover {
  background-color: var(--color-surface-muted);
}

.star-dist-row.is-active {
  background-color: var(--color-primary-subtle);
  border-color: var(--color-primary-text);
}

.star-dist-label {
  width: 36px;
  font-variant-numeric: tabular-nums;
}

.star-dist-track {
  height: 8px;
  background-color: var(--color-surface-muted);
}

.star-dist-fill {
  background: linear-gradient(90deg, #fbbf24 0%, #f59e0b 100%);
  transition: width var(--duration-normal) var(--ease-standard);
}

.star-dist-count {
  width: 28px;
  font-variant-numeric: tabular-nums;
}

/* Bộ lọc Chip & Sort */
.filter-chip-btn {
  min-height: 36px;
  padding: 0.3rem 0.8rem;
  font-size: 0.8125rem;
  font-weight: 600;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-muted);
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

.filter-chip-btn:hover {
  border-color: var(--color-primary-text);
  color: var(--color-primary-text);
}

.filter-chip-btn.is-active {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-on-primary);
}

.review-sort-select {
  min-width: 152px;
  min-height: 36px;
  font-size: 0.8125rem;
  font-weight: 600;
  background-color: var(--color-surface-muted);
  color: var(--color-text);
}

.page-size-select {
  width: auto;
  min-height: 32px;
  font-size: 0.78rem;
  font-weight: 600;
  background-color: var(--color-surface-muted);
  color: var(--color-text);
}

.lock-icon-circle {
  width: 56px;
  height: 56px;
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
}

/* Nút chọn sao >= 44x44px trên cảm ứng, gọn gàng trên màn hình laptop */
.star-rate-btn {
  width: 42px;
  height: 40px;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  font-size: 1.35rem;
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--ease-standard);
}

.star-rate-btn:hover {
  background-color: var(--color-surface-muted);
}

.star-filled {
  color: #f59e0b;
}

.star-empty {
  color: var(--color-border-strong);
}

.review-textarea {
  font-size: 0.9375rem;
  background-color: var(--color-surface-muted);
  border-color: var(--color-border);
  color: var(--color-text);
}

.submit-review-btn {
  min-height: 42px;
}

/* Thẻ đánh giá */
.review-card {
  transition: border-color var(--duration-fast) var(--ease-standard),
              box-shadow var(--duration-fast) var(--ease-standard);
}

.review-card:hover {
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-md);
}

.review-avatar {
  width: 48px;
  height: 48px;
}

.verified-guest-badge {
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  font-weight: 600;
}

.rate-score-pill {
  background-color: var(--color-accent-subtle);
  color: var(--color-accent-text);
  border: 1px solid var(--color-accent-border);
  font-variant-numeric: tabular-nums;
}

.review-quote {
  font-size: 0.95rem;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

/* Thanh phân trang Offset sang trọng, vùng chạm >= 42px */
.review-pagination .page-link {
  min-width: 42px;
  min-height: 42px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  color: var(--color-text);
  font-size: 0.875rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  margin: 0;
  transition: background-color var(--duration-fast) var(--ease-standard),
              border-color var(--duration-fast) var(--ease-standard),
              color var(--duration-fast) var(--ease-standard);
}

.review-pagination .page-nav-btn {
  padding: 0 0.85rem;
}

.review-pagination .page-link:hover:not(:disabled) {
  background-color: var(--color-surface-muted);
  border-color: var(--color-primary-text);
  color: var(--color-primary-text);
}

.review-pagination .page-item.active .page-link {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-on-primary);
  box-shadow: var(--shadow-xs);
}

.review-pagination .page-item.disabled .page-link {
  opacity: 0.45;
  background-color: var(--color-surface-muted);
  color: var(--color-text-muted);
  border-color: var(--color-border);
}

.review-pagination .page-ellipsis {
  border-color: transparent;
  background-color: transparent;
  min-width: 32px;
}

.border-bottom,
.border-top {
  border-color: var(--color-border) !important;
}

.object-fit-cover {
  object-fit: cover;
}
</style>
