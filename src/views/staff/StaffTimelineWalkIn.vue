<template>
  <div class="staff-timeline-page pb-3">
    <!-- THÔNG BÁO TOAST NỔI -->
    <div
      v-if="notification.message"
      :class="`alert alert-${notification.type} alert-dismissible fade show shadow position-fixed top-0 end-0 m-4`"
      role="alert"
      style="z-index: 2000; min-width: 320px; max-width: 460px;"
    >
      <i
        :class="notification.type === 'success' ? 'fas fa-check-circle me-2' : (notification.type === 'warning' ? 'fas fa-exclamation-circle me-2' : 'fas fa-exclamation-triangle me-2')"
        aria-hidden="true"
      ></i>
      <span class="fw-semibold">{{ notification.message }}</span>
      <button type="button" class="btn-close" @click="notification.message = ''" aria-label="Đóng thông báo"></button>
    </div>

    <!-- =====================================================================
         THANH TIÊU ĐỀ & CHUYỂN ĐỔI CHẾ ĐỘ LÀM VIỆC (TIMELINE 24H <-> WALK-IN)
         ===================================================================== -->
    <div class="d-flex justify-content-between align-items-start align-items-lg-center flex-column flex-lg-row gap-3 mb-3">
      <div>
        <h4 class="fw-bold text-body-emphasis mb-1">Điều phối Phòng &amp; Nhận khách Walk-in</h4>
        <div class="d-flex align-items-center flex-wrap gap-2 small">
          <span class="status-stat-chip chip-available">
            <span class="chip-dot" aria-hidden="true"></span>
            Trống ngay: <strong>{{ availableNowRoomCount }}</strong>
          </span>
          <span class="status-stat-chip chip-busy">
            <span class="chip-dot" aria-hidden="true"></span>
            Đang bận lịch: <strong>{{ busyNowRoomCount }}</strong>
          </span>
          <span class="status-stat-chip chip-maint">
            <span class="chip-dot" aria-hidden="true"></span>
            Bảo trì: <strong>{{ maintenanceRoomCount }}</strong>
          </span>
        </div>
      </div>

      <!-- Bộ chuyển đổi chế độ làm việc giúp trang gọn gàng, không phải cuộn dài -->
      <div class="workspace-mode-switcher p-1 d-inline-flex align-items-center gap-1 rounded-pill shadow-sm">
        <button
          type="button"
          class="btn mode-tab-btn rounded-pill fw-bold d-inline-flex align-items-center gap-2"
          :class="{ 'is-active': activeWorkspace === 'timeline' }"
          @click="activeWorkspace = 'timeline'"
        >
          <i class="fas fa-calendar-alt" aria-hidden="true"></i>
          <span>Sơ đồ Timeline 24h</span>
        </button>
        <button
          type="button"
          class="btn mode-tab-btn rounded-pill fw-bold d-inline-flex align-items-center gap-2"
          :class="{ 'is-active': activeWorkspace === 'walkin' }"
          @click="activeWorkspace = 'walkin'"
        >
          <i class="fas fa-person-walking-luggage" aria-hidden="true"></i>
          <span>Tạo đơn Walk-in</span>
          <span
            v-if="walkInForm.selectedRooms.length > 0"
            class="badge rounded-pill"
            :class="activeWorkspace === 'walkin' ? 'bg-white text-primary' : 'bg-primary text-white'"
          >
            {{ walkInForm.selectedRooms.length }}
          </span>
        </button>
      </div>
    </div>

    <!-- =====================================================================
         CHẾ ĐỘ 1: SƠ ĐỒ TIMELINE PHÒNG 24 GIỜ
         ===================================================================== -->
    <div v-if="activeWorkspace === 'timeline'" class="card border-0 shadow-sm rounded-4 bg-body-tertiary">
      <!-- Thanh công cụ Lọc & Nhảy mốc giờ -->
      <div class="card-header bg-transparent border-bottom border-secondary-subtle pt-3 pb-3">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <div class="input-group input-group-sm shadow-sm" style="width: 210px;">
              <span class="input-group-text bg-body border-secondary-subtle text-secondary">
                <i class="fas fa-search" aria-hidden="true"></i>
              </span>
              <input
                type="text"
                v-model="searchRoomQuery"
                class="form-control bg-body text-body-emphasis border-secondary-subtle border-start-0 ps-0 shadow-none"
                placeholder="Tìm số phòng, hạng..."
              >
            </div>

            <select
              v-model="filterRoomType"
              class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm"
              style="min-width: 175px;"
              aria-label="Lọc theo hạng phòng"
            >
              <option value="ALL">Mọi hạng phòng</option>
              <option v-for="type in uniqueRoomTypes" :key="type" :value="type">{{ type }}</option>
            </select>

            <select
              v-model="filterAvailability"
              class="form-select form-select-sm bg-body text-body-emphasis border-secondary-subtle w-auto shadow-sm"
              style="min-width: 155px;"
              aria-label="Lọc tình trạng hiện tại"
            >
              <option value="ALL">Mọi tình trạng</option>
              <option value="AVAILABLE">Đang trống ngay</option>
              <option value="BUSY">Đang bận / Bảo trì</option>
            </select>
          </div>

          <!-- Bộ nhảy thời gian -->
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <span class="small fw-semibold text-body-secondary text-nowrap">Mốc 24h từ:</span>
            <input
              type="datetime-local"
              v-model="filterStartTime"
              class="form-control form-control-sm bg-body text-body-emphasis border-secondary-subtle shadow-sm w-auto"
            >
            <button @click="jumpToTime" type="button" class="btn btn-sm btn-primary fw-bold px-3 shadow-sm">
              Xem
            </button>
            <button
              @click="resetTime"
              type="button"
              class="btn btn-sm btn-outline-secondary bg-body text-body-emphasis border-secondary-subtle shadow-sm"
              title="Đặt về thời điểm hiện tại"
            >
              <i class="fas fa-rotate-left me-1" aria-hidden="true"></i>Hiện tại
            </button>
          </div>
        </div>

        <!-- Chú giải màu sắc trạng thái & Khung giờ đang xem -->
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div class="d-flex align-items-center flex-wrap gap-3 small">
            <span class="legend-item"><span class="legend-swatch swatch-available"></span>Trống</span>
            <span class="legend-item"><span class="legend-swatch swatch-deposit"></span>Chờ cọc</span>
            <span class="legend-item"><span class="legend-swatch swatch-confirmed"></span>Chờ nhận</span>
            <span class="legend-item"><span class="legend-swatch swatch-checkedin"></span>Đang ở</span>
            <span class="legend-item"><span class="legend-swatch swatch-overdue"></span>Quá hạn</span>
            <span class="legend-item"><span class="legend-swatch swatch-cleaning"></span>Dọn dẹp / Bảo trì</span>
          </div>
          <span v-if="timelineStart" class="small text-body-secondary">
            Khung giờ: <strong class="text-body-emphasis">{{ formatDateTime(timelineStart) }}</strong>
            <i class="fas fa-arrow-right mx-1 opacity-50" aria-hidden="true"></i>
            <strong class="text-body-emphasis">{{ formatDateTime(timelineEnd) }}</strong>
          </span>
        </div>
      </div>

      <!-- Bảng lưới Timeline -->
      <div class="card-body p-0">
        <div v-if="isLoadingTimeline" class="text-center py-5">
          <div class="spinner-border text-primary" role="status"></div>
          <div class="small text-body-secondary mt-2">Đang tải sơ đồ lịch phòng...</div>
        </div>

        <div v-else class="table-responsive staff-timeline-wrapper">
          <table class="table table-bordered table-sm align-middle mb-0 text-center timeline-grid-table">
            <thead class="position-sticky top-0" style="z-index: 15;">
              <tr>
                <th class="sticky-col col-room text-start px-3 py-2">Phòng</th>
                <th class="sticky-col col-price text-end px-2 py-2">Đơn giá</th>
                <th class="sticky-col col-state px-2 py-2">Hiện trạng</th>
                <th
                  v-for="(slot, idx) in roomTimelineSlots"
                  :key="idx"
                  class="slot-header-cell py-2"
                >
                  {{ slot.label }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="filteredRoomTimelineRows.length === 0">
                <td :colspan="3 + roomTimelineSlots.length" class="text-center text-body-secondary py-5">
                  Không tìm thấy phòng phù hợp với bộ lọc hiện tại.
                </td>
              </tr>
              <tr v-else v-for="row in filteredRoomTimelineRows" :key="row.room.id" class="timeline-row">
                <!-- Cột 1: Số phòng & Hạng -->
                <td class="sticky-col col-room text-start px-3 py-2">
                  <div class="d-flex align-items-center justify-content-between gap-1">
                    <span class="fw-bold text-primary">P.{{ row.room.name }}</span>
                    <button
                      v-if="row.availableNow && !row.maintenanceRoom"
                      type="button"
                      class="btn btn-quick-walkin"
                      title="Chọn phòng này và lập phiếu thuê Walk-in"
                      @click="quickSelectRoomForWalkIn(row.room)"
                    >
                      + Thuê
                    </button>
                  </div>
                  <div class="text-body-secondary text-truncate" style="font-size: 0.74rem; max-width: 130px;" :title="row.room.roomType?.name">
                    {{ row.room.roomType?.name }}
                  </div>
                </td>

                <!-- Cột 2: Đơn giá -->
                <td class="sticky-col col-price text-end px-2 py-2 text-nowrap">
                  <div class="small fw-bold text-success">{{ formatPrice(row.room.roomType?.basePrice) }}/h</div>
                  <div class="text-body-secondary fw-medium" style="font-size: 0.74rem;">
                    {{ formatPrice(row.room.roomType?.dailyPrice || 0) }}/đêm
                  </div>
                </td>

                <!-- Cột 3: Hiện trạng -->
                <td class="sticky-col col-state px-2 py-2">
                  <span
                    class="badge rounded-pill w-100 py-1 fw-semibold"
                    :class="row.maintenanceRoom ? 'bg-danger-subtle text-danger border border-danger-subtle' : (row.availableNow ? 'bg-success-subtle text-success border border-success-subtle' : 'bg-warning-subtle text-warning-emphasis border border-warning-subtle')"
                  >
                    {{ row.currentStateLabel }}
                  </span>
                </td>

                <!-- Các cột Timeline 30 phút -->
                <td
                  v-for="(seg, idx) in row.segments"
                  :key="idx"
                  :colspan="seg.colspan"
                  :title="seg.tooltip"
                  class="p-0 segment-td"
                >
                  <div
                    class="segment-block d-flex align-items-center justify-content-center text-truncate px-1"
                    :class="getCssClassForSegment(seg.cssClass)"
                  >
                    {{ seg.label }}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- =====================================================================
         CHẾ ĐỘ 2: BÀN LẬP ĐƠN THUÊ TRỰC TIẾP (WALK-IN CONSOLE)
         ===================================================================== -->
    <form v-else @submit.prevent="submitWalkIn">
      <div class="row g-4 align-items-start">
        <!-- CỘT TRÁI (7/12): KHUNG GIỜ & CHỌN PHÒNG TRỐNG -->
        <div class="col-12 col-xl-7 d-flex flex-column gap-3">
          <!-- Khối 1: Thiết lập thời gian lưu trú -->
          <div class="card border-0 shadow-sm rounded-4 bg-body-tertiary">
            <div class="card-body p-3 p-md-4">
              <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <h6 class="fw-bold text-body-emphasis mb-0">
                  <i class="fas fa-clock text-primary me-2" aria-hidden="true"></i>1. Thời gian &amp; Hình thức thuê
                </h6>

                <!-- Pill chọn hình thức thuê -->
                <div class="rental-type-pills p-1 d-inline-flex gap-1 rounded-pill">
                  <button
                    type="button"
                    class="btn btn-sm rounded-pill px-3 fw-bold"
                    :class="walkInForm.rentalType === 'HOURLY' ? 'btn-primary shadow-sm' : 'text-body-secondary'"
                    @click="setWalkInType('HOURLY')"
                  >
                    <i class="fas fa-hourglass-half me-1" aria-hidden="true"></i>Theo giờ
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm rounded-pill px-3 fw-bold"
                    :class="walkInForm.rentalType === 'DAILY' ? 'btn-primary shadow-sm' : 'text-body-secondary'"
                    @click="setWalkInType('DAILY')"
                  >
                    <i class="fas fa-moon me-1" aria-hidden="true"></i>Qua đêm / Ngày
                  </button>
                </div>
              </div>

              <div class="row g-3 align-items-end">
                <div class="col-12 col-sm-5">
                  <label class="form-label small fw-semibold text-body-secondary mb-1">Giờ nhận phòng thực tế</label>
                  <input
                    type="datetime-local"
                    v-model="walkInForm.checkIn"
                    @change="fetchWalkInRooms"
                    class="form-control bg-body text-body-emphasis border-secondary-subtle"
                    required
                  >
                </div>
                <div class="col-6 col-sm-3">
                  <label class="form-label small fw-semibold text-body-secondary mb-1">
                    {{ walkInForm.rentalType === 'HOURLY' ? 'Số giờ thuê' : 'Số đêm ở' }}
                  </label>
                  <input
                    type="number"
                    v-model="walkInForm.lengthOfStay"
                    @change="fetchWalkInRooms"
                    min="1"
                    class="form-control bg-body text-body-emphasis border-primary fw-bold text-center"
                    required
                  >
                </div>
                <div class="col-6 col-sm-4">
                  <label class="form-label small fw-semibold text-body-secondary mb-1">Trả phòng dự kiến</label>
                  <div class="checkout-preview-box d-flex align-items-center justify-content-center fw-bold text-danger small px-2">
                    {{ expectedCheckOutTime || '--/--/---- --:--' }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Khối 2: Danh sách phòng trống khả dụng -->
          <div class="card border-0 shadow-sm rounded-4 bg-body-tertiary">
            <div class="card-header bg-transparent border-bottom border-secondary-subtle pt-3 pb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div class="d-flex align-items-center gap-2">
                <h6 class="fw-bold text-body-emphasis mb-0">
                  <i class="fas fa-door-open text-success me-2" aria-hidden="true"></i>2. Chọn phòng trống khả dụng
                </h6>
                <span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2 py-1">
                  {{ filteredWalkInRooms.length }} phòng
                </span>
              </div>

              <div class="input-group input-group-sm" style="width: 220px;">
                <span class="input-group-text bg-body border-secondary-subtle text-secondary">
                  <i class="fas fa-search" aria-hidden="true"></i>
                </span>
                <input
                  type="text"
                  v-model="walkInSearchRoom"
                  class="form-control bg-body text-body-emphasis border-secondary-subtle border-start-0 ps-0 shadow-none"
                  placeholder="Lọc nhanh số phòng..."
                >
              </div>
            </div>

            <div class="card-body p-0">
              <div v-if="isLoadingWalkIn" class="text-center py-4">
                <div class="spinner-border spinner-border-sm text-primary"></div>
              </div>
              <div v-else class="table-responsive" style="max-height: 280px; overflow-y: auto;">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-light text-body-secondary position-sticky top-0" style="font-size: 0.75rem; z-index: 5;">
                    <tr>
                      <th class="ps-3 py-2 text-uppercase">Phòng</th>
                      <th class="py-2 text-uppercase">Hạng phòng</th>
                      <th class="py-2 text-uppercase text-center">Sức chứa</th>
                      <th class="py-2 text-uppercase text-end">Đơn giá áp dụng</th>
                      <th class="pe-3 py-2 text-end"></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="filteredWalkInRooms.length === 0">
                      <td colspan="5" class="text-center text-body-secondary py-4 small">
                        Không có phòng trống phù hợp trong khung giờ này.
                      </td>
                    </tr>
                    <tr
                      v-else
                      v-for="room in filteredWalkInRooms"
                      :key="room.id"
                      :class="{ 'table-active': isRoomSelected(room.id) }"
                    >
                      <td class="ps-3 fw-bold text-primary">P.{{ room.name }}</td>
                      <td>
                        <div class="fw-semibold text-body-emphasis small">{{ room.roomType?.name }}</div>
                        <div class="text-body-secondary" style="font-size: 0.72rem;">{{ room.roomType?.bed }}</div>
                      </td>
                      <td class="text-center small text-nowrap">
                        <span class="badge bg-body text-body-emphasis border border-secondary-subtle">
                          <i class="fas fa-user me-1 text-secondary" aria-hidden="true"></i>{{ room.roomType?.adultMax }}
                          <i class="fas fa-child ms-2 me-1 text-secondary" aria-hidden="true"></i>{{ room.roomType?.childrenMax }}
                        </span>
                      </td>
                      <td class="text-end fw-bold text-success small text-nowrap">
                        {{ walkInForm.rentalType === 'HOURLY' ? `${formatPrice(room.roomType?.basePrice)}/giờ` : `${formatPrice(room.roomType?.dailyPrice || 0)}/đêm` }}
                      </td>
                      <td class="text-end pe-3 text-nowrap">
                        <button
                          v-if="isRoomSelected(room.id)"
                          type="button"
                          class="btn btn-sm btn-success rounded-pill px-3 fw-semibold"
                          @click="toggleRoomSelection(room)"
                        >
                          <i class="fas fa-check me-1" aria-hidden="true"></i>Đã chọn
                        </button>
                        <button
                          v-else
                          type="button"
                          class="btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold"
                          @click="addRoomToForm(room)"
                        >
                          + Chọn
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Danh sách phòng đã chọn & Số lượng khách từng phòng -->
            <div class="card-footer bg-body border-top border-secondary-subtle p-3 rounded-bottom-4">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="small fw-bold text-body-emphasis">
                  <i class="fas fa-bed text-primary me-1" aria-hidden="true"></i>Phòng đã chọn ({{ walkInForm.selectedRooms.length }})
                </span>
                <button
                  v-if="walkInForm.selectedRooms.length > 0"
                  type="button"
                  class="btn btn-link btn-sm text-danger text-decoration-none p-0 fw-semibold"
                  @click="walkInForm.selectedRooms = []"
                >
                  Xóa hết
                </button>
              </div>

              <div v-if="walkInForm.selectedRooms.length === 0" class="text-body-secondary small fst-italic py-1">
                Vui lòng bấm <strong>+ Chọn</strong> ít nhất 1 phòng ở bảng trên để lập đơn.
              </div>
              <div v-else class="d-flex flex-column gap-2">
                <div
                  v-for="(sel, index) in walkInForm.selectedRooms"
                  :key="sel.roomId"
                  class="selected-room-item d-flex align-items-center justify-content-between flex-wrap gap-2 p-2 px-3 rounded-3"
                >
                  <div>
                    <strong class="text-primary">Phòng {{ sel.roomName }}</strong>
                    <span class="small text-body-secondary ms-2">{{ sel.roomTypeName }}</span>
                  </div>
                  <div class="d-flex align-items-center gap-2">
                    <div class="input-group input-group-sm" style="width: 118px;" title="Số người lớn">
                      <span class="input-group-text bg-body-tertiary border-secondary-subtle small">NL</span>
                      <input
                        type="number"
                        v-model="sel.adultCount"
                        class="form-control bg-body text-body-emphasis text-center fw-bold border-secondary-subtle"
                        min="1"
                        :max="sel.maxAdult"
                        required
                      >
                    </div>
                    <div class="input-group input-group-sm" style="width: 112px;" title="Số trẻ em">
                      <span class="input-group-text bg-body-tertiary border-secondary-subtle small">TE</span>
                      <input
                        type="number"
                        v-model="sel.childrenCount"
                        class="form-control bg-body text-body-emphasis text-center fw-bold border-secondary-subtle"
                        min="0"
                        :max="sel.maxChild"
                        required
                      >
                    </div>
                    <button
                      type="button"
                      @click="removeRoomFromForm(index)"
                      class="btn btn-sm btn-outline-danger rounded-circle d-inline-flex align-items-center justify-content-center"
                      style="width: 30px; height: 30px;"
                      title="Bỏ phòng này"
                    >
                      <i class="fas fa-times" aria-hidden="true"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- CỘT PHẢI (5/12): KHÁCH HÀNG & TỔNG KẾT TẠM TÍNH -->
        <div class="col-12 col-xl-5 d-flex flex-column gap-3">
          <!-- Khối 3: Hồ sơ khách hàng đại diện -->
          <div class="card border-0 shadow-sm rounded-4 bg-body-tertiary">
            <div class="card-body p-3 p-md-4">
              <h6 class="fw-bold text-body-emphasis mb-3">
                <i class="fas fa-id-card text-primary me-2" aria-hidden="true"></i>3. Thông tin khách đại diện
              </h6>

              <!-- Ô tra cứu nhanh CCCD khách cũ -->
              <div class="p-3 rounded-3 bg-body border border-secondary-subtle mb-3">
                <label class="form-label small fw-semibold text-body-secondary mb-1">
                  Tra cứu nhanh khách từng lưu trú (CCCD / Hộ chiếu)
                </label>
                <div class="input-group input-group-sm">
                  <input
                    type="text"
                    v-model="walkInForm.existingCustomerPid"
                    @keyup.enter="fetchCustomerInfo"
                    class="form-control bg-body text-body-emphasis border-secondary-subtle"
                    placeholder="Nhập số CCCD rồi bấm Tìm..."
                  >
                  <button class="btn btn-primary fw-bold px-3" type="button" @click="fetchCustomerInfo">
                    <i class="fas fa-search me-1" aria-hidden="true"></i>Tra cứu
                  </button>
                </div>
              </div>

              <div class="row g-2">
                <div class="col-6">
                  <label class="form-label small text-body-secondary mb-1">Họ và đệm</label>
                  <input type="text" v-model="walkInForm.lastName" class="form-control form-control-sm bg-body text-body-emphasis" placeholder="VD: Nguyễn Văn">
                </div>
                <div class="col-6">
                  <label class="form-label small text-body-secondary mb-1">Tên</label>
                  <input type="text" v-model="walkInForm.firstName" class="form-control form-control-sm bg-body text-body-emphasis" placeholder="VD: Minh">
                </div>
                <div class="col-6">
                  <label class="form-label small text-body-secondary mb-1">CCCD / Hộ chiếu</label>
                  <input type="text" v-model="walkInForm.pid" class="form-control form-control-sm bg-body text-body-emphasis" placeholder="Số giấy tờ tùy thân">
                </div>
                <div class="col-6">
                  <label class="form-label small text-body-secondary mb-1">Số điện thoại</label>
                  <input type="text" v-model="walkInForm.phoneNumber" class="form-control form-control-sm bg-body text-body-emphasis" placeholder="09xxxxxxxx">
                </div>
                <div class="col-6">
                  <label class="form-label small text-body-secondary mb-1">Giới tính</label>
                  <select v-model="walkInForm.sex" class="form-select form-select-sm bg-body text-body-emphasis">
                    <option value="MALE">Nam</option>
                    <option value="FEMALE">Nữ</option>
                  </select>
                </div>
                <div class="col-6">
                  <label class="form-label small text-body-secondary mb-1">Ngày sinh</label>
                  <input type="date" v-model="walkInForm.dateOfBirth" class="form-control form-control-sm bg-body text-body-emphasis">
                </div>
                <div class="col-5">
                  <label class="form-label small text-body-secondary mb-1">Quốc tịch</label>
                  <input type="text" v-model="walkInForm.nationality" class="form-control form-control-sm bg-body text-body-emphasis" placeholder="Việt Nam">
                </div>
                <div class="col-7">
                  <label class="form-label small text-body-secondary mb-1">Email (Tùy chọn)</label>
                  <input type="email" v-model="walkInForm.email" class="form-control form-control-sm bg-body text-body-emphasis" placeholder="khachhang@email.com">
                </div>
              </div>
            </div>
          </div>

          <!-- Khối 4: Bảng tạm tính & Xác nhận tạo đơn -->
          <div class="card border-0 shadow-sm rounded-4 walkin-summary-card">
            <div class="card-body p-3 p-md-4">
              <h6 class="fw-bold text-body-emphasis mb-3">
                <i class="fas fa-receipt text-primary me-2" aria-hidden="true"></i>4. Tổng kết tạm tính
              </h6>

              <div class="d-flex justify-content-between small mb-2">
                <span class="text-body-secondary">Số lượng phòng chọn:</span>
                <strong class="text-body-emphasis">{{ walkInForm.selectedRooms.length }} phòng</strong>
              </div>
              <div class="d-flex justify-content-between small mb-2">
                <span class="text-body-secondary">Hình thức lưu trú:</span>
                <strong class="text-body-emphasis">
                  {{ walkInForm.rentalType === 'HOURLY' ? `Theo giờ (${walkInForm.lengthOfStay} giờ)` : `Qua đêm (${walkInForm.lengthOfStay} đêm)` }}
                </strong>
              </div>
              <div class="d-flex justify-content-between small mb-2">
                <span class="text-body-secondary">Trả phòng dự kiến:</span>
                <strong class="text-danger">{{ expectedCheckOutTime }}</strong>
              </div>

              <div v-if="earlyCheckInPreview" class="alert alert-warning py-2 px-3 small my-2 border-warning-subtle">
                <div class="d-flex justify-content-between fw-bold text-warning-emphasis">
                  <span><i class="fas fa-sun me-1" aria-hidden="true"></i>Phụ thu nhận phòng sớm:</span>
                  <span>+{{ earlyCheckInPreview.percent }}%</span>
                </div>
                <div class="text-body-secondary" style="font-size: 0.76rem;">
                  Áp dụng tự động do nhận phòng trước 14:00 theo quy định lưu trú ngày.
                </div>
              </div>

              <div class="d-flex justify-content-between align-items-baseline pt-3 mt-2 border-top border-secondary-subtle mb-3">
                <span class="fw-bold text-body-emphasis">Tổng tiền phòng tạm tính</span>
                <span v-if="walkInForm.selectedRooms.length > 0" class="fs-4 fw-bold text-primary">
                  {{ formatPrice(estimatedTotal) }}
                </span>
                <span v-else class="small text-body-secondary fst-italic">Chưa chọn phòng</span>
              </div>

              <button
                type="submit"
                class="btn btn-primary fw-bold w-100 py-2 rounded-3 shadow-sm"
                style="min-height: 46px;"
                :disabled="isSubmitting || walkInForm.selectedRooms.length === 0"
              >
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="fas fa-check-circle me-2" aria-hidden="true"></i>
                XÁC NHẬN TẠO ĐƠN WALK-IN
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>

    <!-- MODAL BÁO KHÔNG TÌM THẤY KHÁCH -->
    <div v-if="showNotFoundModal" class="modal fade show" tabindex="-1" style="display: block; background: rgba(0,0,0,0.5); z-index: 1060;">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow-lg rounded-4 bg-body-tertiary">
          <div class="modal-header border-0 pb-0 justify-content-center mt-3">
            <div class="text-warning" style="font-size: 3rem;">
              <i class="fas fa-user-plus" aria-hidden="true"></i>
            </div>
          </div>
          <div class="modal-body text-center pt-2 pb-4 px-4">
            <h5 class="fw-bold mb-2 text-body-emphasis">Khách hàng mới</h5>
            <p class="text-body-secondary mb-0 small">
              CCCD/Hộ chiếu này chưa có trên hệ thống. Số giấy tờ đã được tự động điền xuống biểu mẫu, vui lòng nhập tiếp thông tin khách!
            </p>
          </div>
          <div class="modal-footer bg-body border-0 d-flex justify-content-center rounded-bottom-4 py-3">
            <button type="button" class="btn px-4 fw-bold btn-primary w-100" @click="showNotFoundModal = false">Đã hiểu</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../utils/axios'
import { formatPrice, formatDateTime } from '../../utils/formatters'

const router = useRouter()

// Chế độ làm việc: 'timeline' | 'walkin'
const activeWorkspace = ref('timeline')

// Quản lý Toast Notification
const notification = ref({ type: 'success', message: '' })
const showNotification = (type, message) => {
  notification.value = { type, message }
  setTimeout(() => {
    if (notification.value.message === message) {
      notification.value.message = ''
    }
  }, 4000)
}

// Data Timeline
const isLoadingTimeline = ref(true)
const timelineStart = ref(null)
const timelineEnd = ref(null)
const roomTimelineSlots = ref([])
const roomTimelineRows = ref([])
const availableNowRoomCount = ref(0)
const busyNowRoomCount = ref(0)
const maintenanceRoomCount = ref(0)

// Bộ lọc Timeline
const filterStartTime = ref('')
const filterRoomType = ref('ALL')
const filterAvailability = ref('ALL')
const searchRoomQuery = ref('')
const timelineDurationHours = ref(24)

const uniqueRoomTypes = computed(() => {
  const types = new Set()
  roomTimelineRows.value.forEach(row => {
    if (row.room?.roomType?.name) {
      types.add(row.room.roomType.name)
    }
  })
  return Array.from(types).sort()
})

const filteredRoomTimelineRows = computed(() => {
  let result = roomTimelineRows.value

  if (filterRoomType.value !== 'ALL') {
    result = result.filter(row => row.room?.roomType?.name === filterRoomType.value)
  }

  if (filterAvailability.value === 'AVAILABLE') {
    result = result.filter(row => row.availableNow && !row.maintenanceRoom)
  } else if (filterAvailability.value === 'BUSY') {
    result = result.filter(row => !row.availableNow || row.maintenanceRoom)
  }

  if (searchRoomQuery.value.trim()) {
    const q = searchRoomQuery.value.toLowerCase().trim()
    result = result.filter(row =>
      row.room?.name?.toLowerCase().includes(q) ||
      row.room?.roomType?.name?.toLowerCase().includes(q)
    )
  }

  return result
})

// Data Walk-in
const isLoadingWalkIn = ref(false)
const isSubmitting = ref(false)
const walkInRooms = ref([])
const walkInSearchRoom = ref('')
const showNotFoundModal = ref(false)

const filteredWalkInRooms = computed(() => {
  if (!walkInSearchRoom.value.trim()) return walkInRooms.value
  const q = walkInSearchRoom.value.trim().toLowerCase()
  return walkInRooms.value.filter(r =>
    (r.name || '').toLowerCase().includes(q) ||
    (r.roomType?.name || '').toLowerCase().includes(q)
  )
})

const getInitCheckIn = () => {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 16)
}

const walkInForm = ref({
  checkIn: getInitCheckIn(),
  lengthOfStay: 1,
  rentalType: 'HOURLY',
  selectedRooms: [],
  existingCustomerPid: '',
  lastName: '',
  firstName: '',
  pid: '',
  phoneNumber: '',
  email: '',
  nationality: 'Việt Nam',
  sex: 'MALE',
  dateOfBirth: ''
})

const setWalkInType = (type) => {
  walkInForm.value.rentalType = type
  fetchWalkInRooms()
}

const isRoomSelected = (roomId) => walkInForm.value.selectedRooms.some(s => s.roomId === roomId)

const toggleRoomSelection = (room) => {
  const idx = walkInForm.value.selectedRooms.findIndex(s => s.roomId === room.id)
  if (idx >= 0) {
    walkInForm.value.selectedRooms.splice(idx, 1)
  } else {
    addRoomToForm(room)
  }
}

// Chọn nhanh phòng từ dòng Timeline chuyển thẳng sang tab Walk-in
const quickSelectRoomForWalkIn = async (room) => {
  await fetchWalkInRooms()
  const matched = walkInRooms.value.find(r => r.id === room.id) || room
  if (!isRoomSelected(matched.id)) {
    addRoomToForm(matched)
  }
  activeWorkspace.value = 'walkin'
  showNotification('success', `Đã thêm Phòng ${room.name} vào phiếu Walk-in.`)
}

const earlyCheckInPreview = computed(() => {
  if (walkInForm.value.rentalType !== 'DAILY' || !walkInForm.value.checkIn) return null

  const ciDate = new Date(walkInForm.value.checkIn)
  const hours = ciDate.getHours()

  let percent = 0
  if (hours < 5) percent = 100
  else if (hours < 9) percent = 50
  else if (hours < 14) percent = 30

  if (percent === 0) return null

  const timeStr = ciDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })
  return {
    percent,
    message: `Khách nhận phòng lúc ${timeStr}. Hệ thống sẽ cộng thêm ${percent}% phụ thu nhận phòng sớm vào hóa đơn.`
  }
})

