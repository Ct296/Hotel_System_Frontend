<template>
  <div class="review-ai-page pb-4">
    <!-- HEADER TRANG -->
    <div class="d-flex justify-content-between align-items-start align-items-md-center flex-wrap gap-3 mb-4">
      <div>
        <div class="d-flex align-items-center gap-2 flex-wrap mb-1">
          <h3 class="fw-bold text-body-emphasis mb-0">Phân Tích AI Đánh Giá Khách Hàng</h3>
          <span class="badge rounded-pill ai-engine-badge px-3 py-1">
            <i class="fas fa-microchip me-1" aria-hidden="true"></i>PhoBERT ABSA
          </span>
        </div>
        <p class="text-body-secondary small mb-0">
          Bóc tách tự động sắc thái cảm xúc (Khen / Chê) theo từng khía cạnh dịch vụ khách sạn từ bình luận tiếng Việt.
        </p>
      </div>

      <div class="d-flex align-items-center flex-wrap gap-2">
        <button
          type="button"
          class="btn btn-outline-primary rounded-pill px-3 fw-semibold d-inline-flex align-items-center header-action-btn"
          @click="openSandboxModal"
        >
          <i class="fas fa-flask me-2" aria-hidden="true"></i>
          <span>Thử nghiệm câu bất kỳ</span>
        </button>

        <button
          type="button"
          class="btn btn-primary rounded-pill px-4 fw-bold shadow-sm d-inline-flex align-items-center header-action-btn"
          :disabled="isExportingAi || isLoading"
          @click="exportBatchAi"
        >
          <i class="fas fa-wand-magic-sparkles me-2" :class="{ 'fa-spin': isExportingAi }" aria-hidden="true"></i>
          <span>{{ isExportingAi ? 'Đang quét AI...' : 'Quét AI hàng loạt' }}</span>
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

    <!-- 4 THẺ CHỈ SỐ AI TỔNG QUAN (KPI) -->
    <div class="row g-3 mb-4">
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="surface-card p-3 h-100 d-flex align-items-center gap-3">
          <div class="kpi-icon-box kpi-primary flex-shrink-0" aria-hidden="true">
            <i class="fas fa-robot"></i>
          </div>
          <div class="min-w-0">
            <div class="text-body-secondary text-xs text-uppercase fw-bold">Độ Phủ Quét AI</div>
            <div class="fs-4 fw-bold text-body-emphasis lh-sm tabular-nums">
              {{ scannedCount }} <span class="fs-6 fw-normal text-body-secondary">/ {{ allReviews.length }}</span>
            </div>
            <div class="text-body-secondary small text-truncate">
              {{ latestScanFormatted ? `Quét gần nhất: ${latestScanFormatted}` : 'Chưa có lịch sử quét' }}
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <button
          type="button"
          class="surface-card kpi-interactive-card p-3 h-100 w-100 text-start d-flex align-items-center gap-3"
          :class="{ 'is-selected-pos': filterSentiment === 'positive' }"
          @click="toggleSentimentQuickFilter('positive')"
        >
          <div class="kpi-icon-box kpi-success flex-shrink-0" aria-hidden="true">
            <i class="fas fa-face-smile"></i>
          </div>
          <div class="min-w-0">
            <div class="text-body-secondary text-xs text-uppercase fw-bold">Tích Cực (Khen)</div>
            <div class="fs-4 fw-bold text-success lh-sm tabular-nums">
              {{ positiveCount }} <span class="fs-6 fw-semibold">({{ positivePercent }}%)</span>
            </div>
            <div class="text-body-secondary small text-truncate">Chạm để lọc phản hồi khen</div>
          </div>
        </button>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <button
          type="button"
          class="surface-card kpi-interactive-card p-3 h-100 w-100 text-start d-flex align-items-center gap-3"
          :class="{ 'is-selected-neg': filterSentiment === 'negative' }"
          @click="toggleSentimentQuickFilter('negative')"
        >
          <div class="kpi-icon-box kpi-danger flex-shrink-0" aria-hidden="true">
            <i class="fas fa-triangle-exclamation"></i>
          </div>
          <div class="min-w-0">
            <div class="text-body-secondary text-xs text-uppercase fw-bold">Tiêu Cực Cần Xử Lý</div>
            <div class="fs-4 fw-bold text-danger lh-sm tabular-nums">
              {{ negativeCount }} <span class="fs-6 fw-semibold">({{ negativePercent }}%)</span>
            </div>
            <div class="text-body-secondary small text-truncate">Chạm để lọc phản hồi chê</div>
          </div>
        </button>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="surface-card p-3 h-100 d-flex align-items-center gap-3">
          <div class="kpi-icon-box kpi-accent flex-shrink-0" aria-hidden="true">
            <i class="fas fa-star"></i>
          </div>
          <div class="min-w-0">
            <div class="text-body-secondary text-xs text-uppercase fw-bold">Điểm Sao Trung Bình</div>
            <div class="fs-4 fw-bold text-body-emphasis lh-sm tabular-nums">
              {{ averageStarDisplay }} <span class="fs-6 fw-normal text-body-secondary">/ 5.0</span>
            </div>
            <div class="text-body-secondary small text-truncate">Trung lập: {{ neutralCount }} đánh giá</div>
          </div>
        </div>
      </div>
    </div>

    <!-- DẢI TÓM TẮT ĐIỂM MẠNH & ĐIỂM NGHẼN THEO KHÍA CẠNH -->
    <div v-if="topPositiveAspects.length > 0 || topNegativeAspects.length > 0" class="row g-3 mb-4">
      <div class="col-12 col-lg-6">
        <div class="surface-card p-3 h-100">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="small fw-bold text-success d-inline-flex align-items-center gap-2">
              <i class="fas fa-thumbs-up" aria-hidden="true"></i>Khía cạnh được khen nhiều nhất
            </span>
            <span class="text-xs text-body-secondary">Bấm nhãn để lọc</span>
          </div>
          <div v-if="topPositiveAspects.length > 0" class="d-flex flex-wrap gap-2">
            <button
              v-for="item in topPositiveAspects"
              :key="'top-pos-' + item.code"
              type="button"
              class="btn btn-sm aspect-summary-pill aspect-summary-pos rounded-pill"
              :class="{ 'is-active': filterEntity === item.entity }"
              @click="toggleEntityFilter(item.entity)"
            >
              <span>{{ item.label }}</span>
              <span class="aspect-count-bubble ms-1 tabular-nums">{{ item.count }}</span>
            </button>
          </div>
          <p v-else class="text-body-secondary small mb-0">Chưa ghi nhận khía cạnh khen nổi bật.</p>
        </div>
      </div>

      <div class="col-12 col-lg-6">
        <div class="surface-card p-3 h-100">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="small fw-bold text-danger d-inline-flex align-items-center gap-2">
              <i class="fas fa-screwdriver-wrench" aria-hidden="true"></i>Điểm nghẽn bị phàn nàn nhiều nhất
            </span>
            <span class="text-xs text-body-secondary">Bấm nhãn để lọc</span>
          </div>
          <div v-if="topNegativeAspects.length > 0" class="d-flex flex-wrap gap-2">
            <button
              v-for="item in topNegativeAspects"
              :key="'top-neg-' + item.code"
              type="button"
              class="btn btn-sm aspect-summary-pill aspect-summary-neg rounded-pill"
              :class="{ 'is-active': filterEntity === item.entity }"
              @click="toggleEntityFilter(item.entity)"
            >
              <span>{{ item.label }}</span>
              <span class="aspect-count-bubble ms-1 tabular-nums">{{ item.count }}</span>
            </button>
          </div>
          <p v-else class="text-body-secondary small mb-0">Chưa phát hiện khía cạnh bị chê.</p>
        </div>
      </div>
    </div>

    <!-- KHỐI BẢNG DANH SÁCH ĐÁNH GIÁ & BỘ LỌC ĐA CHIỀU -->
    <section ref="tableTopRef" class="surface-card overflow-hidden review-table-anchor" aria-label="Danh sách đánh giá và kết quả AI">
      <div class="p-3 p-md-4 border-bottom">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <h5 class="fw-bold mb-0 text-body-emphasis">
              <i class="fas fa-comments text-primary me-2" aria-hidden="true"></i>Danh Sách Phản Hồi &amp; Nhãn Khía Cạnh AI
            </h5>
            <span class="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-3 py-1 fw-semibold tabular-nums">
              Hiển thị {{ filteredReviews.length }} / {{ allReviews.length }} đánh giá
            </span>
          </div>

          <button
            v-if="hasActiveFilters"
            type="button"
            class="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-semibold"
            @click="resetFilters"
          >
            <i class="fas fa-rotate-left me-1" aria-hidden="true"></i>Đặt lại bộ lọc
          </button>
        </div>

        <!-- Thanh công cụ tìm kiếm & lọc -->
        <div class="row g-2 align-items-center">
          <div class="col-12 col-md-4 col-xl-3">
            <div class="input-group input-group-sm">
              <span class="input-group-text bg-body border-secondary-subtle text-secondary">
                <i class="fas fa-search" aria-hidden="true"></i>
              </span>
              <input
                v-model="searchQuery"
                type="text"
                class="form-control bg-body border-secondary-subtle border-start-0 ps-0 shadow-none text-body-emphasis"
                placeholder="Tìm tên khách, nội dung..."
                aria-label="Tìm tên khách hoặc nội dung đánh giá"
              >
            </div>
          </div>

          <div class="col-6 col-md-4 col-xl-2">
            <select
              v-model="filterSentiment"
              class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle"
              aria-label="Lọc theo sắc thái AI"
            >
              <option value="ALL">Mọi sắc thái AI</option>
              <option value="positive">Tích cực (Khen)</option>
              <option value="negative">Tiêu cực (Chê)</option>
              <option value="neutral">Trung lập</option>
              <option value="UNSCANNED">Chưa quét AI</option>
            </select>
          </div>

          <div class="col-6 col-md-4 col-xl-2">
            <select
              v-model="filterEntity"
              class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle"
              aria-label="Lọc theo nhóm khía cạnh dịch vụ"
            >
              <option value="ALL">Mọi khía cạnh</option>
              <option v-for="(viLabel, code) in ENTITY_VI" :key="code" :value="code">
                {{ viLabel }}
              </option>
            </select>
          </div>

          <div class="col-6 col-md-6 col-xl-2">
            <select
              v-model="filterRate"
              class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle"
              aria-label="Lọc theo số sao"
            >
              <option value="ALL">Mọi mức sao</option>
              <option value="5">5 Sao (Xuất sắc)</option>
              <option value="4">4 Sao (Tốt)</option>
              <option value="3">3 Sao (Khá)</option>
              <option value="2">2 Sao (Kém)</option>
              <option value="1">1 Sao (Rất tệ)</option>
            </select>
          </div>

          <div class="col-6 col-md-6 col-xl-3">
            <select
              v-model="sortOption"
              class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle"
              aria-label="Sắp xếp danh sách"
            >
              <option value="NEWEST">Mới cập nhật</option>
              <option value="RATE_ASC">Ưu tiên xử lý (Sao thấp → cao)</option>
              <option value="RATE_DESC">Số sao: Cao → Thấp</option>
            </select>
          </div>
        </div>
      </div>

      <!-- TRẠNG THÁI ĐANG TẢI -->
      <div v-if="isLoading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Đang tải danh sách...</span>
        </div>
        <p class="text-body-secondary small fw-semibold mt-2 mb-0">Đang nạp dữ liệu đánh giá &amp; kết quả AI...</p>
      </div>

      <!-- BẢNG DỮ LIỆU -->
      <div v-else class="table-responsive">
        <table class="table align-middle mb-0 ai-review-table">
          <thead>
            <tr>
              <th class="px-4 py-3" style="width: 22%;">Khách Hàng &amp; Điểm Sao</th>
              <th class="py-3" style="width: 48%;">Nội Dung Bình Luận &amp; Khía Cạnh Bóc Tách</th>
              <th class="py-3 text-center" style="width: 16%;">Sắc Thái AI</th>
              <th class="py-3 text-end px-4" style="width: 14%;">Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="pagedReviews.length === 0">
              <td colspan="4" class="text-center py-5 text-body-secondary">
                <i class="fas fa-magnifying-glass fs-2 opacity-50 mb-2 d-block" aria-hidden="true"></i>
                <div class="fw-semibold text-body-emphasis mb-1">Không tìm thấy đánh giá phù hợp</div>
                <p class="small mb-0">Hãy thử nới lỏng điều kiện lọc hoặc nhấn Đặt lại bộ lọc.</p>
              </td>
            </tr>

            <tr
              v-for="r in pagedReviews"
              :key="r.id"
              class="ai-review-row"
              :class="{ 'row-needs-attention': getRecordSentiment(r.id) === 'negative' || Number(r.rate) <= 2 }"
              @click="analyzeReview(r)"
            >
              <!-- Cột 1: Khách hàng -->
              <td class="px-4 py-3">
                <div class="d-flex align-items-center gap-3">
                  <span class="customer-initials rounded-circle d-inline-flex align-items-center justify-content-center fw-bold flex-shrink-0" aria-hidden="true">
                    {{ getInitials(r.customer?.user) }}
                  </span>
                  <div class="min-w-0">
                    <div class="fw-bold text-body-emphasis text-truncate">
                      {{ r.customer?.user?.lastName }} {{ r.customer?.user?.firstName }}
                    </div>
                    <div class="d-flex align-items-center gap-2 mt-1 flex-wrap">
                      <span class="star-pill rounded-pill px-2 py-0 fw-bold text-xs tabular-nums" :class="Number(r.rate) <= 2 ? 'star-pill-low' : ''">
                        <i class="fas fa-star me-1" aria-hidden="true"></i>{{ r.rate }}.0
                      </span>
                      <span class="text-xs text-body-secondary tabular-nums">{{ formatDateShort(r.updateDate) }}</span>
                    </div>
                  </div>
                </div>
              </td>

              <!-- Cột 2: Nội dung & Nhãn khía cạnh -->
              <td class="py-3">
                <p class="mb-2 text-body-emphasis review-text-cell">“{{ r.description }}”</p>
                <div v-if="getParsedRowAspects(r.id).length > 0" class="d-flex flex-wrap gap-1">
                  <span
                    v-for="(asp, aIdx) in getParsedRowAspects(r.id)"
                    :key="aIdx"
                    class="aspect-tag rounded-pill px-2 py-0 text-xs fw-semibold d-inline-flex align-items-center gap-1"
                    :class="getAspectTagClass(asp.sentiment)"
                  >
                    <i :class="asp.icon" aria-hidden="true"></i>
                    <span>{{ asp.aspect }}: {{ getSentimentShortVi(asp.sentiment) }}</span>
                  </span>
                </div>
                <span v-else-if="getSavedRecord(r.id)" class="text-xs text-body-secondary fst-italic">
                  Nhận diện cảm xúc tổng quát (không tách khía cạnh riêng biệt)
                </span>
              </td>

              <!-- Cột 3: Sắc thái tổng thể -->
              <td class="text-center py-3">
                <span
                  class="sentiment-badge rounded-pill px-3 py-1 fw-bold text-xs d-inline-flex align-items-center gap-1"
                  :class="getSentimentBadgeClass(getRecordSentiment(r.id))"
                >
                  <i :class="getSentimentIcon(getRecordSentiment(r.id))" aria-hidden="true"></i>
                  <span>{{ getSentimentLabelVi(getRecordSentiment(r.id)) }}</span>
                </span>
              </td>

              <!-- Cột 4: Nút phân tích -->
              <td class="text-end px-4 py-3 text-nowrap" @click.stop>
                <button
                  type="button"
                  class="btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold"
                  @click="analyzeReview(r)"
                >
                  <i class="fas fa-wand-magic-sparkles me-1" aria-hidden="true"></i>Chi tiết AI
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- CHÂN BẢNG: PHÂN TRANG OFFSET GỌN GÀNG -->
      <div
        v-if="!isLoading && filteredReviews.length > 0"
        class="p-3 border-top d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3"
      >
        <div class="d-flex align-items-center gap-2 text-xs text-body-secondary tabular-nums">
          <span>
            Hiển thị <strong class="text-body-emphasis">{{ pageStart }}–{{ pageEnd }}</strong> / <strong class="text-body-emphasis">{{ filteredReviews.length }}</strong> đánh giá
          </span>
          <span aria-hidden="true">·</span>
          <label for="aiPageSizeSelect" class="mb-0">Mỗi trang:</label>
          <select
            id="aiPageSizeSelect"
            v-model.number="pageSize"
            class="form-select form-select-sm w-auto py-0 px-2 page-size-select"
          >
            <option :value="8">8</option>
            <option :value="15">15</option>
            <option :value="25">25</option>
          </select>
        </div>

        <nav v-if="totalPages > 1" aria-label="Phân trang danh sách đánh giá AI">
          <ul class="pagination ai-pagination mb-0 gap-1">
            <li class="page-item" :class="{ disabled: currentPage <= 1 }">
              <button type="button" class="page-link" :disabled="currentPage <= 1" aria-label="Trang trước" @click="goToPage(currentPage - 1)">
                <i class="fas fa-chevron-left" aria-hidden="true"></i>
              </button>
            </li>
            <li
              v-for="p in totalPages"
              :key="'aipg-' + p"
              class="page-item"
              :class="{ active: p === currentPage }"
            >
              <button
                type="button"
                class="page-link"
                :aria-current="p === currentPage ? 'page' : undefined"
                @click="goToPage(p)"
              >
                {{ p }}
              </button>
            </li>
            <li class="page-item" :class="{ disabled: currentPage >= totalPages }">
              <button type="button" class="page-link" :disabled="currentPage >= totalPages" aria-label="Trang tiếp theo" @click="goToPage(currentPage + 1)">
                <i class="fas fa-chevron-right" aria-hidden="true"></i>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </section>

    <!-- MODAL CHI TIẾT PHÂN TÍCH AI PHOBERT & SANDBOX THỬ NGHIỆM -->
    <div
      v-if="showAiModal"
      class="modal fade show d-block ai-modal-backdrop"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aiModalTitle"
      @click.self="closeAiModal"
    >
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
          <div class="modal-header ai-modal-header text-white border-0 px-4 py-3">
            <h5 id="aiModalTitle" class="modal-title fw-bold d-flex align-items-center gap-2">
              <i class="fas fa-brain text-warning" aria-hidden="true"></i>
              <span>{{ isSandboxMode ? 'Phòng Thử Nghiệm Trực Tiếp AI PhoBERT' : 'Báo Cáo Bóc Tách Ngôn Ngữ AI PhoBERT' }}</span>
            </h5>
            <button type="button" class="btn-close btn-close-white" aria-label="Đóng hộp thoại" @click="closeAiModal"></button>
          </div>

          <div class="modal-body p-4">
            <!-- KHỐI NHẬP CÂU THỬ NGHIỆM (SANDBOX MODE) -->
            <div v-if="isSandboxMode" class="mb-4 pb-3 border-bottom">
              <label for="sandboxInput" class="form-label fw-semibold small text-body-emphasis">
                Nhập câu bình luận tiếng Việt bất kỳ (hỗ trợ cả từ viết tắt, đa vế khen/chê):
              </label>
              <textarea
                id="sandboxInput"
                v-model="sandboxText"
                class="form-control mb-2"
                rows="3"
                placeholder="VD: Phòng ốc sạch đẹp, lễ tân nhiệt tình nhưng điều hòa hơi ồn và wifi yếu..."
              ></textarea>
              <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div class="d-flex flex-wrap gap-1 align-items-center">
                  <span class="text-xs text-body-secondary me-1">Mẫu thử nhanh:</span>
                  <button
                    v-for="(sample, sIdx) in sampleSentences"
                    :key="sIdx"
                    type="button"
                    class="btn btn-sm sandbox-sample-btn rounded-pill"
                    @click="sandboxText = sample.text; runSandboxAnalysis()"
                  >
                    {{ sample.label }}
                  </button>
                </div>

                <button
                  type="button"
                  class="btn btn-primary btn-sm rounded-pill px-4 fw-bold"
                  :disabled="isAiProcessing || !sandboxText.trim()"
                  @click="runSandboxAnalysis"
                >
                  <span v-if="isAiProcessing" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                  <i v-else class="fas fa-play me-1" aria-hidden="true"></i>Phân tích ngay
                </button>
              </div>
            </div>

            <!-- Thông tin khách hàng khi xem đánh giá thực tế -->
            <div v-else-if="selectedReview" class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3 pb-3 border-bottom">
              <div class="d-flex align-items-center gap-3">
                <span class="customer-initials rounded-circle d-inline-flex align-items-center justify-content-center fw-bold" aria-hidden="true">
                  {{ getInitials(selectedReview.customer?.user) }}
                </span>
                <div>
                  <div class="fw-bold text-body-emphasis">
                    {{ selectedReview.customer?.user?.lastName }} {{ selectedReview.customer?.user?.firstName }}
                  </div>
                  <div class="text-xs text-body-secondary">
                    Mã đánh giá: {{ selectedReview.id }} · Cập nhật: {{ formatDateShort(selectedReview.updateDate) }}
                  </div>
                </div>
              </div>
              <span class="star-pill rounded-pill px-3 py-1 fw-bold small">
                <i class="fas fa-star me-1" aria-hidden="true"></i>Khách chấm {{ selectedReview.rate }} / 5 sao
              </span>
            </div>

            <!-- Trạng thái chờ AI xử lý -->
            <div v-if="isAiProcessing" class="text-center py-5">
              <div class="spinner-border text-primary mb-3" role="status">
                <span class="visually-hidden">AI đang phân tích...</span>
              </div>
              <h6 class="fw-bold text-body-emphasis mb-1">Mô hình PhoBERT đang chuẩn hóa &amp; bóc tách khía cạnh...</h6>
              <p class="text-body-secondary small mb-0">Quá trình xử lý ngôn ngữ tự nhiên thường mất khoảng 1–2 giây.</p>
            </div>

            <!-- HIỂN THỊ KẾT QUẢ AI -->
            <div v-else-if="aiResult" class="d-flex flex-column gap-3">
              <div v-if="aiResult.from_cache" class="alert alert-info py-2 px-3 small mb-0 d-flex align-items-center gap-2">
                <i class="fas fa-database" aria-hidden="true"></i>
                <span>Đang hiển thị kết quả lưu trữ từ lần quét AI gần nhất (Máy chủ Python AI trực tiếp hiện đang ngoại tuyến).</span>
              </div>

              <!-- Khối Văn bản gốc & Văn bản chuẩn hóa tiền xử lý -->
              <div class="quote-box p-3 rounded-3">
                <div class="text-xs fw-bold text-uppercase text-body-secondary mb-1">Văn bản bình luận gốc</div>
                <p class="mb-0 fst-italic text-body-emphasis">“{{ aiResult.raw_text }}”</p>
                <div
                  v-if="aiResult.normalized_text && aiResult.normalized_text.toLowerCase() !== (aiResult.raw_text || '').toLowerCase()"
                  class="mt-2 pt-2 border-top text-xs text-body-secondary"
                >
                  <strong class="text-body-emphasis">Sau tiền xử lý / giải mã viết tắt:</strong> {{ aiResult.normalized_text }}
                </div>
              </div>

              <div class="row g-3">
                <!-- Cột Sắc thái chung -->
                <div class="col-12 col-md-4">
                  <div class="verdict-card p-4 rounded-3 h-100 d-flex flex-column align-items-center justify-content-center text-center" :class="`verdict-${aiResult.final_label || 'neutral'}`">
                    <span class="verdict-icon-circle rounded-circle d-inline-flex align-items-center justify-content-center mb-2" aria-hidden="true">
                      <i :class="getSentimentIcon(aiResult.final_label)"></i>
                    </span>
                    <div class="text-xs fw-bold text-uppercase opacity-75 mb-1">Sắc Thái Tổng Thể</div>
                    <div class="fs-5 fw-bold">
                      {{ getSentimentLabelVi(aiResult.final_label) }}
                    </div>
                  </div>
                </div>

                <!-- Cột Chi tiết Khía cạnh ABSA -->
                <div class="col-12 col-md-8">
                  <div class="aspect-result-panel p-3 rounded-3 h-100">
                    <div class="d-flex align-items-center justify-content-between mb-3">
                      <span class="text-xs fw-bold text-uppercase text-body-secondary">
                        Chi tiết khía cạnh dịch vụ ({{ aiResult.details?.length || 0 }})
                      </span>
                      <span class="text-xs text-body-secondary">Aspect-Based Sentiment</span>
                    </div>

                    <div v-if="aiResult.details && aiResult.details.length > 0" class="d-flex flex-column gap-2">
                      <div
                        v-for="(detail, idx) in aiResult.details"
                        :key="idx"
                        class="aspect-detail-row d-flex align-items-center justify-content-between gap-2 px-3 py-2 rounded-3"
                      >
                        <div class="d-flex align-items-center gap-2 min-w-0">
                          <span class="aspect-row-icon d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0" aria-hidden="true">
                            <i :class="detail.icon"></i>
                          </span>
                          <div class="min-w-0">
                            <div class="fw-bold small text-body-emphasis text-truncate">{{ detail.aspect }}</div>
                            <div class="text-xs text-body-secondary font-monospace">{{ detail.rawCode }}</div>
                          </div>
                        </div>

                        <span class="sentiment-badge rounded-pill px-3 py-1 fw-bold text-xs flex-shrink-0" :class="getSentimentBadgeClass(detail.sentiment)">
                          <i :class="getSentimentIcon(detail.sentiment)" class="me-1" aria-hidden="true"></i>
                          {{ getSentimentShortVi(detail.sentiment) }}
                        </span>
                      </div>
                    </div>

                    <div v-else class="text-center py-4 text-body-secondary small">
                      <i class="fas fa-comment-dots fs-4 opacity-50 mb-2 d-block" aria-hidden="true"></i>
                      Câu bình luận mang sắc thái chung, không đề cập riêng lẻ đến một khía cạnh cụ thể.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Lỗi kết nối AI khi chưa có cache -->
            <div v-else-if="aiError" class="text-center py-4">
              <div class="kpi-icon-box kpi-danger mx-auto mb-3" aria-hidden="true">
                <i class="fas fa-plug-circle-xmark"></i>
              </div>
              <h6 class="fw-bold text-body-emphasis mb-1">Không thể kết nối dịch vụ suy luận AI PhoBERT</h6>
              <p class="text-body-secondary small mb-3">{{ aiError }}</p>
              <button
                v-if="!isSandboxMode && selectedReview"
                type="button"
                class="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold"
                @click="analyzeReview(selectedReview)"
              >
                <i class="fas fa-rotate-right me-1" aria-hidden="true"></i>Thử kết nối lại
              </button>
            </div>
          </div>

          <div class="modal-footer border-top px-4 py-3">
            <button type="button" class="btn btn-secondary rounded-pill px-4 fw-semibold" @click="closeAiModal">
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import api from '../../../utils/axios'

