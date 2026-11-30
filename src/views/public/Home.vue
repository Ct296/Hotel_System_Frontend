<template>
  <div class="home-page">
    <!-- =====================================================================
         1. CINEMATIC HERO SECTION & CHỈ SỐ HỆ THỐNG THỰC TẾ
         ===================================================================== -->
    <section class="position-relative hero-section d-flex align-items-center overflow-hidden">
      <div class="hero-bg-layer" aria-hidden="true"></div>
      <div class="hero-overlay" aria-hidden="true"></div>

      <div class="container position-relative z-2 text-center text-white px-3">
        <span class="hero-eyebrow d-inline-flex align-items-center rounded-pill px-3 py-2 mb-3 text-uppercase tracking-wider">
          <i class="fas fa-crown me-2" aria-hidden="true"></i>Khách sạn Nghỉ dưỡng &amp; Lưu trú Thông minh
        </span>

        <h1 class="hero-title fw-bold mb-3 font-serif">
          Nơi khoảnh khắc nghỉ ngơi <br class="d-none d-md-inline">
          chạm tới <span class="hero-gold-accent">chuẩn mực 5 sao</span>
        </h1>

        <p class="hero-subtitle mx-auto mb-4">
          Tận hưởng không gian kiến trúc tinh tế tại trung tâm Cần Thơ — linh hoạt đặt phòng theo giờ hoặc nghỉ dưỡng qua đêm với hệ thống giữ chỗ trực tuyến tức thì.
        </p>

        <!-- Dải thông số thực tế nạp từ API hệ thống -->
        <div class="d-flex justify-content-center align-items-center flex-wrap gap-2 gap-md-3">
          <div v-if="homeData.roomTypes?.length > 0" class="hero-stat-pill">
            <i class="fas fa-door-open text-warning" aria-hidden="true"></i>
            <span><strong>{{ homeData.roomTypes.length }}</strong> hạng phòng thiết kế riêng</span>
          </div>
          <div v-if="services.length > 0" class="hero-stat-pill">
            <i class="fas fa-concierge-bell text-warning" aria-hidden="true"></i>
            <span><strong>{{ services.length }}</strong> dịch vụ phục vụ tận phòng</span>
          </div>
          <div v-if="reviews.length > 0" class="hero-stat-pill">
            <i class="fas fa-star text-warning" aria-hidden="true"></i>
            <span><strong>{{ averageRating }} / 5.0</strong> từ {{ reviews.length }} đánh giá thực tế</span>
          </div>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         2. FLOATING SMART BOOKING BAR (CÓ GỢI Ý NHANH 1 CHẠM)
         ===================================================================== -->
    <div class="container position-relative z-3 booking-bar-wrapper px-3">
      <div class="surface-card booking-bar-card p-3 p-lg-4">
        <!-- Dải chọn nhanh khung giờ phổ biến (1-tap preset) -->
        <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 pb-3 mb-3 border-bottom">
          <div class="d-flex align-items-center flex-wrap gap-2">
            <span class="small fw-bold text-body-secondary me-1">
              <i class="fas fa-bolt text-accent me-1" aria-hidden="true"></i>Chọn nhanh:
            </span>
            <button
              type="button"
              class="btn preset-chip-btn"
              :class="{ 'is-active': activePreset === '2h' }"
              @click="applyQuickPreset('2h')"
            >
              <i class="fas fa-clock me-1" aria-hidden="true"></i>Nghỉ nhanh 2 giờ
            </button>
            <button
              type="button"
              class="btn preset-chip-btn"
              :class="{ 'is-active': activePreset === 'overnight' }"
              @click="applyQuickPreset('overnight')"
            >
              <i class="fas fa-moon me-1" aria-hidden="true"></i>Qua đêm nay (14:00 – 12:00)
            </button>
            <button
              type="button"
              class="btn preset-chip-btn"
              :class="{ 'is-active': activePreset === '2nights' }"
              @click="applyQuickPreset('2nights')"
            >
              <i class="fas fa-umbrella-beach me-1" aria-hidden="true"></i>Kỳ nghỉ 2 đêm
            </button>
          </div>
          <router-link to="/rooms" class="small fw-semibold text-primary text-decoration-none d-none d-md-inline-flex align-items-center">
            Xem tất cả phòng trống <i class="fas fa-arrow-right ms-1" aria-hidden="true"></i>
          </router-link>
        </div>

        <form @submit.prevent="searchRooms" class="row g-2 g-lg-3 align-items-end m-0">
          <div class="col-12 col-sm-6 col-lg-3">
            <label for="homeCheckIn" class="form-label search-field-label">
              <i class="fas fa-calendar-plus me-1 text-primary" aria-hidden="true"></i>Nhận phòng
            </label>
            <input
              id="homeCheckIn"
              type="datetime-local"
              v-model="searchForm.checkIn"
              class="form-control search-input"
              required
            >
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <label for="homeCheckOut" class="form-label search-field-label">
              <i class="fas fa-calendar-check me-1 text-primary" aria-hidden="true"></i>Trả phòng
            </label>
            <input
              id="homeCheckOut"
              type="datetime-local"
              v-model="searchForm.checkOut"
              class="form-control search-input"
              required
            >
          </div>

          <div class="col-12 col-lg-3">
            <label for="homeRoomType" class="form-label search-field-label">
              <i class="fas fa-layer-group me-1 text-primary" aria-hidden="true"></i>Hạng phòng mong muốn
            </label>
            <select id="homeRoomType" v-model="searchForm.typeId" class="form-select search-input text-truncate">
              <option value="">Mọi hạng phòng</option>
              <option v-for="type in homeData.roomTypes" :key="type.id" :value="type.id">
                {{ type.name }}
              </option>
            </select>
          </div>

          <div class="col-12 col-lg-3">
            <button type="submit" class="btn btn-accent w-100 search-submit-btn fw-bold text-uppercase tracking-wider">
              <i class="fas fa-search me-2" aria-hidden="true"></i>Tìm phòng trống
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- =====================================================================
         3. BENTO 4 GIÁ TRỊ CAM KẾT KHÁC BIỆT
         ===================================================================== -->
    <section class="container mt-4 pt-2 px-3" aria-label="Cam kết dịch vụ ITHotel">
      <div class="row g-2 g-md-3">
        <div class="col-6 col-lg-3">
          <div class="trust-item h-100 p-3 d-flex flex-column flex-sm-row align-items-start align-items-sm-center gap-2 gap-sm-3">
            <span class="trust-icon d-inline-flex align-items-center justify-content-center flex-shrink-0" aria-hidden="true">
              <i class="fas fa-hourglass-half"></i>
            </span>
            <div>
              <div class="fw-bold text-body-emphasis trust-title">Thuê giờ &amp; Đêm</div>
              <div class="text-body-secondary trust-desc">Ân hạn miễn phí 15 phút lẻ</div>
            </div>
          </div>
        </div>

        <div class="col-6 col-lg-3">
          <div class="trust-item h-100 p-3 d-flex flex-column flex-sm-row align-items-start align-items-sm-center gap-2 gap-sm-3">
            <span class="trust-icon d-inline-flex align-items-center justify-content-center flex-shrink-0" aria-hidden="true">
              <i class="fas fa-shield-halved"></i>
            </span>
            <div>
              <div class="fw-bold text-body-emphasis trust-title">Giữ chỗ 15 phút</div>
              <div class="text-body-secondary trust-desc">Đặt cọc trực tuyến qua VNPay</div>
            </div>
          </div>
        </div>

        <div class="col-6 col-lg-3">
          <div class="trust-item h-100 p-3 d-flex flex-column flex-sm-row align-items-start align-items-sm-center gap-2 gap-sm-3">
            <span class="trust-icon trust-icon-gold d-inline-flex align-items-center justify-content-center flex-shrink-0" aria-hidden="true">
              <i class="fas fa-gem"></i>
            </span>
            <div>
              <div class="fw-bold text-body-emphasis trust-title">Ưu đãi thẻ VIP</div>
              <div class="text-body-secondary trust-desc">Chiết khấu tới {{ maxTierDiscount }}% giá phòng</div>
            </div>
          </div>
        </div>

        <div class="col-6 col-lg-3">
          <div class="trust-item h-100 p-3 d-flex flex-column flex-sm-row align-items-start align-items-sm-center gap-2 gap-sm-3">
            <span class="trust-icon d-inline-flex align-items-center justify-content-center flex-shrink-0" aria-hidden="true">
              <i class="fas fa-robot"></i>
            </span>
            <div>
              <div class="fw-bold text-body-emphasis trust-title">Hỗ trợ 24/7</div>
              <div class="text-body-secondary trust-desc">Lễ tân &amp; Trợ lý AI trực tuyến</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         4. BỘ SƯU TẬP HẠNG PHÒNG (CHUYỂN ĐỔI VIP THƯỢNG LƯU <-> TIẾT KIỆM TỐI ƯU)
         ===================================================================== -->
    <section class="py-5" v-if="displayedRooms.length > 0">
      <div class="container px-3">
        <div class="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 mb-4">
          <div>
            <span class="badge badge-luxury rounded-pill px-3 py-2 mb-2 tracking-wider text-uppercase">
              Không gian nghỉ dưỡng
            </span>
            <h2 class="section-heading fw-bold text-body-emphasis font-serif mb-1">
              Bộ Sưu Tập Hạng Phòng Nổi Bật
            </h2>
            <p class="text-body-secondary mb-0 small">
              Mỗi hạng phòng được thiết kế chỉn chu từ ánh sáng, nội thất đến hệ thống cách âm tiêu chuẩn 5 sao.
            </p>
          </div>

          <!-- Bộ chuyển đổi nhóm phòng -->
          <div v-if="normalizedBudgetRooms.length > 0" class="room-collection-tabs p-1 d-inline-flex gap-1 rounded-pill align-self-start align-self-lg-auto">
            <button
              type="button"
              class="btn collection-tab-btn rounded-pill fw-bold"
              :class="{ 'is-active': activeRoomTab === 'luxury' }"
              @click="activeRoomTab = 'luxury'"
            >
              <i class="fas fa-crown me-1" aria-hidden="true"></i>Phòng VIP &amp; Suite
            </button>
            <button
              type="button"
              class="btn collection-tab-btn rounded-pill fw-bold"
              :class="{ 'is-active': activeRoomTab === 'budget' }"
              @click="activeRoomTab = 'budget'"
            >
              <i class="fas fa-leaf me-1" aria-hidden="true"></i>Tiện nghi &amp; Tiết kiệm
            </button>
          </div>
        </div>

        <div class="row g-3 g-md-4">
          <div class="col-12 col-md-6 col-lg-4" v-for="type in displayedRooms" :key="type.id">
            <article class="card h-100 room-card overflow-hidden">
              <!-- KHUNG ẢNH SLIDER -->
              <div class="position-relative overflow-hidden room-slider-container">
                <img
                  :src="getCurrentImage(type)"
                  :alt="`Hình ảnh ${type.name}`"
                  loading="lazy"
                  class="card-img-top room-img"
                  @error="handleImageError"
                >

                <!-- Huy hiệu sự kiện giảm giá / phụ thu thực tế trên góc ảnh -->
                <span
                  v-if="type.surchargeAmount && type.surchargeAmount !== 0"
                  class="room-promo-ribbon badge rounded-pill px-3 py-2 shadow-sm"
                  :class="type.surchargeAmount < 0 ? 'bg-success text-white' : 'bg-warning text-dark'"
                >
                  <i class="fas fa-tag me-1" aria-hidden="true"></i>{{ type.eventName }}
                </span>

                <template v-if="getImageList(type).length > 1">
                  <button
                    type="button"
                    class="slider-btn slider-btn-prev"
                    @click.stop.prevent="prevImage(type)"
                    :aria-label="`Ảnh trước của ${type.name}`"
                  >
                    <i class="fas fa-chevron-left" aria-hidden="true"></i>
                  </button>
                  <button
                    type="button"
                    class="slider-btn slider-btn-next"
                    @click.stop.prevent="nextImage(type)"
                    :aria-label="`Ảnh tiếp theo của ${type.name}`"
                  >
                    <i class="fas fa-chevron-right" aria-hidden="true"></i>
                  </button>
                  <span class="slider-counter badge rounded-pill px-2 py-1">
                    {{ (activeImageIndex[type.id] || 0) + 1 }} / {{ getImageList(type).length }}
                  </span>
                </template>
              </div>

              <div class="card-body p-3 p-md-4 d-flex flex-column h-100">
                <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <h3
                    class="fw-bold text-body-emphasis mb-0 font-serif fs-4 room-title-trigger"
                    role="button"
                    tabindex="0"
                    @click="openQuickView(type)"
                    @keydown.enter="openQuickView(type)"
                  >
                    {{ type.name }}
                  </h3>
                  <span v-if="type.depositPercent" class="badge bg-primary-subtle text-primary rounded-pill flex-shrink-0 mt-1">
                    Cọc {{ type.depositPercent }}%
                  </span>
                </div>

                <!-- Thông số cơ bản -->
                <div class="d-flex flex-wrap gap-2 mb-3">
                  <span class="spec-chip">
                    <i class="fas fa-bed me-1" aria-hidden="true"></i>{{ type.bed || '1 Giường' }}
                  </span>
                  <span class="spec-chip">
                    <i class="fas fa-ruler-combined me-1" aria-hidden="true"></i>{{ type.area }}m&sup2;
                  </span>
                  <span class="spec-chip">
                    <i class="fas fa-user-friends me-1" aria-hidden="true"></i>{{ type.adultMax || 0 }} NL · {{ type.childrenMax || 0 }} TE
                  </span>
                </div>

                <!-- Tiện ích thực tế từ CSDL (Bấm +X tiện ích để mở Popup xem trọn bộ) -->
                <div class="small text-body-secondary mb-3">
                  <div v-if="type.roomAmenities && type.roomAmenities.length > 0" class="d-flex flex-wrap align-items-center gap-2">
                    <span v-for="ra in type.roomAmenities.slice(0, 4)" :key="ra.amenity?.id" class="d-inline-flex align-items-center">
                      <i class="fas fa-check text-success me-1" aria-hidden="true"></i>{{ ra.amenity?.name }}
                    </span>
                    <button
                      v-if="type.roomAmenities.length > 4"
                      type="button"
                      class="amenity-more-btn"
                      @click="openQuickView(type)"
                    >
                      +{{ type.roomAmenities.length - 4 }} tiện ích khác
                      <i class="fas fa-up-right-and-down-left-from-center ms-1" style="font-size: 0.65rem;" aria-hidden="true"></i>
                    </button>
                    <button
                      v-else
                      type="button"
                      class="amenity-more-btn"
                      @click="openQuickView(type)"
                    >
                      Xem chi tiết
                    </button>
                  </div>
                  <div v-else class="fst-italic opacity-75">Đầy đủ tiện nghi tiêu chuẩn</div>
                </div>

                <!-- Mô tả -->
                <p class="room-desc text-body-secondary mb-3 flex-grow-1 pt-2 border-top line-clamp-3">
                  {{ type.description || 'Không gian lưu trú sang trọng, đẳng cấp với nội thất hiện đại và tiện nghi bậc nhất.' }}
                </p>

                <!-- GIÁ & NÚT CHI TIẾT -->
                <div class="mt-auto pt-3 border-top">
                  <div v-if="type.surchargeAmount && type.surchargeAmount !== 0">
                    <div class="text-body-secondary text-decoration-line-through mb-1" style="font-size: 0.8rem;">
                      Giá gốc: {{ formatPrice(type.basePrice) }}/giờ · {{ formatPrice(getDailyPrice(type)) }}/đêm
                    </div>
                    <div class="d-flex justify-content-between align-items-end gap-2">
                      <div>
                        <div class="lh-sm mb-1">
                          <span class="text-danger fw-bold fs-4 price-num">{{ formatPrice(type.displayPrice) }}</span>
                          <span class="text-body-secondary small fw-medium"> / giờ</span>
                        </div>
                        <div class="lh-sm">
                          <span class="text-danger fw-bold fs-6 price-num">{{ formatPrice(getDiscountedDailyPrice(type)) }}</span>
                          <span class="text-body-secondary small"> / đêm (22h)</span>
                        </div>
                      </div>
                      <router-link :to="`/rooms?typeId=${type.id}`" class="btn btn-primary rounded-pill px-4 room-cta-btn fw-semibold">
                        Chọn phòng
                      </router-link>
                    </div>
                  </div>

                  <div v-else class="d-flex justify-content-between align-items-end gap-2">
                    <div>
                      <div class="lh-sm mb-1">
                        <span class="text-primary fw-bold fs-4 price-num">{{ formatPrice(type.displayPrice || type.basePrice) }}</span>
                        <span class="text-body-secondary small fw-medium"> / giờ</span>
                      </div>
                      <div class="lh-sm">
                        <span class="text-body-emphasis fw-bold fs-6 price-num">{{ formatPrice(getDailyPrice(type)) }}</span>
                        <span class="text-body-secondary small"> / đêm (22h)</span>
                      </div>
                    </div>
                    <router-link :to="`/rooms?typeId=${type.id}`" class="btn btn-primary rounded-pill px-4 room-cta-btn fw-semibold">
                      Chọn phòng
                    </router-link>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>

        <div class="text-center mt-4 pt-2">
          <router-link to="/rooms" class="btn btn-outline-primary rounded-pill px-4 py-2 fw-bold">
            Khám phá toàn bộ {{ homeData.roomTypes?.length || '' }} hạng phòng <i class="fas fa-arrow-right ms-2" aria-hidden="true"></i>
          </router-link>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         5. EDITORIAL SPLIT: 2 CHẾ ĐỘ LƯU TRÚ LINH HOẠT CHUẨN VTOS
         ===================================================================== -->
    <section class="stay-modes-section py-5">
      <div class="container px-3">
        <div class="row g-4 g-lg-5 align-items-center">
          <!-- Cột trái: Collage hình ảnh kiến trúc khách sạn -->
          <div class="col-12 col-lg-5">
            <div class="editorial-collage position-relative">
              <img
                src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80"
                alt="Không gian phòng Suite sang trọng tại ITHotel"
                loading="lazy"
                class="collage-main-img rounded-4 shadow-lg w-100 object-fit-cover"
              >
              <div class="collage-floating-card surface-card p-3 shadow-lg">
                <div class="d-flex align-items-center gap-3">
                  <span class="floating-badge-icon d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0">
                    <i class="fas fa-award" aria-hidden="true"></i>
                  </span>
                  <div>
                    <div class="fw-bold text-body-emphasis small">Vận hành chuẩn VTOS</div>
                    <div class="text-body-secondary" style="font-size: 0.78rem;">
                      30 phút khử khuẩn &amp; dọn buồng tiêu chuẩn giữa mỗi lượt khách
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Cột phải: So sánh 2 chế độ thuê thông minh -->
          <div class="col-12 col-lg-7">
            <span class="badge badge-luxury rounded-pill px-3 py-2 mb-2 text-uppercase tracking-wider">
              Thiết kế cho mọi lịch trình
            </span>
            <h2 class="section-heading fw-bold text-body-emphasis font-serif mb-3">
              Hai Hình Thức Lưu Trú — Minh Bạch Từng Phút Giây
            </h2>
            <p class="text-body-secondary mb-4">
              Dù bạn cần không gian yên tĩnh nghỉ trưa ngắn hạn, gặp gỡ đối tác hay kỳ nghỉ dưỡng dài ngày bên gia đình, hệ thống tính phí tự động của ITHotel luôn rõ ràng và tối ưu chi phí nhất.
            </p>

            <div class="row g-3">
              <div class="col-12 col-md-6">
                <div class="stay-mode-card h-100 p-4 rounded-4">
                  <div class="d-flex align-items-center justify-content-between mb-3">
                    <span class="mode-icon-box d-inline-flex align-items-center justify-content-center rounded-3">
                      <i class="fas fa-clock fs-5" aria-hidden="true"></i>
                    </span>
                    <span class="badge bg-primary-subtle text-primary rounded-pill px-3 py-1">Linh hoạt 24/24</span>
                  </div>
                  <h3 class="fs-5 fw-bold text-body-emphasis font-serif mb-2">Lưu Trú Theo Giờ</h3>
                  <ul class="list-unstyled small text-body-secondary d-flex flex-column gap-2 mb-3">
                    <li><i class="fas fa-check-circle text-success me-2" aria-hidden="true"></i>Tối thiểu chỉ từ <strong>1 giờ</strong> đầu tiên</li>
                    <li><i class="fas fa-check-circle text-success me-2" aria-hidden="true"></i><strong>Ân hạn miễn phí 15 phút</strong> cho các giờ tiếp theo</li>
                    <li><i class="fas fa-check-circle text-success me-2" aria-hidden="true"></i>Nhận phòng bất kỳ khung giờ nào trong ngày</li>
                  </ul>
                  <button type="button" class="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold" @click="quickBookWithPreset('2h')">
                    Tìm phòng theo giờ <i class="fas fa-arrow-right ms-1" aria-hidden="true"></i>
                  </button>
                </div>
              </div>

              <div class="col-12 col-md-6">
                <div class="stay-mode-card stay-mode-featured h-100 p-4 rounded-4">
                  <div class="d-flex align-items-center justify-content-between mb-3">
                    <span class="mode-icon-box mode-icon-gold d-inline-flex align-items-center justify-content-center rounded-3">
                      <i class="fas fa-moon fs-5" aria-hidden="true"></i>
                    </span>
                    <span class="badge badge-luxury rounded-pill px-3 py-1">Tiết kiệm tối đa</span>
                  </div>
                  <h3 class="fs-5 fw-bold text-body-emphasis font-serif mb-2">Qua Đêm &amp; Dài Ngày</h3>
                  <ul class="list-unstyled small text-body-secondary d-flex flex-column gap-2 mb-3">
                    <li><i class="fas fa-check-circle text-success me-2" aria-hidden="true"></i>Khung chuẩn <strong>14:00 nhận – 12:00 trả</strong> hôm sau</li>
                    <li><i class="fas fa-check-circle text-success me-2" aria-hidden="true"></i>Đơn giá trọn đêm tiết kiệm hơn tới 45%</li>
                    <li><i class="fas fa-check-circle text-success me-2" aria-hidden="true"></i>Hỗ trợ nhận phòng sớm &amp; gọi dịch vụ tận phòng</li>
                  </ul>
                  <button type="button" class="btn btn-sm btn-accent rounded-pill px-3 fw-bold" @click="quickBookWithPreset('overnight')">
                    Đặt kỳ nghỉ qua đêm <i class="fas fa-arrow-right ms-1" aria-hidden="true"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         6. DỊCH VỤ & ẨM THỰC ĐẶC QUYỀN TẠI PHÒNG (DỮ LIỆU THẬT TỪ /api/public/services)
         ===================================================================== -->
    <section class="py-5" v-if="services.length > 0">
      <div class="container px-3">
        <div class="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
          <div>
            <span class="badge badge-luxury rounded-pill px-3 py-2 mb-2 text-uppercase tracking-wider">
              Trải nghiệm trọn gói
            </span>
            <h2 class="section-heading fw-bold text-body-emphasis font-serif mb-1">
              Ẩm Thực &amp; Dịch Vụ Tận Phòng
            </h2>
            <p class="text-body-secondary small mb-0">
              Từ bữa sáng Á – Âu 5 sao, trà chiều Hoàng gia đến xe Limousine đưa đón sân bay riêng biệt.
            </p>
          </div>

          <div class="d-flex align-items-center gap-2">
            <button
              type="button"
              class="btn nav-circle-btn d-none d-md-inline-flex align-items-center justify-content-center"
              @click="scrollServiceTrack(-1)"
              aria-label="Trượt danh sách dịch vụ sang trái"
            >
              <i class="fas fa-chevron-left" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              class="btn nav-circle-btn d-none d-md-inline-flex align-items-center justify-content-center"
              @click="scrollServiceTrack(1)"
              aria-label="Trượt danh sách dịch vụ sang phải"
            >
              <i class="fas fa-chevron-right" aria-hidden="true"></i>
            </button>
            <router-link to="/services" class="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold ms-1">
              Xem tất cả ({{ services.length }})
            </router-link>
          </div>
        </div>

        <div class="horizontal-snap-track pb-2" ref="serviceTrackRef">
          <article
            v-for="svc in services.slice(0, 8)"
            :key="svc.id"
            class="home-service-card surface-card overflow-hidden d-flex flex-column"
          >
            <div class="position-relative overflow-hidden">
              <img
                :src="resolveImageUrl(svc.imagePath, DEFAULT_IMAGES.SERVICE)"
                :alt="svc.name"
                loading="lazy"
                class="w-100 home-service-img object-fit-cover"
                @error="handleImageError($event, DEFAULT_IMAGES.SERVICE)"
              >
              <span class="svc-unit-pill badge rounded-pill px-2 py-1">
                ĐVT: {{ svc.unit }}
              </span>
            </div>

            <div class="p-3 d-flex flex-column flex-grow-1">
              <h3 class="fs-6 fw-bold text-body-emphasis mb-1 line-clamp-1" :title="svc.name">{{ svc.name }}</h3>
              <p class="text-body-secondary small mb-3 flex-grow-1 line-clamp-2">
                {{ svc.description || 'Phục vụ trực tiếp tận phòng theo yêu cầu lưu trú của quý khách.' }}
              </p>
              <div class="pt-2 border-top d-flex justify-content-between align-items-center">
                <span class="fw-bold text-primary">{{ formatPrice(svc.basePrice) }}</span>
                <span class="text-body-secondary" style="font-size: 0.78rem;">/ {{ svc.unit }}</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         7. ĐẶC QUYỀN HỘI VIÊN ITHOTEL REWARDS (DỮ LIỆU THẬT TỪ BẢNG TIER_CUSTOMER)
         ===================================================================== -->
    <section class="py-4">
      <div class="container px-3">
        <div class="loyalty-showcase-banner rounded-4 p-4 p-md-5 position-relative overflow-hidden text-white">
          <i class="fas fa-crown loyalty-watermark" aria-hidden="true"></i>

          <div class="row g-4 align-items-center position-relative z-2">
            <div class="col-12 col-lg-6">
              <span class="hero-eyebrow d-inline-flex align-items-center rounded-pill px-3 py-1 mb-3 text-uppercase tracking-wider">
                <i class="fas fa-gem me-2" aria-hidden="true"></i>ITHotel Membership Club
              </span>
              <h2 class="font-serif fw-bold mb-3" style="font-size: clamp(1.6rem, 3.5vw, 2.3rem);">
                Tích Lũy Tự Động — Chiết Khấu Trọn Đời Tới {{ maxTierDiscount }}%
              </h2>
              <p class="mb-4" style="color: rgba(241, 245, 249, 0.85); line-height: 1.65;">
                Mọi hóa đơn lưu trú trực tuyến lẫn nhận phòng tại quầy (đồng bộ qua CCCD) đều được cộng dồn tự động để nâng cấp hạng thẻ và giảm giá trực tiếp cho kỳ nghỉ tiếp theo.
              </p>

              <div class="d-flex flex-wrap gap-3">
                <router-link
                  v-if="authStore.isAuthenticated && authStore.role === 'CUSTOMER'"
                  to="/customer/profile"
                  class="btn btn-accent rounded-pill px-4 py-2 fw-bold"
                >
                  <i class="fas fa-id-card me-2" aria-hidden="true"></i>Xem thẻ thành viên của tôi
                </router-link>
                <template v-else-if="!authStore.isAuthenticated">
                  <router-link to="/register" class="btn btn-accent rounded-pill px-4 py-2 fw-bold">
                    <i class="fas fa-user-plus me-2" aria-hidden="true"></i>Đăng ký mở thẻ miễn phí
                  </router-link>
                  <router-link to="/login" class="btn btn-outline-light rounded-pill px-4 py-2 fw-semibold">
                    Đăng nhập hội viên
                  </router-link>
                </template>
              </div>
            </div>

            <!-- Cột phải: Các bậc hạng thẻ từ CSDL (hoặc thông tin tóm tắt nếu chưa có) -->
            <div class="col-12 col-lg-6">
              <div v-if="tierList.length > 0" class="row g-2">
                <div
                  v-for="tier in tierList"
                  :key="tier.id"
                  class="col-6 col-sm-4"
                >
                  <div class="loyalty-tier-mini p-3 rounded-3 h-100 d-flex flex-column justify-content-between">
                    <div class="d-flex align-items-center justify-content-between mb-2">
                      <span class="fw-bold small text-white">{{ tier.name }}</span>
                      <i class="fas fa-gem text-warning small" aria-hidden="true"></i>
                    </div>
                    <div>
                      <div class="fs-4 fw-bold text-warning lh-1 mb-1">
                        {{ Number(tier.discount) > 0 ? `-${Number(tier.discount)}%` : '0%' }}
                      </div>
                      <div style="font-size: 0.72rem; color: rgba(226, 232, 240, 0.78);">
                        {{ Number(tier.condition) <= 0 ? 'Mở mặc định' : `Từ ${formatShortPrice(tier.condition)}` }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         8. QUY TRÌNH ĐẶT PHÒNG TRỰC TUYẾN 4 BƯỚC MINH BẠCH
         ===================================================================== -->
    <section class="py-5">
      <div class="container px-3">
        <div class="text-center mb-4 mb-md-5">
          <span class="badge badge-luxury rounded-pill px-3 py-2 mb-2 text-uppercase tracking-wider">
            Nhanh chóng &amp; An toàn
          </span>
          <h2 class="section-heading fw-bold text-body-emphasis font-serif mb-2">
            4 Bước Đặt Phòng Trực Tuyến
          </h2>
          <div class="section-divider mx-auto"></div>
        </div>

        <div class="row g-3 g-md-4">
          <div class="col-12 col-sm-6 col-lg-3" v-for="step in bookingSteps" :key="step.num">
            <div class="step-card surface-card h-100 p-4 position-relative">
              <div class="d-flex align-items-center justify-content-between mb-3">
                <span class="step-icon-circle d-inline-flex align-items-center justify-content-center rounded-circle">
                  <i :class="step.icon" aria-hidden="true"></i>
                </span>
                <span class="step-num font-serif fw-bold">{{ step.num }}</span>
              </div>
              <h3 class="fs-6 fw-bold text-body-emphasis mb-2">{{ step.title }}</h3>
              <p class="text-body-secondary small mb-0">{{ step.desc }}</p>
            </div>
          </div>
        </div>

        <div class="text-center mt-4">
          <router-link to="/guide" class="small fw-bold text-primary text-decoration-none">
            Xem hướng dẫn chi tiết quy định nhận – trả phòng <i class="fas fa-chevron-right ms-1" aria-hidden="true"></i>
          </router-link>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         9. ĐÁNH GIÁ XÁC THỰC TỪ KHÁCH LƯU TRÚ (DỮ LIỆU THẬT TỪ /api/public/feedback)
         ===================================================================== -->
    <section class="reviews-showcase-section py-5" v-if="reviews.length > 0">
      <div class="container px-3">
        <div class="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
          <div>
            <span class="badge badge-luxury rounded-pill px-3 py-2 mb-2 text-uppercase tracking-wider">
              Tiếng nói khách hàng
            </span>
            <h2 class="section-heading fw-bold text-body-emphasis font-serif mb-1">
              Cảm Nhận Từ Khách Đã Lưu Trú
            </h2>
            <p class="text-body-secondary small mb-0">
              Điểm hài lòng trung bình <strong class="text-body-emphasis">{{ averageRating }} / 5.0</strong> từ {{ reviews.length }} lượt phản hồi thực tế.
            </p>
          </div>

          <router-link to="/reviews" class="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold">
            Xem tất cả đánh giá <i class="fas fa-arrow-right ms-1" aria-hidden="true"></i>
          </router-link>
        </div>

        <div class="row g-3 g-md-4">
          <div class="col-12 col-md-4" v-for="rev in topReviews" :key="rev.id">
            <article class="surface-card review-quote-card h-100 p-4 d-flex flex-column">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="text-warning small" :aria-label="`${rev.rate} trên 5 sao`">
                  <i
                    v-for="n in 5"
                    :key="n"
                    class="fas fa-star me-1"
                    :class="n <= (rev.rate || 5) ? 'text-warning' : 'text-secondary opacity-25'"
                    aria-hidden="true"
                  ></i>
                </div>
                <i class="fas fa-quote-right fs-4 opacity-25 text-primary" aria-hidden="true"></i>
              </div>

              <p class="text-body-emphasis mb-4 flex-grow-1 review-text">
                “{{ rev.description }}”
              </p>

              <div class="d-flex align-items-center gap-3 pt-3 border-top">
                <img
                  :src="resolveImageUrl(rev.customer?.user?.avatar, DEFAULT_IMAGES.AVATAR)"
                  :alt="`Ảnh đại diện ${rev.customer?.user?.firstName || 'khách hàng'}`"
                  loading="lazy"
                  class="review-avatar rounded-circle object-fit-cover flex-shrink-0"
                  @error="handleImageError($event, DEFAULT_IMAGES.AVATAR)"
                >
                <div class="min-w-0">
                  <div class="fw-bold text-body-emphasis small text-truncate">
                    {{ rev.customer?.user?.lastName }} {{ rev.customer?.user?.firstName }}
                  </div>
                  <div class="text-body-secondary" style="font-size: 0.75rem;">
                    Khách lưu trú xác thực · {{ formatDate(rev.updateDate) }}
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         10. CÂU HỎI THƯỜNG GẶP (ACCORDION TƯƠNG TÁC) & CTA CUỐI TRANG
         ===================================================================== -->
    <section class="py-5">
      <div class="container px-3">
        <div class="row g-4 g-lg-5 align-items-start">
          <div class="col-12 col-lg-5">
            <span class="badge badge-luxury rounded-pill px-3 py-2 mb-2 text-uppercase tracking-wider">
              Giải đáp nhanh
            </span>
            <h2 class="section-heading fw-bold text-body-emphasis font-serif mb-3">
              Câu Hỏi Thường Gặp Khi Đặt Phòng
            </h2>
            <p class="text-body-secondary small mb-4">
              Cần tư vấn thêm về phòng trống hoặc dịch vụ trang trí kỷ niệm? Bạn có thể mở <strong>Trợ lý AI góc phải màn hình</strong> hoặc xem chi tiết chính sách khách sạn.
            </p>
            <div class="d-flex flex-wrap gap-2">
              <router-link to="/policy" class="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-semibold">
                <i class="fas fa-file-shield me-1" aria-hidden="true"></i>Chính sách lưu trú
              </router-link>
              <router-link to="/about" class="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-semibold">
                <i class="fas fa-hotel me-1" aria-hidden="true"></i>Về ITHotel
              </router-link>
            </div>
          </div>

          <div class="col-12 col-lg-7">
            <div class="d-flex flex-column gap-2">
              <div
                v-for="(faq, idx) in faqs"
                :key="idx"
                class="faq-item surface-card overflow-hidden"
              >
                <button
                  type="button"
                  class="btn faq-question-btn w-100 text-start d-flex justify-content-between align-items-center gap-3 p-3 p-md-4"
                  :aria-expanded="openFaqIndex === idx"
                  @click="openFaqIndex = openFaqIndex === idx ? -1 : idx"
                >
                  <span class="fw-bold text-body-emphasis">{{ faq.q }}</span>
                  <i
                    class="fas fa-chevron-down faq-chevron flex-shrink-0"
                    :class="{ 'is-open': openFaqIndex === idx }"
                    aria-hidden="true"
                  ></i>
                </button>
                <div v-if="openFaqIndex === idx" class="px-3 px-md-4 pb-3 pb-md-4 text-body-secondary small faq-answer">
                  {{ faq.a }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- POPUP XEM NHANH CHI TIẾT HẠNG PHÒNG & TOÀN BỘ TIỆN ÍCH -->
    <RoomDetailModal
      :show="Boolean(quickViewRoom)"
      :item="quickViewRoom"
      mode="home"
      @close="quickViewRoom = null"
      @primary-action="goToRoomTypeFromModal"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../utils/axios'
import { useAuthStore } from '../../stores/authStore'
import RoomDetailModal from '../../components/RoomDetailModal.vue'
import {
  formatPrice,
  formatShortPrice,
  formatDate,
  resolveImageUrl,
  handleImageError,
  getDailyPrice,
  getDiscountedDailyPrice,
  DEFAULT_IMAGES
} from '../../utils/formatters'
import { useRoomImageSlider } from '../../composables/useRoomImageSlider'

const { activeImageIndex, getImageList, getCurrentImage, prevImage, nextImage } = useRoomImageSlider()

const router = useRouter()
const authStore = useAuthStore()

const homeData = ref({ roomTypes: [], luxuryRoomTypes: [], budgetRoomTypes: [], tierCustomers: [] })
const services = ref([])
const reviews = ref([])

const activeRoomTab = ref('luxury')
const activePreset = ref('')
const openFaqIndex = ref(0)
const serviceTrackRef = ref(null)
const quickViewRoom = ref(null)

const openQuickView = (roomType) => {
  quickViewRoom.value = roomType
}

const goToRoomTypeFromModal = (roomType) => {
  const id = roomType?.id
  quickViewRoom.value = null
  router.push({
    path: '/rooms',
    query: {
      ...(searchForm.value.checkIn ? { checkIn: searchForm.value.checkIn } : {}),
      ...(searchForm.value.checkOut ? { checkOut: searchForm.value.checkOut } : {}),
      ...(id ? { typeId: id } : {})
    }
  })
}

const searchForm = ref({ checkIn: '', checkOut: '', typeId: '' })

// Chuẩn hóa cấu trúc hạng phòng (tương thích cả trước và sau khi khởi động lại Backend)
const normalizeRoomCard = (raw) => {
  if (!raw) return null
  if (raw.roomType) {
    return {
      ...raw.roomType,
      displayPrice: raw.displayPrice ?? raw.roomType.basePrice,
      basePrice: raw.basePrice ?? raw.roomType.basePrice,
      eventName: raw.eventName ?? null,
      surchargeAmount: raw.surchargeAmount ?? 0,
      images: raw.images || []
    }
  }
  return raw
}

const normalizedLuxuryRooms = computed(() =>
  (homeData.value.luxuryRoomTypes || []).map(normalizeRoomCard).filter(Boolean)
)

const normalizedBudgetRooms = computed(() =>
  (homeData.value.budgetRoomTypes || []).map(normalizeRoomCard).filter(Boolean)
)

const displayedRooms = computed(() =>
  activeRoomTab.value === 'budget' && normalizedBudgetRooms.value.length > 0
    ? normalizedBudgetRooms.value
    : normalizedLuxuryRooms.value
)

const tierList = computed(() => homeData.value.tierCustomers || [])

const maxTierDiscount = computed(() => {
  if (tierList.value.length === 0) return 20
  return Math.max(...tierList.value.map(t => Number(t.discount) || 0))
})

const averageRating = computed(() => {
  if (reviews.value.length === 0) return '5.0'
  const sum = reviews.value.reduce((acc, r) => acc + (Number(r.rate) || 0), 0)
  return (sum / reviews.value.length).toFixed(1)
})

// Ưu tiên hiển thị 3 đánh giá chất lượng nhất có nội dung rõ ràng
const topReviews = computed(() =>
  [...reviews.value]
    .filter(r => r.description && r.description.trim().length > 0)
    .sort((a, b) => (b.rate || 0) - (a.rate || 0))
    .slice(0, 3)
)

const bookingSteps = [
  {
    num: '01',
    icon: 'fas fa-magnifying-glass',
    title: 'Chọn lịch & Tìm phòng trống',
    desc: 'Tra cứu phòng khả dụng theo thời gian thực cho khung giờ ngắn hạn hoặc qua đêm.'
  },
  {
    num: '02',
    icon: 'fas fa-user-check',
    title: 'Khai báo người đại diện',
    desc: 'Tự động điền hồ sơ của bạn hoặc đặt hộ phòng cho người thân, bạn bè đi cùng đoàn.'
  },
  {
    num: '03',
    icon: 'fas fa-credit-card',
    title: 'Đặt cọc giữ phòng 15 phút',
    desc: 'Thanh toán tiền cọc an toàn qua cổng VNPay và nhận email xác nhận mã đặt phòng tức thì.'
  },
  {
    num: '04',
    icon: 'fas fa-key',
    title: 'Nhận phòng & Tích điểm VIP',
    desc: 'Xuất trình CCCD tại quầy để nhận chìa khóa nhanh và tự động cộng dồn doanh số hạng thẻ.'
  }
]

const faqs = [
  {
    q: 'Khách sạn tính thời gian thuê theo giờ và ân hạn như thế nào?',
    a: 'Thời lượng thuê theo giờ tối thiểu là 1 giờ. Từ giờ tiếp theo, ITHotel hỗ trợ ân hạn miễn phí 15 phút lẻ đầu tiên; từ phút thứ 16 trở đi hệ thống mới tính tròn thêm 1 giờ tiếp theo.'
  },
  {
    q: 'Sau khi xác nhận đặt phòng trực tuyến, phòng được giữ trong bao lâu?',
    a: 'Ngay khi bấm xác nhận đặt phòng, hệ thống sẽ khóa lịch phòng tạm thời cho bạn trong 15 phút để hoàn tất thanh toán cọc qua cổng VNPay.'
  },
  {
    q: 'Khung giờ nhận – trả phòng tiêu chuẩn khi thuê qua đêm / theo ngày là mấy giờ?',
    a: 'Khung giờ lưu trú ngày tiêu chuẩn bắt đầu nhận phòng từ 14:00 và trả phòng trước 12:00 trưa hôm sau (22 giờ lưu trú). Bạn vẫn có thể nhận phòng sớm hoặc trả muộn theo mức phụ thu niêm yết minh bạch.'
  },
  {
    q: 'Thuê phòng trực tiếp tại quầy (Walk-in) có được cộng chi tiêu lên hạng thẻ không?',
    a: 'Hoàn toàn có! Hệ thống tự động đồng bộ lịch sử hóa đơn thông qua số CCCD/Hộ chiếu với tài khoản trực tuyến của bạn để xét nâng hạng thẻ và chiết khấu tự động.'
  }
]

// Hàm định dạng datetime-local YYYY-MM-DDTHH:mm theo giờ địa phương
const toLocalInputString = (dateObj) => {
  const d = new Date(dateObj)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

const applyQuickPreset = (preset) => {
  activePreset.value = preset
  const now = new Date()

  if (preset === '2h') {
    const start = new Date(now.getTime() + 30 * 60 * 1000)
    start.setMinutes(start.getMinutes() <= 30 ? 30 : 60, 0, 0)
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000)
    searchForm.value.checkIn = toLocalInputString(start)
    searchForm.value.checkOut = toLocalInputString(end)
  } else if (preset === 'overnight') {
    const start = new Date(now)
    if (start.getHours() < 14) {
      start.setHours(14, 0, 0, 0)
    } else {
      start.setMinutes(start.getMinutes() + 30)
      start.setMinutes(0, 0, 0)
    }
    const end = new Date(start)
    end.setDate(end.getDate() + 1)
    end.setHours(12, 0, 0, 0)
    searchForm.value.checkIn = toLocalInputString(start)
    searchForm.value.checkOut = toLocalInputString(end)
  } else if (preset === '2nights') {
    const start = new Date(now)
    if (start.getHours() >= 14) start.setDate(start.getDate() + 1)
    start.setHours(14, 0, 0, 0)
    const end = new Date(start)
    end.setDate(end.getDate() + 2)
    end.setHours(12, 0, 0, 0)
    searchForm.value.checkIn = toLocalInputString(start)
    searchForm.value.checkOut = toLocalInputString(end)
  }
}

const quickBookWithPreset = (preset) => {
  applyQuickPreset(preset)
  searchRooms()
}

const scrollServiceTrack = (dir) => {
  if (!serviceTrackRef.value) return
  serviceTrackRef.value.scrollBy({ left: dir * 300, behavior: 'smooth' })
}

const fetchAllLandingData = async () => {
  const [homeRes, svcRes, revRes] = await Promise.allSettled([
    api.get('/api/public/home'),
    api.get('/api/public/services'),
    api.get('/api/public/feedback')
  ])

  if (homeRes.status === 'fulfilled' && homeRes.value?.data) {
    homeData.value = homeRes.value.data
  }
  if (svcRes.status === 'fulfilled' && Array.isArray(svcRes.value?.data)) {
    services.value = svcRes.value.data
  }
  if (revRes.status === 'fulfilled' && Array.isArray(revRes.value?.data)) {
    reviews.value = revRes.value.data
  }
}

const searchRooms = () => {
  router.push({
    path: '/rooms',
    query: {
      checkIn: searchForm.value.checkIn,
      checkOut: searchForm.value.checkOut,
      typeId: searchForm.value.typeId
    }
  })
}

onMounted(() => {
  applyQuickPreset('overnight')
  fetchAllLandingData()
})
</script>

<style scoped>
/* ==========================================================================
   1. HERO SECTION CINEMATIC
   ========================================================================== */
.hero-section {
  padding: 4rem 0 5.75rem;
}

@media (min-width: 768px) {
  .hero-section {
    padding: 7rem 0 8.5rem;
  }
}

.hero-bg-layer {
  position: absolute;
  inset: 0;
  background: url('https://images.unsplash.com/photo-1542314831-c6a4d1409e1c?auto=format&fit=crop&w=1920&q=80') center center / cover no-repeat;
  transform: scale(1.03);
  z-index: 0;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(15, 23, 42, 0.55) 0%,
    rgba(15, 23, 42, 0.78) 65%,
    rgba(15, 23, 42, 0.92) 100%
  );
  z-index: 1;
}

.hero-eyebrow {
  font-size: 0.76rem;
  font-weight: 700;
  background-color: rgba(254, 243, 199, 0.14);
  color: #fde68a;
  border: 1px solid rgba(253, 230, 138, 0.42);
  backdrop-filter: blur(6px);
}

.hero-title {
  font-size: clamp(2rem, 5.5vw, 3.6rem);
  line-height: 1.16;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.45);
}

