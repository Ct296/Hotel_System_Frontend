<template>
  <div class="booking-page py-4 py-md-5">
    <div class="container px-3">
      <!-- TRẠNG THÁI LOADING -->
      <div v-if="isLoading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Đang tải...</span>
        </div>
        <p class="mt-3 text-body-secondary fw-semibold small">Đang tính toán chi phí lưu trú...</p>
      </div>

      <!-- BÁO LỖI CHUNG -->
      <div v-else-if="errorMsg" class="surface-card p-4 text-center mx-auto" style="max-width: 520px;" role="alert">
        <div class="error-icon-circle mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-circle">
          <i class="fas fa-exclamation-triangle fs-4" aria-hidden="true"></i>
        </div>
        <h2 class="fs-5 fw-bold text-body-emphasis mb-2">Không thể tiếp tục đặt phòng</h2>
        <p class="text-body-secondary small mb-4">{{ errorMsg }}</p>
        <router-link to="/rooms" class="btn btn-primary px-4 rounded-pill">
          <i class="fas fa-arrow-left me-2" aria-hidden="true"></i>Quay lại chọn phòng
        </router-link>
      </div>

      <!-- NỘI DUNG ĐẶT PHÒNG -->
      <div v-else class="row g-4 align-items-start">
        <!-- TIÊU ĐỀ TRANG -->
        <div class="col-12">
          <router-link to="/rooms" class="back-link d-inline-flex align-items-center gap-2 mb-2 text-decoration-none fw-semibold small">
            <i class="fas fa-arrow-left" aria-hidden="true"></i>Quay lại danh sách phòng
          </router-link>
          <h1 class="page-heading fw-bold font-serif text-body-emphasis mb-1">Xác nhận đặt phòng</h1>
          <p class="text-body-secondary small mb-0">
            Kiểm tra thông tin không gian phòng, lịch trình lưu trú và chi tiết thanh toán trước khi xác nhận.
          </p>
        </div>

        <!-- =================================================================
             CỘT TRÁI (5/12): TÁCH THÀNH 3 KHỐI RÕ RÀNG & BÁM DÍNH TRÊN DESKTOP
             ================================================================= -->
        <div class="col-12 col-lg-5">
          <div class="booking-left-rail d-flex flex-column gap-3">
            <!-- Thanh chuyển nhanh khi khách chọn từ 2 phòng trở lên -->
            <div v-if="bookingData.rooms?.length > 1" class="surface-card p-2">
              <div class="px-2 pt-1 pb-2 d-flex justify-content-between align-items-center">
                <span class="text-xs fw-bold text-uppercase tracking-wider text-body-secondary">
                  Đã chọn {{ bookingData.rooms.length }} phòng
                </span>
                <span class="text-xs text-primary fw-semibold">Chạm để xem từng phòng</span>
              </div>
              <div class="d-flex flex-wrap gap-2 px-1 pb-1" role="tablist" aria-label="Danh sách phòng đã chọn">
                <button
                  v-for="(r, idx) in bookingData.rooms"
                  :key="r.id"
                  type="button"
                  role="tab"
                  :aria-selected="previewRoomIndex === idx"
                  class="btn room-switch-pill"
                  :class="{ 'is-active': previewRoomIndex === idx }"
                  @click="previewRoomIndex = idx"
                >
                  <i class="fas fa-door-open me-1" aria-hidden="true"></i>Phòng {{ r.name }}
                </button>
              </div>
            </div>

            <template v-if="currentPreviewRoom">
              <!-- KHỐI 1: HÌNH ẢNH TRÀN NGANG & ĐỊNH DANH / ĐƠN GIÁ PHÒNG -->
              <article class="surface-card overflow-hidden">
                <div class="position-relative room-slider-container">
                  <img
                    :src="getCurrentRoomImage(currentPreviewRoom)"
                    class="room-hero-img w-100 object-fit-cover"
                    :alt="`Phòng ${currentPreviewRoom.name}`"
                    @error="handleImageError"
                  >

                  <!-- Nhãn Vị trí tầng & Tỷ lệ cọc gắn nổi gọn gàng trên ảnh -->
                  <div class="room-top-badges d-flex justify-content-between align-items-start gap-2">
                    <span v-if="currentPreviewRoom.location" class="overlay-glass-badge">
                      <i class="fas fa-map-marker-alt text-warning me-1" aria-hidden="true"></i>{{ currentPreviewRoom.location }}
                    </span>
                    <span v-else></span>

                    <span class="overlay-deposit-badge">
                      Đặt cọc {{ currentPreviewRoom.roomType?.depositPercent || 0 }}%
                    </span>
                  </div>

                  <template v-if="getRoomImageList(currentPreviewRoom).length > 1">
                    <button
                      type="button"
                      class="slider-btn slider-btn-prev"
                      @click.stop.prevent="prevRoomImage(currentPreviewRoom)"
                      :aria-label="`Ảnh trước của phòng ${currentPreviewRoom.name}`"
                    >
                      <i class="fas fa-chevron-left" aria-hidden="true"></i>
                    </button>
                    <button
                      type="button"
                      class="slider-btn slider-btn-next"
                      @click.stop.prevent="nextRoomImage(currentPreviewRoom)"
                      :aria-label="`Ảnh tiếp theo của phòng ${currentPreviewRoom.name}`"
                    >
                      <i class="fas fa-chevron-right" aria-hidden="true"></i>
                    </button>
                    <span class="slider-counter badge rounded-pill px-2 py-1">
                      {{ (activeImageIndex[currentPreviewRoom.id] || 0) + 1 }} / {{ getRoomImageList(currentPreviewRoom).length }}
                    </span>
                  </template>
                </div>

                <div class="p-3 p-md-4">
                  <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                    <h2 class="fw-bold text-body-emphasis font-serif fs-4 mb-0">
                      Phòng {{ currentPreviewRoom.name }}
                    </h2>
                    <span class="badge room-type-pill px-3 py-2 rounded-pill">
                      {{ currentPreviewRoom.roomType?.name }}
                    </span>
                  </div>

                  <p v-if="currentPreviewRoom.roomType?.description" class="text-body-secondary small mb-3 lh-base">
                    {{ currentPreviewRoom.roomType.description }}
                  </p>

                  <!-- Tách rõ 2 ô đơn giá Theo giờ & Qua đêm -->
                  <div class="row g-2">
                    <div class="col-6">
                      <div class="rate-box p-2 px-3" :class="{ 'is-highlighted': form.rentalType === 'HOURLY' }">
                        <div class="text-xs text-body-secondary mb-1">
                          <i class="fas fa-clock me-1" aria-hidden="true"></i>Đơn giá theo giờ
                        </div>
                        <div class="fw-bold text-body-emphasis fs-6">
                          {{ formatPrice(currentPreviewRoom.roomType?.basePrice) }}<span class="fw-normal text-body-secondary small">/giờ</span>
                        </div>
                      </div>
                    </div>
                    <div class="col-6">
                      <div class="rate-box p-2 px-3" :class="{ 'is-highlighted': form.rentalType === 'DAILY' }">
                        <div class="text-xs text-body-secondary mb-1">
                          <i class="fas fa-moon me-1" aria-hidden="true"></i>Qua đêm (22h)
                        </div>
                        <div class="fw-bold text-primary fs-6">
                          {{ formatPrice(currentPreviewRoom.roomType?.dailyPrice || 0) }}<span class="fw-normal text-body-secondary small">/đêm</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <!-- KHỐI 2: THÔNG SỐ KHÔNG GIAN & TIỆN NGHI PHÒNG (Tách riêng không nhồi chung) -->
              <section class="surface-card p-3 p-md-4" aria-label="Thông số và tiện nghi phòng">
                <h3 class="section-card-title fw-bold text-body-emphasis mb-3">
                  <i class="fas fa-gem text-accent me-2" aria-hidden="true"></i>Không gian &amp; Tiện nghi
                </h3>

                <!-- Lưới 3 ô thông số cân đối -->
                <div class="row g-2 mb-3">
                  <div class="col-4">
                    <div class="spec-tile p-2 text-center h-100 d-flex flex-column justify-content-center">
                      <i class="fas fa-ruler-combined spec-tile-icon mb-1" aria-hidden="true"></i>
                      <span class="text-xs text-body-secondary">Diện tích</span>
                      <strong class="small text-body-emphasis">{{ currentPreviewRoom.roomType?.area || 0 }} m&sup2;</strong>
                    </div>
                  </div>
                  <div class="col-4">
                    <div class="spec-tile p-2 text-center h-100 d-flex flex-column justify-content-center">
                      <i class="fas fa-bed spec-tile-icon mb-1" aria-hidden="true"></i>
                      <span class="text-xs text-body-secondary">Loại giường</span>
                      <strong class="small text-body-emphasis text-truncate px-1" :title="currentPreviewRoom.roomType?.bed">
                        {{ currentPreviewRoom.roomType?.bed || '1 Giường' }}
                      </strong>
                    </div>
                  </div>
                  <div class="col-4">
                    <div class="spec-tile p-2 text-center h-100 d-flex flex-column justify-content-center">
                      <i class="fas fa-user-friends spec-tile-icon mb-1" aria-hidden="true"></i>
                      <span class="text-xs text-body-secondary">Sức chứa</span>
                      <strong class="small text-body-emphasis">
                        {{ currentPreviewRoom.roomType?.adultMax || 0 }} NL, {{ currentPreviewRoom.roomType?.childrenMax || 0 }} TE
                      </strong>
                    </div>
                  </div>
                </div>

                <!-- Lưới tiện nghi 2 cột thoáng mắt -->
                <div v-if="currentPreviewRoom.roomType?.roomAmenities?.length > 0" class="pt-3 border-top">
                  <div class="text-xs fw-semibold text-uppercase tracking-wider text-body-secondary mb-2">
                    Tiện ích tiêu chuẩn đi kèm
                  </div>
                  <div class="row g-2">
                    <div
                      v-for="ra in currentPreviewRoom.roomType.roomAmenities"
                      :key="ra.amenity?.id"
                      class="col-12 col-sm-6"
                    >
                      <div class="amenity-row d-flex align-items-center gap-2 small">
                        <span class="amenity-check d-inline-flex align-items-center justify-content-center flex-shrink-0" aria-hidden="true">
                          <i class="fas fa-check"></i>
                        </span>
                        <span class="text-body-emphasis text-truncate" :title="ra.amenity?.name">{{ ra.amenity?.name }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </template>

            <!-- KHỐI 3: TÓM TẮT LỊCH TRÌNH & CHÍNH SÁCH ĐẶT PHÒNG (Tận dụng trọn cột trái trên Desktop) -->
            <section class="surface-card p-3 p-md-4 d-none d-lg-block" aria-label="Tóm tắt lịch trình và chính sách">
              <h3 class="section-card-title fw-bold text-body-emphasis mb-3">
                <i class="fas fa-calendar-alt text-primary me-2" aria-hidden="true"></i>Tóm tắt lịch trình
              </h3>

              <div class="timeline-box p-3 mb-3">
                <div class="d-flex align-items-start gap-3 mb-3">
                  <span class="timeline-dot dot-checkin mt-1" aria-hidden="true"></span>
                  <div class="lh-sm">
                    <div class="text-xs text-body-secondary mb-1">Nhận phòng (Check-in)</div>
                    <div class="fw-bold text-body-emphasis">{{ formatDisplayDateTime(form.checkIn) }}</div>
                  </div>
                </div>
                <div class="d-flex align-items-start gap-3">
                  <span class="timeline-dot dot-checkout mt-1" aria-hidden="true"></span>
                  <div class="lh-sm">
                    <div class="text-xs text-body-secondary mb-1">Trả phòng (Check-out)</div>
                    <div class="fw-bold text-body-emphasis">{{ formatDisplayDateTime(form.checkOut) }}</div>
                  </div>
                </div>
              </div>

              <ul class="policy-list list-unstyled mb-0 d-flex flex-column gap-2 small">
                <li class="d-flex align-items-start gap-2">
                  <i class="fas fa-clock text-accent mt-1 flex-shrink-0" aria-hidden="true"></i>
                  <span class="text-body-secondary">Giữ phòng tự động trong <strong class="text-body-emphasis">15 phút</strong> để hoàn tất thanh toán cọc.</span>
                </li>
                <li class="d-flex align-items-start gap-2">
                  <i class="fas fa-shield-halved text-success mt-1 flex-shrink-0" aria-hidden="true"></i>
                  <span class="text-body-secondary">Cổng thanh toán <strong class="text-body-emphasis">VNPay</strong> mã hóa an toàn, xác nhận phòng tức thì.</span>
                </li>
              </ul>
            </section>

            <!-- Trên Mobile chỉ hiện thông báo giữ phòng ngắn gọn để tránh lặp thông tin -->
            <div class="hold-notice p-3 d-flex d-lg-none align-items-start gap-2 small">
              <i class="fas fa-clock mt-1 flex-shrink-0" aria-hidden="true"></i>
              <span>Hệ thống sẽ giữ phòng trong <strong>15 phút</strong> sau khi xác nhận để bạn hoàn tất đặt cọc.</span>
            </div>
          </div>
        </div>

        <!-- =================================================================
             CỘT PHẢI (7/12): FORM THÔNG TIN CHUYẾN ĐI, KHÁCH LƯU TRÚ & HÓA ĐƠN
             ================================================================= -->
        <div class="col-12 col-lg-7">
          <div class="surface-card p-3 p-md-4">
            <h2 class="fs-5 fw-bold mb-3 text-body-emphasis">Thông tin lưu trú</h2>

            <div v-if="bookingData.conflictMessage" class="alert alert-danger d-flex align-items-center gap-2 small fw-semibold" role="alert">
              <i class="fas fa-triangle-exclamation flex-shrink-0" aria-hidden="true"></i>
              <span>{{ bookingData.conflictMessage }}</span>
            </div>

            <form @submit.prevent="submitBooking">
              <!-- CHỌN HÌNH THỨC THUÊ (Segmented Control) -->
              <div class="d-flex justify-content-center mb-4">
                <div class="rental-segmented" role="tablist" aria-label="Chọn hình thức thuê phòng">
                  <button
                    type="button"
                    role="tab"
                    :aria-selected="form.rentalType === 'HOURLY'"
                    class="rental-seg-btn"
                    :class="{ 'is-active': form.rentalType === 'HOURLY' }"
                    @click="form.rentalType = 'HOURLY'; handleRentalTypeChange()"
                  >
                    <i class="fas fa-clock me-2" aria-hidden="true"></i>Theo giờ
                  </button>
                  <button
                    type="button"
                    role="tab"
                    :aria-selected="form.rentalType === 'DAILY'"
                    class="rental-seg-btn"
                    :class="{ 'is-active': form.rentalType === 'DAILY' }"
                    @click="form.rentalType = 'DAILY'; handleRentalTypeChange()"
                  >
                    <i class="fas fa-moon me-2" aria-hidden="true"></i>Qua đêm / Ngày
                  </button>
                </div>
              </div>

              <!-- CHỌN THỜI GIAN -->
              <div class="row g-3 mb-3">
                <div class="col-12 col-sm-4" v-if="form.rentalType === 'DAILY'">
                  <label for="bookingNights" class="form-label field-label">Số đêm lưu trú</label>
                  <input
                    id="bookingNights"
                    type="number"
                    class="form-control booking-input fw-bold"
                    min="1"
                    v-model="form.numberOfNights"
                    @change="handleNightsChange"
                    required
                  >
                </div>

                <div :class="form.rentalType === 'DAILY' ? 'col-12 col-sm-8' : 'col-12 col-md-6'">
                  <label for="bookingCheckIn" class="form-label field-label">Giờ nhận phòng</label>
                  <input
                    v-if="form.rentalType === 'DAILY'"
                    id="bookingCheckIn"
                    type="date"
                    class="form-control booking-input fw-semibold"
                    v-model="dailyCheckInDate"
                    @change="handleDailyCheckInChange"
                    required
                  >
                  <input
                    v-else
                    id="bookingCheckIn"
                    type="datetime-local"
                    class="form-control booking-input fw-semibold"
                    v-model="form.checkIn"
                    @change="handleDateChange"
                    required
                  >
                  <div v-if="form.rentalType === 'DAILY'" class="form-text small text-body-secondary mt-1">
                    Nhận phòng cố định lúc 14:00 của ngày đã chọn.
                  </div>
                </div>

                <div :class="form.rentalType === 'DAILY' ? 'col-12' : 'col-12 col-md-6'">
                  <label for="bookingCheckOut" class="form-label field-label">Giờ trả phòng</label>
                  <input
                    v-if="form.rentalType === 'DAILY'"
                    id="bookingCheckOut"
                    type="datetime-local"
                    class="form-control booking-input booking-input-readonly fw-semibold"
                    v-model="form.checkOut"
                    readonly
                    required
                  >
                  <input
                    v-else
                    id="bookingCheckOut"
                    type="datetime-local"
                    class="form-control booking-input fw-semibold"
                    v-model="form.checkOut"
                    @change="handleDateChange"
                    required
                  >
                  <div v-if="form.rentalType === 'DAILY'" class="form-text small text-body-secondary mt-1">
                    Trả phòng cố định lúc 12:00 trưa.
                  </div>
                </div>
              </div>

              <!-- TỔNG THỜI GIAN LƯU TRÚ -->
              <div class="stay-duration-banner p-3 mb-4 d-flex align-items-center gap-3">
                <span class="duration-icon d-inline-flex align-items-center justify-content-center flex-shrink-0" aria-hidden="true">
                  <i class="fas fa-hourglass-half"></i>
                </span>
                <div class="small">
                  <span class="text-body-secondary">Tổng thời gian lưu trú: </span>
                  <strong v-if="form.rentalType === 'HOURLY'" class="text-body-emphasis fs-6">{{ bookingData.stayHours }} giờ</strong>
                  <strong v-else class="text-body-emphasis fs-6">{{ form.numberOfNights }} đêm</strong>
                </div>
              </div>

              <!-- THÔNG TIN KHÁCH LƯU TRÚ TỪNG PHÒNG -->
              <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <h3 class="fs-6 fw-bold mb-0 text-body-emphasis">Khách lưu trú từng phòng</h3>
                <span v-if="bookingData.rooms?.length > 1" class="badge badge-luxury rounded-pill px-3 py-1">
                  <i class="fas fa-user-check me-1" aria-hidden="true"></i>Bản thân đại diện tối đa 1 phòng
                </span>
              </div>

              <div v-for="(room, index) in bookingData.rooms" :key="room.id" class="guest-room-box mb-3 overflow-hidden">
                <div class="guest-room-header px-3 py-2 d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <div class="d-flex align-items-center gap-2">
                    <span class="fw-bold text-primary">Phòng {{ room.name }}</span>
                    <span class="text-body-secondary small">· {{ room.roomType?.name }}</span>
                  </div>
                  <span class="badge rounded-pill" :class="form.isForSelfList[index] ? 'bg-success' : 'badge-luxury'">
                    <i :class="form.isForSelfList[index] ? 'fas fa-user me-1' : 'fas fa-user-friends me-1'" aria-hidden="true"></i>
                    {{ form.isForSelfList[index] ? 'Tôi ở phòng này' : 'Đặt cho người đi cùng' }}
                  </span>
                </div>

                <div class="p-3">
                  <!-- Số lượng Người lớn / Trẻ em -->
                  <div class="row g-2 g-sm-3 mb-3">
                    <div class="col-6">
                      <label :for="'adults_' + index" class="form-label field-label">Người lớn</label>
                      <input
                        :id="'adults_' + index"
                        type="number"
                        inputmode="numeric"
                        v-model="form.adultCounts[index]"
                        class="form-control booking-input"
                        min="1"
                        :max="room.roomType?.adultMax"
                        required
                      >
                      <div class="form-text text-xs text-body-secondary">Tối đa {{ room.roomType?.adultMax }} NL</div>
                    </div>
                    <div class="col-6">
                      <label :for="'children_' + index" class="form-label field-label">Trẻ em</label>
                      <input
                        :id="'children_' + index"
                        type="number"
                        inputmode="numeric"
                        v-model="form.childrenCounts[index]"
                        class="form-control booking-input"
                        min="0"
                        :max="room.roomType?.childrenMax"
                        required
                      >
                      <div class="form-text text-xs text-body-secondary">Tối đa {{ room.roomType?.childrenMax }} TE</div>
                    </div>
                  </div>

                  <!-- TÙY CHỌN NGƯỜI ĐẠI DIỆN PHÒNG -->
                  <div class="pt-3 border-top">
                    <div class="field-label mb-2">
                      <i class="fas fa-id-badge text-primary me-1" aria-hidden="true"></i>Ai là người đại diện nhận Phòng {{ room.name }}?
                    </div>

                    <div class="row g-2 mb-2">
                      <div class="col-12 col-sm-6">
                        <label
                          class="radio-card d-flex align-items-center gap-2 p-2 px-3 w-100 cursor-pointer"
                          :class="{ 'is-selected': form.isForSelfList[index] === true }"
                          :for="'self_' + index"
                        >
                          <input
                            class="form-check-input m-0 flex-shrink-0"
                            type="radio"
                            :name="'forSelf_' + index"
                            :id="'self_' + index"
                            :checked="form.isForSelfList[index] === true"
                            @change="selectForSelf(index, true)"
                          >
                          <span class="small fw-semibold">Tôi lưu trú tại phòng này</span>
                        </label>
                      </div>

                      <div class="col-12 col-sm-6">
                        <label
                          class="radio-card d-flex align-items-center gap-2 p-2 px-3 w-100 cursor-pointer"
                          :class="{ 'is-selected': form.isForSelfList[index] === false }"
                          :for="'other_' + index"
                        >
                          <input
                            class="form-check-input m-0 flex-shrink-0"
                            type="radio"
                            :name="'forSelf_' + index"
                            :id="'other_' + index"
                            :checked="form.isForSelfList[index] === false"
                            @change="selectForSelf(index, false)"
                          >
                          <span class="small fw-semibold">Người khác / Người đi cùng</span>
                        </label>
                      </div>
                    </div>

                    <!-- Nếu là Bản thân ở -->
                    <div v-if="form.isForSelfList[index]" class="self-info-note p-2 px-3 small">
                      <i class="fas fa-check-circle text-success me-1" aria-hidden="true"></i>
                      Tự động lấy Họ tên, SĐT và CCCD từ tài khoản của bạn cho Phòng {{ room.name }}.
                    </div>

                    <!-- Nếu là Đặt hộ / Người khác ở -->
                    <div v-else class="other-guest-box p-3 mt-2">
                      <p class="small text-body-secondary mb-2">
                        Nhập thông tin người đại diện nhận <strong>Phòng {{ room.name }}</strong> (thành viên đi cùng sẽ ghi nhận tại quầy Check-in):
                      </p>
                      <div class="row g-2">
                        <div class="col-12 col-md-5">
                          <label :for="'guestName_' + index" class="form-label field-label">Họ và tên <span class="text-danger">*</span></label>
                          <input
                            :id="'guestName_' + index"
                            type="text"
                            v-model="form.guestFullNames[index]"
                            class="form-control booking-input"
                            placeholder="VD: Nguyễn Văn B"
                            required
                          >
                        </div>
                        <div class="col-12 col-sm-6 col-md-3">
                          <label :for="'guestPhone_' + index" class="form-label field-label">Số điện thoại <span class="text-danger">*</span></label>
                          <input
                            :id="'guestPhone_' + index"
                            type="tel"
                            inputmode="tel"
                            v-model="form.guestPhones[index]"
                            class="form-control booking-input"
                            pattern="^\d{9,11}$"
                            title="Số điện thoại từ 9 - 11 chữ số"
                            placeholder="09xxxxxxxx"
                            required
                          >
                        </div>
                        <div class="col-12 col-sm-6 col-md-4">
                          <label :for="'guestPid_' + index" class="form-label field-label">CCCD/Hộ chiếu <span class="fw-normal">(Tùy chọn)</span></label>
                          <input
                            :id="'guestPid_' + index"
                            type="text"
                            v-model="form.guestPids[index]"
                            class="form-control booking-input"
                            minlength="9"
                            maxlength="20"
                            placeholder="Bổ sung tại quầy"
                          >
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- GHI CHÚ THÊM -->
              <div class="mb-4">
                <label for="bookingNote" class="form-label field-label">Ghi chú thêm (Không bắt buộc)</label>
                <textarea
                  id="bookingNote"
                  v-model="form.note"
                  class="form-control booking-input"
                  rows="2"
                  maxlength="255"
                  placeholder="Ví dụ: Yêu cầu phòng tầng cao, nhận phòng sớm..."
                ></textarea>
              </div>

              <!-- TỔNG KẾT TIỀN -->
              <div class="invoice-box p-3 p-md-4 mb-4">
                <h3 class="fs-6 fw-bold mb-3 text-body-emphasis pb-2 border-bottom">
                  <i class="fas fa-file-invoice-dollar text-primary me-2" aria-hidden="true"></i>Chi tiết thanh toán
                </h3>

                <div class="d-flex justify-content-between align-items-center mb-2 small text-body-secondary">
                  <span v-if="form.rentalType === 'HOURLY'">Tiền phòng (Giá gốc × {{ bookingData.stayHours }} giờ):</span>
                  <span v-else>Tiền phòng (Giá gốc × {{ form.numberOfNights }} đêm):</span>
                  <span class="fw-semibold text-body-emphasis">{{ formatPrice(bookingData.originalRoomSubTotal) }}</span>
                </div>

                <div v-if="bookingData.eventSurchargeAmount !== 0" class="d-flex justify-content-between align-items-center mb-2 small">
                  <span class="text-body-secondary">Ưu đãi / Phụ thu sự kiện:</span>
                  <span class="fw-semibold" :class="bookingData.eventSurchargeAmount < 0 ? 'text-success' : 'text-warning'">
                    {{ bookingData.eventSurchargeAmount > 0 ? '+' : '' }}{{ formatPrice(bookingData.eventSurchargeAmount) }}
                  </span>
                </div>

                <div class="invoice-dashed my-3"></div>

                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="fw-bold text-body-emphasis">Tổng cộng:</span>
                  <span class="fw-bold text-danger fs-5">{{ formatPrice(bookingData.totalPrice) }}</span>
                </div>

                <div class="deposit-highlight p-2 px-3 my-2 d-flex justify-content-between align-items-center">
                  <span class="fw-semibold text-body-emphasis small">Thanh toán đặt cọc ngay:</span>
                  <span class="fw-bold text-primary fs-5">{{ formatPrice(bookingData.depositAmount) }}</span>
                </div>

                <div class="d-flex justify-content-between align-items-center pt-1">
                  <span class="text-body-secondary small">Thanh toán khi trả phòng (Check-out):</span>
                  <span class="fw-semibold text-body-secondary small">{{ formatPrice(bookingData.remainingAmount) }}</span>
                </div>
              </div>

              <!-- NÚT HÀNH ĐỘNG -->
              <button
                type="submit"
                class="btn btn-accent w-100 confirm-submit-btn fw-bold text-uppercase tracking-wider shadow-sm"
                :disabled="isSubmitting || !bookingData.bookingAvailable"
              >
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                <i v-else class="fas fa-check-circle me-2" aria-hidden="true"></i>
                <span>Xác nhận đặt phòng</span>
              </button>

              <router-link to="/rooms" class="btn btn-outline-secondary w-100 mt-2 py-2 fw-semibold">
                <i class="fas fa-arrow-left me-2" aria-hidden="true"></i>Chọn lại phòng khác
              </router-link>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL LỖI / PHẠT -->
    <div
      v-if="showErrorModal"
      class="modal fade show d-block error-modal-backdrop"
      tabindex="-1"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="bookingErrorTitle"
    >
      <div class="modal-dialog modal-dialog-centered modal-sm px-2">
        <div class="modal-content overflow-hidden">
          <div class="bg-danger py-4 text-center text-white">
            <i class="fas fa-user-lock mb-2" style="font-size: 2.75rem;" aria-hidden="true"></i>
            <h4 id="bookingErrorTitle" class="fs-5 fw-bold mb-0 px-2">{{ errorTitle }}</h4>
          </div>

          <div class="modal-body p-4">
            <div v-if="errorMessage.includes('|')" class="text-start small">
              <div v-for="(line, idx) in errorMessage.split('|')" :key="idx" class="mb-3">
                <div v-if="idx === 0" class="fw-bold text-danger text-center fs-6 mb-3">{{ line }}</div>
                <div v-else-if="idx === 1" class="d-flex gap-2">
                  <i class="fas fa-exclamation-circle text-danger mt-1 flex-shrink-0" aria-hidden="true"></i>
                  <span class="fw-semibold text-body-emphasis">{{ line }}</span>
                </div>
                <div v-else-if="idx === 2" class="d-flex gap-2">
                  <i class="fas fa-clock text-warning mt-1 flex-shrink-0" aria-hidden="true"></i>
                  <span class="text-body-secondary">{{ line }}</span>
                </div>
                <div v-else-if="idx === 3" class="d-flex gap-2">
                  <i class="fas fa-headset text-primary mt-1 flex-shrink-0" aria-hidden="true"></i>
                  <span class="text-body-secondary fst-italic">{{ line }}</span>
                </div>
              </div>
            </div>

            <p v-else class="text-body-secondary mb-0 text-center" style="font-size: 0.9375rem;">
              {{ errorMessage }}
            </p>
          </div>

          <div class="modal-footer error-modal-footer border-0 d-flex justify-content-center py-3">
            <button type="button" class="btn btn-danger px-5 fw-bold rounded-pill" @click="showErrorModal = false">
              Đã hiểu
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../../utils/axios'

const route = useRoute()
const router = useRouter()

const isLoading = ref(true)
const isSubmitting = ref(false)
const errorMsg = ref('')
const bookingData = ref({})
let isInitialLoad = true

const showErrorModal = ref(false)
const errorMessage = ref('')
const errorTitle = ref('Từ chối đặt phòng')

const dailyCheckInDate = ref('')
const activeImageIndex = ref({})
const previewRoomIndex = ref(0)

const currentPreviewRoom = computed(() => {
  const list = bookingData.value?.rooms || []
  if (list.length === 0) return null
  return list[previewRoomIndex.value] || list[0]
})

const form = ref({
  roomId: [],
  checkIn: '',
  checkOut: '',
  rentalType: 'HOURLY',
  numberOfNights: 1,
  adultCounts: [],
  childrenCounts: [],
  isForSelfList: [],
  guestFullNames: [],
  guestPhones: [],
  guestPids: [],
  note: ''
})

// Định dạng ngày giờ dễ đọc cho phần Tóm tắt lịch trình cột trái
const formatDisplayDateTime = (isoStr) => {
  if (!isoStr) return '--/--/---- --:--'
  const d = new Date(isoStr)
  if (isNaN(d.getTime())) return isoStr
  return d.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour12: false
  })
}

