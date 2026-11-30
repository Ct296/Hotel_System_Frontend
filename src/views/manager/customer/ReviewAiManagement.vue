<template>
  <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-body-tertiary">
    <div class="card-header bg-transparent border-bottom-0 pt-4 pb-3">
      <div class="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">
        <div>
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <h5 class="fw-bold mb-0 text-body-emphasis">
              <i class="fas fa-comments text-success me-2" aria-hidden="true"></i>Danh sách Đánh giá &amp; AI PhoBERT
            </h5>
            <span class="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-3 py-1 fw-semibold">
              Hiển thị {{ filteredReviews.length }} / {{ dashboardData.reviews?.length || 0 }} đánh giá
            </span>
          </div>
          <p class="text-body-secondary small mt-1 mb-0">Bấm vào từng bình luận để AI phân tích chi tiết sắc thái ngôn ngữ theo khía cạnh dịch vụ.</p>
        </div>

        <button @click="exportBatchAi" class="btn btn-sm btn-success rounded-pill px-3 fw-bold shadow-sm d-inline-flex align-items-center" style="min-height: 36px;" :disabled="isExportingAi">
          <i class="fas fa-wand-magic-sparkles me-2" :class="{ 'fa-spin': isExportingAi }" aria-hidden="true"></i>
          {{ isExportingAi ? 'Đang quét AI...' : 'Quét AI hàng loạt' }}
        </button>
      </div>

      <div v-if="notification.message" :class="`alert alert-${notification.type} alert-dismissible fade show py-2 small mb-3`" role="alert">
        {{ notification.message }}
        <button type="button" class="btn-close py-2" @click="notification.message = ''" aria-label="Đóng"></button>
      </div>

      <!-- Thanh lọc số sao, sắp xếp & tìm kiếm -->
      <div class="d-flex align-items-center gap-2 flex-wrap">
        <div class="input-group input-group-sm shadow-sm" style="width: 280px;">
          <span class="input-group-text bg-body border-secondary-subtle text-secondary">
            <i class="fas fa-search" aria-hidden="true"></i>
          </span>
          <input type="text" v-model="searchQuery" class="form-control bg-body border-secondary-subtle border-start-0 ps-0 shadow-none text-body-emphasis" placeholder="Tìm tên khách, nội dung đánh giá...">
        </div>

        <select v-model="filterRate" class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm" style="min-width: 145px;" aria-label="Lọc theo số sao">
          <option value="ALL">Mọi mức sao</option>
          <option value="5">5 Sao (Xuất sắc)</option>
          <option value="4">4 Sao (Tốt)</option>
          <option value="3">3 Sao (Khá)</option>
          <option value="2">2 Sao (Kém)</option>
          <option value="1">1 Sao (Rất tệ)</option>
        </select>

        <select v-model="sortOption" class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm" style="min-width: 170px;" aria-label="Sắp xếp đánh giá">
          <option value="NEWEST">Mới cập nhật</option>
          <option value="RATE_DESC">Số sao: Cao → Thấp</option>
          <option value="RATE_ASC">Số sao: Thấp → Cao</option>
        </select>

        <button v-if="searchQuery || filterRate !== 'ALL' || sortOption !== 'NEWEST'" @click="resetFilters" class="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-semibold" type="button">
          <i class="fas fa-rotate-left me-1" aria-hidden="true"></i>Đặt lại
        </button>
      </div>
    </div>
    <div class="card-body p-0 mt-2">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-secondary">
            <tr>
              <th class="px-4 py-3" style="width: 25%">Khách hàng</th>
              <th class="py-3" style="width: 55%">Nội dung đánh giá</th>
              <th class="py-3 text-end px-4">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredReviews.length === 0">
              <td colspan="3" class="text-center py-5 text-body-secondary">Không tìm thấy đánh giá phù hợp.</td>
            </tr>
            <tr v-else v-for="r in filteredReviews" :key="r.id" style="cursor: pointer;" @click="analyzeReview(r)" class="transition-hover">
              <td class="px-4 fw-semibold text-primary">
                {{ r.customer?.user?.lastName }} {{ r.customer?.user?.firstName }} <br>
                <span class="badge bg-warning text-dark mt-1 shadow-sm"><i class="fas fa-star me-1" aria-hidden="true"></i>{{ r.rate }} Sao</span>
              </td>
              <td class="text-body-secondary">{{ r.description }}</td>
              <td class="text-end px-4 text-nowrap">
                <button type="button" class="btn btn-sm btn-primary rounded-pill px-3 fw-bold shadow-sm">
                  Phân tích AI <i class="fas fa-robot ms-1" aria-hidden="true"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MODAL AI -->
    <div v-if="showAiModal" class="modal fade show" tabindex="-1" style="display: block; background: rgba(0,0,0,0.5); z-index: 1050;">
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content border-0 shadow-lg rounded-4 bg-body-tertiary">
          <div class="modal-header bg-dark text-white border-0">
            <h5 class="modal-title fw-bold"><i class="fas fa-brain me-2 text-info"></i>Kết Quả AI PhoBERT Phân Tích</h5>
            <button type="button" class="btn-close btn-close-white" @click="showAiModal = false"></button>
          </div>
          <div class="modal-body p-4 bg-body">
            
            <div v-if="isAiProcessing" class="text-center py-5">
              <div class="spinner-grow text-info mb-3"></div>
              <h5 class="fw-bold text-body-emphasis">AI Đang Đọc Và Phân Tích...</h5>
              <p class="text-body-secondary small">Quá trình này có thể mất vài giây.</p>
            </div>
            
            <div v-else-if="aiResult" class="row g-4">
              <div class="col-12">
                <div class="p-3 bg-body-tertiary rounded-3 border border-secondary-subtle shadow-sm fst-italic text-body-emphasis">
                  <!-- SỬA: Đổi original_text thành raw_text -->
                  "{{ aiResult.raw_text }}"
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm h-100 text-center bg-body-tertiary">
                  <div class="card-body">
                    <h6 class="fw-bold text-body-secondary small">SẮC THÁI CHUNG</h6>
                    <!-- SỬA: Đổi overall_sentiment thành final_label -->
                    <h4 class="fw-bold mt-3 text-uppercase" :class="aiResult.final_label === 'positive' ? 'text-success' : (aiResult.final_label === 'negative' ? 'text-danger' : 'text-body-emphasis')">
                      {{ aiResult.final_label === 'positive' ? 'Tích Cực (Khen)' : (aiResult.final_label === 'negative' ? 'Tiêu Cực (Chê)' : 'Trung Lập') }}
                    </h4>
                  </div>
                </div>
              </div>
              <div class="col-md-8">
                <div class="card border-0 shadow-sm h-100 bg-body-tertiary">
                  <div class="card-body">
                    <h6 class="fw-bold text-body-secondary small mb-3">CHI TIẾT KHÍA CẠNH TỪNG DỊCH VỤ</h6>
                    <div v-for="(detail, idx) in aiResult.details" :key="idx" class="d-flex justify-content-between border-bottom border-secondary-subtle pb-2 mb-2">
                      <span class="fw-bold text-body-emphasis">{{ detail.aspect }}</span>
                      <span class="badge" :class="detail.sentiment === 'positive' ? 'bg-success' : (detail.sentiment === 'negative' ? 'bg-danger' : 'bg-secondary')">
                        {{ detail.sentiment === 'positive' ? 'Khen' : (detail.sentiment === 'negative' ? 'Chê' : 'Bình thường') }} 
                        <!-- ĐÃ XÓA % CONFIDENCE VÌ API KHÔNG TRẢ VỀ -->
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div v-else class="text-center py-5 text-danger fw-bold">
              <i class="fas fa-exclamation-triangle fa-2x mb-2"></i><br>
              Hệ thống AI hiện đang bận hoặc mất kết nối. Vui lòng thử lại sau.
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../../../utils/axios'