const expectedCheckOutTime = computed(() => {
  if (!walkInForm.value.checkIn || !walkInForm.value.lengthOfStay) return ''
  const start = new Date(walkInForm.value.checkIn)
  let out = new Date(start)

  if (walkInForm.value.rentalType === 'DAILY') {
    out.setDate(out.getDate() + walkInForm.value.lengthOfStay)
    out.setHours(12, 0, 0, 0)
    if (out <= start) {
      out.setDate(out.getDate() + 1)
    }
  } else {
    out = new Date(start.getTime() + walkInForm.value.lengthOfStay * 60 * 60 * 1000)
  }

  return out.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
})

const estimatedTotal = computed(() => {
  if (walkInForm.value.selectedRooms.length === 0 || !walkInForm.value.checkIn) return 0

  const ciDate = new Date(walkInForm.value.checkIn)
  let total = 0

  if (walkInForm.value.rentalType === 'DAILY') {
    const coDate = new Date(ciDate)
    coDate.setDate(coDate.getDate() + walkInForm.value.lengthOfStay)
    coDate.setHours(12, 0, 0, 0)
    if (coDate <= ciDate) coDate.setDate(coDate.getDate() + 1)

    const ciDateOnly = new Date(ciDate.getFullYear(), ciDate.getMonth(), ciDate.getDate())
    const coDateOnly = new Date(coDate.getFullYear(), coDate.getMonth(), coDate.getDate())
    let baseNights = Math.round((coDateOnly - ciDateOnly) / (1000 * 60 * 60 * 24))
    baseNights = Math.max(1, baseNights)

    const ciHour = ciDate.getHours()
    let earlyCiSurcharge = 0
    if (ciHour < 5) earlyCiSurcharge = 1.0
    else if (ciHour < 9) earlyCiSurcharge = 0.5
    else if (ciHour < 14) earlyCiSurcharge = 0.3

    const totalMultiplier = baseNights + earlyCiSurcharge
    walkInForm.value.selectedRooms.forEach(r => {
      total += r.dailyPrice * totalMultiplier
    })
  } else {
    const coDate = new Date(ciDate.getTime() + walkInForm.value.lengthOfStay * 60 * 60 * 1000)
    const stayMinutes = Math.round((coDate - ciDate) / (1000 * 60))
    const fullHours = Math.floor(stayMinutes / 60)
    const remainder = stayMinutes % 60
    let finalHours = fullHours + (remainder > 15 ? 1 : 0)
    if (finalHours < 1) finalHours = 1

    walkInForm.value.selectedRooms.forEach(r => {
      total += r.basePrice * finalHours
    })
  }
  return total
})