// Đảm bảo chỉ tối đa 1 phòng được chọn "Tôi lưu trú tại phòng này"
const selectForSelf = (targetIdx, val) => {
  if (val === true) {
    form.value.isForSelfList = form.value.isForSelfList.map((_, i) => i === targetIdx)
  } else {
    form.value.isForSelfList[targetIdx] = false
  }
}

const formatPrice = (price) => new Intl.NumberFormat('vi-VN').format(price || 0) + 'đ'
const formatForInput = (isoString) => (isoString ? isoString.substring(0, 16) : '')

const defaultImage = 'https://api.ct296.id.vn/image/default_room.jpg'

const getRoomImageList = (room) => {
  if (!room || !room.images || room.images.length === 0) return [defaultImage]
  const sorted = [...room.images].sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0))
  return sorted.map(img => {
    const imgPath = typeof img === 'string' ? img : img.imagePath
    if (!imgPath) return defaultImage
    return imgPath.startsWith('http') ? imgPath : `https://api.ct296.id.vn${imgPath}`
  })
}

const getCurrentRoomImage = (room) => {
  const list = getRoomImageList(room)
  const idx = activeImageIndex.value[room.id] || 0
  return list[idx] || defaultImage
}

const prevRoomImage = (room) => {
  const list = getRoomImageList(room)
  if (list.length <= 1) return
  const current = activeImageIndex.value[room.id] || 0
  activeImageIndex.value[room.id] = (current - 1 + list.length) % list.length
}