const dashboardData = ref({})
const showAiModal = ref(false)
const isAiProcessing = ref(false)
const isExportingAi = ref(false)
const aiResult = ref(null)
const notification = ref({ type: '', message: '' })

const searchQuery = ref('')
const filterRate = ref('ALL')
const sortOption = ref('NEWEST')

const resetFilters = () => {
  searchQuery.value = ''
  filterRate.value = 'ALL'
  sortOption.value = 'NEWEST'
}

const filteredReviews = computed(() => {
  let list = [...(dashboardData.value.reviews || [])]
  if (filterRate.value !== 'ALL') {
    list = list.filter(r => Number(r.rate) === Number(filterRate.value))
  }
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toLowerCase()
    list = list.filter(r => {
      const fullName = `${r.customer?.user?.lastName || ''} ${r.customer?.user?.firstName || ''}`.toLowerCase()
      return fullName.includes(q) || (r.description || '').toLowerCase().includes(q)
    })
  }
  return list.sort((a, b) => {
    if (sortOption.value === 'RATE_DESC') return (b.rate || 0) - (a.rate || 0)
    if (sortOption.value === 'RATE_ASC') return (a.rate || 0) - (b.rate || 0)
    return new Date(b.updateDate || 0) - new Date(a.updateDate || 0)
  })
})