const dashboardData = ref({})
const isLoading = ref(true)
const showAiModal = ref(false)
const isSandboxMode = ref(false)
const selectedReview = ref(null)
const sandboxText = ref('')
const isAiProcessing = ref(false)
const isExportingAi = ref(false)
const aiResult = ref(null)
const aiError = ref('')
const notification = ref({ type: '', message: '' })

const tableTopRef = ref(null)
const searchQuery = ref('')
const filterRate = ref('ALL')
const filterSentiment = ref('ALL')
const filterEntity = ref('ALL')
const sortOption = ref('NEWEST')
const currentPage = ref(1)
const pageSize = ref(8)

const sampleSentences = [
  {
    label: 'Khen + Chê đan xen',
    text: 'Phòng rộng rãi sạch đẹp, buffet sáng ngon nhưng điều hòa làm lạnh hơi chậm.'
  },
  {
    label: 'Khen dịch vụ',
    text: 'Nhân viên lễ tân cực kỳ thân thiện, thủ tục nhận phòng nhanh và vị trí ngay trung tâm.'
  },
  {
    label: 'Phàn nàn tiện nghi',
    text: 'Cách âm phòng chưa tốt, wifi chập chờn và gọi kỹ thuật hỗ trợ hơi lâu.'
  }
]

const ENTITY_VI = {
  HOTEL: 'Khách sạn',
  ROOMS: 'Phòng nghỉ',
  ROOM_AMENITIES: 'Tiện nghi phòng',
  FACILITIES: 'Cơ sở vật chất',
  SERVICE: 'Phục vụ',
  LOCATION: 'Vị trí',
  'FOOD&DRINKS': 'Ẩm thực'
}