const nextRoomImage = (room) => {
  const list = getRoomImageList(room)
  if (list.length <= 1) return
  const current = activeImageIndex.value[room.id] || 0
  activeImageIndex.value[room.id] = (current + 1) % list.length
}

const handleImageError = (e) => {
  e.target.src = defaultImage
}

const applyDailyFixedTimes = () => {
  let datePartCheckIn = ''
  if (dailyCheckInDate.value) {
    datePartCheckIn = dailyCheckInDate.value
  } else if (form.value.checkIn) {
    datePartCheckIn = form.value.checkIn.split('T')[0]
    dailyCheckInDate.value = datePartCheckIn
  } else {
    return
  }

  form.value.checkIn = `${datePartCheckIn}T14:00`

  const ciDate = new Date(datePartCheckIn)
  ciDate.setDate(ciDate.getDate() + form.value.numberOfNights)

  const year = ciDate.getFullYear()
  const month = String(ciDate.getMonth() + 1).padStart(2, '0')
  const day = String(ciDate.getDate()).padStart(2, '0')
  const datePartCheckOut = `${year}-${month}-${day}`

  form.value.checkOut = `${datePartCheckOut}T12:00`
}

const handleDailyCheckInChange = () => {
  if (dailyCheckInDate.value) {
    applyDailyFixedTimes()
    fetchCalculation()
  }
}