const fetchCustomerInfo = async () => {
  const pid = walkInForm.value.existingCustomerPid?.trim()
  if (!pid) return

  try {
    const res = await api.get(`/api/staff/customers/by-pid/${pid}`)
    if (res.data) {
      const customer = res.data
      walkInForm.value.lastName = customer.user?.lastName || ''
      walkInForm.value.firstName = customer.user?.firstName || ''
      walkInForm.value.pid = customer.user?.pid || pid
      walkInForm.value.phoneNumber = customer.user?.phoneNumber || ''
      walkInForm.value.email = customer.user?.email || ''
      walkInForm.value.nationality = customer.user?.nationality || 'Việt Nam'
      walkInForm.value.sex = customer.user?.sex || 'MALE'

      if (customer.user?.dateOfBirth) {
        walkInForm.value.dateOfBirth = customer.user.dateOfBirth.substring(0, 10)
      }
      showNotification('success', 'Đã tìm thấy và tự động điền hồ sơ khách hàng.')
    }
  } catch (error) {
    if (error.response && error.response.status === 404) {
      showNotFoundModal.value = true
      walkInForm.value.pid = pid
      walkInForm.value.lastName = ''
      walkInForm.value.firstName = ''
      walkInForm.value.phoneNumber = ''
      walkInForm.value.email = ''
    } else {
      showNotification('danger', 'Có lỗi xảy ra khi kiểm tra CCCD.')
      console.error('Lỗi khi fetch khách hàng:', error)
    }
  }
}