.hero-gold-accent {
  color: #fde68a;
}

.hero-subtitle {
  max-width: 650px;
  font-size: clamp(0.95rem, 2.1vw, 1.125rem);
  line-height: 1.65;
  color: rgba(248, 250, 252, 0.88);
}

.hero-stat-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.4rem 0.95rem;
  border-radius: 999px;
  font-size: 0.82rem;
  background-color: rgba(15, 23, 42, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #f8fafc;
  backdrop-filter: blur(6px);
}

/* ==========================================================================
   2. FLOATING SMART BOOKING BAR
   ========================================================================== */
.booking-bar-wrapper {
  margin-top: -3.25rem;
}

@media (min-width: 768px) {
  .booking-bar-wrapper {
    margin-top: -4.25rem;
  }
}

.booking-bar-card {
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

.preset-chip-btn {
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.35rem 0.85rem;
  border-radius: 999px;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-muted);
  color: var(--color-text-muted);
  transition: all var(--duration-fast) var(--ease-standard);
}

.preset-chip-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary-text);
}

.preset-chip-btn.is-active {
  background-color: var(--color-primary-subtle);
  border-color: var(--color-primary);
  color: var(--color-primary-text);
}

.search-field-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-text-muted);
  margin-bottom: 0.35rem;
}