const ENTITY_ICON = {
  HOTEL: 'fas fa-hotel',
  ROOMS: 'fas fa-bed',
  ROOM_AMENITIES: 'fas fa-tv',
  FACILITIES: 'fas fa-swimming-pool',
  SERVICE: 'fas fa-concierge-bell',
  LOCATION: 'fas fa-location-dot',
  'FOOD&DRINKS': 'fas fa-utensils'
}

const ATTRIBUTE_VI = {
  GENERAL: 'Tổng quan',
  PRICES: 'Giá cả',
  'DESIGN&FEATURES': 'Thiết kế & Tính năng',
  CLEANLINESS: 'Vệ sinh',
  COMFORT: 'Độ thoải mái',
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

const parseAspectList = (aspectLabels) => {
  if (!Array.isArray(aspectLabels)) return []
  return aspectLabels.map(labelStr => {
    const [rawCode = '', sentiment = 'neutral'] = (labelStr || '').split('__')
    const [entity = ''] = rawCode.split('#')
    return {
      rawCode,
      entity,
      aspect: formatAspectVi(rawCode),
      sentiment: sentiment.toLowerCase(),
      icon: ENTITY_ICON[entity] || 'fas fa-tag'
    }
  })
}

const showNotification = (type, message) => {
  notification.value = { type, message }
  setTimeout(() => {
    if (notification.value.message === message) {
      notification.value.message = ''
    }
  }, 5000)
}

const allReviews = computed(() => dashboardData.value.reviews || [])
const aiRecordsMap = computed(() => dashboardData.value.aiRecordsByReviewId || {})
const aiSummary = computed(() => dashboardData.value.aiSummary || {})

const scannedCount = computed(() => Number(aiSummary.value.totalReviews) || Object.keys(aiRecordsMap.value).length)
const positiveCount = computed(() => Number(aiSummary.value.positiveCount) || 0)
const negativeCount = computed(() => Number(aiSummary.value.negativeCount) || 0)
const neutralCount = computed(() => Number(aiSummary.value.neutralCount) || 0)

const positivePercent = computed(() => {
  const denom = scannedCount.value || 1
  return scannedCount.value > 0 ? Math.round((positiveCount.value / denom) * 100) : 0
})

const negativePercent = computed(() => {
  const denom = scannedCount.value || 1
  return scannedCount.value > 0 ? Math.round((negativeCount.value / denom) * 100) : 0
})

const averageStarDisplay = computed(() => {
  const avg = Number(dashboardData.value.averageReviewRate)
  return avg ? avg.toFixed(1) : '0.0'
})

const latestScanFormatted = computed(() => {
  const raw = aiSummary.value.latestExecutedAt
  if (!raw) return ''
  return new Date(raw).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
})

const topPositiveAspects = computed(() => {
  const map = aiSummary.value.positiveAspectSummary || {}
  return Object.entries(map).map(([code, count]) => ({
    code,
    entity: code.split('#')[0],
    label: formatAspectVi(code),
    count
  }))
})

const topNegativeAspects = computed(() => {
  const map = aiSummary.value.negativeAspectSummary || {}
  return Object.entries(map).map(([code, count]) => ({
    code,
    entity: code.split('#')[0],
    label: formatAspectVi(code),
    count
  }))
})

const getSavedRecord = (reviewId) => aiRecordsMap.value?.[reviewId] || null

const getRecordSentiment = (reviewId) => {
  const rec = getSavedRecord(reviewId)
  if (!rec || !rec.finalLabel) return 'UNSCANNED'
  return rec.finalLabel.toLowerCase()
}

const getParsedRowAspects = (reviewId) => {
  const rec = getSavedRecord(reviewId)
  if (!rec) return []
  return parseAspectList(rec.aspectLabels)
}

const hasActiveFilters = computed(() => {
  return Boolean(
    searchQuery.value.trim() ||
    filterRate.value !== 'ALL' ||
    filterSentiment.value !== 'ALL' ||
    filterEntity.value !== 'ALL' ||
    sortOption.value !== 'NEWEST'
  )
})

const resetFilters = () => {
  searchQuery.value = ''
  filterRate.value = 'ALL'
  filterSentiment.value = 'ALL'
  filterEntity.value = 'ALL'
  sortOption.value = 'NEWEST'
  currentPage.value = 1
}

const toggleSentimentQuickFilter = (sentiment) => {
  filterSentiment.value = filterSentiment.value === sentiment ? 'ALL' : sentiment
}

const toggleEntityFilter = (entity) => {
  filterEntity.value = filterEntity.value === entity ? 'ALL' : entity
}

const filteredReviews = computed(() => {
  let list = [...allReviews.value]

  if (filterRate.value !== 'ALL') {
    list = list.filter(r => Number(r.rate) === Number(filterRate.value))
  }

  if (filterSentiment.value !== 'ALL') {
    list = list.filter(r => getRecordSentiment(r.id) === filterSentiment.value)
  }

  if (filterEntity.value !== 'ALL') {
    list = list.filter(r => {
      const aspects = getParsedRowAspects(r.id)
      return aspects.some(a => a.entity === filterEntity.value)
    })
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toLowerCase()
    list = list.filter(r => {
      const fullName = `${r.customer?.user?.lastName || ''} ${r.customer?.user?.firstName || ''}`.toLowerCase()
      return fullName.includes(q) || (r.description || '').toLowerCase().includes(q)
    })
  }

  return list.sort((a, b) => {
    if (sortOption.value === 'RATE_DESC') return (Number(b.rate) || 0) - (Number(a.rate) || 0)
    if (sortOption.value === 'RATE_ASC') return (Number(a.rate) || 0) - (Number(b.rate) || 0)
    return new Date(b.updateDate || 0) - new Date(a.updateDate || 0)
  })
})

watch([searchQuery, filterRate, filterSentiment, filterEntity, sortOption, pageSize], () => {
  currentPage.value = 1
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredReviews.value.length / pageSize.value)))