const getCssClassForSegment = (cssClass) => {
  const map = {
    available: 'seg-available',
    deposit: 'seg-deposit',
    confirmed: 'seg-confirmed',
    checkedin: 'seg-checkedin',
    overdue: 'seg-overdue',
    cleaning: 'seg-cleaning',
    maintenance: 'seg-maintenance'
  }
  return map[cssClass] || 'seg-default'
}

const fetchTimeline = async (startISO = null) => {
  isLoadingTimeline.value = true
  try {
    const params = new URLSearchParams()
    if (startISO) params.append('startTime', `${startISO}:00`)
    params.append('duration', timelineDurationHours.value)

    const res = await api.get(`/api/staff/timeline?${params.toString()}`)

    timelineStart.value = res.data.timelineStart
    timelineEnd.value = res.data.timelineEnd
    roomTimelineSlots.value = res.data.roomTimelineSlots
    roomTimelineRows.value = res.data.roomTimelineRows
    availableNowRoomCount.value = res.data.availableNowRoomCount
    busyNowRoomCount.value = res.data.busyNowRoomCount
    maintenanceRoomCount.value = res.data.maintenanceRoomCount

    if (res.data.timelineStart) {
      filterStartTime.value = res.data.timelineStart.substring(0, 16)
    }
  } catch (error) {
    console.error('Lỗi timeline', error)
  } finally {
    isLoadingTimeline.value = false
  }
}