.search-input {
  min-height: 46px;
  font-size: 0.95rem;
  font-weight: 500;
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  color: var(--color-text);
}

@media (max-width: 767.98px) {
  .search-input {
    font-size: 1rem;
  }
}

.search-submit-btn {
  min-height: 46px;
  border-radius: var(--radius-sm);
  font-size: 0.9rem;
}

/* ==========================================================================
   3. BENTO TRUST CARDS
   ========================================================================== */
.trust-item {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xs);
}

.trust-icon {
  width: 42px;
  height: 42px;
  border-radius: var(--radius-sm);
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  font-size: 1.05rem;
}

.trust-icon-gold {
  background-color: var(--color-accent-subtle);
  color: var(--color-accent-text);
}

.trust-title {
  font-size: 0.9rem;
}

.trust-desc {
  font-size: 0.78rem;
}

/* ==========================================================================
   4. BỘ SƯU TẬP PHÒNG & TABS
   ========================================================================== */
.section-heading {
  font-size: clamp(1.55rem, 3.6vw, 2.2rem);
}

.section-divider {
  width: 56px;
  height: 3px;
  border-radius: 3px;
  background-color: var(--color-accent);
}

.room-collection-tabs {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
}

.collection-tab-btn {
  font-size: 0.85rem;
  padding: 0.45rem 1.1rem;
  color: var(--color-text-muted);
  border: none;
}

