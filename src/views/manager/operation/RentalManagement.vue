<template>
  <div class="position-relative pb-4">
    <!-- TIÊU ĐỀ TRANG & CÔNG CỤ XUẤT BÁO CÁO -->
    <div class="d-flex justify-content-between align-items-start align-items-md-center flex-wrap gap-3 mb-4">
      <div>
        <div class="d-flex align-items-center gap-2 flex-wrap mb-1">
          <h3 class="fw-bold text-body-emphasis mb-0">Quản lý Đơn đặt &amp; Lưu trú</h3>
          <span class="badge rounded-pill readonly-pill px-3 py-1 fw-semibold">
            <i class="fas fa-eye me-1" aria-hidden="true"></i>Chế độ tra cứu
          </span>
        </div>
        <p class="text-body-secondary small mb-0">
          Theo dõi toàn bộ đơn đặt online và đơn thuê tại quầy, đối soát chi tiết từng phòng, dịch vụ, sự cố và hóa đơn.
        </p>
      </div>

      <div class="d-flex align-items-center gap-2">
        <button
          type="button"
          class="btn btn-outline-primary fw-semibold shadow-sm d-inline-flex align-items-center gap-2"
          style="min-height: 40px;"
          :disabled="isLoading"
          @click="fetchRentals"
        >
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoading }" aria-hidden="true"></i>
          <span>Làm mới</span>
        </button>

        <button
          type="button"
          class="btn btn-success fw-bold shadow-sm d-inline-flex align-items-center gap-2"
          style="min-height: 40px;"
          :disabled="isLoading || filteredAndSortedRentals.length === 0"
          @click="exportFilteredRentalsExcel"
        >
          <i class="fas fa-file-excel" aria-hidden="true"></i>
          <span>Xuất Excel ({{ filteredAndSortedRentals.length }})</span>
        </button>
      </div>
    </div>

    <!-- THÔNG BÁO LỖI NẾU CÓ -->
    <div v-if="errorMessage" class="alert alert-danger alert-dismissible fade show shadow-sm mb-4" role="alert">
      <i class="fas fa-exclamation-triangle me-2" aria-hidden="true"></i>
      {{ errorMessage }}
      <button type="button" class="btn-close" aria-label="Đóng thông báo" @click="errorMessage = ''"></button>
    </div>

    <!-- HÀNG 1: 4 THẺ KPI THỐNG KÊ TỔNG QUAN (TỰ ĐỘNG CẬP NHẬT THEO KHOẢNG THỜI GIAN / BỘ LỌC) -->
    <div class="row g-3 g-md-4 mb-4">
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm rounded-4 h-100 bg-primary text-white">
          <div class="card-body p-4 d-flex justify-content-between align-items-center">
            <div>
              <h6 class="text-white-50 fw-semibold mb-1 small text-uppercase">Tổng đơn hiển thị</h6>
              <h3 class="fw-bold mb-1">{{ statsForCurrentScope.total }}</h3>
              <div class="small text-white-50 fw-medium">
                <i class="fas fa-globe me-1" aria-hidden="true"></i>{{ statsForCurrentScope.online }} Online
                <span class="mx-1">·</span>
                <i class="fas fa-store me-1" aria-hidden="true"></i>{{ statsForCurrentScope.walkIn }} Tại quầy
              </div>
            </div>
            <div class="fs-1 text-white-50" aria-hidden="true">
              <i class="fas fa-file-invoice"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm rounded-4 h-100 bg-warning text-dark">
          <div class="card-body p-4 d-flex justify-content-between align-items-center">
            <div>
              <h6 class="text-dark fw-semibold mb-1 opacity-75 small text-uppercase">Đang xử lý &amp; Lưu trú</h6>
              <h3 class="fw-bold mb-1">{{ statsForCurrentScope.pending + statsForCurrentScope.confirmed }}</h3>
              <div class="small fw-semibold opacity-75">
                {{ statsForCurrentScope.pending }} chờ xác nhận ·
                <span :class="statsForCurrentScope.overdueRooms > 0 ? 'text-danger fw-bold' : ''">
                  {{ statsForCurrentScope.overdueRooms }} phòng quá hạn
                </span>
              </div>
            </div>
            <div class="fs-1 opacity-50" aria-hidden="true">
              <i class="fas fa-bed"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm rounded-4 h-100 kpi-teal-card text-white">
          <div class="card-body p-4 d-flex justify-content-between align-items-center">
            <div>
              <h6 class="text-white-50 fw-semibold mb-1 small text-uppercase">Hoàn tất / Đã hủy</h6>
              <h3 class="fw-bold mb-1">
                {{ statsForCurrentScope.completed }}
                <span class="fs-5 text-white-50">/</span>
                {{ statsForCurrentScope.cancelled }}
              </h3>
              <div class="small text-white-50 fw-medium">
                Tỷ lệ hủy đơn: <strong class="text-white">{{ statsForCurrentScope.cancelRate }}%</strong>
              </div>
            </div>
            <div class="fs-1 text-white-50" aria-hidden="true">
              <i class="fas fa-chart-pie"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm rounded-4 h-100 bg-success text-white">
          <div class="card-body p-4 d-flex justify-content-between align-items-center">
            <div class="min-w-0">
              <h6 class="text-white-50 fw-semibold mb-1 small text-uppercase">Thực thu hóa đơn</h6>
              <h3 class="fw-bold mb-1 text-truncate" :title="formatPrice(statsForCurrentScope.netRevenue)">
                {{ formatPrice(statsForCurrentScope.netRevenue) }}
              </h3>
              <div class="small text-white-50 fw-medium">
                Tổng {{ statsForCurrentScope.totalDetails }} chi tiết phòng
              </div>
            </div>
            <div class="fs-1 text-white-50 ms-2" aria-hidden="true">
              <i class="fas fa-coins"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- THANH TỶ TRỌNG TRẠNG THÁI TRỰC QUAN -->
    <div v-if="!isLoading && rentals.length > 0" class="card border-0 shadow-sm rounded-4 bg-body-tertiary mb-4">
      <div class="card-body py-3 px-4">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
          <span class="small fw-bold text-body-emphasis">
            <i class="fas fa-signal text-primary me-2" aria-hidden="true"></i>Phân bổ trạng thái đơn (theo phạm vi lọc hiện tại)
          </span>
          <div class="d-flex align-items-center flex-wrap gap-3 small text-body-secondary">
            <span><span class="legend-dot bg-warning me-1"></span>Chờ xác nhận ({{ statsForCurrentScope.pending }})</span>
            <span><span class="legend-dot bg-primary me-1"></span>Đã xác nhận ({{ statsForCurrentScope.confirmed }})</span>
            <span><span class="legend-dot bg-success me-1"></span>Đã hoàn tất ({{ statsForCurrentScope.completed }})</span>
            <span><span class="legend-dot bg-danger me-1"></span>Đã hủy ({{ statsForCurrentScope.cancelled }})</span>
          </div>
        </div>
        <div class="progress rounded-pill" style="height: 10px;" aria-label="Biểu đồ tỷ trọng trạng thái đơn">
          <div
            class="progress-bar bg-warning"
            role="progressbar"
            :style="{ width: getRatioPercent(statsForCurrentScope.pending, statsForCurrentScope.total) + '%' }"
            :title="`Chờ xác nhận: ${statsForCurrentScope.pending} đơn`"
          ></div>
          <div
            class="progress-bar bg-primary"
            role="progressbar"
            :style="{ width: getRatioPercent(statsForCurrentScope.confirmed, statsForCurrentScope.total) + '%' }"
            :title="`Đã xác nhận: ${statsForCurrentScope.confirmed} đơn`"
          ></div>
          <div
            class="progress-bar bg-success"
            role="progressbar"
            :style="{ width: getRatioPercent(statsForCurrentScope.completed, statsForCurrentScope.total) + '%' }"
            :title="`Đã hoàn tất: ${statsForCurrentScope.completed} đơn`"
          ></div>
          <div
            class="progress-bar bg-danger"
            role="progressbar"
            :style="{ width: getRatioPercent(statsForCurrentScope.cancelled, statsForCurrentScope.total) + '%' }"
            :title="`Đã hủy: ${statsForCurrentScope.cancelled} đơn`"
          ></div>
        </div>
      </div>
    </div>

    <!-- KHỐI TRUNG TÂM: BỘ LỌC, TÌM KIẾM, SẮP XẾP & BẢNG MASTER-DETAIL -->
    <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-body-tertiary">
      <div class="card-header bg-transparent border-bottom-0 pt-4 pb-3 px-3 px-md-4">
        <!-- Dòng 1: Tiêu đề bảng + Số đếm + Nút Mở rộng/Đặt lại -->
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <h5 class="fw-bold text-body-emphasis mb-0">
              <i class="fas fa-clipboard-list me-2 text-primary" aria-hidden="true"></i>Danh sách Đơn thuê (Rental)
            </h5>
            <span class="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-3 py-1 fw-semibold">
              Hiển thị {{ filteredAndSortedRentals.length }} / {{ rentals.length }} đơn
            </span>
          </div>

          <div class="d-flex align-items-center gap-2 flex-wrap">
            <button
              v-if="paginatedRentals.length > 0"
              type="button"
              class="btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold"
              @click="toggleExpandAllCurrentPage"
            >
              <i :class="areAllCurrentPageExpanded ? 'fas fa-compress-alt me-1' : 'fas fa-expand-alt me-1'" aria-hidden="true"></i>
              {{ areAllCurrentPageExpanded ? 'Thu gọn trang này' : 'Xổ tất cả trang này' }}
            </button>

            <button
              v-if="hasActiveFilters"
              type="button"
              class="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-semibold"
              @click="resetFilters"
            >
              <i class="fas fa-rotate-left me-1" aria-hidden="true"></i>Đặt lại bộ lọc
            </button>
          </div>
        </div>

        <!-- Dòng 2: Các Tab lọc nhanh theo Trạng thái đơn -->
        <ul class="nav nav-tabs border-secondary-subtle mb-3 flex-nowrap overflow-x-auto status-tabs">
          <li class="nav-item">
            <button
              type="button"
              class="nav-link fw-bold text-nowrap"
              :class="filterStatus === 'ALL' ? 'active text-primary' : 'text-body-secondary'"
              @click="filterStatus = 'ALL'"
            >
              Tất cả
              <span class="badge bg-primary-subtle text-primary ms-1">{{ statusTabCounts.ALL }}</span>
            </button>
          </li>
          <li class="nav-item">
            <button
              type="button"
              class="nav-link fw-bold text-nowrap"
              :class="filterStatus === 'PENDING' ? 'active text-warning-emphasis' : 'text-body-secondary'"
              @click="filterStatus = 'PENDING'"
            >
              Chờ xác nhận
              <span class="badge bg-warning-subtle text-warning-emphasis ms-1">{{ statusTabCounts.PENDING }}</span>
            </button>
          </li>
          <li class="nav-item">
            <button
              type="button"
              class="nav-link fw-bold text-nowrap"
              :class="filterStatus === 'CONFIRMED' ? 'active text-primary' : 'text-body-secondary'"
              @click="filterStatus = 'CONFIRMED'"
            >
              Đã xác nhận / Đang ở
              <span class="badge bg-primary-subtle text-primary ms-1">{{ statusTabCounts.CONFIRMED }}</span>
            </button>
          </li>
          <li class="nav-item">
            <button
              type="button"
              class="nav-link fw-bold text-nowrap"
              :class="filterStatus === 'COMPLETED' ? 'active text-success' : 'text-body-secondary'"
              @click="filterStatus = 'COMPLETED'"
            >
              Đã hoàn tất
              <span class="badge bg-success-subtle text-success ms-1">{{ statusTabCounts.COMPLETED }}</span>
            </button>
          </li>
          <li class="nav-item">
            <button
              type="button"
              class="nav-link fw-bold text-nowrap"
              :class="filterStatus === 'CANCELLED' ? 'active text-danger' : 'text-body-secondary'"
              @click="filterStatus = 'CANCELLED'"
            >
              Đã hủy
              <span class="badge bg-danger-subtle text-danger ms-1">{{ statusTabCounts.CANCELLED }}</span>
            </button>
          </li>
          <li v-if="statusTabCounts.OVERDUE > 0 || filterStatus === 'OVERDUE'" class="nav-item">
            <button
              type="button"
              class="nav-link fw-bold text-nowrap"
              :class="filterStatus === 'OVERDUE' ? 'active text-danger' : 'text-danger opacity-75'"
              @click="filterStatus = 'OVERDUE'"
            >
              <i class="fas fa-triangle-exclamation me-1" aria-hidden="true"></i>Có phòng quá hạn
              <span class="badge bg-danger text-white ms-1">{{ statusTabCounts.OVERDUE }}</span>
            </button>
          </li>
        </ul>

        <!-- Dòng 3: Thanh Tìm kiếm + Lọc Nguồn + Lọc Hình thức + Lọc Thời gian + Sắp xếp -->
        <div class="d-flex align-items-center gap-2 flex-wrap">
          <div class="input-group input-group-sm shadow-sm search-box">
            <span class="input-group-text bg-body border-secondary-subtle text-secondary">
              <i class="fas fa-search" aria-hidden="true"></i>
            </span>
            <input
              v-model="searchQuery"
              type="text"
              class="form-control bg-body border-secondary-subtle border-start-0 ps-0 shadow-none text-body-emphasis"
              placeholder="Tìm mã đơn, mã CT (RD...), khách, SĐT, CCCD, phòng..."
              aria-label="Tìm kiếm đơn thuê"
            >
            <button
              v-if="searchQuery"
              type="button"
              class="btn btn-outline-secondary border-secondary-subtle border-start-0"
              aria-label="Xóa từ khóa tìm kiếm"
              @click="searchQuery = ''"
            >
              <i class="fas fa-times" aria-hidden="true"></i>
            </button>
          </div>

          <select
            v-model="filterSource"
            class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm"
            style="min-width: 155px;"
            aria-label="Lọc theo nguồn đơn"
          >
            <option value="ALL">Mọi nguồn đơn</option>
            <option value="ONLINE">Đặt trước Online</option>
            <option value="WALKIN">Thuê tại quầy</option>
          </select>

          <select
            v-model="filterRentalType"
            class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm"
            style="min-width: 160px;"
            aria-label="Lọc theo hình thức thuê"
          >
            <option value="ALL">Mọi hình thức thuê</option>
            <option value="HOURLY">Có thuê theo giờ</option>
            <option value="DAILY">Có qua đêm / ngày</option>
          </select>

          <select
            v-model="datePreset"
            class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm"
            style="min-width: 160px;"
            aria-label="Lọc theo khoảng thời gian"
          >
            <option value="ALL">Mọi thời gian</option>
            <option value="TODAY">Nhận phòng hôm nay</option>
            <option value="LAST_7_DAYS">7 ngày gần đây</option>
            <option value="THIS_MONTH">Trong tháng này</option>
            <option value="CUSTOM">Tùy chọn ngày...</option>
          </select>

          <template v-if="datePreset === 'CUSTOM'">
            <div class="d-flex align-items-center gap-1">
              <input
                v-model="customFromDate"
                type="date"
                class="form-control form-control-sm bg-body text-body-emphasis border-secondary-subtle shadow-sm"
                aria-label="Từ ngày"
                title="Từ ngày"
              >
              <span class="text-body-secondary small">→</span>
              <input
                v-model="customToDate"
                type="date"
                class="form-control form-control-sm bg-body text-body-emphasis border-secondary-subtle shadow-sm"
                aria-label="Đến ngày"
                title="Đến ngày"
              >
            </div>
          </template>

          <select
            v-model="sortOption"
            class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm ms-xl-auto"
            style="min-width: 195px;"
            aria-label="Sắp xếp danh sách đơn"
          >
            <option value="RENT_DATE_DESC">Ngày tạo đơn: Mới nhất</option>
            <option value="RENT_DATE_ASC">Ngày tạo đơn: Cũ nhất</option>
            <option value="CHECKIN_DESC">Giờ vào: Muộn → Sớm</option>
            <option value="CHECKIN_ASC">Giờ vào: Sớm → Muộn</option>
            <option value="DETAILS_DESC">Số chi tiết phòng: Nhiều → Ít</option>
            <option value="AMOUNT_DESC">Thực thu / Giá trị: Cao → Thấp</option>
          </select>
        </div>
      </div>

      <!-- BODY: BẢNG DỮ LIỆU CHÍNH (RENTAL MASTER -> XỔ RENTAL DETAIL) -->
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table align-middle mb-0 master-rental-table">
            <thead class="table-light text-body-secondary" style="font-size: 0.75rem;">
              <tr>
                <th class="ps-3 ps-md-4 py-3 fw-bold border-0 text-uppercase" style="min-width: 155px;">Mã đơn thuê</th>
                <th class="py-3 fw-bold border-0 text-uppercase" style="min-width: 210px;">Quy mô &amp; Phòng (Chi tiết)</th>
                <th class="py-3 fw-bold border-0 text-uppercase" style="min-width: 180px;">Khách thuê</th>
                <th class="py-3 fw-bold border-0 text-uppercase text-nowrap">Thời gian vào</th>
                <th class="py-3 fw-bold border-0 text-uppercase text-nowrap">Thời gian ra</th>
                <th class="py-3 fw-bold border-0 text-uppercase text-center text-nowrap">Trạng thái đơn</th>
                <th class="pe-3 pe-md-4 py-3 fw-bold border-0 text-uppercase text-end text-nowrap">Chi tiết &amp; HĐ</th>
              </tr>
            </thead>

            <tbody class="bg-body border-top-0">
              <!-- ĐANG TẢI -->
              <tr v-if="isLoading">
                <td colspan="7" class="text-center py-5 text-body-secondary">
                  <div class="spinner-border text-primary spinner-border-sm me-2" role="status"></div>
                  Đang tải danh sách đơn đặt &amp; lưu trú...
                </td>
              </tr>

              <!-- TRỐNG -->
              <tr v-else-if="filteredAndSortedRentals.length === 0">
                <td colspan="7" class="text-center py-5 text-body-secondary">
                  <i class="fas fa-folder-open fs-2 mb-3 opacity-50 d-block" aria-hidden="true"></i>
                  <p class="mb-1 fw-semibold text-body-emphasis">Không tìm thấy đơn thuê nào phù hợp.</p>
                  <p class="small mb-0">Thử thay đổi bộ lọc trạng thái, khoảng thời gian hoặc từ khóa tìm kiếm.</p>
                </td>
              </tr>

              <!-- DANH SÁCH ĐƠN THUÊ (MASTER + EXPANDABLE DETAILS) -->
              <template v-else v-for="rental in paginatedRentals" :key="rental.id">
                <!-- DÒNG CHA: RENTAL -->
                <tr
                  class="rental-master-row border-bottom border-secondary-subtle"
                  :class="{ 'is-expanded': isExpanded(rental.id) }"
                  @click="toggleExpand(rental.id)"
                >
                  <!-- 1. Mã đơn + Nguồn + Ngày tạo -->
                  <td class="ps-3 ps-md-4 py-3">
                    <div class="d-flex align-items-start gap-2">
                      <button
                        type="button"
                        class="btn btn-sm expand-chevron-btn d-inline-flex align-items-center justify-content-center mt-1"
                        :aria-expanded="isExpanded(rental.id)"
                        :aria-label="isExpanded(rental.id) ? `Thu gọn chi tiết đơn ${rental.id}` : `Xổ chi tiết đơn ${rental.id}`"
                        @click.stop="toggleExpand(rental.id)"
                      >
                        <i class="fas fa-chevron-right chevron-icon" :class="{ 'rotated': isExpanded(rental.id) }" aria-hidden="true"></i>
                      </button>

                      <div>
                        <div class="fw-bold text-primary fs-6">#{{ rental.id }}</div>
                        <div class="d-flex align-items-center flex-wrap gap-1 mt-1">
                          <span
                            class="badge rounded-pill fw-semibold"
                            :class="rental.isBooking ? 'bg-primary-subtle text-primary border border-primary-subtle' : 'walkin-source-badge'"
                          >
                            <i :class="rental.isBooking ? 'fas fa-globe me-1' : 'fas fa-store me-1'" aria-hidden="true"></i>
                            {{ rental.isBooking ? 'Đặt Online' : 'Tại quầy' }}
                          </span>
                        </div>
                        <div class="text-body-secondary mt-1" style="font-size: 0.74rem;">
                          Tạo: {{ formatDateTime(rental.rentDate) }}
                        </div>
                      </div>
                    </div>
                  </td>

                  <!-- 2. Quy mô chi tiết đơn (Giúp hiểu rõ 1 Rental gồm N RentalDetail) -->
                  <td class="py-3">
                    <div class="d-flex align-items-center flex-wrap gap-1 mb-1">
                      <span class="badge rounded-pill detail-count-badge fw-bold">
                        <i class="fas fa-layer-group me-1" aria-hidden="true"></i>
                        {{ rental.detailCount }} chi tiết phòng
                      </span>
                      <span
                        v-if="rental.hasMovedDetail"
                        class="badge rounded-pill bg-info-subtle text-info-emphasis border border-info-subtle fw-semibold"
                        title="Đơn này có lịch sử đổi/chuyển phòng"
                      >
                        <i class="fas fa-right-left me-1" aria-hidden="true"></i>Có đổi phòng
                      </span>
                    </div>

                    <!-- Chip danh sách phòng -->
                    <div class="d-flex align-items-center flex-wrap gap-1 mt-1">
                      <span
                        v-for="d in getPreviewDetails(rental)"
                        :key="d.id"
                        class="badge room-chip fw-semibold"
                        :class="d.status === 'MOVED' || d.status === 'CANCELLED' ? 'room-chip-muted' : ''"
                        :title="`Mã CT: #${d.id} · Phòng ${d.roomName} (${d.roomTypeName}) · ${d.statusLabel}`"
                      >
                        P.{{ d.roomName }}
                        <span v-if="d.status === 'MOVED'" class="ms-1 opacity-75">(chuyển)</span>
                      </span>
                      <span
                        v-if="(rental.rentalDetails?.length || 0) > 3"
                        class="badge bg-secondary-subtle text-body-secondary rounded-pill"
                      >
                        +{{ rental.rentalDetails.length - 3 }}
                      </span>
                    </div>

                    <div class="text-body-secondary mt-1" style="font-size: 0.75rem;">
                      {{ summarizeRentalTypes(rental) }}
                    </div>
                  </td>

                  <!-- 3. Khách thuê -->
                  <td class="py-3">
                    <div class="fw-bold text-body-emphasis">{{ rental.customer?.fullName || 'Khách vãng lai' }}</div>
                    <div v-if="rental.customer?.phoneNumber" class="small text-body-secondary mt-1">
                      <i class="fas fa-phone-alt me-1 opacity-75" aria-hidden="true"></i>{{ rental.customer.phoneNumber }}
                    </div>
                    <div v-if="rental.customer?.pid" class="text-body-secondary" style="font-size: 0.76rem;">
                      CCCD: {{ rental.customer.pid }}
                    </div>
                  </td>

                  <!-- 4. Thời gian vào -->
                  <td class="py-3 text-nowrap">
                    <div v-if="rental.earliestCheckin" class="fw-semibold text-body-emphasis small">
                      <i class="fas fa-sign-in-alt text-success me-1" aria-hidden="true"></i>
                      {{ formatDateTime(rental.earliestCheckin) }}
                    </div>
                    <span v-else class="text-body-secondary small">-</span>
                    <div v-if="rental.hasDifferentSchedules" class="text-warning-emphasis mt-1" style="font-size: 0.73rem;">
                      <i class="fas fa-clock me-1" aria-hidden="true"></i>Lệch giờ giữa các phòng
                    </div>
                  </td>

                  <!-- 5. Thời gian ra -->
                  <td class="py-3 text-nowrap">
                    <template v-if="rental.actualCheckoutDate">
                      <div class="fw-semibold text-body-emphasis small">
                        <i class="fas fa-sign-out-alt text-primary me-1" aria-hidden="true"></i>
                        {{ formatDateTime(rental.actualCheckoutDate) }}
                      </div>
                      <span class="badge bg-success-subtle text-success border border-success-subtle mt-1" style="font-size: 0.7rem;">
                        Đã trả thực tế
                      </span>
                    </template>
                    <template v-else-if="rental.latestExpectedCheckout">
                      <div class="fw-semibold text-body-secondary small">
                        <i class="fas fa-hourglass-half text-secondary me-1" aria-hidden="true"></i>
                        {{ formatDateTime(rental.latestExpectedCheckout) }}
                      </div>
                      <span class="badge bg-body-secondary text-body-secondary border border-secondary-subtle mt-1" style="font-size: 0.7rem;">
                        Giờ ra dự kiến
                      </span>
                    </template>
                    <span v-else class="text-body-secondary small">-</span>
                  </td>

                  <!-- 6. Trạng thái đơn & Tóm tắt tiền -->
                  <td class="py-3 text-center text-nowrap">
                    <div>
                      <span class="badge rounded-pill px-3 py-2 fw-bold" :class="getRentalStatusBadgeClass(rental.status)">
                        {{ getRentalStatusText(rental.status) }}
                      </span>
                    </div>
                    <div v-if="rental.hasOverdueDetail && rental.status === 'CONFIRMED'" class="mt-1">
                      <span class="badge rounded-pill bg-danger text-white fw-semibold" style="font-size: 0.7rem;">
                        <i class="fas fa-exclamation-circle me-1" aria-hidden="true"></i>Có phòng quá hạn
                      </span>
                    </div>
                    <div class="small mt-1 fw-semibold" :class="rental.financialSummary?.netPaid > 0 ? 'text-success' : 'text-body-secondary'" style="font-size: 0.78rem;">
                      Thực thu: {{ formatPrice(rental.financialSummary?.netPaid || 0) }}
                    </div>
                  </td>

                  <!-- 7. Thao tác trên dòng Rental (Cách 1: Nút Xổ chi tiết + Nút Xem Tổng đơn & HĐ) -->
                  <td class="pe-3 pe-md-4 py-3 text-end text-nowrap" @click.stop>
                    <div class="d-inline-flex align-items-center gap-2">
                      <button
                        type="button"
                        class="btn btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                        :class="isExpanded(rental.id) ? 'btn-primary' : 'btn-outline-secondary'"
                        style="min-height: 36px;"
                        @click="toggleExpand(rental.id)"
                      >
                        <i :class="isExpanded(rental.id) ? 'fas fa-chevron-up' : 'fas fa-chevron-down'" aria-hidden="true"></i>
                        <span>{{ isExpanded(rental.id) ? 'Thu gọn' : `Xổ (${rental.detailCount})` }}</span>
                      </button>

                      <button
                        type="button"
                        class="btn btn-sm btn-outline-primary fw-semibold d-inline-flex align-items-center gap-1"
                        style="min-height: 36px;"
                        title="Xem tổng quan đơn, lễ tân phụ trách và lịch sử hóa đơn"
                        @click="openRentalSummaryModal(rental)"
                      >
                        <i class="fas fa-file-invoice-dollar" aria-hidden="true"></i>
                        <span class="d-none d-xxl-inline">Tổng đơn &amp; HĐ</span>
                        <span class="d-xxl-none">HĐ</span>
                      </button>
                    </div>
                  </td>
                </tr>

                <!-- DÒNG CON XỔ XUỐNG: DANH SÁCH RENTAL DETAIL CỦA ĐƠN NÀY -->
                <tr v-if="isExpanded(rental.id)" class="expanded-subtable-row">
                  <td colspan="7" class="p-0 border-bottom border-secondary-subtle">
                    <div class="subtable-container p-3 ps-3 ps-md-5">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                        <div class="small fw-bold text-body-emphasis">
                          <i class="fas fa-sitemap text-primary me-2" aria-hidden="true"></i>
                          Danh sách Chi tiết đơn thuê (Rental Detail) thuộc đơn <span class="text-primary">#{{ rental.id }}</span>
                          <span class="text-body-secondary fw-normal ms-1">({{ rental.detailCount }} mục)</span>
                        </div>
                        <div class="small text-body-secondary">
                          <span v-if="rental.staff" class="me-3">
                            <i class="fas fa-user-tie me-1" aria-hidden="true"></i>Lễ tân: <strong class="text-body-emphasis">{{ rental.staff.fullName }}</strong>
                          </span>
                          <span>
                            <i class="fas fa-receipt me-1" aria-hidden="true"></i>Hóa đơn đã lập: <strong class="text-body-emphasis">{{ rental.bills?.length || 0 }}</strong>
                          </span>
                        </div>
                      </div>

                      <div class="table-responsive rounded-3 border border-secondary-subtle bg-body shadow-xs">
                        <table class="table table-sm align-middle mb-0 sub-detail-table">
                          <thead class="table-secondary text-body-secondary" style="font-size: 0.73rem;">
                            <tr>
                              <th class="ps-3 py-2 text-uppercase">Mã chi tiết</th>
                              <th class="py-2 text-uppercase">Phòng &amp; Số khách</th>
                              <th class="py-2 text-uppercase">Hình thức &amp; Đơn giá</th>
                              <th class="py-2 text-uppercase">Giờ vào → Giờ ra</th>
                              <th class="py-2 text-uppercase">Dịch vụ / Sự cố kèm theo</th>
                              <th class="py-2 text-uppercase text-center">Trạng thái phòng</th>
                              <th class="py-2 text-uppercase text-end">Tạm tính mục</th>
                              <th class="pe-3 py-2 text-uppercase text-end">Chi tiết đơn</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="detail in rental.rentalDetails"
                              :key="detail.id"
                              :class="{ 'highlight-search-match': isDetailMatchedBySearch(detail) }"
                            >
                              <!-- Mã RentalDetail -->
                              <td class="ps-3 py-2 text-nowrap">
                                <div class="fw-bold text-body-emphasis">#{{ detail.id }}</div>
                                <div v-if="detail.previousDetailId" class="text-info-emphasis" style="font-size: 0.72rem;">
                                  <i class="fas fa-turn-up fa-rotate-90 me-1" aria-hidden="true"></i>
                                  Đổi từ {{ detail.previousRoomName ? `P.${detail.previousRoomName}` : `#${detail.previousDetailId}` }}
                                </div>
                              </td>

                              <!-- Phòng & Khách -->
                              <td class="py-2">
                                <div class="d-flex align-items-center gap-1 flex-wrap">
                                  <span class="badge bg-primary text-white fw-bold">P.{{ detail.roomName }}</span>
                                  <span class="small fw-semibold text-body-emphasis">{{ detail.roomTypeName }}</span>
                                </div>
                                <div class="text-body-secondary mt-1" style="font-size: 0.75rem;">
                                  <i class="fas fa-user-friends me-1" aria-hidden="true"></i>{{ detail.adultCount }} NL, {{ detail.childrenCount }} TE
                                  <span v-if="detail.guests?.length > 0">
                                    · ĐD: <strong class="text-body-emphasis">{{ getRepresentativeName(detail) }}</strong>
                                  </span>
                                </div>
                              </td>

                              <!-- Hình thức & Đơn giá -->
                              <td class="py-2 text-nowrap">
                                <span
                                  class="badge border fw-semibold"
                                  :class="detail.rentalType === 'DAILY' ? 'bg-primary-subtle text-primary border-primary-subtle' : 'bg-body-tertiary text-body-emphasis border-secondary-subtle'"
                                >
                                  {{ detail.rentalType === 'DAILY' ? 'Qua đêm / Ngày' : 'Theo giờ' }}
                                </span>
                                <div class="small text-body-secondary mt-1">
                                  {{ formatPrice(detail.unitPrice) }} / {{ detail.rentalType === 'DAILY' ? 'đêm' : 'giờ' }}
                                </div>
                              </td>

                              <!-- Giờ vào -> Giờ ra -->
                              <td class="py-2 text-nowrap small">
                                <div class="text-body-emphasis">
                                  <i class="fas fa-play text-success me-1" style="font-size: 0.65rem;" aria-hidden="true"></i>
                                  {{ formatDateTime(detail.checkinDate) }}
                                </div>
                                <div class="text-body-secondary">
                                  <i class="fas fa-stop text-danger me-1" style="font-size: 0.65rem;" aria-hidden="true"></i>
                                  {{ formatDateTime(detail.actualCheckoutDate || detail.expectedCheckoutDate) }}
                                  <span class="ms-1">({{ formatStayDurationDetail(detail) }})</span>
                                </div>
                              </td>

                              <!-- Dịch vụ & Sự cố kèm theo -->
                              <td class="py-2">
                                <div class="d-flex align-items-center flex-wrap gap-1">
                                  <span
                                    v-if="detail.guests?.length > 0"
                                    class="badge bg-body-tertiary text-body-secondary border border-secondary-subtle fw-normal"
                                  >
                                    <i class="fas fa-id-card me-1" aria-hidden="true"></i>{{ detail.guests.length }} hồ sơ khách
                                  </span>
                                  <span
                                    v-if="detail.services?.length > 0"
                                    class="badge bg-info-subtle text-info-emphasis border border-info-subtle fw-semibold"
                                  >
                                    <i class="fas fa-concierge-bell me-1" aria-hidden="true"></i>{{ detail.services.length }} dịch vụ
                                  </span>
                                  <span
                                    v-if="detail.incidents?.length > 0"
                                    class="badge bg-danger-subtle text-danger border border-danger-subtle fw-semibold"
                                  >
                                    <i class="fas fa-exclamation-triangle me-1" aria-hidden="true"></i>{{ detail.incidents.length }} sự cố
                                  </span>
                                  <span
                                    v-if="!detail.services?.length && !detail.incidents?.length && !detail.guests?.length"
                                    class="text-body-secondary fst-italic"
                                    style="font-size: 0.75rem;"
                                  >
                                    Chưa có phát sinh
                                  </span>
                                </div>
                              </td>

                              <!-- Trạng thái RentalDetail -->
                              <td class="py-2 text-center text-nowrap">
                                <span class="badge rounded-pill px-2 py-1 fw-bold" :class="getDetailStatusBadgeClass(detail)">
                                  {{ getDetailStatusText(detail) }}
                                </span>
                              </td>

                              <!-- Tổng chi phí thành phần của riêng dòng RentalDetail này -->
                              <td class="py-2 text-end text-nowrap fw-bold text-body-emphasis small">
                                {{ formatPrice(detail.costBreakdown?.detailTotal || 0) }}
                              </td>

                              <!-- Nút Xem chi tiết cho từng RentalDetail -->
                              <td class="pe-3 py-2 text-end text-nowrap">
                                <button
                                  type="button"
                                  class="btn btn-sm btn-primary fw-semibold d-inline-flex align-items-center gap-1 shadow-xs"
                                  style="min-height: 34px;"
                                  @click="openDetailModal(detail, rental)"
                                >
                                  <i class="fas fa-eye" aria-hidden="true"></i>
                                  <span>Xem chi tiết</span>
                                </button>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>

        <!-- PHÂN TRANG GỌN GÀNG -->
        <div
          v-if="!isLoading && filteredAndSortedRentals.length > 0"
          class="d-flex justify-content-between align-items-center flex-wrap gap-2 px-3 px-md-4 py-3 border-top border-secondary-subtle bg-body-tertiary"
        >
          <div class="d-flex align-items-center gap-2 small text-body-secondary">
            <span>Hiển thị</span>
            <select
              v-model.number="pageSize"
              class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto"
              aria-label="Số dòng mỗi trang"
            >
              <option :value="10">10 đơn / trang</option>
              <option :value="20">20 đơn / trang</option>
              <option :value="50">50 đơn / trang</option>
            </select>
            <span>
              ({{ paginationStartIndex + 1 }}–{{ Math.min(paginationStartIndex + pageSize, filteredAndSortedRentals.length) }}
              trong {{ filteredAndSortedRentals.length }} đơn)
            </span>
          </div>

          <div v-if="totalPages > 1" class="btn-group btn-group-sm shadow-xs" role="group" aria-label="Điều hướng phân trang">
            <button
              type="button"
              class="btn btn-outline-secondary"
              :disabled="currentPage <= 1"
              @click="currentPage--"
            >
              <i class="fas fa-chevron-left" aria-hidden="true"></i> Trước
            </button>
            <button
              v-for="page in visiblePageNumbers"
              :key="page"
              type="button"
              class="btn fw-semibold"
              :class="page === currentPage ? 'btn-primary' : 'btn-outline-secondary'"
              @click="currentPage = page"
            >
              {{ page }}
            </button>
            <button
              type="button"
              class="btn btn-outline-secondary"
              :disabled="currentPage >= totalPages"
              @click="currentPage++"
            >
              Sau <i class="fas fa-chevron-right" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- =========================================================================
         MODAL CẤP 2 (CHÍNH): XEM CHI TIẾT TỪNG RENTAL DETAIL (PHÒNG, KHÁCH, DỊCH VỤ, SỰ CỐ, TIỀN CÁC MỤC)
         ========================================================================= -->
    <div
      v-if="selectedDetail && selectedDetailParent"
      class="modal fade show"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      style="display: block; background: rgba(2, 6, 23, 0.65); backdrop-filter: blur(3px); z-index: 1060;"
      @click.self="closeDetailModal"
    >
      <div class="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable px-2">
        <div class="modal-content border-0 shadow-lg rounded-4 bg-body">
          <!-- Header Navy -->
          <div class="modal-header modal-navy-header text-white border-0 py-3 px-4">
            <div>
              <div class="d-flex align-items-center flex-wrap gap-2">
                <h5 class="modal-title fw-bold mb-0">
                  <i class="fas fa-door-open text-warning me-2" aria-hidden="true"></i>
                  Chi tiết đơn #{{ selectedDetail.id }} — Phòng {{ selectedDetail.roomName }}
                </h5>
                <span class="badge rounded-pill px-3 py-1 fw-bold" :class="getDetailStatusBadgeClass(selectedDetail)">
                  {{ getDetailStatusText(selectedDetail) }}
                </span>
              </div>
              <small class="text-white-50 d-block mt-1">
                Thuộc đơn tổng <strong class="text-white">#{{ selectedDetailParent.id }}</strong>
                ({{ selectedDetailParent.isBooking ? 'Đặt trước Online' : 'Thuê trực tiếp tại quầy' }})
                · Chủ đơn: <strong class="text-white">{{ selectedDetailParent.customer?.fullName }}</strong>
              </small>
            </div>
            <button type="button" class="btn-close btn-close-white" aria-label="Đóng" @click="closeDetailModal"></button>
          </div>

          <!-- Body Modal RentalDetail -->
          <div class="modal-body p-3 p-md-4" style="max-height: 76vh; overflow-y: auto;">
            <!-- 1. THÔNG TIN LƯU TRÚ CỦA CHI TIẾT PHÒNG -->
            <div class="p-3 rounded-4 border border-secondary-subtle bg-body-tertiary mb-4">
              <h6 class="fw-bold text-body-emphasis mb-3">
                <i class="fas fa-info-circle text-primary me-2" aria-hidden="true"></i>1. Thông số lưu trú tại Phòng {{ selectedDetail.roomName }}
              </h6>
              <div class="row g-3 small">
                <div class="col-sm-6 col-lg-3">
                  <div class="text-body-secondary">Phòng &amp; Hạng phòng</div>
                  <div class="fw-bold text-body-emphasis fs-6">
                    P.{{ selectedDetail.roomName }} · {{ selectedDetail.roomTypeName }}
                  </div>
                  <div v-if="selectedDetail.roomLocation" class="text-body-secondary">{{ selectedDetail.roomLocation }}</div>
                </div>

                <div class="col-sm-6 col-lg-3">
                  <div class="text-body-secondary">Hình thức &amp; Đơn giá áp dụng</div>
                  <div class="fw-bold text-primary">
                    {{ selectedDetail.rentalType === 'DAILY' ? 'Thuê qua đêm / Theo ngày' : 'Thuê theo giờ' }}
                  </div>
                  <div class="fw-semibold text-success">
                    {{ formatPrice(selectedDetail.unitPrice) }} / {{ selectedDetail.rentalType === 'DAILY' ? 'đêm' : 'giờ' }}
                  </div>
                </div>

                <div class="col-sm-6 col-lg-3">
                  <div class="text-body-secondary">Thời gian vào → Thời gian ra</div>
                  <div class="fw-semibold text-body-emphasis">
                    Vào: {{ formatDateTime(selectedDetail.checkinDate) }}
                  </div>
                  <div class="fw-semibold" :class="selectedDetail.actualCheckoutDate ? 'text-success' : 'text-body-secondary'">
                    Ra {{ selectedDetail.actualCheckoutDate ? '(Thực tế)' : '(Dự kiến)' }}:
                    {{ formatDateTime(selectedDetail.actualCheckoutDate || selectedDetail.expectedCheckoutDate) }}
                  </div>
                </div>

                <div class="col-sm-6 col-lg-3">
                  <div class="text-body-secondary">Thời lượng &amp; Số lượng khách</div>
                  <div class="fw-bold text-body-emphasis">
                    {{ formatStayDurationDetail(selectedDetail) }}
                  </div>
                  <div class="text-body-secondary">
                    {{ selectedDetail.adultCount }} người lớn · {{ selectedDetail.childrenCount }} trẻ em
                  </div>
                </div>
              </div>

              <!-- Cảnh báo / Ghi chú chuyển phòng hoặc ghi chú riêng -->
              <div
                v-if="selectedDetail.previousDetailId || selectedDetail.note"
                class="mt-3 pt-2 border-top border-secondary-subtle d-flex flex-column gap-1 small"
              >
                <div v-if="selectedDetail.previousDetailId" class="text-info-emphasis fw-semibold">
                  <i class="fas fa-right-left me-1" aria-hidden="true"></i>
                  Lịch sử đổi phòng: Được chuyển sang từ
                  {{ selectedDetail.previousRoomName ? `Phòng ${selectedDetail.previousRoomName}` : '' }}
                  (Mã chi tiết cũ: #{{ selectedDetail.previousDetailId }}).
                </div>
                <div v-if="selectedDetail.note" class="text-warning-emphasis">
                  <i class="fas fa-sticky-note me-1" aria-hidden="true"></i>
                  <strong>Ghi chú chi tiết phòng:</strong> {{ selectedDetail.note }}
                </div>
              </div>
            </div>

            <!-- 2. DANH SÁCH KHÁCH LƯU TRÚ TRONG PHÒNG -->
            <div class="mb-4">
              <h6 class="fw-bold text-body-emphasis mb-2">
                <i class="fas fa-users text-info me-2" aria-hidden="true"></i>
                2. Khách lưu trú đăng ký tại phòng ({{ selectedDetail.guests?.length || 0 }})
              </h6>
              <div class="table-responsive rounded-3 border border-secondary-subtle">
                <table class="table table-sm align-middle mb-0 small">
                  <thead class="table-secondary text-body-secondary">
                    <tr>
                      <th class="px-3 py-2">Họ và tên khách</th>
                      <th class="py-2">Phân loại</th>
                      <th class="py-2">CCCD / Hộ chiếu</th>
                      <th class="px-3 py-2">Số điện thoại</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="!selectedDetail.guests?.length">
                      <td colspan="4" class="text-center text-body-secondary py-3 fst-italic">
                        Chưa ghi nhận danh sách khách nhận phòng chi tiết cho phòng này.
                      </td>
                    </tr>
                    <tr v-else v-for="(g, idx) in selectedDetail.guests" :key="g.id || idx">
                      <td class="px-3 py-2 fw-semibold text-body-emphasis">
                        {{ g.fullName }}
                        <span
                          v-if="g.isRepresentative || idx === 0"
                          class="badge bg-success-subtle text-success border border-success-subtle ms-1"
                        >
                          Đại diện phòng
                        </span>
                      </td>
                      <td class="py-2">{{ g.isAdult ? 'Người lớn' : 'Trẻ em' }}</td>
                      <td class="py-2">{{ g.pid || 'Chưa cập nhật' }}</td>
                      <td class="px-3 py-2">{{ g.phoneNumber || '-' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- 3. DỊCH VỤ PHỤ TRỢ KÈM THEO CỦA PHÒNG -->
            <div class="mb-4">
              <h6 class="fw-bold text-body-emphasis mb-2">
                <i class="fas fa-concierge-bell text-success me-2" aria-hidden="true"></i>
                3. Dịch vụ kèm theo đã sử dụng ({{ selectedDetail.services?.length || 0 }})
              </h6>
              <div class="table-responsive rounded-3 border border-secondary-subtle">
                <table class="table table-sm align-middle mb-0 small">
                  <thead class="table-secondary text-body-secondary">
                    <tr>
                      <th class="px-3 py-2">Thời gian gọi</th>
                      <th class="py-2">Tên dịch vụ</th>
                      <th class="py-2 text-center">Số lượng</th>
                      <th class="py-2 text-end">Đơn giá</th>
                      <th class="px-3 py-2 text-end">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="!selectedDetail.services?.length">
                      <td colspan="5" class="text-center text-body-secondary py-3 fst-italic">
                        Phòng này không phát sinh dịch vụ kèm theo.
                      </td>
                    </tr>
                    <tr v-else v-for="svc in selectedDetail.services" :key="svc.id">
                      <td class="px-3 py-2 text-body-secondary text-nowrap">{{ formatDateTime(svc.time) }}</td>
                      <td class="py-2 fw-semibold text-body-emphasis">{{ svc.serviceName }}</td>
                      <td class="py-2 text-center fw-bold">
                        {{ svc.count }} <span v-if="svc.unit" class="fw-normal text-body-secondary">{{ svc.unit }}</span>
                      </td>
                      <td class="py-2 text-end text-nowrap">{{ formatPrice(svc.unitPrice) }}</td>
                      <td class="px-3 py-2 text-end fw-bold text-body-emphasis text-nowrap">{{ formatPrice(svc.totalPrice) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- 4. SỰ CỐ PHÁT SINH TẠI PHÒNG -->
            <div class="mb-4">
              <h6 class="fw-bold text-body-emphasis mb-2">
                <i class="fas fa-exclamation-triangle text-danger me-2" aria-hidden="true"></i>
                4. Sự cố phát sinh tại phòng ({{ selectedDetail.incidents?.length || 0 }})
              </h6>
              <div class="table-responsive rounded-3 border border-secondary-subtle">
                <table class="table table-sm align-middle mb-0 small">
                  <thead class="table-secondary text-body-secondary">
                    <tr>
                      <th class="px-3 py-2">Thời gian</th>
                      <th class="py-2">Sự cố &amp; Hướng xử lý</th>
                      <th class="py-2 text-center">Trách nhiệm</th>
                      <th class="py-2 text-center">Trạng thái</th>
                      <th class="px-3 py-2 text-end">Phạt / Đền bù</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="!selectedDetail.incidents?.length">
                      <td colspan="5" class="text-center text-body-secondary py-3 fst-italic">
                        Phòng này không ghi nhận sự cố nào.
                      </td>
                    </tr>
                    <tr v-else v-for="ic in selectedDetail.incidents" :key="ic.id">
                      <td class="px-3 py-2 text-body-secondary text-nowrap">
                        <div>{{ formatDateTime(ic.occurTime) }}</div>
                        <div class="text-body-secondary" style="font-size: 0.72rem;">Bởi: {{ ic.createdByName }}</div>
                      </td>
                      <td class="py-2">
                        <div class="fw-bold text-body-emphasis">#{{ ic.id }} · {{ ic.name }}</div>
                        <div v-if="ic.description" class="text-body-secondary">{{ ic.description }}</div>
                        <div v-if="ic.handle" class="text-primary mt-1">
                          <i class="fas fa-wrench me-1" aria-hidden="true"></i>Xử lý: {{ ic.handle }}
                        </div>
                      </td>
                      <td class="py-2 text-center text-nowrap">
                        <span class="badge rounded-pill" :class="getResponsibleBadgeClass(ic.responsible)">
                          {{ getResponsibleText(ic.responsible) }}
                        </span>
                      </td>
                      <td class="py-2 text-center text-nowrap">
                        <span class="badge rounded-pill" :class="getIncidentStatusBadgeClass(ic.status)">
                          {{ ic.statusLabel || ic.status }}
                        </span>
                      </td>
                      <td class="px-3 py-2 text-end fw-bold text-nowrap">
                        <span v-if="ic.money > 0 && ic.responsible === 'CUSTOMER'" class="text-danger">
                          +{{ formatPrice(ic.money) }} (Phạt)
                        </span>
                        <span v-else-if="ic.money > 0 && ic.responsible === 'HOTEL'" class="text-success">
                          -{{ formatPrice(ic.money) }} (Đền bù)
                        </span>
                        <span v-else class="text-body-secondary">0 đ</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- 5. BẢNG KÊ CHI TIẾT TIỀN CÁC MỤC CỦA RIÊNG PHÒNG NÀY -->
            <div class="p-3 p-md-4 rounded-4 border border-primary-subtle cost-summary-panel">
              <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <h6 class="fw-bold text-body-emphasis mb-0">
                  <i class="fas fa-calculator text-primary me-2" aria-hidden="true"></i>
                  5. Bảng kê tiền các hạng mục của Chi tiết đơn #{{ selectedDetail.id }}
                </h6>
                <span class="badge rounded-pill bg-primary-subtle text-primary fw-semibold">
                  {{ selectedDetail.status === 'CHECKED_OUT' ? 'Đã trả phòng (Chốt theo giờ ra)' : 'Tạm tính theo trạng thái hiện tại' }}
                </span>
              </div>

              <div class="row g-2 small">
                <div class="col-12 d-flex justify-content-between py-1 border-bottom border-secondary-subtle">
                  <span class="text-body-secondary">Tiền phòng cơ bản (P.{{ selectedDetail.roomName }})</span>
                  <strong class="text-body-emphasis">{{ formatPrice(selectedDetail.costBreakdown?.roomBaseAmount || 0) }}</strong>
                </div>

                <div
                  v-if="(selectedDetail.costBreakdown?.earlyCheckinSurcharge || 0) > 0"
                  class="col-12 d-flex justify-content-between py-1 border-bottom border-secondary-subtle"
                >
                  <span class="text-body-secondary">Phụ thu nhận phòng sớm</span>
                  <strong class="text-warning-emphasis">+{{ formatPrice(selectedDetail.costBreakdown.earlyCheckinSurcharge) }}</strong>
                </div>

                <div
                  v-if="(selectedDetail.costBreakdown?.lateCheckoutSurcharge || 0) > 0"
                  class="col-12 d-flex justify-content-between py-1 border-bottom border-secondary-subtle"
                >
                  <span class="text-body-secondary">Phụ thu trả phòng muộn</span>
                  <strong class="text-warning-emphasis">+{{ formatPrice(selectedDetail.costBreakdown.lateCheckoutSurcharge) }}</strong>
                </div>

                <div class="col-12 d-flex justify-content-between py-1 border-bottom border-secondary-subtle">
                  <span class="text-body-secondary">Tổng tiền dịch vụ kèm theo ({{ selectedDetail.services?.length || 0 }} lượt)</span>
                  <strong class="text-body-emphasis">+{{ formatPrice(selectedDetail.costBreakdown?.serviceTotal || 0) }}</strong>
                </div>

                <div
                  v-if="(selectedDetail.costBreakdown?.incidentPenalty || 0) > 0"
                  class="col-12 d-flex justify-content-between py-1 border-bottom border-secondary-subtle"
                >
                  <span class="text-body-secondary">Phụ thu phạt sự cố (đã giải quyết - khách chịu)</span>
                  <strong class="text-danger">+{{ formatPrice(selectedDetail.costBreakdown.incidentPenalty) }}</strong>
                </div>

                <div
                  v-if="(selectedDetail.costBreakdown?.incidentCompensation || 0) > 0"
                  class="col-12 d-flex justify-content-between py-1 border-bottom border-secondary-subtle"
                >
                  <span class="text-body-secondary">Khấu trừ đền bù sự cố (đã giải quyết - khách sạn chịu)</span>
                  <strong class="text-success">-{{ formatPrice(selectedDetail.costBreakdown.incidentCompensation) }}</strong>
                </div>

                <div
                  v-if="(selectedDetail.costBreakdown?.pendingIncidentMoney || 0) > 0"
                  class="col-12 d-flex justify-content-between py-1 border-bottom border-secondary-subtle text-warning-emphasis"
                >
                  <span><i class="fas fa-clock me-1" aria-hidden="true"></i>Sự cố đang chờ xử lý (chưa cộng vào quyết toán)</span>
                  <strong>{{ formatPrice(selectedDetail.costBreakdown.pendingIncidentMoney) }}</strong>
                </div>

                <div class="col-12 d-flex justify-content-between align-items-center pt-2 mt-1">
                  <span class="fw-bold text-body-emphasis fs-6">Tổng cộng chi phí mục phòng #{{ selectedDetail.id }}</span>
                  <span class="fw-bold text-danger fs-5">{{ formatPrice(selectedDetail.costBreakdown?.detailTotal || 0) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer Modal RentalDetail: Chuyển nhanh sang Hóa đơn Đơn tổng nếu cần -->
          <div class="modal-footer border-top border-secondary-subtle bg-body-tertiary d-flex justify-content-between flex-wrap gap-2">
            <button
              type="button"
              class="btn btn-outline-primary fw-semibold"
              @click="switchFromDetailToRentalModal"
            >
              <i class="fas fa-file-invoice-dollar me-1" aria-hidden="true"></i>
              Xem Hóa đơn &amp; Thanh toán của Đơn tổng #{{ selectedDetailParent.id }}
            </button>

            <button type="button" class="btn btn-secondary fw-semibold px-4" @click="closeDetailModal">
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- =========================================================================
         MODAL CẤP 1: XEM TỔNG QUAN ĐƠN RENTAL & LỊCH SỬ HÓA ĐƠN / THANH TOÁN
         ========================================================================= -->
    <div
      v-if="selectedRentalSummary"
      class="modal fade show"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      style="display: block; background: rgba(2, 6, 23, 0.65); backdrop-filter: blur(3px); z-index: 1060;"
      @click.self="closeRentalSummaryModal"
    >
      <div class="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable px-2">
        <div class="modal-content border-0 shadow-lg rounded-4 bg-body">
          <!-- Header Navy -->
          <div class="modal-header modal-navy-header text-white border-0 py-3 px-4">
            <div>
              <div class="d-flex align-items-center flex-wrap gap-2">
                <h5 class="modal-title fw-bold mb-0">
                  <i class="fas fa-file-invoice-dollar text-warning me-2" aria-hidden="true"></i>
                  Hồ sơ Đơn tổng &amp; Hóa đơn #{{ selectedRentalSummary.id }}
                </h5>
                <span class="badge rounded-pill px-3 py-1 fw-bold" :class="getRentalStatusBadgeClass(selectedRentalSummary.status)">
                  {{ getRentalStatusText(selectedRentalSummary.status) }}
                </span>
              </div>
              <small class="text-white-50 d-block mt-1">
                Ngày tạo: {{ formatDateTime(selectedRentalSummary.rentDate) }}
                · Nguồn: <strong class="text-white">{{ selectedRentalSummary.isBooking ? 'Đặt trước Online' : 'Thuê trực tiếp tại quầy' }}</strong>
                · Quy mô: <strong class="text-white">{{ selectedRentalSummary.detailCount }} chi tiết phòng</strong>
              </small>
            </div>
            <button type="button" class="btn-close btn-close-white" aria-label="Đóng" @click="closeRentalSummaryModal"></button>
          </div>

          <div class="modal-body p-3 p-md-4" style="max-height: 76vh; overflow-y: auto;">
            <!-- 1. THÔNG TIN KHÁCH ĐẶT & LỄ TÂN PHỤ TRÁCH -->
            <div class="row g-3 mb-4">
              <div class="col-md-6">
                <div class="p-3 rounded-4 border border-secondary-subtle bg-body-tertiary h-100">
                  <h6 class="fw-bold text-body-emphasis mb-2">
                    <i class="fas fa-user-check text-primary me-2" aria-hidden="true"></i>Chủ đơn / Khách hàng
                  </h6>
                  <div class="small">
                    <div class="fw-bold text-body-emphasis fs-6">{{ selectedRentalSummary.customer?.fullName }}</div>
                    <div class="text-body-secondary mt-1">
                      Mã KH: <strong>{{ selectedRentalSummary.customer?.id || '-' }}</strong>
                      <span v-if="selectedRentalSummary.customer?.pid"> · CCCD: <strong>{{ selectedRentalSummary.customer.pid }}</strong></span>
                    </div>
                    <div class="text-body-secondary mt-1">
                      SĐT: {{ selectedRentalSummary.customer?.phoneNumber || 'N/A' }}
                      <span v-if="selectedRentalSummary.customer?.email"> · {{ selectedRentalSummary.customer.email }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="col-md-6">
                <div class="p-3 rounded-4 border border-secondary-subtle bg-body-tertiary h-100">
                  <h6 class="fw-bold text-body-emphasis mb-2">
                    <i class="fas fa-user-tie text-success me-2" aria-hidden="true"></i>Nhân sự phụ trách &amp; Ghi chú đơn
                  </h6>
                  <div class="small">
                    <template v-if="selectedRentalSummary.staff">
                      <div class="fw-bold text-body-emphasis fs-6">{{ selectedRentalSummary.staff.fullName }}</div>
                      <div class="text-body-secondary mt-1">
                        Mã NV: <strong>{{ selectedRentalSummary.staff.id }}</strong>
                        <span v-if="selectedRentalSummary.staff.phoneNumber"> · SĐT: {{ selectedRentalSummary.staff.phoneNumber }}</span>
                      </div>
                    </template>
                    <div v-else class="text-body-secondary fst-italic">
                      Chưa gán nhân viên lễ tân xử lý (Đơn đặt online tự động).
                    </div>

                    <div v-if="selectedRentalSummary.note" class="mt-2 pt-2 border-top border-secondary-subtle text-warning-emphasis">
                      <i class="fas fa-comment-dots me-1" aria-hidden="true"></i>
                      <strong>Ghi chú đơn:</strong> {{ selectedRentalSummary.note }}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. TÓM TẮT CÁC MỤC CHI TIẾT PHÒNG TRONG ĐƠN -->
            <div class="mb-4">
              <h6 class="fw-bold text-body-emphasis mb-2">
                <i class="fas fa-layer-group text-primary me-2" aria-hidden="true"></i>
                1. Các mục Chi tiết phòng thuộc đơn #{{ selectedRentalSummary.id }} ({{ selectedRentalSummary.detailCount }})
              </h6>
              <div class="table-responsive rounded-3 border border-secondary-subtle">
                <table class="table table-sm align-middle mb-0 small">
                  <thead class="table-secondary text-body-secondary">
                    <tr>
                      <th class="px-3 py-2">Mã CT</th>
                      <th class="py-2">Phòng</th>
                      <th class="py-2">Giờ vào → Giờ ra</th>
                      <th class="py-2 text-center">Trạng thái</th>
                      <th class="py-2 text-end">Chi phí mục</th>
                      <th class="px-3 py-2 text-end">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="d in selectedRentalSummary.rentalDetails" :key="d.id">
                      <td class="px-3 py-2 fw-bold text-body-emphasis">#{{ d.id }}</td>
                      <td class="py-2">
                        <span class="badge bg-primary me-1">P.{{ d.roomName }}</span>
                        <span class="text-body-secondary">{{ d.roomTypeName }}</span>
                      </td>
                      <td class="py-2 text-nowrap">
                        {{ formatDateTime(d.checkinDate) }} → {{ formatDateTime(d.actualCheckoutDate || d.expectedCheckoutDate) }}
                      </td>
                      <td class="py-2 text-center">
                        <span class="badge rounded-pill" :class="getDetailStatusBadgeClass(d)">
                          {{ getDetailStatusText(d) }}
                        </span>
                      </td>
                      <td class="py-2 text-end fw-bold">{{ formatPrice(d.costBreakdown?.detailTotal || 0) }}</td>
                      <td class="px-3 py-2 text-end">
                        <button
                          type="button"
                          class="btn btn-sm btn-outline-primary py-0 px-2 fw-semibold"
                          @click="switchFromRentalToDetailModal(d, selectedRentalSummary)"
                        >
                          Xem sâu phòng →
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- 3. LỊCH SỬ HÓA ĐƠN (BILL) & GIAO DỊCH THANH TOÁN (PAYMENT) CỦA ĐƠN TỔNG -->
            <div class="mb-4">
              <h6 class="fw-bold text-body-emphasis mb-2">
                <i class="fas fa-receipt text-success me-2" aria-hidden="true"></i>
                2. Lịch sử Hóa đơn &amp; Thanh toán của đơn ({{ selectedRentalSummary.bills?.length || 0 }})
              </h6>
              <div class="table-responsive rounded-3 border border-secondary-subtle">
                <table class="table table-sm align-middle mb-0 small">
                  <thead class="table-secondary text-body-secondary">
                    <tr>
                      <th class="px-3 py-2">Mã HĐ</th>
                      <th class="py-2">Thời gian lập</th>
                      <th class="py-2">Loại phiếu</th>
                      <th class="py-2">Phương thức &amp; Mã GD</th>
                      <th class="py-2">Ghi chú</th>
                      <th class="px-3 py-2 text-end">Số tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="!selectedRentalSummary.bills?.length">
                      <td colspan="6" class="text-center text-body-secondary py-3 fst-italic">
                        Đơn thuê này hiện chưa phát sinh phiếu thu / hóa đơn nào.
                      </td>
                    </tr>
                    <tr v-else v-for="bill in selectedRentalSummary.bills" :key="bill.id">
                      <td class="px-3 py-2 fw-bold text-body-emphasis text-nowrap">#{{ bill.id }}</td>
                      <td class="py-2 text-body-secondary text-nowrap">{{ formatDateTime(bill.createDate) }}</td>
                      <td class="py-2 text-nowrap">
                        <span class="badge rounded-pill" :class="getBillBadgeClass(bill.type)">
                          {{ getBillTypeText(bill.type) }}
                        </span>
                      </td>
                      <td class="py-2">
                        <template v-if="bill.payment">
                          <span
                            class="badge me-1"
                            :class="bill.payment.method === 'BANK' ? 'bg-primary-subtle text-primary border border-primary-subtle' : 'bg-success-subtle text-success border border-success-subtle'"
                          >
                            {{ bill.payment.method === 'BANK' ? 'Chuyển khoản / VNPay' : 'Tiền mặt' }}
                          </span>
                          <span v-if="bill.payment.transaction" class="text-body-secondary text-nowrap">
                            ({{ bill.payment.transaction }})
                          </span>
                        </template>
                        <span v-else class="text-body-secondary fst-italic">Không ghi nhận GD lẻ</span>
                      </td>
                      <td class="py-2 text-body-secondary">{{ bill.note || '-' }}</td>
                      <td class="px-3 py-2 text-end fw-bold text-nowrap" :class="bill.type === 'REFUND' ? 'text-danger' : 'text-success'">
                        {{ bill.type === 'REFUND' ? '-' : '+' }}{{ formatPrice(bill.totalAmount) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- 4. ĐỐI SOÁT TÀI CHÍNH TOÀN ĐƠN -->
            <div class="p-3 p-md-4 rounded-4 border border-primary-subtle cost-summary-panel">
              <h6 class="fw-bold text-body-emphasis mb-3">
                <i class="fas fa-scale-balanced text-primary me-2" aria-hidden="true"></i>
                3. Đối soát tài chính toàn đơn #{{ selectedRentalSummary.id }}
              </h6>
              <div class="row g-4 small">
                <div class="col-md-6">
                  <div class="fw-bold text-body-emphasis mb-2 text-uppercase" style="font-size: 0.74rem;">Chi phí phát sinh</div>
                  <div class="d-flex justify-content-between py-1 border-bottom border-secondary-subtle">
                    <span class="text-body-secondary">Tổng tiền phòng (đã gồm phụ thu nếu có)</span>
                    <strong class="text-body-emphasis">{{ formatPrice(selectedRentalSummary.financialSummary?.roomAmount || 0) }}</strong>
                  </div>
                  <div class="d-flex justify-content-between py-1 border-bottom border-secondary-subtle">
                    <span class="text-body-secondary">Tổng tiền dịch vụ các phòng</span>
                    <strong class="text-body-emphasis">+{{ formatPrice(selectedRentalSummary.financialSummary?.serviceAmount || 0) }}</strong>
                  </div>
                  <div class="d-flex justify-content-between py-1 border-bottom border-secondary-subtle">
                    <span class="text-body-secondary">Phạt sự cố / Trừ đền bù</span>
                    <strong class="text-body-emphasis">
                      +{{ formatPrice(selectedRentalSummary.financialSummary?.incidentPenalty || 0) }}
                      / -{{ formatPrice(selectedRentalSummary.financialSummary?.incidentCompensation || 0) }}
                    </strong>
                  </div>
                  <div class="d-flex justify-content-between pt-2">
                    <span class="fw-bold text-body-emphasis">Tổng giá trị đơn</span>
                    <strong class="text-primary fs-6">{{ formatPrice(selectedRentalSummary.financialSummary?.estimatedGrandTotal || 0) }}</strong>
                  </div>
                </div>

                <div class="col-md-6">
                  <div class="fw-bold text-body-emphasis mb-2 text-uppercase" style="font-size: 0.74rem;">Thực thu theo hóa đơn</div>
                  <div class="d-flex justify-content-between py-1 border-bottom border-secondary-subtle">
                    <span class="text-body-secondary">Đã thu đặt cọc (DEPOSIT)</span>
                    <strong class="text-success">+{{ formatPrice(selectedRentalSummary.financialSummary?.depositPaid || 0) }}</strong>
                  </div>
                  <div class="d-flex justify-content-between py-1 border-bottom border-secondary-subtle">
                    <span class="text-body-secondary">Đã thu tất toán (FINAL)</span>
                    <strong class="text-success">+{{ formatPrice(selectedRentalSummary.financialSummary?.finalPaid || 0) }}</strong>
                  </div>
                  <div class="d-flex justify-content-between py-1 border-bottom border-secondary-subtle">
                    <span class="text-body-secondary">Đã chi hoàn tiền (REFUND)</span>
                    <strong class="text-danger">-{{ formatPrice(selectedRentalSummary.financialSummary?.refundPaid || 0) }}</strong>
                  </div>
                  <div class="d-flex justify-content-between pt-2">
                    <span class="fw-bold text-body-emphasis">Thực thu ròng của đơn</span>
                    <strong class="text-success fs-5">{{ formatPrice(selectedRentalSummary.financialSummary?.netPaid || 0) }}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer border-top border-secondary-subtle bg-body-tertiary">
            <button type="button" class="btn btn-secondary fw-semibold px-4" @click="closeRentalSummaryModal">
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import * as XLSX from 'xlsx'
import api from '../../../utils/axios'
import { formatPrice, formatDateTime, formatStayDurationDetail } from '../../../utils/formatters'

const rentals = ref([])
const isLoading = ref(true)
const errorMessage = ref('')

// Bộ lọc, tìm kiếm & sắp xếp
const searchQuery = ref('')
const filterStatus = ref('ALL')
const filterSource = ref('ALL')
const filterRentalType = ref('ALL')
const datePreset = ref('ALL')
const customFromDate = ref('')
const customToDate = ref('')
const sortOption = ref('RENT_DATE_DESC')

// Phân trang & Quản lý trạng thái xổ dòng (Expandable Rows)
const currentPage = ref(1)
const pageSize = ref(10)
const expandedIds = ref(new Set())

// Trạng thái 2 Modal (Cách 1: Tách riêng Modal RentalDetail & Modal Tổng đơn Rental)
const selectedDetail = ref(null)
const selectedDetailParent = ref(null)
const selectedRentalSummary = ref(null)

const fetchRentals = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const res = await api.get('/api/manager/operation/rentals')
    rentals.value = Array.isArray(res.data?.rentals) ? res.data.rentals : []
  } catch (err) {
    errorMessage.value = err.response?.data?.error || 'Không thể tải danh sách đơn đặt & lưu trú. Vui lòng thử lại.'
  } finally {
    isLoading.value = false
  }
}

// Kiểm tra khớp từ khóa tìm kiếm (hỗ trợ cả cấp cha Rental lẫn cấp con RentalDetail)
const matchesSearch = (rental, rawKeyword) => {
  if (!rawKeyword) return true
  const kw = rawKeyword.toLowerCase().replace(/^#/, '')

  const topFields = [
    rental.id,
    rental.note,
    rental.customer?.id,
    rental.customer?.fullName,
    rental.customer?.phoneNumber,
    rental.customer?.pid,
    rental.customer?.email,
    rental.staff?.fullName
  ]
  if (topFields.some(val => val && String(val).toLowerCase().includes(kw))) {
    return true
  }

  return (rental.rentalDetails || []).some(d => {
    const detailFields = [d.id, d.roomName, d.roomTypeName, d.note, d.previousDetailId]
    if (detailFields.some(val => val && String(val).toLowerCase().includes(kw))) return true
    return (d.guests || []).some(g =>
      (g.fullName && g.fullName.toLowerCase().includes(kw)) ||
      (g.pid && String(g.pid).toLowerCase().includes(kw)) ||
      (g.phoneNumber && String(g.phoneNumber).toLowerCase().includes(kw))
    )
  })
}

const isDetailMatchedBySearch = (detail) => {
  const kw = searchQuery.value.trim().toLowerCase().replace(/^#/, '')
  if (!kw) return false
  if (detail.id && String(detail.id).toLowerCase().includes(kw)) return true
  if (detail.roomName && String(detail.roomName).toLowerCase().includes(kw)) return true
  return (detail.guests || []).some(g =>
    (g.fullName && g.fullName.toLowerCase().includes(kw)) ||
    (g.pid && String(g.pid).toLowerCase().includes(kw))
  )
}

// Kiểm tra lọc theo khoảng thời gian (ưu tiên ngày nhận phòng hoặc ngày tạo đơn)
const matchesDateFilter = (rental) => {
  if (datePreset.value === 'ALL') return true

  const targetDateStr = rental.earliestCheckin || rental.rentDate
  if (!targetDateStr) return false
  const targetDate = new Date(targetDateStr)
  if (Number.isNaN(targetDate.getTime())) return false

  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0)
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999)

  if (datePreset.value === 'TODAY') {
    return targetDate >= todayStart && targetDate <= todayEnd
  }
  if (datePreset.value === 'LAST_7_DAYS') {
    const sevenDaysAgo = new Date(todayStart)
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
    const refDate = rental.rentDate ? new Date(rental.rentDate) : targetDate
    return refDate >= sevenDaysAgo
  }
  if (datePreset.value === 'THIS_MONTH') {
    return targetDate.getFullYear() === now.getFullYear() && targetDate.getMonth() === now.getMonth()
  }
  if (datePreset.value === 'CUSTOM') {
    if (customFromDate.value) {
      const from = new Date(`${customFromDate.value}T00:00:00`)
      if (targetDate < from) return false
    }
    if (customToDate.value) {
      const to = new Date(`${customToDate.value}T23:59:59`)
      if (targetDate > to) return false
    }
    return true
  }
  return true
}

// Tập đơn đã lọc theo Từ khóa + Nguồn + Hình thức + Ngày (chưa lọc theo Tab trạng thái để tính badge số lượng từng Tab)
const baseFilteredRentals = computed(() => {
  const kw = searchQuery.value.trim()
  return rentals.value.filter(r => {
    if (!matchesSearch(r, kw)) return false

    if (filterSource.value === 'ONLINE' && !r.isBooking) return false
    if (filterSource.value === 'WALKIN' && r.isBooking) return false

    if (filterRentalType.value !== 'ALL') {
      const hasType = (r.rentalDetails || []).some(d => d.rentalType === filterRentalType.value)
      if (!hasType) return false
    }

    if (!matchesDateFilter(r)) return false
    return true
  })
})

const statusTabCounts = computed(() => {
  const counts = { ALL: 0, PENDING: 0, CONFIRMED: 0, COMPLETED: 0, CANCELLED: 0, OVERDUE: 0 }
  for (const r of baseFilteredRentals.value) {
    counts.ALL++
    if (counts[r.status] !== undefined) counts[r.status]++
    if (r.hasOverdueDetail && r.status === 'CONFIRMED') counts.OVERDUE++
  }
  return counts
})

// Danh sách sau khi áp dụng đầy đủ cả Tab trạng thái + Sắp xếp
const filteredAndSortedRentals = computed(() => {
  const list = baseFilteredRentals.value.filter(r => {
    if (filterStatus.value === 'ALL') return true
    if (filterStatus.value === 'OVERDUE') return r.hasOverdueDetail && r.status === 'CONFIRMED'
    return r.status === filterStatus.value
  })

  return [...list].sort((a, b) => {
    if (sortOption.value === 'RENT_DATE_DESC') {
      return new Date(b.rentDate || 0) - new Date(a.rentDate || 0)
    }
    if (sortOption.value === 'RENT_DATE_ASC') {
      return new Date(a.rentDate || 0) - new Date(b.rentDate || 0)
    }
    if (sortOption.value === 'CHECKIN_ASC') {
      return new Date(a.earliestCheckin || '9999-12-31') - new Date(b.earliestCheckin || '9999-12-31')
    }
    if (sortOption.value === 'CHECKIN_DESC') {
      return new Date(b.earliestCheckin || 0) - new Date(a.earliestCheckin || 0)
    }
    if (sortOption.value === 'DETAILS_DESC') {
      return (b.detailCount || 0) - (a.detailCount || 0)
    }
    if (sortOption.value === 'AMOUNT_DESC') {
      const valA = Math.max(a.financialSummary?.netPaid || 0, a.financialSummary?.estimatedGrandTotal || 0)
      const valB = Math.max(b.financialSummary?.netPaid || 0, b.financialSummary?.estimatedGrandTotal || 0)
      return valB - valA
    }
    return 0
  })
})

// Thống kê KPI động theo tập dữ liệu đang lọc
const statsForCurrentScope = computed(() => {
  const scope = filteredAndSortedRentals.value
  let online = 0
  let walkIn = 0
  let pending = 0
  let confirmed = 0
  let completed = 0
  let cancelled = 0
  let overdueRooms = 0
  let totalDetails = 0
  let netRevenue = 0

  for (const r of scope) {
    if (r.isBooking) online++
    else walkIn++

    if (r.status === 'PENDING') pending++
    else if (r.status === 'CONFIRMED') confirmed++
    else if (r.status === 'COMPLETED') completed++
    else if (r.status === 'CANCELLED') cancelled++

    totalDetails += r.detailCount || 0
    netRevenue += r.financialSummary?.netPaid || 0

    for (const d of (r.rentalDetails || [])) {
      if (d.isOverdueNow && r.status === 'CONFIRMED') overdueRooms++
    }
  }

  const total = scope.length
  const cancelRate = total > 0 ? ((cancelled * 100) / total).toFixed(1) : '0.0'

  return {
    total,
    online,
    walkIn,
    pending,
    confirmed,
    completed,
    cancelled,
    overdueRooms,
    totalDetails,
    netRevenue,
    cancelRate
  }
})

// Phân trang
const totalPages = computed(() => Math.max(1, Math.ceil(filteredAndSortedRentals.value.length / pageSize.value)))
const paginationStartIndex = computed(() => (currentPage.value - 1) * pageSize.value)
const paginatedRentals = computed(() =>
  filteredAndSortedRentals.value.slice(paginationStartIndex.value, paginationStartIndex.value + pageSize.value)
)

const visiblePageNumbers = computed(() => {
  const total = totalPages.value
  const cur = currentPage.value
  const pages = []
  const start = Math.max(1, cur - 2)
  const end = Math.min(total, cur + 2)
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

// Tự động quay về trang 1 khi thay đổi bộ lọc; tự động xổ dòng nếu người dùng gõ tìm đúng mã RentalDetail (RD...)
watch([searchQuery, filterStatus, filterSource, filterRentalType, datePreset, customFromDate, customToDate, sortOption, pageSize], () => {
  currentPage.value = 1
})

watch(searchQuery, (newVal) => {
  const kw = newVal.trim().toLowerCase().replace(/^#/, '')
  if (kw.length >= 3) {
    const nextSet = new Set(expandedIds.value)
    for (const r of paginatedRentals.value) {
      if ((r.rentalDetails || []).some(d => d.id && String(d.id).toLowerCase().includes(kw))) {
        nextSet.add(r.id)
      }
    }
    expandedIds.value = nextSet
  }
})

const hasActiveFilters = computed(() =>
  Boolean(searchQuery.value.trim()) ||
  filterStatus.value !== 'ALL' ||
  filterSource.value !== 'ALL' ||
  filterRentalType.value !== 'ALL' ||
  datePreset.value !== 'ALL' ||
  sortOption.value !== 'RENT_DATE_DESC'
)

const resetFilters = () => {
  searchQuery.value = ''
  filterStatus.value = 'ALL'
  filterSource.value = 'ALL'
  filterRentalType.value = 'ALL'
  datePreset.value = 'ALL'
  customFromDate.value = ''
  customToDate.value = ''
  sortOption.value = 'RENT_DATE_DESC'
}

// Xử lý Xổ / Thu gọn dòng Rental
const isExpanded = (rentalId) => expandedIds.value.has(rentalId)

const toggleExpand = (rentalId) => {
  const next = new Set(expandedIds.value)
  if (next.has(rentalId)) next.delete(rentalId)
  else next.add(rentalId)
  expandedIds.value = next
}

const areAllCurrentPageExpanded = computed(() =>
  paginatedRentals.value.length > 0 && paginatedRentals.value.every(r => expandedIds.value.has(r.id))
)

const toggleExpandAllCurrentPage = () => {
  const next = new Set(expandedIds.value)
  if (areAllCurrentPageExpanded.value) {
    for (const r of paginatedRentals.value) next.delete(r.id)
  } else {
    for (const r of paginatedRentals.value) next.add(r.id)
  }
  expandedIds.value = next
}

// Điều khiển 2 Modal
const openDetailModal = (detail, parentRental) => {
  selectedRentalSummary.value = null
  selectedDetail.value = detail
  selectedDetailParent.value = parentRental
}

const closeDetailModal = () => {
  selectedDetail.value = null
  selectedDetailParent.value = null
}

const openRentalSummaryModal = (rental) => {
  selectedDetail.value = null
  selectedDetailParent.value = null
  selectedRentalSummary.value = rental
}

const closeRentalSummaryModal = () => {
  selectedRentalSummary.value = null
}

const switchFromDetailToRentalModal = () => {
  const parent = selectedDetailParent.value
  closeDetailModal()
  if (parent) selectedRentalSummary.value = parent
}

const switchFromRentalToDetailModal = (detail, rental) => {
  closeRentalSummaryModal()
  openDetailModal(detail, rental)
}

// Helpers hiển thị nhãn & badge
const getRatioPercent = (part, total) => {
  if (!total || total <= 0) return 0
  return Math.round((part * 1000) / total) / 10
}

const getPreviewDetails = (rental) => (rental.rentalDetails || []).slice(0, 3)

const summarizeRentalTypes = (rental) => {
  const details = rental.rentalDetails || []
  if (details.length === 0) return 'Chưa có phòng'
  const hasDaily = details.some(d => d.rentalType === 'DAILY')
  const hasHourly = details.some(d => d.rentalType === 'HOURLY')
  if (hasDaily && hasHourly) return 'Kết hợp Theo giờ & Qua đêm'
  return hasDaily ? 'Thuê qua đêm / Theo ngày' : 'Thuê theo giờ'
}

const getRepresentativeName = (detail) => {
  const guests = detail.guests || []
  if (guests.length === 0) return ''
  const rep = guests.find(g => g.isRepresentative) || guests[0]
  return rep.fullName || ''
}

const getRentalStatusText = (status) => {
  const map = {
    PENDING: 'CHỜ XÁC NHẬN',
    CONFIRMED: 'ĐÃ XÁC NHẬN',
    COMPLETED: 'ĐÃ HOÀN TẤT',
    CANCELLED: 'ĐÃ HỦY'
  }
  return map[status] || status
}

const getRentalStatusBadgeClass = (status) => {
  if (status === 'PENDING') return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'
  if (status === 'CONFIRMED') return 'bg-primary-subtle text-primary border border-primary-subtle'
  if (status === 'COMPLETED') return 'bg-success-subtle text-success border border-success-subtle'
  if (status === 'CANCELLED') return 'bg-danger-subtle text-danger border border-danger-subtle'
  return 'bg-secondary-subtle text-body-secondary'
}

const getDetailStatusText = (detail) => {
  if (detail.isOverdueNow && detail.status === 'CHECKED_IN') return 'QUÁ HẠN TRẢ PHÒNG'
  const map = {
    PENDING: 'CHỜ NHẬN PHÒNG',
    CHECKED_IN: 'ĐÃ NHẬN PHÒNG',
    OVERDUE: 'QUÁ HẠN TRẢ PHÒNG',
    MOVED: 'ĐÃ CHUYỂN PHÒNG',
    CHECKED_OUT: 'ĐÃ RỜI ĐI',
    CANCELLED: 'ĐÃ HỦY RIÊNG'
  }
  return map[detail.status] || detail.statusLabel || detail.status
}

const getDetailStatusBadgeClass = (detail) => {
  if (detail.status === 'OVERDUE' || (detail.isOverdueNow && detail.status === 'CHECKED_IN')) {
    return 'bg-danger text-white'
  }
  if (detail.status === 'PENDING') return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'
  if (detail.status === 'CHECKED_IN') return 'bg-primary-subtle text-primary border border-primary-subtle'
  if (detail.status === 'MOVED') return 'bg-info-subtle text-info-emphasis border border-info-subtle'
  if (detail.status === 'CHECKED_OUT') return 'bg-success-subtle text-success border border-success-subtle'
  if (detail.status === 'CANCELLED') return 'bg-secondary-subtle text-body-secondary border border-secondary-subtle'
  return 'bg-secondary-subtle text-body-secondary'
}

const getBillTypeText = (type) => {
  if (type === 'DEPOSIT') return 'Phiếu đặt cọc'
  if (type === 'FINAL') return 'Phiếu tất toán'
  if (type === 'REFUND') return 'Phiếu hoàn tiền'
  return type || '-'
}

const getBillBadgeClass = (type) => {
  if (type === 'DEPOSIT') return 'bg-primary-subtle text-primary border border-primary-subtle'
  if (type === 'FINAL') return 'bg-success-subtle text-success border border-success-subtle'
  if (type === 'REFUND') return 'bg-danger-subtle text-danger border border-danger-subtle'
  return 'bg-secondary-subtle text-body-secondary'
}

const getResponsibleText = (resp) => {
  if (resp === 'CUSTOMER') return 'Khách hàng'
  if (resp === 'HOTEL') return 'Khách sạn'
  return 'Khách quan'
}

const getResponsibleBadgeClass = (resp) => {
  if (resp === 'CUSTOMER') return 'bg-danger-subtle text-danger border border-danger-subtle'
  if (resp === 'HOTEL') return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'
  return 'bg-secondary-subtle text-body-secondary border border-secondary-subtle'
}

const getIncidentStatusBadgeClass = (status) => {
  if (status === 'RESOLVED') return 'bg-success-subtle text-success border border-success-subtle'
  if (status === 'PROCESSING') return 'bg-primary-subtle text-primary border border-primary-subtle'
  return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'
}

// Xuất báo cáo Excel 2 Sheet (Sheet 1: Đơn tổng Rental, Sheet 2: Chi tiết phòng RentalDetail)
const exportFilteredRentalsExcel = () => {
  if (filteredAndSortedRentals.value.length === 0) return

  const rentalRows = []
  const detailRows = []

  for (const r of filteredAndSortedRentals.value) {
    const roomsStr = (r.rentalDetails || []).map(d => `P.${d.roomName}`).join(', ')
    rentalRows.push({
      'Mã Đơn (Rental)': r.id,
      'Nguồn Đơn': r.isBooking ? 'Đặt Online' : 'Tại quầy',
      'Ngày Tạo Đơn': formatDateTime(r.rentDate),
      'Khách Thuê': r.customer?.fullName || '',
      'SĐT Khách': r.customer?.phoneNumber || '',
      'CCCD': r.customer?.pid || '',
      'Số Chi Tiết Phòng': r.detailCount || 0,
      'Danh Sách Phòng': roomsStr,
      'Giờ Vào Sớm Nhất': formatDateTime(r.earliestCheckin),
      'Giờ Ra': formatDateTime(r.actualCheckoutDate || r.latestExpectedCheckout),
      'Trạng Thái Đơn': getRentalStatusText(r.status),
      'Lễ Tân Phụ Trách': r.staff?.fullName || 'Tự động / Chưa gán',
      'Tổng Giá Trị (VNĐ)': r.financialSummary?.estimatedGrandTotal || 0,
      'Thực Thu Hóa Đơn (VNĐ)': r.financialSummary?.netPaid || 0
    })

    for (const d of (r.rentalDetails || [])) {
      detailRows.push({
        'Mã Chi Tiết (RentalDetail)': d.id,
        'Thuộc Mã Đơn': r.id,
        'Phòng': `P.${d.roomName}`,
        'Loại Phòng': d.roomTypeName,
        'Hình Thức': d.rentalType === 'DAILY' ? 'Qua đêm / Ngày' : 'Theo giờ',
        'Đơn Giá (VNĐ)': d.unitPrice || 0,
        'Giờ Vào': formatDateTime(d.checkinDate),
        'Giờ Ra': formatDateTime(d.actualCheckoutDate || d.expectedCheckoutDate),
        'Thời Lượng': formatStayDurationDetail(d),
        'Người Lớn': d.adultCount || 0,
        'Trẻ Em': d.childrenCount || 0,
        'Số Dịch Vụ': d.services?.length || 0,
        'Tiền Dịch Vụ (VNĐ)': d.costBreakdown?.serviceTotal || 0,
        'Số Sự Cố': d.incidents?.length || 0,
        'Trạng Thái Phòng': getDetailStatusText(d),
        'Tổng Tiền Mục Phòng (VNĐ)': d.costBreakdown?.detailTotal || 0
      })
    }
  }

  const wb = XLSX.utils.book_new()
  const wsRentals = XLSX.utils.json_to_sheet(rentalRows)
  const wsDetails = XLSX.utils.json_to_sheet(detailRows)
  XLSX.utils.book_append_sheet(wb, wsRentals, 'Danh_Sach_Don_Tong')
  XLSX.utils.book_append_sheet(wb, wsDetails, 'Chi_Tiet_Phong')

  const dateTag = new Date().toISOString().slice(0, 10)
  XLSX.writeFile(wb, `Bao_Cao_Don_Dat_Luu_Tru_${dateTag}.xlsx`)
}

const handleKeydown = (e) => {
  if (e.key === 'Escape') {
    if (selectedDetail.value) closeDetailModal()
    else if (selectedRentalSummary.value) closeRentalSummaryModal()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  fetchRentals()
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.readonly-pill {
  background-color: var(--color-accent-subtle);
  color: var(--color-accent-text);
  border: 1px solid var(--color-accent-border);
  font-size: 0.78rem;
}

.kpi-teal-card {
  background: linear-gradient(135deg, #0369a1 0%, #1e3a8a 100%);
}

.legend-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.search-box {
  width: 310px;
  max-width: 100%;
}

.status-tabs::-webkit-scrollbar {
  height: 4px;
}

.rental-master-row {
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--ease-standard);
}

.rental-master-row:hover {
  background-color: var(--color-surface-muted);
}

.rental-master-row.is-expanded {
  background-color: var(--color-primary-subtle);
}

.expand-chevron-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: var(--radius-xs);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-surface);
  color: var(--color-text-muted);
  flex-shrink: 0;
}

.expand-chevron-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary-text);
}

.chevron-icon {
  font-size: 0.75rem;
  transition: transform 0.18s ease;
}

.chevron-icon.rotated {
  transform: rotate(90deg);
}

.walkin-source-badge {
  background-color: var(--color-accent-subtle);
  color: var(--color-accent-text);
  border: 1px solid var(--color-accent-border);
}

.detail-count-badge {
  background-color: var(--color-surface-muted);
  color: var(--color-text);
  border: 1px solid var(--color-border-strong);
}

.room-chip {
  background-color: var(--color-surface);
  color: var(--color-primary-text);
  border: 1px solid rgba(30, 58, 138, 0.25);
  border-radius: var(--radius-xs);
}

.room-chip-muted {
  color: var(--color-text-subtle);
  border-style: dashed;
  text-decoration: line-through;
}

.subtable-container {
  background-color: var(--color-surface-muted);
  border-left: 4px solid var(--color-primary);
}

.highlight-search-match {
  background-color: var(--color-accent-subtle) !important;
}

.modal-navy-header {
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
}

.cost-summary-panel {
  background-color: var(--color-surface-muted);
}
</style>
