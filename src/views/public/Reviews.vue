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

      <div class="row g-4 align-items-start">
        <!-- CỘT TRÁI: TỔNG QUAN ĐIỂM & FORM GỬI ĐÁNH GIÁ -->
        <div class="col-12 col-lg-4">
          <div class="review-side-rail d-flex flex-column gap-3">
            <!-- Thẻ tóm tắt điểm đánh giá trung bình -->
            <div v-if="reviews.length > 0" class="surface-card p-3 p-md-4 d-flex align-items-center gap-3">
              <div class="avg-score-box d-flex flex-column align-items-center justify-content-center flex-shrink-0">
                <span class="h3 fw-bold mb-0 lh-1">{{ averageRating }}</span>
                <span class="text-xs opacity-75">/ 5.0</span>
              </div>
              <div>
                <div class="text-warning mb-1" aria-hidden="true">
                  <i v-for="n in 5" :key="'avg-' + n" class="fas fa-star me-1" :class="n <= Math.round(Number(averageRating)) ? 'text-warning' : 'text-secondary opacity-25'"></i>
                </div>
                <div class="fw-bold text-body-emphasis small">Mức độ hài lòng</div>
                <div class="text-body-secondary text-xs">Dựa trên {{ reviews.length }} đánh giá xác thực</div>
              </div>
            </div>

            <!-- Khối gửi / cập nhật đánh giá -->
            <div class="surface-card p-4">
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
                <h2 class="fs-5 fw-bold text-body-emphasis mb-3 pb-2 border-bottom font-serif">
                  <i class="fas fa-pen-nib text-primary me-2" aria-hidden="true"></i>
                  {{ hasMyReview ? 'Cập nhật đánh giá' : 'Gửi đánh giá của bạn' }}
                </h2>

                <form @submit.prevent="submitFeedback">
                  <div class="mb-3 text-center">
                    <span class="form-label fw-semibold text-body-secondary small d-block mb-2">Chạm để chọn mức điểm</span>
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
                    <label for="reviewContent" class="form-label fw-semibold text-body-secondary small">Nội dung chia sẻ</label>
                    <textarea
                      id="reviewContent"
                      v-model="reviewForm.description"
                      class="form-control review-textarea"
                      rows="4"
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
          </div>
        </div>

        <!-- CỘT PHẢI: DANH SÁCH ĐÁNH GIÁ -->
        <div class="col-12 col-lg-8">
          <div v-if="isLoading" class="text-center py-5">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Đang tải...</span>
            </div>
            <p class="mt-2 text-body-secondary fw-semibold small">Đang tải danh sách đánh giá...</p>
          </div>

          <div v-else-if="reviews.length === 0" class="surface-card text-center py-5 px-3">
            <i class="fas fa-comments fs-2 text-body-secondary opacity-50 mb-3 d-block" aria-hidden="true"></i>
            <h3 class="fs-5 fw-bold text-body-emphasis font-serif">Chưa có đánh giá nào</h3>
            <p class="text-body-secondary small mb-0">Hãy là vị khách đầu tiên chia sẻ trải nghiệm tại ITHotel.</p>
          </div>

          <div v-else class="d-flex flex-column gap-3">
            <article v-for="review in reviews" :key="review.id" class="surface-card p-3 p-md-4 review-card">
              <div class="d-flex align-items-center gap-3 mb-3">
                <img
                  :src="resolveImageUrl(review.customer?.user?.avatar, DEFAULT_IMAGES.AVATAR)"
                  class="rounded-circle border object-fit-cover flex-shrink-0"
                  style="width: 48px; height: 48px;"
                  @error="handleImageError($event, DEFAULT_IMAGES.AVATAR)"
                  alt=""
                >
                <div class="min-w-0">
                  <h3 class="fw-bold text-body-emphasis mb-1 fs-6 text-truncate">
                    {{ review.customer?.user?.lastName }} {{ review.customer?.user?.firstName }}
                  </h3>
                  <div class="d-flex align-items-center flex-wrap gap-2 small">
                    <span class="text-warning" :aria-label="`${review.rate} trên 5 sao`">
                      <i v-for="n in 5" :key="n" class="fas fa-star me-1" :class="n <= review.rate ? 'star-filled' : 'star-empty'" aria-hidden="true"></i>
                    </span>
                    <span class="text-body-secondary text-xs">{{ formatDate(review.updateDate) }}</span>
                  </div>
                </div>
              </div>
              <p class="text-body-secondary mb-0 review-quote">
                “{{ review.description }}”
              </p>
            </article>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import api from '../../utils/axios'
import { formatDate, resolveImageUrl, handleImageError, DEFAULT_IMAGES } from '../../utils/formatters'

const authStore = useAuthStore()
const reviews = ref([])
const isLoading = ref(true)
const isSubmitting = ref(false)
const notification = ref({ type: '', message: '' })

const hoverRate = ref(0)
const hasMyReview = ref(false)
const reviewForm = ref({
  rate: 0,
  description: ''
})

const averageRating = computed(() => {
  if (!reviews.value || reviews.value.length === 0) return '5.0'
  const sum = reviews.value.reduce((acc, r) => acc + (Number(r.rate) || 0), 0)
  return (sum / reviews.value.length).toFixed(1)
})

const showNotification = (type, message) => {
  notification.value = { type, message }
  setTimeout(() => (notification.value.message = ''), 5000)
}

const fetchReviews = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/public/feedback')
    reviews.value = res.data || []
  } catch (error) {
    console.error('Lỗi khi lấy danh sách đánh giá:', error)
  } finally {
    isLoading.value = false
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
    fetchReviews()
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

@media (min-width: 992px) {
  .review-side-rail {
    position: sticky;
    top: 84px;
  }
}

.avg-score-box {
  width: 68px;
  height: 68px;
  border-radius: var(--radius-md);
  background-color: var(--color-primary);
  color: var(--color-on-primary);
}

.lock-icon-circle {
  width: 56px;
  height: 56px;
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
}

/* Nút chọn sao >= 44x44px chuẩn cảm ứng & bàn phím */
.star-rate-btn {
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  font-size: 1.5rem;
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
  font-size: 1rem;
  background-color: var(--color-surface-muted);
  border-color: var(--color-border);
  color: var(--color-text);
}

.submit-review-btn {
  min-height: 46px;
}

.review-quote {
  font-size: 0.95rem;
  line-height: 1.65;
}

.border-bottom {
  border-color: var(--color-border) !important;
}

.object-fit-cover {
  object-fit: cover;
}
</style>