.collection-tab-btn.is-active {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  box-shadow: var(--shadow-sm);
}

.room-card {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  transition: transform var(--duration-normal) var(--ease-standard),
              box-shadow var(--duration-normal) var(--ease-standard);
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
  height: 225px;
  object-fit: cover;
  transition: transform 0.45s var(--ease-standard);
}

@media (min-width: 768px) {
  .room-img {
    height: 240px;
  }
}

.room-promo-ribbon {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 4;
  font-size: 0.75rem;
}

.spec-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.6rem;
  font-size: 0.8rem;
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
}

.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.border-top,
.border-bottom {
  border-color: var(--color-border) !important;
}

.price-num {
  letter-spacing: -0.02em;
}

.room-cta-btn {
  min-height: 42px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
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

.slider-btn-prev { left: 10px; }
.slider-btn-next { right: 10px; }

.slider-counter {
  position: absolute;
  bottom: 10px;
  right: 12px;
  font-size: 0.75rem;
  background-color: rgba(15, 23, 42, 0.72);
  color: #ffffff;
  z-index: 4;
}

/* ==========================================================================
   5. EDITORIAL SPLIT: 2 CHẾ ĐỘ LƯU TRÚ
   ========================================================================== */
.stay-modes-section {
  background-color: var(--color-surface-muted);
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}

.collage-main-img {
  height: 360px;
}

@media (min-width: 992px) {
  .collage-main-img {
    height: 430px;
  }
}

.collage-floating-card {
  position: absolute;
  bottom: 16px;
  left: 16px;
  right: 16px;
  border-radius: var(--radius-md);
}

@media (min-width: 576px) {
  .collage-floating-card {
    right: auto;
    max-width: 340px;
  }
}

.floating-badge-icon {
  width: 42px;
  height: 42px;
  background-color: var(--color-accent-subtle);
  color: var(--color-accent-text);
  font-size: 1.1rem;
}

.stay-mode-card {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-xs);
}