const jumpToTime = () => {
  if (filterStartTime.value) fetchTimeline(filterStartTime.value)
}

const resetTime = () => {
  fetchTimeline()
}

const fetchWalkInRooms = async () => {
  if (!walkInForm.value.checkIn || !walkInForm.value.lengthOfStay) return
  isLoadingWalkIn.value = true
  try {
    const start = new Date(walkInForm.value.checkIn)
    let out = new Date(start)

    if (walkInForm.value.rentalType === 'DAILY') {
      out.setDate(out.getDate() + walkInForm.value.lengthOfStay)
      out.setHours(12, 0, 0, 0)
      if (out <= start) out.setDate(out.getDate() + 1)
    } else {
      out = new Date(start.getTime() + walkInForm.value.lengthOfStay * 60 * 60 * 1000)
    }

    const diffHours = Math.max(1, Math.ceil((out.getTime() - start.getTime()) / (1000 * 60 * 60)))

    const res = await api.get(`/api/staff/walk-in/rooms?walkInCheckin=${walkInForm.value.checkIn}&walkInLengthOfStay=${diffHours}`)
    walkInRooms.value = res.data.walkInRooms || []

    const availableIds = walkInRooms.value.map(r => r.id)
    walkInForm.value.selectedRooms = walkInForm.value.selectedRooms.filter(s => availableIds.includes(s.roomId))
  } catch (error) {
    console.error('Lỗi lấy phòng trống', error)
  } finally {
    isLoadingWalkIn.value = false
  }
}