const exportBatchAi = async () => {
  isExportingAi.value = true
  try {
    const res = await api.post('/api/manager/customer/ai/export')
    notification.value = { type: 'success', message: res.data?.message || 'Đã quét và cập nhật dữ liệu AI thành công.' }
    fetchDashboard()
  } catch (error) {
    notification.value = { type: 'danger', message: error.response?.data?.error || 'Không thể kết nối máy chủ AI để quét hàng loạt.' }
  } finally {
    isExportingAi.value = false
  }
}

const fetchDashboard = async () => {
  try { 
    const res = await api.get('/api/manager/customer/dashboard')
    dashboardData.value = res.data 
  } catch (error) { console.error(error) }
}

const ENTITY_VI = {
  HOTEL: 'Khách sạn',
  ROOMS: 'Phòng nghỉ',
  ROOM_AMENITIES: 'Tiện nghi phòng',
  FACILITIES: 'Cơ sở vật chất',
  SERVICE: 'Phục vụ',
  LOCATION: 'Vị trí',
  'FOOD&DRINKS': 'Ẩm thực'
}

const ATTRIBUTE_VI = {
  GENERAL: 'Tổng quan',
  PRICES: 'Giá cả',
  'DESIGN&FEATURES': 'Thiết kế',
  CLEANLINESS: 'Vệ sinh',
  COMFORT: 'Thoải mái',
  QUALITY: 'Chất lượng',
  'STYLE&OPTIONS': 'Lựa chọn',
  MISCELLANEOUS: 'Khác'
}

const formatAspectVi = (rawCode) => {
  if (!rawCode) return ''
  const [entity, attr] = rawCode.split('#')
  const eVi = ENTITY_VI[entity] || entity
  const aVi = ATTRIBUTE_VI[attr] || attr || ''
  return aVi ? `${eVi} · ${aVi}` : eVi
}

const analyzeReview = async (review) => {
  showAiModal.value = true
  isAiProcessing.value = true
  aiResult.value = null
  try {
    const res = await api.post('/api/manager/customer/ai/analyze-single', { text: review.description })

    const data = res.data
    const parsedDetails = (data.aspect_labels || []).map(labelStr => {
      const parts = labelStr.split('__')
      return {
        aspect: formatAspectVi(parts[0]),
        sentiment: parts[1]
      }
    })

    aiResult.value = {
      ...data,
      details: parsedDetails // Bổ sung mảng details đã parse cho template UI dễ lặp
    }
  } catch (error) { 
    console.error(error) 
  } finally { 
    isAiProcessing.value = false 
  }
}

onMounted(() => fetchDashboard())
</script>

<style scoped>
.transition-hover {
  transition: all 0.2s;
}
/* Sửa lỗi hover nền tối */
[data-bs-theme="dark"] .transition-hover:hover {
  background-color: var(--bs-secondary-bg) !important;
}
</style>