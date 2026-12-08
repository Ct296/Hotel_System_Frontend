<template>
  <div class="customer-profile-page">
    <!-- TRẠNG THÁI TẢI -->
    <div v-if="isLoading" class="d-flex align-items-center justify-content-center py-5" style="min-height: 60vh;">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Đang tải...</span>
      </div>
    </div>

    <!-- KHUNG SPLIT-PANE: CỘT TRÁI ĐỨNG YÊN TUYỆT ĐỐI, CỘT PHẢI CUỘN ĐỘC LẬP TRÊN DESKTOP -->
    <div v-else class="profile-split-shell">
      <!-- ===================================================================
           CỘT TRÁI: SIDEBAR HỒ SƠ ĐỨNG YÊN (Trên Mobile chuyển thành thẻ gọn + Tab ngang)
           =================================================================== -->
      <aside class="profile-sidebar-pane" aria-label="Điều hướng hồ sơ cá nhân">
        <!-- Thẻ nhận diện thành viên -->
        <div class="profile-user-summary p-3 mb-3">
          <div class="d-flex d-lg-block align-items-center gap-3 text-start text-lg-center">
            <img
              :src="getImageUrl(currentUser.avatar)"
              @error="handleImageError"
              alt="Ảnh đại diện khách hàng"
              class="profile-avatar rounded-circle object-fit-cover flex-shrink-0 mx-lg-auto mb-lg-3"
            >
            <div class="min-w-0 flex-grow-1">
              <h1 class="fs-6 fw-bold text-body-emphasis mb-1 text-truncate">
                {{ currentUser.lastName }} {{ currentUser.firstName }}
              </h1>
              <p class="text-body-secondary small mb-2 text-truncate">{{ currentUser.email }}</p>
              <span class="badge badge-luxury rounded-pill px-3 py-1">
                <i class="fas fa-crown me-1" aria-hidden="true"></i>Hạng {{ nextTierProgress.currentTierName }}
              </span>
            </div>
          </div>
        </div>

        <!-- Thanh Tab điều hướng -->
        <nav class="profile-tab-nav" role="tablist" aria-label="Danh mục hồ sơ khách hàng">
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'membership'"
            class="profile-tab-btn"
            :class="{ 'is-active': activeTab === 'membership' }"
            @click="switchTab('membership')"
          >
            <i class="fas fa-medal profile-tab-icon" aria-hidden="true"></i>
            <span>Hạng thành viên</span>
          </button>

          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'bookings'"
            class="profile-tab-btn"
            :class="{ 'is-active': activeTab === 'bookings' }"
            @click="switchTab('bookings')"
          >
            <i class="fas fa-file-invoice-dollar profile-tab-icon" aria-hidden="true"></i>
            <span>Đặt phòng &amp; HĐ</span>
            <span v-if="rentals.length > 0" class="badge rounded-pill ms-auto tab-count-pill">
              {{ rentals.length }}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'overview'"
            class="profile-tab-btn"
            :class="{ 'is-active': activeTab === 'overview' }"
            @click="switchTab('overview')"
          >
            <i class="fas fa-id-card profile-tab-icon" aria-hidden="true"></i>
            <span>Thông tin cá nhân</span>
          </button>

          <hr class="my-2 d-none d-lg-block border-secondary-subtle w-100">

          <router-link to="/customer/settings" class="profile-tab-btn text-decoration-none">
            <i class="fas fa-sliders-h profile-tab-icon" aria-hidden="true"></i>
            <span>Chỉnh sửa &amp; Cài đặt</span>
          </router-link>

          <button
            type="button"
            class="profile-tab-btn text-danger d-none d-lg-flex mt-auto"
            @click="logout"
          >
            <i class="fas fa-sign-out-alt profile-tab-icon text-danger" aria-hidden="true"></i>
            <span>Đăng xuất</span>
          </button>
        </nav>
      </aside>

      <!-- ===================================================================
           CỘT PHẢI: VÙNG NỘI DUNG CUỘN ĐỘC LẬP
           =================================================================== -->
      <section class="profile-main-pane">
        <div class="profile-main-inner">
          <!-- Thông báo -->
          <div v-if="notification.message" :class="`alert alert-${notification.type} shadow-sm fw-semibold alert-dismissible fade show mb-3`" role="alert">
            <i :class="notification.type === 'success' ? 'fas fa-check-circle me-1' : 'fas fa-exclamation-triangle me-1'" aria-hidden="true"></i>
            {{ notification.message }}
            <button type="button" class="btn-close" @click="notification.message = ''" aria-label="Đóng thông báo"></button>
          </div>

          <!-- ==================== TAB 1: HẠNG THÀNH VIÊN ==================== -->
          <div v-if="activeTab === 'membership'">
            <!-- Banner tổng quan Hạng hiện tại (Đã sửa watermark vương miện mờ tinh tế, không đè chữ) -->
            <div class="tier-banner rounded-4 text-white p-4 mb-3 position-relative overflow-hidden">
              <i class="fas fa-crown tier-bg-watermark" aria-hidden="true"></i>

              <div class="position-relative z-1">
                <div class="d-flex align-items-center mb-2">
                  <i class="fas fa-gem me-2 text-warning" aria-hidden="true"></i>
                  <span class="text-xs fw-bold text-uppercase tracking-wider banner-muted-text">Đặc quyền Thành viên ITHotel</span>
                </div>
                <h2 class="font-serif fw-bold mb-1 fs-2">{{ nextTierProgress.currentTierName }}</h2>
                <p class="mb-3 banner-muted-text small">Chi tiêu được cộng dồn tự động từ các hóa đơn lưu trú hoàn tất.</p>

                <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 pt-3 tier-banner-divider">
                  <div>
                    <div class="text-xs banner-muted-text mb-1">Chi tiêu tích lũy</div>
                    <div class="h4 fw-bold mb-0 text-white">{{ formatPrice(nextTierProgress.totalSpending) }}</div>
                  </div>
                  <div class="text-start text-sm-end">
                    <div class="text-xs banner-muted-text mb-1">Trạng thái thẻ</div>
                    <span class="status-active-pill d-inline-flex align-items-center gap-1 rounded-pill px-3 py-1 fw-bold small">
                      <span class="active-dot" aria-hidden="true"></span>
                      <span>Đang hoạt động</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Thanh tiến trình thăng hạng -->
            <div class="surface-card p-3 p-md-4 mb-4">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="fw-bold text-body-emphasis small">
                  Tiến trình lên hạng <span class="text-primary">{{ nextTierProgress.nextTierName || 'Cao nhất' }}</span>
                </span>
                <span class="fw-bold text-primary small">{{ nextTierProgress.percent }}%</span>
              </div>
              <div class="progress mb-2" style="height: 10px; background-color: var(--color-surface-muted);">
                <div
                  class="progress-bar bg-primary rounded-pill"
                  role="progressbar"
                  :style="{ width: nextTierProgress.percent + '%' }"
                  :aria-valuenow="nextTierProgress.percent"
                  aria-valuemin="0"
                  aria-valuemax="100"
                ></div>
              </div>
              <p v-if="nextTierProgress.nextTier" class="text-body-secondary small mb-0">
                Tích lũy thêm <strong class="text-body-emphasis">{{ formatPrice(nextTierProgress.neededAmount) }}</strong> để mở khóa quyền lợi hạng <strong>{{ nextTierProgress.nextTierName }}</strong>.
              </p>
              <p v-else class="text-success fw-bold small mb-0">
                <i class="fas fa-medal me-1" aria-hidden="true"></i>Chúc mừng! Bạn đã đạt hạng thành viên cao nhất của ITHotel.
              </p>
            </div>

            <!-- DẢI THẺ HẠNG THÀNH VIÊN NẰM NGANG (PHONG CÁCH GÓI CHATGPT - DỮ LIỆU 100% TỪ CSDL) -->
            <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div>
                <h3 class="fs-5 fw-bold text-body-emphasis mb-0">Các gói Hạng thành viên &amp; Đặc quyền</h3>
                <p class="text-body-secondary small mb-0">
                  So sánh quyền lợi tích lũy qua {{ allTiers.length || 0 }} cấp bậc thành viên trong hệ thống
                </p>
              </div>
              <!-- Nút trượt ngang tiện lợi -->
              <div v-if="allTiers.length > 0" class="d-flex align-items-center gap-2">
                <button
                  type="button"
                  class="btn tier-scroll-btn d-inline-flex align-items-center justify-content-center"
                  @click="scrollTiers(-1)"
                  aria-label="Cuộn sang trái xem hạng trước"
                >
                  <i class="fas fa-chevron-left" aria-hidden="true"></i>
                </button>
                <button
                  type="button"
                  class="btn tier-scroll-btn d-inline-flex align-items-center justify-content-center"
                  @click="scrollTiers(1)"
                  aria-label="Cuộn sang phải xem hạng cao hơn"
                >
                  <i class="fas fa-chevron-right" aria-hidden="true"></i>
                </button>
              </div>
            </div>

            <div v-if="allTiers.length === 0" class="surface-card p-4 text-center text-body-secondary small">
              <i class="fas fa-database me-2" aria-hidden="true"></i>Chưa tải được danh sách cấu hình hạng thẻ từ cơ sở dữ liệu.
            </div>

            <div v-else class="tier-plans-track pb-3" ref="tierTrackRef">
              <article
                v-for="(tier, idx) in allTiers"
                :key="tier.id"
                class="tier-plan-wrapper"
                :class="{
                  'is-current-plan': isCurrentTier(tier),
                  'is-next-plan': isNextTier(tier)
                }"
              >
                <!-- Ruy-băng đỉnh thẻ (Giống gói Business nổi bật của ChatGPT) -->
                <div v-if="isCurrentTier(tier)" class="plan-top-ribbon ribbon-current">
                  <i class="fas fa-check-circle me-1" aria-hidden="true"></i>Hạng thẻ hiện tại của bạn
                </div>
                <div v-else-if="isNextTier(tier)" class="plan-top-ribbon ribbon-next">
                  <i class="fas fa-bolt me-1" aria-hidden="true"></i>Mục tiêu thăng hạng tiếp theo
                </div>
                <div v-else class="plan-top-spacer" aria-hidden="true"></div>

                <!-- Thân thẻ dọc kiểu Pricing Plan -->
                <div class="tier-plan-card d-flex flex-column flex-grow-1 p-4">
                  <!-- Tên hạng từ CSDL -->
                  <div class="d-flex align-items-center justify-content-between mb-1">
                    <h4 class="plan-headline fw-bold text-body-emphasis mb-0 d-flex align-items-center gap-2">
                      <i class="fas fa-gem" :class="getTierColor(tier.name)" aria-hidden="true"></i>
                      <span>Hạng {{ tier.name }}</span>
                    </h4>
                    <span v-if="Number(tier.discount) >= 15" class="badge badge-luxury rounded-pill">VIP</span>
                  </div>

                  <p class="text-body-secondary small mb-3">
                    {{ Number(tier.condition) <= 0 ? 'Mở khóa mặc định khi đăng ký tài khoản' : `Chi tiêu tích lũy từ ${formatPrice(tier.condition)}` }}
                  </p>

                  <!-- Nút trạng thái hình viên thuốc (Giống "Gói đang dùng" / "Nhận ưu đãi" trên ChatGPT) -->
                  <div class="mb-4">
                    <div v-if="isCurrentTier(tier)" class="plan-pill-btn pill-current w-100">
                      <i class="fas fa-check me-2" aria-hidden="true"></i>Hạng đang áp dụng
                    </div>
                    <router-link v-else-if="isNextTier(tier)" to="/rooms" class="btn btn-primary rounded-pill w-100 fw-bold py-2">
                      <i class="fas fa-wand-magic-sparkles me-2" aria-hidden="true"></i>Đặt phòng thăng hạng
                    </router-link>
                    <div v-else-if="isUnlockedTier(tier)" class="plan-pill-btn pill-unlocked w-100">
                      <i class="fas fa-unlock me-2" aria-hidden="true"></i>Đã vượt qua mốc này
                    </div>
                    <div v-else class="plan-pill-btn pill-locked w-100">
                      Cần thêm {{ formatPrice(Math.max(0, Number(tier.condition) - nextTierProgress.totalSpending)) }}
                    </div>
                  </div>

                  <!-- Con số Ưu đãi lớn & Hộp điều kiện chi tiêu từ CSDL -->
                  <div class="plan-rate-box p-3 mb-4">
                    <div class="d-flex align-items-baseline gap-1 mb-1">
                      <span class="plan-discount-num fw-bold text-body-emphasis">
                        {{ Number(tier.discount) > 0 ? `-${formatDiscount(tier.discount)}%` : '0%' }}
                      </span>
                      <span class="text-body-secondary small">/ giá thuê phòng</span>
                    </div>
                    <div class="d-flex justify-content-between align-items-center pt-2 border-top small">
                      <span class="text-body-secondary">Mốc tích lũy:</span>
                      <strong class="text-primary">{{ Number(tier.condition) <= 0 ? '0 đ (Mặc định)' : formatPrice(tier.condition) }}</strong>
                    </div>
                  </div>

                  <!-- Khung kế thừa quyền lợi cấp trước + Danh sách quyền lợi mới từ CSDL -->
                  <div v-if="idx === 0" class="text-xs fw-bold text-uppercase tracking-wider text-body-secondary mb-2">
                    Quyền lợi khởi đầu
                  </div>
                  <div v-else class="plan-inherit-box d-flex align-items-start gap-2 p-2 px-3 mb-3 small">
                    <i class="fas fa-layer-group mt-1 flex-shrink-0" aria-hidden="true"></i>
                    <span>
                      Được hưởng <strong>mọi quyền lợi hạng {{ allTiers[idx - 1].name }}</strong>, cùng các quyền lợi mới:
                    </span>
                  </div>

                  <ul class="list-unstyled mb-0 d-flex flex-column gap-2 flex-grow-1">
                    <li v-if="Number(tier.discount) > 0" class="d-flex align-items-start gap-2 small">
                      <i class="fas fa-percent plan-perk-icon mt-1 flex-shrink-0" aria-hidden="true"></i>
                      <span class="fw-semibold text-body-emphasis">
                        Giảm trực tiếp {{ formatDiscount(tier.discount) }}% đơn giá thuê phòng
                      </span>
                    </li>
                    <li v-for="(perkText, pIdx) in parseTierBenefits(tier.benefit)" :key="pIdx" class="d-flex align-items-start gap-2 small">
                      <i :class="idx > 0 ? 'fas fa-plus-circle' : 'fas fa-check-circle'" class="plan-perk-icon mt-1 flex-shrink-0" aria-hidden="true"></i>
                      <span class="text-body-secondary">{{ perkText }}</span>
                    </li>
                    <li v-if="Number(tier.discount) <= 0 && parseTierBenefits(tier.benefit).length === 0" class="text-body-secondary small fst-italic">
                      Chưa cập nhật mô tả quyền lợi bổ sung.
                    </li>
                  </ul>
                </div>
              </article>
            </div>
          </div>

          <!-- ==================== TAB 2: THÔNG TIN CÁ NHÂN ==================== -->
          <div v-if="activeTab === 'overview'">
            <div class="surface-card p-3 p-md-4">
              <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4 pb-3 border-bottom">
                <h2 class="fs-5 fw-bold mb-0 text-body-emphasis">Thông tin cá nhân</h2>
                <router-link to="/customer/settings" class="btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold">
                  <i class="fas fa-pen me-1" aria-hidden="true"></i>Cập nhật hồ sơ
                </router-link>
              </div>
              <div class="row g-3">
                <div class="col-12 col-sm-6">
                  <span class="field-label">Họ và tên</span>
                  <div class="readonly-box">{{ currentUser.lastName }} {{ currentUser.firstName }}</div>
                </div>
                <div class="col-12 col-sm-6">
                  <span class="field-label">Email</span>
                  <div class="readonly-box text-truncate">{{ currentUser.email }}</div>
                </div>
                <div class="col-12 col-sm-6">
                  <span class="field-label">Số điện thoại</span>
                  <div class="readonly-box">{{ currentUser.phoneNumber || 'Chưa cập nhật' }}</div>
                </div>
                <div class="col-12 col-sm-6">
                  <span class="field-label">CCCD / Hộ chiếu</span>
                  <div class="readonly-box">{{ currentUser.pid || 'Chưa cập nhật' }}</div>
                </div>
                <div class="col-6 col-sm-4">
                  <span class="field-label">Giới tính</span>
                  <div class="readonly-box">{{ getGenderLabel(currentUser.sex) }}</div>
                </div>
                <div class="col-6 col-sm-4">
                  <span class="field-label">Ngày sinh</span>
                  <div class="readonly-box">{{ formatDateOnly(currentUser.dateOfBirth) }}</div>
                </div>
                <div class="col-12 col-sm-4">
                  <span class="field-label">Quốc tịch</span>
                  <div class="readonly-box">{{ currentUser.nationality || 'Chưa cập nhật' }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- ==================== TAB 3: BOOKING & HÓA ĐƠN ==================== -->
          <div v-if="activeTab === 'bookings'">
            <div class="surface-card p-3 p-md-4">
              <!-- Header + Bộ lọc -->
              <div class="mb-4 pb-3 border-bottom">
                <h2 class="fs-5 fw-bold mb-1 text-body-emphasis">
                  <i class="fas fa-file-invoice-dollar text-primary me-2" aria-hidden="true"></i>Lịch sử Đặt phòng &amp; Hóa đơn
                </h2>
                <p class="small text-body-secondary mb-3">
                  Tra cứu phòng, khách lưu trú, hóa đơn và thanh toán tiền cọc trực tuyến.
                </p>

                <div class="row g-2">
                  <div class="col-12 col-sm-5 col-md-4">
                    <select v-model="statusFilter" class="form-select filter-input fw-semibold" aria-label="Lọc theo trạng thái đơn">
                      <option value="ALL">Tất cả trạng thái</option>
                      <option value="PENDING">Chờ đóng cọc</option>
                      <option value="CONFIRMED">Đã chốt cọc</option>
                      <option value="STAYING">Đang lưu trú</option>
                      <option value="COMPLETED">Đã hoàn tất</option>
                      <option value="CANCELLED">Đã hủy</option>
                    </select>
                  </div>
                  <div class="col-12 col-sm-7 col-md-8">
                    <div class="input-group">
                      <span class="input-group-text filter-addon" aria-hidden="true">
                        <i class="fas fa-search"></i>
                      </span>
                      <input
                        type="text"
                        v-model="searchQuery"
                        class="form-control filter-input"
                        placeholder="Tìm mã đơn, số phòng, tên khách, mã HĐ..."
                        aria-label="Tìm kiếm đơn đặt phòng"
                      >
                      <button v-if="searchQuery" class="btn btn-outline-secondary" type="button" @click="searchQuery = ''" aria-label="Xóa tìm kiếm">
                        <i class="fas fa-times" aria-hidden="true"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Khi trống -->
              <div v-if="filteredRentals.length === 0" class="empty-box text-center py-4 px-3">
                <i class="fas fa-receipt fs-3 mb-2 opacity-50 d-block" aria-hidden="true"></i>
                <span v-if="searchQuery || statusFilter !== 'ALL'">Không tìm thấy đơn đặt phòng nào khớp với bộ lọc hiện tại.</span>
                <span v-else>Bạn chưa có lượt đặt phòng nào.</span>
              </div>

              <template v-else>
                <!-- GIAO DIỆN THẺ TRÊN ĐIỆN THOẠI (< 768px) -->
                <div class="d-flex flex-column gap-3 d-md-none">
                  <article v-for="r in filteredRentals" :key="'mob-' + r.id" class="mobile-rental-card p-3">
                    <div class="d-flex justify-content-between align-items-start gap-2 mb-2 pb-2 border-bottom">
                      <div>
                        <div class="fw-bold text-primary">{{ r.id }}</div>
                        <span class="text-xs text-body-secondary">
                          {{ r.isBooking ? 'Đặt trực tuyến' : 'Nhận tại quầy' }}
                        </span>
                      </div>
                      <span class="badge rounded-pill px-3 py-1" :class="getRentalStatusClass(r)">
                        {{ getRentalStatusText(r) }}
                      </span>
                    </div>

                    <div class="small mb-2" v-if="r.rentalDetails?.length > 0">
                      <div v-for="(d, i) in r.rentalDetails" :key="i" class="mb-1">
                        <span class="badge bg-primary-subtle text-primary me-1">P.{{ d.room?.name || 'N/A' }}</span>
                        <strong class="text-body-emphasis">{{ d.room?.roomType?.name }}</strong>
                        <span v-if="d.rentalGuests?.length > 0" class="text-body-secondary">
                          · {{ d.rentalGuests[0].fullName }}
                        </span>
                      </div>
                    </div>

                    <div class="small text-body-secondary mb-3" v-if="r.rentalDetails?.length > 0">
                      <div>
                        <i class="fas fa-calendar-check text-success me-1" aria-hidden="true"></i>
                        Nhận: <strong class="text-body-emphasis">{{ formatDateTime(r.rentalDetails[0]?.checkinDate) }}</strong>
                      </div>
                      <div class="mt-1 d-flex justify-content-between align-items-center">
                        <span>
                          <i class="fas fa-clock me-1" aria-hidden="true"></i>{{ formatStayDurationDetail(r.rentalDetails[0]) }} ({{ r.rentalDetails[0]?.rentalType === 'DAILY' ? 'Qua đêm' : 'Theo giờ' }})
                        </span>
                        <span class="fw-bold text-danger fs-6">{{ formatPrice(getTotalPaidForRental(r.id)) }}</span>
                      </div>
                    </div>

                    <div class="d-grid gap-2">
                      <button type="button" @click="openRentalDetailModal(r)" class="btn btn-outline-primary btn-sm py-2 fw-semibold">
                        <i class="fas fa-eye me-1" aria-hidden="true"></i>Xem chi tiết &amp; Hóa đơn
                      </button>
                      <template v-if="canCancelBooking(r)">
                        <button v-if="r.status === 'PENDING'" type="button" @click="payVnPay(r.id)" class="btn btn-accent btn-sm py-2 fw-bold" :disabled="isProcessing">
                          <i class="fas fa-credit-card me-1" aria-hidden="true"></i>Đóng cọc VNPay
                        </button>
                        <button type="button" @click="confirmCancelBooking(r.id, r.status)" class="btn btn-outline-danger btn-sm py-2 fw-semibold" :disabled="isProcessing">
                          <i class="fas fa-times me-1" aria-hidden="true"></i>Hủy đặt phòng
                        </button>
                      </template>
                    </div>
                  </article>
                </div>

                <!-- GIAO DIỆN BẢNG TRÊN TABLET & DESKTOP (>= 768px) -->
                <div class="table-responsive d-none d-md-block rounded-3 border">
                  <table class="table table-hover align-middle mb-0">
                    <thead class="table-secondary small">
                      <tr>
                        <th class="ps-3">Mã đơn</th>
                        <th>Phòng &amp; Đại diện</th>
                        <th>Thời gian lưu trú</th>
                        <th class="text-end">Đã thanh toán</th>
                        <th class="text-center">Trạng thái</th>
                        <th class="text-end pe-3">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody class="small">
                      <tr v-for="r in filteredRentals" :key="r.id">
                        <td class="ps-3">
                          <div class="fw-bold text-primary">{{ r.id }}</div>
                          <span class="badge mt-1" :class="r.isBooking ? 'bg-primary-subtle text-primary' : 'bg-secondary-subtle text-body-secondary'">
                            {{ r.isBooking ? 'Đặt online' : 'Tại quầy' }}
                          </span>
                        </td>
                        <td>
                          <div v-if="r.rentalDetails?.length > 0">
                            <div v-for="(d, i) in r.rentalDetails" :key="i" class="mb-1">
                              <span class="badge bg-secondary me-1">P.{{ d.room?.name || 'N/A' }}</span>
                              <span class="text-body-secondary">({{ d.room?.roomType?.name }})</span>
                              <span v-if="d.rentalGuests?.length > 0" class="ms-1 text-body-emphasis fw-semibold">
                                · {{ d.rentalGuests[0].fullName }}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div v-if="r.rentalDetails?.length > 0">
                            <div class="mb-1">
                              <i class="fas fa-sign-in-alt text-success me-1" aria-hidden="true"></i>{{ formatDateTime(r.rentalDetails[0]?.checkinDate) }}
                            </div>
                            <span class="badge bg-body-secondary text-body-emphasis border">
                              <i class="fas fa-clock me-1" aria-hidden="true"></i>{{ formatStayDurationDetail(r.rentalDetails[0]) }} ({{ r.rentalDetails[0]?.rentalType === 'DAILY' ? 'Qua đêm' : 'Theo giờ' }})
                            </span>
                          </div>
                        </td>
                        <td class="text-end text-nowrap">
                          <div class="fw-bold text-danger fs-6">{{ formatPrice(getTotalPaidForRental(r.id)) }}</div>
                          <div class="text-body-secondary text-xs">{{ getBillsForRental(r.id).length }} hóa đơn</div>
                        </td>
                        <td class="text-center text-nowrap">
                          <span class="badge rounded-pill px-3 py-1" :class="getRentalStatusClass(r)">{{ getRentalStatusText(r) }}</span>
                        </td>
                        <td class="text-end pe-3" style="min-width: 175px;">
                          <div class="d-flex flex-column gap-1 align-items-end">
                            <button type="button" @click="openRentalDetailModal(r)" class="btn btn-sm btn-outline-primary w-100 fw-semibold">
                              <i class="fas fa-eye me-1" aria-hidden="true"></i>Chi tiết &amp; HĐ
                            </button>
                            <template v-if="canCancelBooking(r)">
                              <button v-if="r.status === 'PENDING'" type="button" @click="payVnPay(r.id)" class="btn btn-sm btn-accent w-100 fw-bold" :disabled="isProcessing">
                                <i class="fas fa-credit-card me-1" aria-hidden="true"></i>Đóng cọc VNPay
                              </button>
                              <button type="button" @click="confirmCancelBooking(r.id, r.status)" class="btn btn-sm btn-outline-danger w-100 fw-semibold" :disabled="isProcessing">
                                <i class="fas fa-times me-1" aria-hidden="true"></i>Hủy đơn
                              </button>
                            </template>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </template>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- ==================== MODAL XEM CHI TIẾT ĐƠN & HÓA ĐƠN ==================== -->
    <div v-if="showDetailModal && selectedRental" class="modal fade show" tabindex="-1" role="dialog" aria-modal="true" style="display: block; background: rgba(2, 6, 23, 0.65); backdrop-filter: blur(3px); z-index: 1990;">
      <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable px-2">
        <div class="modal-content border-0 shadow-lg rounded-4">
          <div class="modal-header modal-navy-header text-white border-0 py-3">
            <div>
              <h5 class="modal-title fw-bold mb-0">
                <i class="fas fa-file-invoice-dollar text-warning me-2" aria-hidden="true"></i>Chi tiết Đơn #{{ selectedRental.id }}
              </h5>
              <small class="text-white-50">
                Ngày tạo: {{ formatDateTime(selectedRental.rentDate) }} · Trạng thái: <strong class="text-white">{{ getRentalStatusText(selectedRental) }}</strong>
              </small>
            </div>
            <button type="button" class="btn-close btn-close-white" @click="closeRentalDetailModal" aria-label="Đóng"></button>
          </div>

          <div class="modal-body p-3 p-md-4" style="max-height: 75vh; overflow-y: auto;">
            <!-- 1. DANH SÁCH PHÒNG & KHÁCH LƯU TRÚ -->
            <h6 class="fw-bold text-body-emphasis mb-2">
              <i class="fas fa-bed text-primary me-2" aria-hidden="true"></i>1. Phòng đã thuê &amp; Khách lưu trú
            </h6>
            <div class="row g-3 mb-4">
              <div v-for="(detail, idx) in selectedRental.rentalDetails" :key="detail.id || idx" class="col-12">
                <div class="p-3 rounded-3 border bg-body-secondary">
                  <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2 pb-2 border-bottom">
                    <div>
                      <span class="fw-bold text-primary fs-6">Phòng {{ detail.room?.name }}</span>
                      <span class="badge bg-secondary ms-2">{{ detail.room?.roomType?.name }}</span>
                      <span class="small text-body-secondary ms-2">
                        ({{ detail.adultCount }} NL, {{ detail.childrenCount }} TE)
                      </span>
                    </div>
                    <div class="small fw-bold text-success">
                      Đơn giá: {{ formatPrice(detail.unitPrice) }} / {{ detail.rentalType === 'DAILY' ? 'đêm' : 'giờ' }}
                    </div>
                  </div>

                  <div class="row g-2 small text-body-secondary mb-2">
                    <div class="col-sm-6">
                      <i class="fas fa-calendar-check text-success me-1" aria-hidden="true"></i>
                      <strong>Giờ nhận:</strong> {{ formatDateTime(detail.checkinDate) }}
                    </div>
                    <div class="col-sm-6">
                      <i class="fas fa-clock text-primary me-1" aria-hidden="true"></i>
                      <strong>Thời lượng:</strong> {{ formatStayDurationDetail(detail) }}
                    </div>
                  </div>

                  <div v-if="detail.rentalGuests?.length > 0" class="mt-2 pt-2 border-top">
                    <div class="small fw-bold text-body-emphasis mb-2">
                      <i class="fas fa-users text-info me-1" aria-hidden="true"></i>Khách lưu trú tại Phòng {{ detail.room?.name }}:
                    </div>
                    <div class="table-responsive rounded-2 border">
                      <table class="table table-sm mb-0 small">
                        <thead class="table-secondary">
                          <tr>
                            <th>Họ và tên</th>
                            <th>Phân loại</th>
                            <th>CCCD</th>
                            <th>SĐT</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(g, gIdx) in detail.rentalGuests" :key="g.id || gIdx">
                            <td class="fw-semibold text-body-emphasis">
                              {{ g.fullName }}
                              <span v-if="g.isRepresentative || gIdx === 0" class="badge bg-success-subtle text-success ms-1">Đại diện</span>
                            </td>
                            <td>{{ g.isAdult !== false ? 'Người lớn' : 'Trẻ em' }}</td>
                            <td>{{ g.pid || 'Chưa cập nhật' }}</td>
                            <td>{{ g.phoneNumber || '-' }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. DỊCH VỤ ĐÃ SỬ DỤNG -->
            <h6 class="fw-bold text-body-emphasis mb-2">
              <i class="fas fa-concierge-bell text-success me-2" aria-hidden="true"></i>2. Dịch vụ phụ trợ ({{ selectedRentalServices.length }})
            </h6>
            <div class="table-responsive border rounded-3 mb-4">
              <table class="table table-sm align-middle mb-0 small">
                <thead class="table-secondary">
                  <tr>
                    <th class="px-3 py-2">Thời gian</th>
                    <th>Phòng</th>
                    <th>Tên dịch vụ</th>
                    <th class="text-center">SL</th>
                    <th class="text-end">Đơn giá</th>
                    <th class="text-end px-3">Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="selectedRentalServices.length === 0">
                    <td colspan="6" class="text-center text-body-secondary py-3 fst-italic">Chuyến đi này không phát sinh dịch vụ phụ trợ.</td>
                  </tr>
                  <tr v-else v-for="svc in selectedRentalServices" :key="svc.id">
                    <td class="px-3 text-body-secondary">{{ formatDateTime(svc.time) }}</td>
                    <td><span class="badge bg-secondary">P.{{ svc.roomName }}</span></td>
                    <td class="fw-semibold text-body-emphasis">{{ svc.service?.name || 'Dịch vụ tại phòng' }}</td>
                    <td class="text-center fw-bold">{{ svc.count }}</td>
                    <td class="text-end">{{ formatPrice(svc.unitPrice) }}</td>
                    <td class="text-end px-3 fw-bold text-danger">{{ formatPrice((svc.count || 0) * (svc.unitPrice || 0)) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- 3. HÓA ĐƠN & LỊCH SỬ GIAO DỊCH -->
            <h6 class="fw-bold text-body-emphasis mb-2">
              <i class="fas fa-receipt text-warning me-2" aria-hidden="true"></i>3. Hóa đơn &amp; Giao dịch ({{ selectedRentalBills.length }})
            </h6>
            <div class="table-responsive border rounded-3">
              <table class="table table-sm align-middle mb-0 small">
                <thead class="table-secondary">
                  <tr>
                    <th class="px-3 py-2">Mã HĐ</th>
                    <th>Ngày lập</th>
                    <th>Phân loại</th>
                    <th>Chi tiết</th>
                    <th>Giao dịch</th>
                    <th class="text-end px-3">Số tiền</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="selectedRentalBills.length === 0">
                    <td colspan="6" class="text-center text-body-secondary py-3 fst-italic">Chưa có hóa đơn nào được lập cho đơn này.</td>
                  </tr>
                  <tr v-else v-for="b in selectedRentalBills" :key="b.id">
                    <td class="px-3 fw-bold text-body-emphasis">{{ b.id }}</td>
                    <td class="text-body-secondary">{{ formatDateTime(b.createDate) }}</td>
                    <td>
                      <span class="badge" :class="b.type === 'DEPOSIT' ? 'bg-primary' : 'bg-danger'">
                        {{ b.type === 'DEPOSIT' ? 'Hóa đơn Cọc' : (b.type === 'EARLY_CHECKOUT' ? 'Tất toán sớm' : 'Hóa đơn Tất toán') }}
                      </span>
                    </td>
                    <td>
                      <div v-if="b.type === 'DEPOSIT'" class="text-body-secondary">Khoản đặt cọc giữ phòng</div>
                      <div v-else>
                        <div v-if="b.actualRoomAmount != null">Tiền phòng: <strong>{{ formatPrice(b.actualRoomAmount) }}</strong> ({{ formatHoursToDayHour(b.actualStayHours || 1, { compact: true }) }})</div>
                        <div v-if="b.earlyCheckinSurcharge > 0" class="text-warning">
                          + Nhận sớm: {{ formatPrice(b.earlyCheckinSurcharge) }}
                        </div>
                        <div v-if="b.lateCheckoutSurcharge > 0" class="text-danger">
                          + Trả muộn: {{ formatPrice(b.lateCheckoutSurcharge) }}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div v-if="getPaymentForBill(b.id)" class="small">
                        <span class="badge bg-success-subtle text-success me-1">
                          {{ getPaymentForBill(b.id).method }}
                        </span>
                        <span class="fw-semibold text-success">{{ getPaymentForBill(b.id).transaction }}</span>
                      </div>
                      <span v-else class="text-body-secondary fst-italic">Chưa ghi nhận</span>
                    </td>
                    <td class="text-end px-3 fw-bold text-danger fs-6">{{ formatPrice(b.totalAmount) }}</td>
                  </tr>
                </tbody>
                <tfoot v-if="selectedRentalBills.length > 0" class="table-secondary">
                  <tr>
                    <td colspan="5" class="text-end fw-bold text-body-emphasis">Tổng đã thanh toán:</td>
                    <td class="text-end px-3 fw-bold text-success fs-5">
                      {{ formatPrice(getTotalPaidForRental(selectedRental.id)) }}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div class="modal-footer border-0">
            <button type="button" class="btn btn-secondary fw-semibold px-4" @click="closeRentalDetailModal">Đóng</button>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL XÁC NHẬN HỦY ĐẶT PHÒNG -->
    <div v-if="showConfirmModal" class="modal fade show d-block" tabindex="-1" role="alertdialog" aria-modal="true" style="background: rgba(2, 6, 23, 0.65); backdrop-filter: blur(3px); z-index: 2000;">
      <div class="modal-dialog modal-dialog-centered modal-sm px-2">
        <div class="modal-content p-4 text-center">
          <div class="confirm-icon-box rounded-circle mx-auto mb-3 d-inline-flex align-items-center justify-content-center" aria-hidden="true">
            <i class="fas fa-triangle-exclamation fs-4"></i>
          </div>
          <h4 class="fs-5 fw-bold text-body-emphasis mb-2">{{ confirmConfig.title }}</h4>
          <p class="text-body-secondary small mb-3">{{ confirmConfig.message }}</p>
          <div class="confirm-note p-2 px-3 small mb-3">
            <i class="fas fa-circle-info me-1" aria-hidden="true"></i>{{ confirmConfig.note }}
          </div>
          <div class="d-flex gap-2">
            <button type="button" class="btn btn-outline-secondary w-50 fw-semibold" @click="showConfirmModal = false">Đóng</button>
            <button type="button" class="btn btn-danger w-50 fw-bold" @click="executeCancelBooking">
              Xác nhận hủy
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'
import api from '../../utils/axios'
import { formatStayDurationDetail, formatHoursToDayHour } from '../../utils/formatters'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const activeTab = ref('membership')
const isLoading = ref(true)
const isProcessing = ref(false)
const tierTrackRef = ref(null)

const currentUser = ref({})
const currentTier = ref({})
const rentals = ref([])
const bills = ref([])
const payments = ref([])

const searchQuery = ref('')
const statusFilter = ref('ALL')

const showDetailModal = ref(false)
const selectedRental = ref(null)

const notification = ref({ type: '', message: '' })
const urlError = ref(route.query.error || '')
const urlSuccess = ref(route.query.status === 'success')

const showConfirmModal = ref(false)
const confirmConfig = ref({ rentalId: null, title: '', message: '', note: '' })

// Danh sách hạng thành viên nạp trực tiếp từ CSDL (bảng TIER_CUSTOMER qua /api/customer/profile)
const allTiers = ref([])

// Tách các quyền lợi mới của từng hạng (ngăn cách bởi dấu ';' hoặc xuống dòng trong cột TIER_CUS_Benefit)
const parseTierBenefits = (benefitStr) => {
  if (!benefitStr || typeof benefitStr !== 'string') return []
  return benefitStr
    .split(/[;\n]+/)
    .map(item => item.trim())
    .filter(Boolean)
}

const formatDiscount = (val) => {
  const num = Number(val) || 0
  return Number.isInteger(num) ? String(num) : num.toFixed(1).replace(/\.0$/, '')
}

const nextTierProgress = computed(() => {
  const total = bills.value.reduce((sum, b) => sum + (b.totalAmount || 0), 0)

  // Xác định hạng hiện tại từ currentTier của Backend hoặc tính theo danh sách allTiers từ CSDL
  let resolvedCurrent = null
  if (typeof currentTier.value === 'object' && currentTier.value?.id) {
    resolvedCurrent = allTiers.value.find(t => t.id === currentTier.value.id) || currentTier.value
  } else if (typeof currentTier.value === 'object' && currentTier.value?.name) {
    const targetName = currentTier.value.name.trim().toLowerCase()
    resolvedCurrent = allTiers.value.find(t => (t.name || '').trim().toLowerCase() === targetName) || currentTier.value
  } else if (allTiers.value.length > 0) {
    for (const t of allTiers.value) {
      if (total >= (Number(t.condition) || 0)) resolvedCurrent = t
    }
    if (!resolvedCurrent) resolvedCurrent = allTiers.value[0]
  }

  const currentName = resolvedCurrent?.name || 'Đồng'
  const currentId = resolvedCurrent?.id || null

  const nextT = allTiers.value.find(t => (Number(t.condition) || 0) > total) || null
  const percent = nextT ? Math.min(100, Math.round((total / Number(nextT.condition)) * 100)) : 100
  const neededAmount = nextT ? Math.max(0, Number(nextT.condition) - total) : 0

  return {
    totalSpending: total,
    currentTierId: currentId,
    currentTierName: currentName,
    nextTier: nextT,
    nextTierId: nextT?.id || null,
    nextTierName: nextT?.name || '',
    percent,
    neededAmount
  }
})

const isCurrentTier = (tier) => {
  if (!tier) return false
  if (nextTierProgress.value.currentTierId && tier.id) {
    return nextTierProgress.value.currentTierId === tier.id
  }
  return (nextTierProgress.value.currentTierName || '').trim().toLowerCase() === (tier.name || '').trim().toLowerCase()
}

const isNextTier = (tier) => {
  if (!tier || isCurrentTier(tier)) return false
  if (nextTierProgress.value.nextTierId && tier.id) {
    return nextTierProgress.value.nextTierId === tier.id
  }
  return (nextTierProgress.value.nextTierName || '').trim().toLowerCase() === (tier.name || '').trim().toLowerCase()
}

const isUnlockedTier = (tier) => !isCurrentTier(tier) && nextTierProgress.value.totalSpending >= (Number(tier.condition) || 0)

const scrollTiers = (dir) => {
  if (!tierTrackRef.value) return
  tierTrackRef.value.scrollBy({ left: dir * 300, behavior: 'smooth' })
}

const getBillsForRental = (rentalId) => {
  if (!rentalId || !bills.value) return []
  return bills.value.filter(b => b.rental?.id === rentalId)
}

const getPaymentForBill = (billId) => {
  if (!billId || !payments.value) return null
  return payments.value.find(p => p.bill?.id === billId) || null
}

const getTotalPaidForRental = (rentalId) => {
  return getBillsForRental(rentalId).reduce((sum, b) => sum + (b.totalAmount || 0), 0)
}

const filteredRentals = computed(() => {
  let list = rentals.value || []

  if (statusFilter.value !== 'ALL') {
    list = list.filter(r => {
      const dStatus = r.rentalDetails?.[0]?.status
      if (statusFilter.value === 'STAYING') {
        return r.status === 'CONFIRMED' && (dStatus === 'CHECKED_IN' || dStatus === 'OVERDUE')
      }
      if (statusFilter.value === 'CONFIRMED') {
        return r.status === 'CONFIRMED' && (!dStatus || dStatus === 'PENDING')
      }
      return r.status === statusFilter.value
    })
  }

  const q = searchQuery.value.toLowerCase().trim()
  if (!q) return list

  return list.filter(r => {
    const idMatch = (r.id || '').toLowerCase().includes(q)
    const detailMatch = (r.rentalDetails || []).some(d => {
      const roomMatch = (d.room?.name || '').toLowerCase().includes(q) || (d.room?.roomType?.name || '').toLowerCase().includes(q)
      const guestMatch = (d.rentalGuests || []).some(g =>
        (g.fullName || '').toLowerCase().includes(q) ||
        (g.pid || '').toLowerCase().includes(q) ||
        (g.phoneNumber || '').toLowerCase().includes(q)
      )
      return roomMatch || guestMatch
    })

    const rBills = getBillsForRental(r.id)
    const billMatch = rBills.some(b => {
      const bIdMatch = (b.id || '').toLowerCase().includes(q)
      const pay = getPaymentForBill(b.id)
      const txMatch = pay && (pay.transaction || '').toLowerCase().includes(q)
      return bIdMatch || txMatch
    })

    return idMatch || detailMatch || billMatch
  })
})

const selectedRentalBills = computed(() => {
  if (!selectedRental.value) return []
  return getBillsForRental(selectedRental.value.id)
})

const selectedRentalServices = computed(() => {
  if (!selectedRental.value || !selectedRental.value.rentalDetails) return []
  const list = []
  selectedRental.value.rentalDetails.forEach(d => {
    if (d.serviceUsages && d.serviceUsages.length > 0) {
      d.serviceUsages.forEach(su => {
        list.push({
          ...su,
          roomName: d.room?.name || 'N/A'
        })
      })
    }
  })
  return list
})

const openRentalDetailModal = (rental) => {
  selectedRental.value = rental
  showDetailModal.value = true
}

const closeRentalDetailModal = () => {
  showDetailModal.value = false
  selectedRental.value = null
}

const getTierColor = (tierName) => {
  const n = (tierName || '').trim().toLowerCase()
  if (n.includes('đồng')) return 'tier-icon-bronze'
  if (n.includes('bạc')) return 'tier-icon-silver'
  if (n.includes('vàng')) return 'text-warning'
  if (n.includes('bạch kim')) return 'text-info'
  if (n.includes('kim cương')) return 'text-primary'
  return 'text-primary'
}

const formatPrice = (price) => new Intl.NumberFormat('vi-VN').format(price || 0) + ' đ'
const formatDateTime = (val) => (val ? new Date(val).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) : 'N/A')
const formatDateOnly = (val) => (val ? new Date(val).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'Chưa cập nhật')
const getGenderLabel = (val) => (val === 'MALE' ? 'Nam' : (val === 'FEMALE' ? 'Nữ' : 'Không xác định'))

const backendBaseUrl = 'https://api.ct296.id.vn'
const defaultAvatar = `${backendBaseUrl}/image/default_avatar_customer.jpg`
const getImageUrl = (path) => {
  if (!path || path.trim() === '') return defaultAvatar
  return path.startsWith('http') ? path : `${backendBaseUrl}${path}`
}
const handleImageError = (e) => {
  e.target.src = defaultAvatar
}

const showNotification = (type, message) => {
  notification.value = { type, message }
  setTimeout(() => (notification.value.message = ''), 5000)
}

const switchTab = (tab) => {
  activeTab.value = tab
  notification.value.message = ''
  if (Object.keys(route.query).length > 0) {
    router.replace({ path: route.path })
    urlError.value = ''
    urlSuccess.value = false
  }
}

const canCancelBooking = (r) => {
  if (!r || !r.isBooking) return false
  if (r.status !== 'PENDING' && r.status !== 'CONFIRMED') return false
  if (!r.rentalDetails || r.rentalDetails.length === 0) return false
  return r.rentalDetails.every(d => !d.status || d.status === 'PENDING')
}

const getRentalStatusClass = (r) => {
  if (r.status === 'PENDING') return 'bg-warning text-dark'
  if (r.status === 'COMPLETED') return 'bg-secondary text-white'
  if (r.status === 'CANCELLED') return 'bg-danger text-white'
  const detailStatus = r.rentalDetails?.[0]?.status
  if (detailStatus === 'CHECKED_IN') return 'bg-success text-white'
  if (detailStatus === 'OVERDUE') return 'bg-danger text-white'
  return 'bg-primary text-white'
}

const getRentalStatusText = (r) => {
  if (r.status === 'PENDING') return 'Chờ cọc'
  if (r.status === 'COMPLETED') return 'Đã hoàn tất'
  if (r.status === 'CANCELLED') return 'Đã hủy'
  const detailStatus = r.rentalDetails?.[0]?.status
  if (detailStatus === 'CHECKED_IN') return 'Đang ở'
  if (detailStatus === 'OVERDUE') return 'Quá hạn trả'
  return 'Đã chốt cọc'
}

const fetchData = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/customer/profile')
    currentUser.value = res.data.currentUser || {}
    currentTier.value = res.data.currentTier || {}
    allTiers.value = Array.isArray(res.data.allTiers) ? res.data.allTiers : []
    rentals.value = res.data.rentals || []
    bills.value = res.data.bills || []
    payments.value = res.data.payments || []
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

const confirmCancelBooking = (rentalId, status) => {
  const isConfirmed = status === 'CONFIRMED'
  confirmConfig.value = {
    rentalId,
    title: isConfirmed ? 'Hủy đặt phòng đã xác nhận' : 'Hủy đặt phòng',
    message: 'Bạn có chắc chắn muốn hủy lượt đặt phòng này?',
    note: isConfirmed ? 'Đơn đã xác nhận khi hủy sẽ mất toàn bộ tiền cọc.' : 'Đơn chờ cọc này sẽ được hủy ngay lập tức.'
  }
  showConfirmModal.value = true
}

const executeCancelBooking = async () => {
  showConfirmModal.value = false
  isProcessing.value = true
  try {
    const res = await api.post('/api/customer/rentals/cancel', { rentalId: confirmConfig.value.rentalId })
    showNotification('success', res.data.message)
    fetchData()
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Không thể hủy.')
  } finally {
    isProcessing.value = false
  }
}

const payVnPay = async (rentalId) => {
  isProcessing.value = true
  try {
    const res = await api.post('/api/customer/booking/payment/vnpay', { rentalId })
    window.location.href = res.data.paymentUrl
  } catch (error) {
    showNotification('danger', error.response?.data?.error || 'Lỗi tạo liên kết thanh toán.')
  } finally {
    isProcessing.value = false
  }
}

const logout = async () => {
  try {
    await api.post('/api/auth/logout')
  } catch (e) {}
  authStore.clearAuth()
  router.push('/login')
}

onMounted(() => {
  fetchData()
  if (urlError.value || urlSuccess.value) activeTab.value = 'bookings'
})
</script>

<style scoped>
/* ==========================================================================
   SPLIT-PANE LAYOUT: CỘT TRÁI CỐ ĐỊNH ĐỨNG YÊN, CỘT PHẢI CUỘN ĐỘC LẬP (>= 992px)
   ========================================================================== */
.customer-profile-page {
  background-color: var(--color-bg);
}

.profile-split-shell {
  padding: 1rem 0.75rem 1.5rem;
}

.profile-sidebar-pane {
  margin-bottom: 1rem;
}

.profile-user-summary {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
}

@media (min-width: 992px) {
  .customer-profile-page {
    height: calc(100dvh - 61px);
    overflow: hidden;
  }

  .profile-split-shell {
    display: flex;
    height: 100%;
    padding: 0;
    overflow: hidden;
  }

  .profile-sidebar-pane {
    width: 284px;
    min-width: 284px;
    height: 100%;
    margin-bottom: 0;
    padding: 1.5rem 1.15rem;
    background-color: var(--color-surface);
    border-right: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    flex-shrink: 0;
  }

  .profile-user-summary {
    background-color: var(--color-surface-muted);
    box-shadow: none;
  }

  .profile-main-pane {
    flex: 1 1 auto;
    min-width: 0;
    height: 100%;
    overflow-y: auto;
    padding: 1.75rem 2rem 3rem;
  }

  .profile-main-inner {
    max-width: 1180px;
    margin: 0 auto;
  }
}

.profile-avatar {
  width: 64px;
  height: 64px;
  border: 3px solid var(--color-primary-subtle);
  background-color: #ffffff;
}

@media (min-width: 992px) {
  .profile-avatar {
    width: 82px;
    height: 82px;
  }
}

/* Điều hướng Tab: Cuộn ngang gọn trên Mobile, Cột dọc cố định trên Desktop */
.profile-tab-nav {
  display: flex;
  flex-direction: row;
  gap: 0.4rem;
  overflow-x: auto;
  scrollbar-width: none;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 0.4rem;
}

.profile-tab-nav::-webkit-scrollbar {
  display: none;
}

@media (min-width: 992px) {
  .profile-tab-nav {
    flex-direction: column;
    flex-grow: 1;
    overflow-x: visible;
    background: transparent;
    border: 0;
    padding: 0;
  }
}

.profile-tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  min-height: 44px;
  padding: 0.55rem 0.9rem;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text);
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--ease-standard),
              color var(--duration-fast) var(--ease-standard);
}