const addRoomToForm = (room) => {
  if (walkInForm.value.selectedRooms.find(s => s.roomId === room.id)) {
    showNotification('warning', `Phòng ${room.name} đã có trong danh sách chọn!`)
    return
  }
  walkInForm.value.selectedRooms.push({
    roomId: room.id,
    roomName: room.name,
    roomTypeName: room.roomType?.name,
    adultCount: 1,
    childrenCount: 0,
    maxAdult: room.roomType?.adultMax || 2,
    maxChild: room.roomType?.childrenMax || 1,
    basePrice: room.roomType?.basePrice || 0,
    dailyPrice: room.roomType?.dailyPrice || 0
  })
}

const removeRoomFromForm = (index) => {
  walkInForm.value.selectedRooms.splice(index, 1)
}

const submitWalkIn = async () => {
  isSubmitting.value = true
  try {
    const payload = {
      roomId: walkInForm.value.selectedRooms.map(s => s.roomId),
      checkIn: walkInForm.value.checkIn + (walkInForm.value.checkIn.length === 16 ? ':00' : ''),
      lengthOfStay: walkInForm.value.lengthOfStay,
      rentalType: walkInForm.value.rentalType,
      adultCount: walkInForm.value.selectedRooms.map(s => s.adultCount),
      childrenCount: walkInForm.value.selectedRooms.map(s => s.childrenCount),
      existingCustomerPid: walkInForm.value.existingCustomerPid,
      lastName: walkInForm.value.lastName,
      firstName: walkInForm.value.firstName,
      pid: walkInForm.value.pid,
      phoneNumber: walkInForm.value.phoneNumber,
      email: walkInForm.value.email,
      nationality: walkInForm.value.nationality,
      sex: walkInForm.value.sex,
      dateOfBirth: walkInForm.value.dateOfBirth
    }

    const res = await api.post('/api/staff/walk-in', payload)
    showNotification('success', res.data?.message || 'Tạo đơn Walk-in thành công!')

    fetchTimeline(filterStartTime.value)
    fetchWalkInRooms()
    walkInForm.value.selectedRooms = []

    setTimeout(() => {
      router.push('/employee/staff/bookings')
    }, 900)
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Lỗi khi tạo đơn walk-in.')
  } finally {
    isSubmitting.value = false
  }
}