const handleDateChange = () => {
  if (form.value.checkIn && form.value.checkOut) {
    if (form.value.rentalType === 'DAILY') {
      applyDailyFixedTimes()
    }
    const ci = new Date(form.value.checkIn)
    const co = new Date(form.value.checkOut)

    if (co <= ci) {
      errorMsg.value = ''
      bookingData.value.conflictMessage = 'Giờ trả phòng phải sau giờ nhận phòng!'
      bookingData.value.bookingAvailable = false
      return
    }
    fetchCalculation()
  }
}

const handleRentalTypeChange = () => {
  if (form.value.rentalType === 'DAILY') {
    applyDailyFixedTimes()
  }
  fetchCalculation()
}

const handleNightsChange = () => {
  if (form.value.rentalType === 'DAILY' && form.value.numberOfNights > 0) {
    applyDailyFixedTimes()
    fetchCalculation()
  }
}

const fetchCalculation = async () => {
  try {
    let ci = form.value.checkIn
    let co = form.value.checkOut
    if (ci && ci.length === 16) ci += ':00'
    if (co && co.length === 16) co += ':00'

    const payload = {
      roomId: form.value.roomId,
      checkIn: ci || null,
      checkOut: co || null,
      rentalType: form.value.rentalType,
      numberOfNights: form.value.numberOfNights
    }

    const res = await api.post('/api/customer/booking/calculate', payload)
    bookingData.value = res.data

    if (isInitialLoad) {
      form.value.checkIn = formatForInput(res.data.checkIn)
      form.value.checkOut = formatForInput(res.data.checkOut)
      if (form.value.checkIn) {
        dailyCheckInDate.value = form.value.checkIn.split('T')[0]
      }
      const rooms = res.data.rooms || []
      previewRoomIndex.value = 0
      form.value.adultCounts = rooms.map(() => 1)
      form.value.childrenCounts = rooms.map(() => 0)
      form.value.isForSelfList = rooms.map((_, idx) => idx === 0)
      form.value.guestFullNames = rooms.map(() => '')
      form.value.guestPhones = rooms.map(() => '')
      form.value.guestPids = rooms.map(() => '')
      isInitialLoad = false
    }
  } catch (error) {
    errorMsg.value = error.response?.data?.error || 'Không thể tải thông tin đặt phòng.'
  } finally {
    isLoading.value = false
  }
}