@media (min-width: 992px) {
  .profile-tab-btn {
    width: 100%;
  }
}

.profile-tab-icon {
  width: 18px;
  text-align: center;
  color: var(--color-text-muted);
}

.profile-tab-btn:hover {
  background-color: var(--color-surface-muted);
}

.profile-tab-btn.is-active {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
}

.profile-tab-btn.is-active .profile-tab-icon {
  color: var(--color-on-primary);
}

.tab-count-pill {
  background-color: var(--color-surface-muted);
  color: var(--color-text);
  font-size: 0.75rem;
}

.profile-tab-btn.is-active .tab-count-pill {
  background-color: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

/* ==========================================================================
   BANNER HẠNG THẺ HIỆN TẠI (Đã sửa lỗi watermark đè chữ Trạng thái thẻ)
   ========================================================================== */
.tier-banner {
  background: linear-gradient(135deg, #1e3a8a 0%, #172554 55%, #0f172a 100%);
  box-shadow: var(--shadow-md);
}

.banner-muted-text {
  color: rgba(241, 245, 249, 0.78);
}

.tier-banner-divider {
  border-top: 1px solid rgba(255, 255, 255, 0.16);
}

.tier-bg-watermark {
  position: absolute;
  top: -12px;
  right: 18px;
  font-size: 7.5rem;
  color: rgba(255, 255, 255, 0.05);
  transform: rotate(12deg);
  pointer-events: none;
  z-index: 0;
}

.status-active-pill {
  background-color: rgba(22, 163, 74, 0.22);
  border: 1px solid rgba(74, 222, 128, 0.45);
  color: #bbf7d0;
}

.active-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #4ade80;
}

/* ==========================================================================
   DẢI THẺ GÓI HẠNG THÀNH VIÊN NẰM NGANG (PHONG CÁCH CHATGPT PRICING PLANS)
   ========================================================================== */
.tier-scroll-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  color: var(--color-text);
}