const pagedReviews = computed(() => {
  const offset = (currentPage.value - 1) * pageSize.value
  return filteredReviews.value.slice(offset, offset + pageSize.value)
})

const pageStart = computed(() => (filteredReviews.value.length === 0 ? 0 : (currentPage.value - 1) * pageSize.value + 1))
const pageEnd = computed(() => Math.min(currentPage.value * pageSize.value, filteredReviews.value.length))

const goToPage = async (p) => {
  const target = Math.min(Math.max(1, p), totalPages.value)
  if (target === currentPage.value) return
  currentPage.value = target
  await nextTick()
  tableTopRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const getInitials = (user) => {
  const first = (user?.firstName || '').trim().charAt(0)
  const last = (user?.lastName || '').trim().charAt(0)
  return (last + first).toUpperCase() || 'KH'
}

const formatDateShort = (val) => {
  if (!val) return '—'
  return new Date(val).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

const getSentimentLabelVi = (label) => {
  if (label === 'positive') return 'Tích cực (Khen)'
  if (label === 'negative') return 'Tiêu cực (Chê)'
  if (label === 'neutral') return 'Trung lập'
  return 'Chưa quét AI'
}

const getSentimentShortVi = (label) => {
  if (label === 'positive') return 'Khen'
  if (label === 'negative') return 'Chê'
  return 'Bình thường'
}

const getSentimentIcon = (label) => {
  if (label === 'positive') return 'fas fa-face-smile'
  if (label === 'negative') return 'fas fa-face-frown'
  if (label === 'neutral') return 'fas fa-face-meh'
  return 'fas fa-clock'
}

const getSentimentBadgeClass = (label) => {
  if (label === 'positive') return 'sentiment-pos'
  if (label === 'negative') return 'sentiment-neg'
  if (label === 'neutral') return 'sentiment-neu'
  return 'sentiment-unscanned'
}

const getAspectTagClass = (sentiment) => {
  if (sentiment === 'positive') return 'aspect-tag-pos'
  if (sentiment === 'negative') return 'aspect-tag-neg'
  return 'aspect-tag-neu'
}

const fetchDashboard = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/manager/customer/dashboard')
    dashboardData.value = res.data || {}
  } catch (error) {
    console.error(error)
    showNotification('danger', 'Không thể tải dữ liệu phân tích đánh giá khách hàng.')
  } finally {
    isLoading.value = false
  }
}