const submitBooking = async () => {
  isSubmitting.value = true
  try {
    let ci = form.value.checkIn
    let co = form.value.checkOut
    if (ci && ci.length === 16) ci += ':00'
    if (co && co.length === 16) co += ':00'

    const payload = {
      roomId: form.value.roomId,
      checkIn: ci,
      checkOut: co,
      rentalType: form.value.rentalType,
      adultCounts: form.value.adultCounts,
      childrenCounts: form.value.childrenCounts,
      isForSelfList: form.value.isForSelfList,
      guestFullNames: form.value.guestFullNames,
      guestPhones: form.value.guestPhones,
      guestPids: form.value.guestPids,
      note: form.value.note
    }

    const res = await api.post('/api/customer/booking/confirm', payload)
    if (res.data.paymentUrl) {
      window.location.href = res.data.paymentUrl
    } else {
      router.push('/customer/profile?status=success')
    }
  } catch (error) {
    errorMessage.value = error.response?.data?.error || 'Có lỗi xảy ra khi xác nhận đặt phòng.'
    showErrorModal.value = true
  } finally {
    isSubmitting.value = false
  }
}

onMounted(() => {
  const qRooms = route.query.roomId
  if (!qRooms) {
    errorMsg.value = 'Bạn chưa chọn phòng nào!'
    isLoading.value = false
    return
  }
  form.value.roomId = Array.isArray(qRooms) ? qRooms : [qRooms]
  if (route.query.checkIn) {
    form.value.checkIn = route.query.checkIn.substring(0, 16)
    dailyCheckInDate.value = form.value.checkIn.split('T')[0]
  }
  if (route.query.checkOut) {
    form.value.checkOut = route.query.checkOut.substring(0, 16)
  }
  if (route.query.rentalType) {
    form.value.rentalType = route.query.rentalType
  }
  fetchCalculation()
})
</script>

