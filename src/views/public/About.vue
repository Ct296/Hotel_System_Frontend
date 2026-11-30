<template>
  <div class="public-page min-vh-100 pb-5">
    <!-- BANNER ĐẦU TRANG -->
    <section class="position-relative hero-section d-flex align-items-center justify-content-center text-center text-white">
      <div class="hero-overlay" aria-hidden="true"></div>
      <div class="container position-relative z-2 px-3">
        <span class="hero-eyebrow d-inline-flex align-items-center text-uppercase tracking-wider mb-2 px-3 py-1 rounded-pill">
          Câu chuyện thương hiệu
        </span>
        <h1 class="hero-title fw-bold mb-2 font-serif">Về ITHotel</h1>
        <p class="hero-subtitle mb-0 mx-auto">Nơi kiến tạo những trải nghiệm nghỉ dưỡng tinh tế và đáng nhớ</p>
      </div>
    </section>

    <div class="container px-3 my-4 my-md-5">
      <div class="row g-4 align-items-center mb-5">
        <div class="col-12 col-lg-6">
          <img
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80"
            alt="Không gian nghỉ dưỡng tại ITHotel"
            loading="lazy"
            class="img-fluid rounded-4 shadow-md w-100 object-fit-cover"
            style="max-height: 380px;"
          >
        </div>
        <div class="col-12 col-lg-6 ps-lg-4">
          <span class="badge badge-luxury rounded-pill px-3 py-1 mb-2 text-uppercase tracking-wider">
            Khởi nguồn từ 2026
          </span>
          <h2 class="fw-bold mb-3 text-body-emphasis font-serif">Chào mừng đến với hệ thống ITHotel</h2>
          <p class="text-body-secondary mb-3" style="line-height: 1.75;">
            Được phát triển bởi <strong>IT Group</strong>, ITHotel ra đời với sứ mệnh kết hợp tiêu chuẩn lưu trú 5 sao sang trọng cùng nền tảng công nghệ quản trị thông minh, mang lại sự thuận tiện tối đa cho từng vị khách.
          </p>
          <p class="text-body-secondary mb-4" style="line-height: 1.75;">
            Tọa lạc tại trung tâm Quận Ninh Kiều, TP. Cần Thơ, chúng tôi sở hữu hệ thống phòng nghỉ đa dạng, đặt phòng linh hoạt theo giờ hoặc qua đêm và dịch vụ hỗ trợ 24/7 tận tâm.
          </p>
          <router-link to="/rooms" class="btn btn-accent px-4 py-2 fw-bold rounded-pill shadow-sm" style="min-height: 44px; display: inline-flex; align-items: center;">
            <span>Khám phá phòng nghỉ</span>
            <i class="fas fa-arrow-right ms-2" aria-hidden="true"></i>
          </router-link>
        </div>
      </div>

      <div class="text-center mb-4">
        <h2 class="fw-bold text-body-emphasis font-serif">Giá Trị Khác Biệt Tại ITHotel</h2>
        <div class="section-divider mx-auto mt-2"></div>
      </div>

      <div class="row g-3 g-md-4 text-center">
        <div class="col-12 col-md-4">
          <div class="surface-card h-100 p-4 feature-card">
            <div class="feature-icon icon-navy mx-auto mb-3 d-inline-flex align-items-center justify-content-center" aria-hidden="true">
              <i class="fas fa-bed fs-3"></i>
            </div>
            <h3 class="fs-5 fw-bold text-body-emphasis font-serif mb-2">Phòng nghỉ tiện nghi</h3>
            <p class="text-body-secondary small mb-0">Không gian thiết kế hiện đại, trang bị nội thất tuyển chọn bảo đảm sự riêng tư và giấc ngủ trọn vẹn.</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="surface-card h-100 p-4 feature-card">
            <div class="feature-icon icon-gold mx-auto mb-3 d-inline-flex align-items-center justify-content-center" aria-hidden="true">
              <i class="fas fa-star fs-3"></i>
            </div>
            <h3 class="fs-5 fw-bold text-body-emphasis font-serif mb-2">Dịch vụ chuẩn 5 sao</h3>
            <p class="text-body-secondary small mb-0">Đội ngũ lễ tân chuyên nghiệp kết hợp Trợ lý ảo AI sẵn sàng tư vấn và phục vụ quý khách 24/7.</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="surface-card h-100 p-4 feature-card">
            <div class="feature-icon icon-green mx-auto mb-3 d-inline-flex align-items-center justify-content-center" aria-hidden="true">
              <i class="fas fa-utensils fs-3"></i>
            </div>
            <h3 class="fs-5 fw-bold text-body-emphasis font-serif mb-2">Ẩm thực tại phòng</h3>
            <p class="text-body-secondary small mb-0">Thực đơn món Á - Âu đa dạng phục vụ trực tiếp tận phòng và thanh toán minh bạch khi trả phòng.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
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
  max-width: 540px;
  font-size: clamp(0.9rem, 2vw, 1.05rem);
  color: rgba(248, 250, 252, 0.88);
}

.section-divider {
  width: 56px;
  height: 3px;
  border-radius: 3px;
  background-color: var(--color-accent);
}

.feature-icon {
  width: 60px;
  height: 60px;
  border-radius: var(--radius-md);
}

.icon-navy {
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
}

.icon-gold {
  background-color: var(--color-accent-subtle);
  color: var(--color-accent-text);
}

.icon-green {
  background-color: rgba(21, 128, 61, 0.12);
  color: var(--color-success-text);
}

@media (hover: hover) and (pointer: fine) {
  .feature-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-md);
  }
}

.object-fit-cover {
  object-fit: cover;
}
</style>