const exportBatchAi = async () => {
  isExportingAi.value = true
  try {
    const res = await api.post('/api/manager/customer/ai/export')
    showNotification('success', res.data?.message || 'Đã quét và cập nhật dữ liệu AI PhoBERT thành công.')
    await fetchDashboard()
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Không thể kết nối máy chủ AI Python để quét hàng loạt.')
  } finally {
    isExportingAi.value = false
  }
}

const executeSingleAnalysis = async (text, reviewId = null) => {
  isAiProcessing.value = true
  aiResult.value = null
  aiError.value = ''
  try {
    const payload = { text }
    if (reviewId) payload.reviewId = reviewId

    const res = await api.post('/api/manager/customer/ai/analyze-single', payload)
    const data = res.data || {}
    aiResult.value = {
      ...data,
      details: parseAspectList(data.aspect_labels || [])
    }
  } catch (error) {
    const saved = reviewId ? getSavedRecord(reviewId) : null
    if (saved) {
      aiResult.value = {
        raw_text: saved.rawText || saved.reviewText,
        normalized_text: saved.normalizedText,
        final_label: saved.finalLabel,
        details: parseAspectList(saved.aspectLabels || []),
        from_cache: true
      }
    } else {
      aiError.value = error.response?.data?.error || 'Dịch vụ Python AI (PhoBERT) hiện đang bận hoặc chưa được khởi động.'
    }
  } finally {
    isAiProcessing.value = false
  }
}