<style scoped>
.booking-page {
  background-color: var(--color-bg);
}

.back-link {
  color: var(--color-primary-text);
  min-height: 36px;
}

.back-link:hover {
  text-decoration: underline !important;
}

.page-heading {
  font-size: clamp(1.55rem, 4vw, 2.1rem);
}

.error-icon-circle {
  width: 64px;
  height: 64px;
  background-color: rgba(220, 38, 38, 0.12);
  color: var(--color-danger-text);
}

/* CỘT TRÁI BÁM DÍNH TRÊN DESKTOP ĐỂ KHÔNG BỊ HỤT KHOẢNG TRỐNG KHI CUỘN */
@media (min-width: 992px) {
  .booking-left-rail {
    position: sticky;
    top: 84px;
  }
}

/* Chuyển đổi giữa nhiều phòng đã chọn */
.room-switch-pill {
  min-height: 38px;
  padding: 0.35rem 0.85rem;
  border-radius: var(--radius-pill);
  font-size: 0.85rem;
  font-weight: 600;
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  color: var(--color-text-muted);
}

.room-switch-pill.is-active {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-on-primary);
}

/* KHỐI 1: ẢNH LỚN TRÀN NGANG & ĐƠN GIÁ */
.room-hero-img {
  height: 220px;
}