.stay-mode-featured {
  border: 1.5px solid var(--color-accent);
}

.mode-icon-box {
  width: 44px;
  height: 44px;
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
}

.mode-icon-gold {
  background-color: var(--color-accent-subtle);
  color: var(--color-accent-text);
}

/* ==========================================================================
   6. CAROUSEL DỊCH VỤ TẬN PHÒNG
   ========================================================================== */
.nav-circle-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  color: var(--color-text);
}

.nav-circle-btn:hover {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-on-primary);
}

.horizontal-snap-track {
  display: flex;
  flex-wrap: nowrap;
  gap: 1rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
}

.horizontal-snap-track::-webkit-scrollbar {
  height: 6px;
}

.horizontal-snap-track::-webkit-scrollbar-thumb {
  background-color: var(--color-border-strong);
  border-radius: 999px;
}

.home-service-card {
  flex: 0 0 265px;
  width: 265px;
  scroll-snap-align: start;
}

.home-service-img {
  height: 165px;
}

.svc-unit-pill {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background-color: rgba(15, 23, 42, 0.75);
  color: #ffffff;
  font-size: 0.72rem;
}

/* ==========================================================================
   7. LOYALTY SHOWCASE BANNER
   ========================================================================== */
.loyalty-showcase-banner {
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #172554 100%);
  box-shadow: var(--shadow-lg);
}