.tier-scroll-btn:hover {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-on-primary);
}

.tier-plans-track {
  display: flex;
  flex-wrap: nowrap;
  gap: 1rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  padding-top: 4px;
}

.tier-plans-track::-webkit-scrollbar {
  height: 6px;
}

.tier-plans-track::-webkit-scrollbar-thumb {
  background-color: var(--color-border-strong);
  border-radius: 999px;
}

.tier-plan-wrapper {
  flex: 0 0 282px;
  width: 282px;
  display: flex;
  flex-direction: column;
  scroll-snap-align: start;
  border-radius: 1.25rem;
  transition: transform var(--duration-normal) var(--ease-standard),
              box-shadow var(--duration-normal) var(--ease-standard);
}

.plan-top-spacer {
  height: 32px;
}

.plan-top-ribbon {
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  border-radius: 1.15rem 1.15rem 0 0;
  padding: 0 0.75rem;
}

.ribbon-current {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
}

.ribbon-next {
  background: linear-gradient(90deg, #a16207 0%, #d97706 100%);
  color: #ffffff;
}

.tier-plan-card {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 1.15rem;
  box-shadow: var(--shadow-sm);
}

.tier-plan-wrapper.is-current-plan .tier-plan-card {
  border: 2px solid var(--color-primary);
  border-top-left-radius: 0;
  border-top-right-radius: 0;
  box-shadow: var(--shadow-md);
}

.tier-plan-wrapper.is-next-plan .tier-plan-card {
  border: 2px solid var(--color-accent);
  border-top-left-radius: 0;
  border-top-right-radius: 0;
  box-shadow: var(--shadow-md);
}

.plan-tier-badge {
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

.tier-icon-bronze {
  color: #b45309;
}

.tier-icon-silver {
  color: #64748b;
}

.plan-headline {
  font-size: 1.2rem;
  line-height: 1.3;
}

/* Pill trạng thái giữa thẻ */
.plan-pill-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding: 0.45rem 1rem;
  border-radius: var(--radius-pill);
  font-size: 0.85rem;
  font-weight: 600;
}

.pill-current {
  background-color: var(--color-primary-subtle);
  border: 1px solid var(--color-primary);
  color: var(--color-primary-text);
}

.pill-unlocked {
  background-color: rgba(21, 128, 61, 0.1);
  border: 1px solid rgba(21, 128, 61, 0.3);
  color: var(--color-success-text);
}

.pill-locked {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  color: var(--color-text);
}

.pill-locked:hover {
  border-color: var(--color-primary-text);
  color: var(--color-primary-text);
}

/* Hộp con số ưu đãi & mốc chi tiêu */
.plan-rate-box {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.plan-discount-num {
  font-size: 2rem;
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.plan-inherit-box {
  background-color: var(--color-primary-subtle);
  border: 1px dashed var(--color-primary);
  border-radius: var(--radius-sm);
  color: var(--color-primary-text);
  line-height: 1.4;
}

.plan-perk-icon {
  width: 18px;
  text-align: center;
  color: var(--color-primary-text);
  font-size: 0.85rem;
}

/* ==========================================================================
   THÔNG TIN CÁ NHÂN & BẢNG BOOKING
   ========================================================================== */
.field-label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-text-muted);
  margin-bottom: 0.35rem;
}

.readonly-box {
  min-height: 44px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  padding: 0 0.85rem;
  background-color: var(--color-surface-muted);
  color: var(--color-text);
  font-size: 0.925rem;
  font-weight: 500;
}

.filter-addon {
  background-color: var(--color-surface-muted);
  border-color: var(--color-border);
  color: var(--color-text-muted);
}

.filter-input {
  min-height: 44px;
  font-size: 0.95rem;
  background-color: var(--color-surface-muted);
  border-color: var(--color-border);
  color: var(--color-text);
}

@media (max-width: 767.98px) {
  .filter-input {
    font-size: 1rem;
  }
}

.mobile-rental-card {
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.empty-box {
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-md);
  background-color: var(--color-surface-muted);
  color: var(--color-text-muted);
  font-size: 0.925rem;
}

.modal-navy-header {
  background-color: var(--color-navbar-bg);
}

.confirm-icon-box {
  width: 56px;
  height: 56px;
  background-color: rgba(220, 38, 38, 0.12);
  color: var(--color-danger-text);
}

.confirm-note {
  background-color: var(--color-accent-subtle);
  border: 1px solid var(--color-accent-border);
  color: var(--color-accent-text);
  border-radius: var(--radius-sm);
}

.border-top,
.border-bottom {
  border-color: var(--color-border) !important;
}

.object-fit-cover {
  object-fit: cover;
}
</style>