@media (min-width: 768px) {
  .room-hero-img {
    height: 245px;
  }
}

.room-top-badges {
  position: absolute;
  top: 12px;
  left: 12px;
  right: 12px;
  z-index: 4;
  pointer-events: none;
}

.overlay-glass-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.75rem;
  border-radius: var(--radius-pill);
  font-size: 0.8rem;
  font-weight: 600;
  background-color: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  color: #ffffff;
  white-space: nowrap;
}

.overlay-deposit-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.75rem;
  border-radius: var(--radius-pill);
  font-size: 0.8rem;
  font-weight: 700;
  background-color: var(--color-danger);
  color: #ffffff;
  box-shadow: var(--shadow-xs);
  white-space: nowrap;
}

.room-type-pill {
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  font-weight: 600;
  font-size: 0.8125rem;
}

.rate-box {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  transition: border-color var(--duration-fast) var(--ease-standard),
              background-color var(--duration-fast) var(--ease-standard);
}

.rate-box.is-highlighted {
  background-color: var(--color-primary-subtle);
  border-color: var(--color-primary);
}

/* KHỐI 2: THÔNG SỐ & TIỆN NGHI */
.section-card-title {
  font-size: 0.95rem;
}

.spec-tile {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.spec-tile-icon {
  color: var(--color-primary-text);
  font-size: 1rem;
}

.amenity-row {
  padding: 0.35rem 0.5rem;
  border-radius: var(--radius-xs);
  background-color: var(--color-surface-muted);
}

.amenity-check {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: rgba(21, 128, 61, 0.14);
  color: var(--color-success-text);
  font-size: 0.68rem;
}

/* KHỐI 3: TÓM TẮT LỊCH TRÌNH & CHÍNH SÁCH */
.timeline-box {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.timeline-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.dot-checkin {
  background-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-subtle);
}

.dot-checkout {
  background-color: var(--color-danger);
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.16);
}

