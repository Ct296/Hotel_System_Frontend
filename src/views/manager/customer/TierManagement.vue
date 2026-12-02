<template>
  <div class="tier-page pb-4">
    <!-- HEADER TRANG -->
    <div class="d-flex justify-content-between align-items-start align-items-md-center flex-wrap gap-3 mb-4">
      <div>
        <h3 class="fw-bold text-body-emphasis mb-1">Cấu hình Hạng Thẻ Hội Viên</h3>
        <p class="text-body-secondary small mb-0">
          Thiết lập mốc chi tiêu tích lũy, mức chiết khấu hóa đơn và lộ trình kế thừa đặc quyền tự động.
        </p>
      </div>

      <div class="d-flex align-items-center flex-wrap gap-2">
        <button
          type="button"
          class="btn btn-outline-primary rounded-pill px-3 fw-semibold d-inline-flex align-items-center header-action-btn"
          :disabled="isSyncing || isLoading"
          @click="syncCustomerTiers"
        >
          <i class="fas fa-sync-alt me-2" :class="{ 'fa-spin': isSyncing }" aria-hidden="true"></i>
          <span>{{ isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ hạng khách' }}</span>
        </button>

        <button
          type="button"
          class="btn btn-primary rounded-pill px-4 fw-bold shadow-sm d-inline-flex align-items-center header-action-btn"
          @click="openCreateTierModal"
        >
          <i class="fas fa-plus me-2" aria-hidden="true"></i>
          <span>Thêm Hạng Thẻ</span>
        </button>
      </div>
    </div>

    <!-- THÔNG BÁO HỆ THỐNG -->
    <div
      v-if="notification.message"
      :class="`alert alert-${notification.type} alert-dismissible fade show shadow-sm fw-semibold mb-4`"
      role="alert"
    >
      <i
        :class="notification.type === 'success' ? 'fas fa-check-circle me-2' : 'fas fa-exclamation-triangle me-2'"
        aria-hidden="true"
      ></i>
      {{ notification.message }}
      <button type="button" class="btn-close" aria-label="Đóng thông báo" @click="notification.message = ''"></button>
    </div>

    <!-- 4 THẺ CHỈ SỐ TỔNG QUAN (KPI) -->
    <div class="row g-3 mb-4">
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="surface-card p-3 h-100 d-flex align-items-center gap-3">
          <div class="kpi-icon-box kpi-primary flex-shrink-0" aria-hidden="true">
            <i class="fas fa-layer-group"></i>
          </div>
          <div class="min-w-0">
            <div class="text-body-secondary text-xs text-uppercase fw-bold">Tổng Mốc Hạng</div>
            <div class="fs-4 fw-bold text-body-emphasis lh-sm tabular-nums">{{ sortedTiersAsc.length }}</div>
            <div class="text-body-secondary small text-truncate">Tự động xét theo tổng hóa đơn</div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="surface-card p-3 h-100 d-flex align-items-center gap-3">
          <div class="kpi-icon-box kpi-success flex-shrink-0" aria-hidden="true">
            <i class="fas fa-id-card-clip"></i>
          </div>
          <div class="min-w-0">
            <div class="text-body-secondary text-xs text-uppercase fw-bold">Hội Viên Đã Cấp Thẻ</div>
            <div class="fs-4 fw-bold text-body-emphasis lh-sm tabular-nums">
              {{ activeMemberCount }} <span class="fs-6 fw-normal text-body-secondary">/ {{ totalCustomerCount }}</span>
            </div>
            <div class="text-body-secondary small text-truncate">Chiếm {{ memberCoveragePercent }}% tệp khách hàng</div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="surface-card p-3 h-100 d-flex align-items-center gap-3">
          <div class="kpi-icon-box kpi-accent flex-shrink-0" aria-hidden="true">
            <i class="fas fa-percent"></i>
          </div>
          <div class="min-w-0">
            <div class="text-body-secondary text-xs text-uppercase fw-bold">Chiết Khấu Tối Đa</div>
            <div class="fs-4 fw-bold text-accent lh-sm tabular-nums">
              {{ highestTier ? `-${highestTier.discount}%` : '0%' }}
            </div>
            <div class="text-body-secondary small text-truncate">
              {{ highestTier ? `Áp dụng cho ${highestTier.name}` : 'Chưa thiết lập hạng' }}
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="surface-card p-3 h-100 d-flex align-items-center gap-3">
          <div class="kpi-icon-box kpi-info flex-shrink-0" aria-hidden="true">
            <i class="fas fa-crown"></i>
          </div>
          <div class="min-w-0">
            <div class="text-body-secondary text-xs text-uppercase fw-bold">Ngưỡng Đỉnh VIP</div>
            <div class="fs-5 fw-bold text-body-emphasis lh-sm tabular-nums text-truncate">
              {{ highestTier ? `${formatPrice(highestTier.condition)} ₫` : '0 ₫' }}
            </div>
            <div class="text-body-secondary small text-truncate">Mốc tích lũy cao nhất</div>
          </div>
        </div>
      </div>
    </div>

    <!-- TRẠNG THÁI ĐANG TẢI -->
    <div v-if="isLoading" class="surface-card text-center py-5 mb-4">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Đang tải cấu hình hạng thẻ...</span>
      </div>
      <p class="text-body-secondary small fw-semibold mt-2 mb-0">Đang tải lộ trình hạng hội viên...</p>
    </div>

    <template v-else>
      <!-- LỘ TRÌNH THĂNG HẠNG TRỰC QUAN (VISUAL TIER CARDS) -->
      <section v-if="sortedTiersAsc.length > 0" class="mb-4" aria-label="Lộ trình các mốc hạng thẻ">
        <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
          <div class="d-flex align-items-center gap-2">
            <h5 class="fw-bold text-body-emphasis mb-0">
              <i class="fas fa-gem text-accent me-2" aria-hidden="true"></i>Lộ Trình Thăng Hạng &amp; Đặc Quyền
            </h5>
            <span class="badge rounded-pill badge-luxury px-3 py-1">Kế thừa cộng dồn</span>
          </div>
          <span class="text-body-secondary small">
            <i class="fas fa-circle-info me-1 text-primary" aria-hidden="true"></i>Hạng cao hơn tự động hưởng trọn đặc quyền của các cấp trước đó
          </span>
        </div>

        <div class="row g-3">
          <div
            v-for="(tier, idx) in enrichedTiers"
            :key="tier.id"
            class="col-12 col-md-6 col-xl-4"
          >
            <article class="surface-card tier-showcase-card h-100 d-flex flex-column overflow-hidden" :class="`tier-theme-${tier.themeKey}`">
              <div class="tier-card-top p-3 p-md-4 pb-3">
                <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
                  <div class="d-flex align-items-center gap-2">
                    <span class="tier-emblem d-inline-flex align-items-center justify-content-center" aria-hidden="true">
                      <i :class="tier.icon"></i>
                    </span>
                    <div>
                      <span class="tier-step-label text-uppercase fw-bold">Cấp {{ idx + 1 }}</span>
                      <h4 class="fs-5 fw-bold text-body-emphasis mb-0">{{ tier.name }}</h4>
                    </div>
                  </div>

                  <button
                    type="button"
                    class="btn btn-sm tier-edit-icon-btn"
                    :aria-label="`Chỉnh sửa hạng ${tier.name}`"
                    title="Chỉnh sửa cấu hình hạng này"
                    @click="openEditTierModal(tier)"
                  >
                    <i class="fas fa-pen" aria-hidden="true"></i>
                  </button>
                </div>

                <div class="d-flex align-items-end justify-content-between flex-wrap gap-2 pt-1">
                  <div>
                    <div class="text-xs text-body-secondary">Mốc chi tiêu tối thiểu</div>
                    <div class="fw-bold fs-5 text-body-emphasis tabular-nums">
                      {{ Number(tier.condition) > 0 ? `${formatPrice(tier.condition)} ₫` : '0 ₫ (Khởi điểm)' }}
                    </div>
                  </div>
                  <span class="tier-discount-pill rounded-pill px-3 py-1 fw-bold tabular-nums">
                    Giảm {{ tier.discount }}%
                  </span>
                </div>
              </div>

              <!-- Mật độ hội viên ở hạng này -->
              <div class="px-3 px-md-4 py-2 tier-member-strip">
                <div class="d-flex justify-content-between align-items-center text-xs mb-1">
                  <span class="text-body-secondary fw-medium">
                    <i class="fas fa-user-check me-1" aria-hidden="true"></i>Đang giữ thẻ
                  </span>
                  <span class="fw-bold text-body-emphasis tabular-nums">
                    {{ tier.memberCount }} hội viên ({{ tier.memberShare }}%)
                  </span>
                </div>
                <div class="tier-progress-track rounded-pill overflow-hidden" aria-hidden="true">
                  <div class="tier-progress-fill h-100 rounded-pill" :style="{ width: `${tier.memberShare}%` }"></div>
                </div>
              </div>

              <!-- Danh sách đặc quyền -->
              <div class="p-3 p-md-4 pt-3 flex-grow-1 d-flex flex-column justify-content-between">
                <div>
                  <div v-if="tier.inheritedCount > 0" class="inherited-pill rounded-3 px-2 py-1 mb-2 text-xs fw-semibold d-inline-flex align-items-center gap-1">
                    <i class="fas fa-layer-group" aria-hidden="true"></i>
                    <span>Kế thừa {{ tier.inheritedCount }} đặc quyền từ {{ tier.prevTierName }}</span>
                  </div>

                  <ul v-if="tier.newBenefits.length > 0" class="list-unstyled mb-0 d-flex flex-column gap-2 small">
                    <li v-for="(item, bIdx) in tier.newBenefits" :key="bIdx" class="d-flex align-items-start gap-2 text-body-secondary">
                      <i class="fas fa-check-circle text-success mt-1 flex-shrink-0" aria-hidden="true"></i>
                      <span>{{ item }}</span>
                    </li>
                  </ul>
                  <p v-else class="text-body-secondary small fst-italic mb-0">
                    Áp dụng chiết khấu trực tiếp {{ tier.discount }}% trên hóa đơn lưu trú.
                  </p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- BẢNG CẤU HÌNH CHI TIẾT -->
      <section class="surface-card overflow-hidden" aria-label="Bảng cấu hình các mốc hạng thẻ">
        <div class="p-3 p-md-4 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <h5 class="fw-bold mb-0 text-body-emphasis">
              <i class="fas fa-table-list text-primary me-2" aria-hidden="true"></i>Bảng Cấu Hình Tham Số Hạng Thẻ
            </h5>
            <span class="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-3 py-1 fw-semibold">
              {{ filteredTableTiers.length }} mốc hạng
            </span>
          </div>

          <div class="d-flex align-items-center flex-wrap gap-2">
            <div class="input-group input-group-sm" style="width: 240px;">
              <span class="input-group-text bg-body border-secondary-subtle text-secondary">
                <i class="fas fa-search" aria-hidden="true"></i>
              </span>
              <input
                v-model="searchQuery"
                type="text"
                class="form-control bg-body border-secondary-subtle border-start-0 ps-0 shadow-none text-body-emphasis"
                placeholder="Tìm tên hạng, quyền lợi..."
                aria-label="Tìm tên hạng hoặc quyền lợi"
              >
            </div>

            <select
              v-model="sortOrder"
              class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto"
              aria-label="Sắp xếp bảng hạng thẻ"
            >
              <option value="COND_ASC">Mốc chi tiêu: Thấp → Cao</option>
              <option value="COND_DESC">Mốc chi tiêu: Cao → Thấp</option>
              <option value="MEMBER_DESC">Số hội viên: Nhiều nhất</option>
            </select>
          </div>
        </div>

        <div class="table-responsive">
          <table class="table align-middle mb-0 tier-table">
            <thead>
              <tr>
                <th class="px-4 py-3">Cấp &amp; Tên Hạng Thẻ</th>
                <th class="py-3 text-end">Mốc Chi Tiêu Cần Đạt</th>
                <th class="py-3 text-center">Chiết Khấu</th>
                <th class="py-3 text-center">Hội Viên Đang Đạt</th>
                <th class="py-3">Đặc Quyền Mở Khóa Mới</th>
                <th class="py-3 text-end px-4">Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="filteredTableTiers.length === 0">
                <td colspan="6" class="text-center py-5 text-body-secondary">
                  <i class="fas fa-medal fs-2 opacity-50 mb-2 d-block" aria-hidden="true"></i>
                  <div class="fw-semibold text-body-emphasis mb-1">
                    {{ sortedTiersAsc.length === 0 ? 'Hệ thống chưa cấu hình hạng thẻ nào' : 'Không tìm thấy hạng thẻ phù hợp' }}
                  </div>
                  <p class="small mb-3">
                    {{ sortedTiersAsc.length === 0 ? 'Hãy tạo mốc hạng đầu tiên để tự động tích điểm và chiết khấu cho khách lưu trú.' : 'Thử thay đổi từ khóa tìm kiếm của bạn.' }}
                  </p>
                  <button
                    v-if="sortedTiersAsc.length === 0"
                    type="button"
                    class="btn btn-primary btn-sm rounded-pill px-3 fw-bold"
                    @click="openCreateTierModal"
                  >
                    <i class="fas fa-plus me-1" aria-hidden="true"></i>Tạo Hạng Thẻ Đầu Tiên
                  </button>
                </td>
              </tr>

              <tr v-for="t in filteredTableTiers" :key="'row-' + t.id" class="tier-table-row">
                <td class="px-4 py-3">
                  <div class="d-flex align-items-center gap-3">
                    <span class="tier-row-badge d-inline-flex align-items-center justify-content-center" :class="`tier-badge-${t.themeKey}`" aria-hidden="true">
                      <i :class="t.icon"></i>
                    </span>
                    <div>
                      <div class="fw-bold text-body-emphasis">{{ t.name }}</div>
                      <span class="text-xs text-body-secondary">Cấp {{ t.rank }} · Mã: {{ t.id }}</span>
                    </div>
                  </div>
                </td>

                <td class="text-end fw-bold text-body-emphasis tabular-nums">
                  {{ formatPrice(t.condition) }} <span class="text-body-secondary fw-normal small">₫</span>
                </td>

                <td class="text-center">
                  <span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-3 py-1 fw-bold tabular-nums">
                    -{{ t.discount }}%
                  </span>
                </td>

                <td class="text-center">
                  <div class="d-inline-flex align-items-center gap-2 tabular-nums">
                    <span class="fw-bold text-body-emphasis">{{ t.memberCount }}</span>
                    <span class="badge bg-body-secondary text-body-secondary rounded-pill">{{ t.memberShare }}%</span>
                  </div>
                </td>

                <td class="py-3" style="max-width: 340px;">
                  <ul v-if="t.newBenefits.length > 0" class="list-unstyled mb-0 d-flex flex-column gap-1 small text-body-secondary">
                    <li v-for="(item, idx) in t.newBenefits" :key="idx" class="d-flex align-items-start gap-2">
                      <i class="fas fa-check text-success mt-1 flex-shrink-0" aria-hidden="true"></i>
                      <span>{{ item }}</span>
                    </li>
                  </ul>
                  <span v-else class="text-body-secondary small fst-italic">Chưa ghi chú đặc quyền phụ</span>
                </td>

                <td class="text-end px-4">
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold"
                    @click="openEditTierModal(t)"
                  >
                    <i class="fas fa-pen-to-square me-1" aria-hidden="true"></i>Chỉnh sửa
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>

    <!-- MODAL TẠO / CẬP NHẬT HẠNG THẺ -->
    <div
      v-if="showTierModal"
      class="modal fade show d-block tier-modal-backdrop"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tierModalTitle"
      @click.self="closeModal"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
          <div class="modal-header tier-modal-header text-white border-0 px-4 py-3">
            <h5 id="tierModalTitle" class="modal-title fw-bold d-flex align-items-center gap-2">
              <i :class="isEditMode ? 'fas fa-sliders' : 'fas fa-medal'" aria-hidden="true"></i>
              <span>{{ isEditMode ? 'Cập Nhật Hạng Thẻ Hội Viên' : 'Thêm Mốc Hạng Thẻ Mới' }}</span>
            </h5>
            <button type="button" class="btn-close btn-close-white" aria-label="Đóng hộp thoại" @click="closeModal"></button>
          </div>

          <form @submit.prevent="submitTier">
            <div class="modal-body p-4">
              <div v-if="modalError" class="alert alert-danger py-2 px-3 small fw-semibold mb-3" role="alert">
                <i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>{{ modalError }}
              </div>

              <div class="mb-3">
                <label for="tierNameInput" class="form-label fw-semibold text-body-emphasis small">
                  Tên hạng thẻ <span class="text-danger">*</span>
                </label>
                <input
                  id="tierNameInput"
                  v-model="form.name"
                  type="text"
                  class="form-control"
                  placeholder="VD: Thẻ Đồng, Thẻ Vàng, Bạch Kim, Kim Cương..."
                  required
                >
              </div>

              <div class="row g-3 mb-3">
                <div class="col-12 col-sm-7">
                  <label for="tierConditionInput" class="form-label fw-semibold text-body-emphasis small">
                    Mốc chi tiêu tích lũy (VNĐ) <span class="text-danger">*</span>
                  </label>
                  <input
                    id="tierConditionInput"
                    v-model.number="form.condition"
                    type="number"
                    min="0"
                    step="100000"
                    class="form-control fw-bold tabular-nums"
                    required
                  >
                  <div class="form-text text-primary fw-semibold tabular-nums">
                    Quy đổi: {{ formatPrice(form.condition || 0) }} ₫
                  </div>
                </div>

                <div class="col-12 col-sm-5">
                  <label for="tierDiscountInput" class="form-label fw-semibold text-body-emphasis small">
                    Tỷ lệ giảm giá (%) <span class="text-danger">*</span>
                  </label>
                  <div class="input-group">
                    <input
                      id="tierDiscountInput"
                      v-model.number="form.discount"
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      class="form-control fw-bold text-success tabular-nums"
                      placeholder="VD: 5"
                      required
                    >
                    <span class="input-group-text fw-bold">%</span>
                  </div>
                </div>
              </div>

              <!-- Gợi ý chọn nhanh mốc chi tiêu phổ biến -->
              <div class="mb-3">
                <span class="text-xs text-body-secondary d-block mb-1">Chọn nhanh mốc phổ biến:</span>
                <div class="d-flex flex-wrap gap-1">
                  <button
                    v-for="preset in spendingPresets"
                    :key="preset.value"
                    type="button"
                    class="btn btn-sm preset-amount-chip rounded-pill"
                    :class="{ 'is-selected': Number(form.condition) === preset.value }"
                    @click="form.condition = preset.value"
                  >
                    {{ preset.label }}
                  </button>
                </div>
              </div>

              <div class="mb-2">
                <label for="tierBenefitInput" class="form-label fw-semibold text-body-emphasis small">
                  Đặc quyền mở khóa mới ở hạng này
                </label>
                <textarea
                  id="tierBenefitInput"
                  v-model="form.benefit"
                  class="form-control"
                  rows="3"
                  placeholder="VD: Ưu tiên nhận phòng sớm; Miễn phí nước suối chào mừng; Hỗ trợ trả phòng trễ 1 giờ"
                ></textarea>
                <div class="form-text small">
                  Ngăn cách từng quyền lợi bằng dấu chấm phẩy <code>;</code> hoặc xuống dòng. Hạng cao hơn tự động kế thừa cấp dưới.
                </div>
              </div>

              <!-- Xem trước danh sách đặc quyền đã tách -->
              <div v-if="previewFormBenefits.length > 0" class="mt-3 p-3 rounded-3 benefit-preview-box">
                <div class="text-xs fw-bold text-uppercase text-body-secondary mb-2">
                  Xem trước hiển thị ({{ previewFormBenefits.length }} đặc quyền mới)
                </div>
                <ul class="list-unstyled mb-0 d-flex flex-column gap-1 small">
                  <li v-for="(b, idx) in previewFormBenefits" :key="idx" class="d-flex align-items-start gap-2 text-body-emphasis">
                    <i class="fas fa-check-circle text-success mt-1 flex-shrink-0" aria-hidden="true"></i>
                    <span>{{ b }}</span>
                  </li>
                </ul>
              </div>
            </div>

            <div class="modal-footer border-top px-4 py-3">
              <button type="button" class="btn btn-outline-secondary rounded-pill px-4 fw-semibold" :disabled="isSaving" @click="closeModal">
                Hủy
              </button>
              <button type="submit" class="btn btn-primary rounded-pill px-4 fw-bold" :disabled="isSaving">
                <span v-if="isSaving" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                <i v-else class="fas fa-floppy-disk me-2" aria-hidden="true"></i>
                <span>{{ isEditMode ? 'Lưu Cập Nhật' : 'Tạo Hạng Thẻ' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import api from '../../../utils/axios'

const dashboardData = ref({})
const isLoading = ref(true)
const isSaving = ref(false)
const isSyncing = ref(false)
const showTierModal = ref(false)
const isEditMode = ref(false)
const modalError = ref('')
const notification = ref({ type: '', message: '' })

const searchQuery = ref('')
const sortOrder = ref('COND_ASC')

const form = ref({
  tierCustomerId: '',
  name: '',
  condition: 0,
  discount: 0,
  benefit: ''
})

const spendingPresets = [
  { label: '0 ₫', value: 0 },
  { label: '2 Triệu', value: 2000000 },
  { label: '5 Triệu', value: 5000000 },
  { label: '15 Triệu', value: 15000000 },
  { label: '30 Triệu', value: 30000000 },
  { label: '50 Triệu', value: 50000000 }
]

const formatPrice = (price) => new Intl.NumberFormat('vi-VN').format(Number(price) || 0)

const parseBenefits = (str) => {
  if (!str || typeof str !== 'string') return []
  return str
    .split(/[;\n]+/)
    .map(s => s.trim())
    .filter(Boolean)
}

const previewFormBenefits = computed(() => parseBenefits(form.value.benefit))

const showNotification = (type, message) => {
  notification.value = { type, message }
  setTimeout(() => {
    if (notification.value.message === message) {
      notification.value.message = ''
    }
  }, 5000)
}

// Nhận diện chủ đề màu sắc & biểu tượng sang trọng theo tên hạng thẻ hoặc cấp bậc
const resolveTierVisual = (name, idx) => {
  const n = (name || '').toLowerCase()
  if (n.includes('kim cương') || n.includes('diamond')) {
    return { themeKey: 'diamond', icon: 'fas fa-gem' }
  }
  if (n.includes('bạch kim') || n.includes('platinum')) {
    return { themeKey: 'platinum', icon: 'fas fa-crown' }
  }
  if (n.includes('vàng') || n.includes('gold')) {
    return { themeKey: 'gold', icon: 'fas fa-award' }
  }
  if (n.includes('bạc') || n.includes('silver')) {
    return { themeKey: 'silver', icon: 'fas fa-shield-halved' }
  }
  if (n.includes('đồng') || n.includes('bronze')) {
    return { themeKey: 'bronze', icon: 'fas fa-medal' }
  }
  const fallbackCycle = [
    { themeKey: 'bronze', icon: 'fas fa-medal' },
    { themeKey: 'silver', icon: 'fas fa-shield-halved' },
    { themeKey: 'gold', icon: 'fas fa-award' },
    { themeKey: 'platinum', icon: 'fas fa-crown' },
    { themeKey: 'diamond', icon: 'fas fa-gem' }
  ]
  return fallbackCycle[Math.min(idx, fallbackCycle.length - 1)]
}

const totalCustomerCount = computed(() => Number(dashboardData.value.customerCount) || 0)
const activeMemberCount = computed(() => Number(dashboardData.value.activeMemberCount) || 0)

const memberCoveragePercent = computed(() => {
  if (totalCustomerCount.value === 0) return 0
  return Math.round((activeMemberCount.value / totalCustomerCount.value) * 100)
})

const sortedTiersAsc = computed(() => {
  const list = [...(dashboardData.value.tierCustomers || [])]
  return list.sort((a, b) => (Number(a.condition) || 0) - (Number(b.condition) || 0))
})

const highestTier = computed(() => {
  if (sortedTiersAsc.value.length === 0) return null
  return sortedTiersAsc.value[sortedTiersAsc.value.length - 1]
})

const enrichedTiers = computed(() => {
  const tierSummary = dashboardData.value.customerTierSummary || {}
  const denom = Math.max(1, totalCustomerCount.value)
  let cumulativeBenefits = 0

  return sortedTiersAsc.value.map((tier, idx) => {
    const newBenefits = parseBenefits(tier.benefit)
    const memberCount = Number(tierSummary[tier.name]) || 0
    const memberShare = totalCustomerCount.value > 0 ? Math.round((memberCount / denom) * 100) : 0
    const visual = resolveTierVisual(tier.name, idx)
    const inheritedCount = idx > 0 ? cumulativeBenefits : 0
    const prevTierName = idx > 0 ? sortedTiersAsc.value[idx - 1].name : ''

    cumulativeBenefits += newBenefits.length

    return {
      ...tier,
      rank: idx + 1,
      newBenefits,
      inheritedCount,
      prevTierName,
      memberCount,
      memberShare,
      themeKey: visual.themeKey,
      icon: visual.icon
    }
  })
})

const filteredTableTiers = computed(() => {
  let list = [...enrichedTiers.value]
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toLowerCase()
    list = list.filter(t =>
      (t.name || '').toLowerCase().includes(q) ||
      (t.benefit || '').toLowerCase().includes(q) ||
      (t.id || '').toLowerCase().includes(q)
    )
  }

  if (sortOrder.value === 'COND_DESC') {
    list.sort((a, b) => (Number(b.condition) || 0) - (Number(a.condition) || 0))
  } else if (sortOrder.value === 'MEMBER_DESC') {
    list.sort((a, b) => b.memberCount - a.memberCount)
  } else {
    list.sort((a, b) => (Number(a.condition) || 0) - (Number(b.condition) || 0))
  }
  return list
})

const fetchDashboard = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/manager/customer/dashboard')
    dashboardData.value = res.data || {}
  } catch (error) {
    console.error(error)
    showNotification('danger', 'Không thể tải dữ liệu cấu hình hạng khách hàng.')
  } finally {
    isLoading.value = false
  }
}

const syncCustomerTiers = async () => {
  isSyncing.value = true
  try {
    await api.post('/api/manager/customer/sync-tiers')
    showNotification('success', 'Đã đồng bộ lại hạng thẻ cho toàn bộ khách hàng theo mốc cấu hình hiện tại.')
    await fetchDashboard()
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Không thể đồng bộ hạng thẻ lúc này.')
  } finally {
    isSyncing.value = false
  }
}

const openCreateTierModal = () => {
  isEditMode.value = false
  modalError.value = ''
  form.value = { tierCustomerId: '', name: '', condition: 0, discount: 0, benefit: '' }
  showTierModal.value = true
}

const openEditTierModal = (tier) => {
  isEditMode.value = true
  modalError.value = ''
  form.value = {
    tierCustomerId: tier.id,
    name: tier.name,
    condition: tier.condition,
    discount: tier.discount,
    benefit: tier.benefit || ''
  }
  showTierModal.value = true
}

const closeModal = () => {
  if (isSaving.value) return
  showTierModal.value = false
  modalError.value = ''
}

const submitTier = async () => {
  modalError.value = ''
  isSaving.value = true
  try {
    const res = await api.post('/api/manager/customer/tier-customers', form.value)
    showTierModal.value = false
    showNotification('success', res.data?.message || (isEditMode.value ? 'Đã cập nhật hạng thẻ.' : 'Đã tạo hạng thẻ mới.'))
    await fetchDashboard()
  } catch (error) {
    modalError.value = error.response?.data?.error || 'Dữ liệu không hợp lệ hoặc tên hạng thẻ bị trùng.'
  } finally {
    isSaving.value = false
  }
}

const handleKeydown = (e) => {
  if (e.key === 'Escape' && showTierModal.value) {
    closeModal()
  }
}

onMounted(() => {
  fetchDashboard()
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.tabular-nums {
  font-variant-numeric: tabular-nums;
}

.header-action-btn {
  min-height: 40px;
}

/* KPI Icon Boxes */
.kpi-icon-box {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

.kpi-primary {
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
}

.kpi-success {
  background-color: rgba(21, 128, 61, 0.12);
  color: var(--color-success-text);
}

.kpi-accent {
  background-color: var(--color-accent-subtle);
  color: var(--color-accent-text);
}

.kpi-info {
  background-color: rgba(3, 105, 161, 0.12);
  color: var(--color-info-text);
}

/* Thẻ Lộ trình Hạng Hội Viên (Showcase Cards) */
.tier-showcase-card {
  position: relative;
  border-top-width: 4px;
  transition: transform var(--duration-normal) var(--ease-standard),
              box-shadow var(--duration-normal) var(--ease-standard);
}

.tier-showcase-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.tier-theme-bronze {
  border-top-color: #b45309;
  --tier-accent-bg: rgba(180, 83, 9, 0.14);
  --tier-accent-fg: #b45309;
  --tier-bar-color: #d97706;
}

.tier-theme-silver {
  border-top-color: #64748b;
  --tier-accent-bg: rgba(100, 116, 139, 0.15);
  --tier-accent-fg: #475569;
  --tier-bar-color: #64748b;
}

.tier-theme-gold {
  border-top-color: #eab308;
  --tier-accent-bg: rgba(234, 179, 8, 0.16);
  --tier-accent-fg: #a16207;
  --tier-bar-color: #eab308;
}

.tier-theme-platinum {
  border-top-color: #0284c7;
  --tier-accent-bg: rgba(2, 132, 199, 0.14);
  --tier-accent-fg: #0369a1;
  --tier-bar-color: #0284c7;
}

.tier-theme-diamond {
  border-top-color: #4f46e5;
  --tier-accent-bg: rgba(79, 70, 229, 0.14);
  --tier-accent-fg: #4338ca;
  --tier-bar-color: #6366f1;
}

:global([data-bs-theme="dark"]) .tier-theme-bronze { --tier-accent-fg: #fbbf24; }
:global([data-bs-theme="dark"]) .tier-theme-silver { --tier-accent-fg: #cbd5e1; }
:global([data-bs-theme="dark"]) .tier-theme-gold { --tier-accent-fg: #fde047; }
:global([data-bs-theme="dark"]) .tier-theme-platinum { --tier-accent-fg: #38bdf8; }
:global([data-bs-theme="dark"]) .tier-theme-diamond { --tier-accent-fg: #a5b4fc; }

.tier-emblem {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  background-color: var(--tier-accent-bg);
  color: var(--tier-accent-fg);
  font-size: 1.15rem;
}

.tier-step-label {
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  color: var(--tier-accent-fg);
}

.tier-discount-pill {
  background-color: var(--tier-accent-bg);
  color: var(--tier-accent-fg);
  font-size: 0.85rem;
}

.tier-edit-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-muted);
  color: var(--color-text-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.tier-edit-icon-btn:hover {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-on-primary);
}

.tier-member-strip {
  background-color: var(--color-surface-muted);
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}

.tier-progress-track {
  height: 6px;
  background-color: rgba(148, 163, 184, 0.22);
}

.tier-progress-fill {
  background-color: var(--tier-bar-color);
  transition: width var(--duration-normal) var(--ease-standard);
}

.inherited-pill {
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
}

/* Bảng chi tiết */
.tier-table thead th {
  background-color: var(--color-surface-muted);
  color: var(--color-text-muted);
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid var(--color-border);
}

.tier-table-row {
  border-bottom: 1px solid var(--color-border);
  transition: background-color var(--duration-fast) var(--ease-standard);
}

.tier-table-row:hover {
  background-color: var(--color-surface-muted);
}

.tier-row-badge {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-sm);
  font-size: 0.95rem;
  flex-shrink: 0;
}

.tier-badge-bronze { background-color: rgba(180, 83, 9, 0.14); color: #b45309; }
.tier-badge-silver { background-color: rgba(100, 116, 139, 0.16); color: #475569; }
.tier-badge-gold { background-color: rgba(234, 179, 8, 0.16); color: #a16207; }
.tier-badge-platinum { background-color: rgba(2, 132, 199, 0.14); color: #0369a1; }
.tier-badge-diamond { background-color: rgba(79, 70, 229, 0.14); color: #4338ca; }

:global([data-bs-theme="dark"]) .tier-badge-bronze { color: #fbbf24; }
:global([data-bs-theme="dark"]) .tier-badge-silver { color: #cbd5e1; }
:global([data-bs-theme="dark"]) .tier-badge-gold { color: #fde047; }
:global([data-bs-theme="dark"]) .tier-badge-platinum { color: #38bdf8; }
:global([data-bs-theme="dark"]) .tier-badge-diamond { color: #a5b4fc; }

/* Modal */
.tier-modal-backdrop {
  background-color: rgba(2, 6, 23, 0.58);
  backdrop-filter: blur(3px);
  z-index: 1055;
}

.tier-modal-header {
  background: linear-gradient(135deg, #0f1f4b 0%, #1e3a8a 100%);
}

.preset-amount-chip {
  font-size: 0.78rem;
  font-weight: 600;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-muted);
  color: var(--color-text-muted);
}

.preset-amount-chip:hover {
  border-color: var(--color-primary-text);
  color: var(--color-primary-text);
}

.preset-amount-chip.is-selected {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-on-primary);
}

.benefit-preview-box {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
}

.border-bottom,
.border-top {
  border-color: var(--color-border) !important;
}
</style>