onMounted(() => {
  fetchTimeline()
  fetchWalkInRooms()
})
</script>

<style scoped>
/* Chip thống kê nhanh dưới tiêu đề */
.status-stat-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  color: var(--color-text);
}

.chip-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.chip-available .chip-dot { background-color: #10b981; }
.chip-busy .chip-dot { background-color: #f59e0b; }
.chip-maint .chip-dot { background-color: #ef4444; }

/* Bộ chuyển đổi chế độ làm việc */
.workspace-mode-switcher {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
}

.mode-tab-btn {
  min-height: 40px;
  padding: 0.45rem 1.1rem;
  font-size: 0.875rem;
  color: var(--color-text-muted);
  border: none;
}

.mode-tab-btn:hover:not(.is-active) {
  color: var(--color-text);
  background-color: var(--color-surface-muted);
}

.mode-tab-btn.is-active {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  box-shadow: var(--shadow-sm);
}

/* Chú giải màu sắc */
.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--color-text-muted);
}

.legend-swatch {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  display: inline-block;
}

.swatch-available {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border-strong);
}
.swatch-deposit { background-color: #f59e0b; }
.swatch-confirmed { background-color: #2563eb; }
.swatch-checkedin { background-color: #10b981; }
.swatch-overdue { background-color: #dc2626; }
.swatch-cleaning { background-color: #0ea5e9; }

/* Bảng Timeline 24 giờ */
.staff-timeline-wrapper {
  max-height: calc(100vh - 255px);
  min-height: 360px;
  overflow: auto;
}

.timeline-grid-table {
  min-width: 1280px;
  border-collapse: separate;
  border-spacing: 0;
}

.timeline-grid-table thead th {
  background-color: var(--color-surface-muted);
  color: var(--color-text-muted);
  font-size: 0.76rem;
  font-weight: 700;
  border-bottom: 1px solid var(--color-border);
}

.slot-header-cell {
  min-width: 44px;
  font-variant-numeric: tabular-nums;
}

.sticky-col {
  position: sticky;
  background-color: var(--color-surface);
}

.timeline-grid-table thead .sticky-col {
  background-color: var(--color-surface-muted);
  z-index: 16;
}

.col-room {
  left: 0;
  min-width: 148px;
  width: 148px;
  z-index: 6;
  border-right: 1px solid var(--color-border);
}

.col-price {
  left: 148px;
  min-width: 112px;
  width: 112px;
  z-index: 6;
  border-right: 1px solid var(--color-border);
}

.col-state {
  left: 260px;
  min-width: 106px;
  width: 106px;
  z-index: 6;
  border-right: 2px solid var(--color-border-strong) !important;
}

.timeline-row:hover .sticky-col {
  background-color: var(--color-surface-muted);
}

.btn-quick-walkin {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  border: 1px solid var(--color-primary);
  color: var(--color-primary-text);
  background-color: var(--color-primary-subtle);
  line-height: 1.3;
}

.btn-quick-walkin:hover {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
}

.segment-td {
  background-color: var(--color-surface);
}

.segment-block {
  min-height: 44px;
  font-size: 0.75rem;
  font-weight: 600;
}

.seg-available {
  background-color: transparent;
  color: transparent;
}

.seg-deposit {
  background-color: rgba(245, 158, 11, 0.2);
  color: #b45309;
  border-left: 3px solid #f59e0b;
}

[data-bs-theme="dark"] .seg-deposit {
  color: #fcd34d;
}

.seg-confirmed {
  background-color: rgba(37, 99, 235, 0.18);
  color: #1d4ed8;
  border-left: 3px solid #2563eb;
}

[data-bs-theme="dark"] .seg-confirmed {
  color: #93c5fd;
}

.seg-checkedin {
  background-color: rgba(16, 185, 129, 0.2);
  color: #047857;
  border-left: 3px solid #10b981;
}

[data-bs-theme="dark"] .seg-checkedin {
  color: #6ee7b7;
}

.seg-overdue,
.seg-maintenance {
  background-color: rgba(220, 38, 38, 0.2);
  color: #b91c1c;
  border-left: 3px solid #dc2626;
}

[data-bs-theme="dark"] .seg-overdue,
[data-bs-theme="dark"] .seg-maintenance {
  color: #fca5a5;
}

.seg-cleaning {
  background-color: rgba(14, 165, 233, 0.2);
  color: #0369a1;
  border-left: 3px solid #0ea5e9;
}

[data-bs-theme="dark"] .seg-cleaning {
  color: #7dd3fc;
}

/* Walk-in Console */
.rental-type-pills {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
}

.checkout-preview-box {
  min-height: 38px;
  border-radius: var(--radius-sm);
  background-color: rgba(220, 38, 38, 0.08);
  border: 1px dashed rgba(220, 38, 38, 0.35);
}

.selected-room-item {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
}

.walkin-summary-card {
  background-color: var(--color-surface);
  border: 2px solid var(--color-primary) !important;
}
</style>