.hold-notice {
  background-color: var(--color-accent-subtle);
  color: var(--color-accent-text);
  border: 1px solid var(--color-accent-border);
  border-radius: var(--radius-md);
}

/* SEGMENTED TABS */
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
              color var(--duration-fast) var(--ease-standard);
}

.rental-seg-btn.is-active {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  box-shadow: var(--shadow-xs);
}

/* INPUTS */
.field-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-text-muted);
  margin-bottom: 0.3rem;
}

.booking-input {
  min-height: 46px;
  font-size: 0.95rem;
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  color: var(--color-text);
}

@media (max-width: 767.98px) {
  .booking-input {
    font-size: 1rem;
  }
}

.booking-input-readonly {
  opacity: 0.85;
}

.stay-duration-banner {
  background-color: var(--color-primary-subtle);
  border: 1px solid rgba(59, 130, 246, 0.22);
  border-radius: var(--radius-md);
}

.duration-icon {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-sm);
  background-color: var(--color-primary);
  color: var(--color-on-primary);
}

/* GUEST ROOM BOX */
.guest-room-box {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.guest-room-header {
  background-color: var(--color-surface-muted);
  border-bottom: 1px solid var(--color-border);
}

.radio-card {
  min-height: 48px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-muted);
  color: var(--color-text);
  transition: border-color var(--duration-fast) var(--ease-standard),
              background-color var(--duration-fast) var(--ease-standard);
}

.radio-card.is-selected {
  border-color: var(--color-primary);
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
}

.self-info-note {
  background-color: rgba(21, 128, 61, 0.1);
  border: 1px solid rgba(21, 128, 61, 0.25);
  border-radius: var(--radius-sm);
  color: var(--color-text);
}

.other-guest-box {
  background-color: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

/* HÓA ĐƠN CHI TIẾT */
.invoice-box {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.invoice-dashed {
  border-bottom: 1px dashed var(--color-border-strong);
}

.deposit-highlight {
  background-color: var(--color-primary-subtle);
  border-radius: var(--radius-sm);
}

.confirm-submit-btn {
  min-height: 50px;
  font-size: 0.95rem;
}

.border-top,
.border-bottom {
  border-color: var(--color-border) !important;
}

/* NÚT SLIDER ẢNH */
.slider-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 42px;
  height: 42px;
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

/* MODAL LỖI */
.error-modal-backdrop {
  background: rgba(2, 6, 23, 0.65);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 1060;
}

.error-modal-footer {
  background-color: var(--color-surface-muted);
}

.object-fit-cover {
  object-fit: cover;
}
</style>