const analyzeReview = (review) => {
  isSandboxMode.value = false
  selectedReview.value = review
  showAiModal.value = true
  executeSingleAnalysis(review.description, review.id)
}

const openSandboxModal = () => {
  isSandboxMode.value = true
  selectedReview.value = null
  aiResult.value = null
  aiError.value = ''
  if (!sandboxText.value) {
    sandboxText.value = sampleSentences[0].text
  }
  showAiModal.value = true
}

const runSandboxAnalysis = () => {
  if (!sandboxText.value.trim()) return
  executeSingleAnalysis(sandboxText.value.trim())
}

const closeAiModal = () => {
  showAiModal.value = false
}

const handleKeydown = (e) => {
  if (e.key === 'Escape' && showAiModal.value) {
    closeAiModal()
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

.ai-engine-badge {
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  border: 1px solid rgba(59, 130, 246, 0.25);
  font-weight: 700;
  font-size: 0.75rem;
}

.review-table-anchor {
  scroll-margin-top: 80px;
}

/* KPI Boxes */
.kpi-icon-box {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

.kpi-primary { background-color: var(--color-primary-subtle); color: var(--color-primary-text); }
.kpi-success { background-color: rgba(21, 128, 61, 0.12); color: var(--color-success-text); }
.kpi-danger { background-color: rgba(220, 38, 38, 0.12); color: var(--color-danger-text); }
.kpi-accent { background-color: var(--color-accent-subtle); color: var(--color-accent-text); }

.kpi-interactive-card {
  cursor: pointer;
  transition: transform var(--duration-fast) var(--ease-standard),
              border-color var(--duration-fast) var(--ease-standard),
              box-shadow var(--duration-fast) var(--ease-standard);
}

.kpi-interactive-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.kpi-interactive-card.is-selected-pos {
  border-color: var(--color-success);
  box-shadow: 0 0 0 2px rgba(21, 128, 61, 0.2);
}

.kpi-interactive-card.is-selected-neg {
  border-color: var(--color-danger);
  box-shadow: 0 0 0 2px rgba(220, 38, 38, 0.2);
}

/* Dải nhãn tóm tắt Top Khen / Top Chê */
.aspect-summary-pill {
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.3rem 0.7rem;
  border-width: 1px;
}

.aspect-summary-pos {
  background-color: rgba(21, 128, 61, 0.08);
  border-color: rgba(21, 128, 61, 0.25);
  color: var(--color-success-text);
}

.aspect-summary-pos.is-active,
.aspect-summary-pos:hover {
  background-color: var(--color-success);
  border-color: var(--color-success);
  color: #ffffff;
}

.aspect-summary-neg {
  background-color: rgba(220, 38, 38, 0.08);
  border-color: rgba(220, 38, 38, 0.25);
  color: var(--color-danger-text);
}

.aspect-summary-neg.is-active,
.aspect-summary-neg:hover {
  background-color: var(--color-danger);
  border-color: var(--color-danger);
  color: #ffffff;
}

.aspect-count-bubble {
  display: inline-block;
  padding: 0 0.4rem;
  border-radius: var(--radius-pill);
  background-color: rgba(15, 23, 42, 0.1);
  font-size: 0.72rem;
}

/* Bảng đánh giá AI */
.ai-review-table thead th {
  background-color: var(--color-surface-muted);
  color: var(--color-text-muted);
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid var(--color-border);
}

.ai-review-row {
  cursor: pointer;
  border-bottom: 1px solid var(--color-border);
  transition: background-color var(--duration-fast) var(--ease-standard);
}

.ai-review-row:hover {
  background-color: var(--color-surface-muted);
}

.row-needs-attention {
  border-left: 3px solid var(--color-danger);
}

.customer-initials {
  width: 40px;
  height: 40px;
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  font-size: 0.85rem;
}

.star-pill {
  background-color: var(--color-accent-subtle);
  color: var(--color-accent-text);
  border: 1px solid var(--color-accent-border);
}

.star-pill-low {
  background-color: rgba(220, 38, 38, 0.12);
  color: var(--color-danger-text);
  border-color: rgba(220, 38, 38, 0.28);
}

.review-text-cell {
  font-size: 0.925rem;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

/* Nhãn khía cạnh trong từng dòng */
.aspect-tag {
  padding-top: 2px !important;
  padding-bottom: 2px !important;
  border: 1px solid transparent;
}

.aspect-tag-pos {
  background-color: rgba(21, 128, 61, 0.1);
  border-color: rgba(21, 128, 61, 0.25);
  color: var(--color-success-text);
}

.aspect-tag-neg {
  background-color: rgba(220, 38, 38, 0.1);
  border-color: rgba(220, 38, 38, 0.25);
  color: var(--color-danger-text);
}

.aspect-tag-neu {
  background-color: var(--color-surface-muted);
  border-color: var(--color-border);
  color: var(--color-text-muted);
}

/* Sắc thái tổng thể (Badges đạt chuẩn WCAG AA + Icon đi kèm) */
.sentiment-pos {
  background-color: rgba(21, 128, 61, 0.12);
  color: var(--color-success-text);
  border: 1px solid rgba(21, 128, 61, 0.28);
}

.sentiment-neg {
  background-color: rgba(220, 38, 38, 0.12);
  color: var(--color-danger-text);
  border: 1px solid rgba(220, 38, 38, 0.28);
}

.sentiment-neu {
  background-color: var(--color-surface-muted);
  color: var(--color-text-muted);
  border: 1px solid var(--color-border);
}

.sentiment-unscanned {
  background-color: var(--color-accent-subtle);
  color: var(--color-accent-text);
  border: 1px solid var(--color-accent-border);
}

/* Phân trang */
.page-size-select {
  min-height: 28px;
  font-size: 0.78rem;
  font-weight: 600;
}

.ai-pagination .page-link {
  min-width: 38px;
  min-height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  color: var(--color-text);
  font-size: 0.85rem;
  font-weight: 600;
  margin: 0;
}

.ai-pagination .page-item.active .page-link {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-on-primary);
}

/* Modal AI */
.ai-modal-backdrop {
  background-color: rgba(2, 6, 23, 0.6);
  backdrop-filter: blur(3px);
  z-index: 1055;
}

.ai-modal-header {
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
}

.sandbox-sample-btn {
  font-size: 0.75rem;
  font-weight: 600;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-muted);
  color: var(--color-text-muted);
}

.sandbox-sample-btn:hover {
  border-color: var(--color-primary-text);
  color: var(--color-primary-text);
}

.quote-box {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
}

.verdict-card {
  border: 1px solid var(--color-border);
}

.verdict-positive {
  background-color: rgba(21, 128, 61, 0.09);
  border-color: rgba(21, 128, 61, 0.28);
  color: var(--color-success-text);
}

.verdict-negative {
  background-color: rgba(220, 38, 38, 0.09);
  border-color: rgba(220, 38, 38, 0.28);
  color: var(--color-danger-text);
}

.verdict-neutral {
  background-color: var(--color-surface-muted);
  color: var(--color-text);
}

.verdict-icon-circle {
  width: 54px;
  height: 54px;
  font-size: 1.5rem;
  background-color: var(--color-surface);
  box-shadow: var(--shadow-xs);
}

.aspect-result-panel {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
}

.aspect-detail-row {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
}

.aspect-row-icon {
  width: 34px;
  height: 34px;
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  font-size: 0.9rem;
}

.border-bottom,
.border-top {
  border-color: var(--color-border) !important;
}
</style>