.loyalty-watermark {
  position: absolute;
  right: -10px;
  bottom: -25px;
  font-size: 11rem;
  color: rgba(255, 255, 255, 0.04);
  transform: rotate(-12deg);
  pointer-events: none;
}

.loyalty-tier-mini {
  background-color: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(6px);
}

/* ==========================================================================
   8. 4 BƯỚC ĐẶT PHÒNG & ĐÁNH GIÁ KHÁCH HÀNG & FAQ
   ========================================================================== */
.step-icon-circle {
  width: 46px;
  height: 46px;
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  font-size: 1.1rem;
}

.step-num {
  font-size: 1.85rem;
  color: var(--color-border-strong);
  line-height: 1;
}

.reviews-showcase-section {
  background-color: var(--color-surface-muted);
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}

.review-text {
  font-size: 0.95rem;
  line-height: 1.65;
}

.review-avatar {
  width: 42px;
  height: 42px;
  border: 2px solid var(--color-border);
}

.faq-question-btn {
  background: transparent;
  border: none;
}

.faq-chevron {
  color: var(--color-text-muted);
  transition: transform var(--duration-fast) var(--ease-standard);
}

.faq-chevron.is-open {
  transform: rotate(180deg);
  color: var(--color-primary-text);
}

.faq-answer {
  line-height: 1.65;
}
</style>
