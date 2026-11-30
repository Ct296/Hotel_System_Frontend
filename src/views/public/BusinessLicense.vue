<template>
  <div class="public-page min-vh-100 pb-5">
    <!-- BANNER ĐẦU TRANG -->
    <section class="position-relative hero-section d-flex align-items-center justify-content-center text-center text-white">
      <div class="hero-overlay" aria-hidden="true"></div>
      <div class="container position-relative z-2 px-3">
        <span class="hero-eyebrow d-inline-flex align-items-center text-uppercase tracking-wider mb-2 px-3 py-1 rounded-pill">
          Minh bạch pháp lý
        </span>
        <h1 class="hero-title fw-bold mb-2 font-serif">Giấy Phép Kinh Doanh</h1>
        <p class="hero-subtitle mb-0 mx-auto">Thông tin đăng ký doanh nghiệp và chứng nhận đủ điều kiện kinh doanh lưu trú du lịch</p>
      </div>
    </section>

    <div class="container px-3 my-4 my-md-5">
      <div class="row g-4 justify-content-center">
        <!-- Cột thông tin pháp nhân doanh nghiệp -->
        <div class="col-12 col-lg-8">
          <div class="surface-card p-3 p-sm-4 p-md-5 mb-4">
            <div class="d-flex align-items-center justify-content-between border-bottom border-secondary-subtle pb-3 mb-4 flex-wrap gap-2">
              <div>
                <span class="badge bg-success-subtle text-success border border-success-subtle px-3 py-1 mb-2">
                  <i class="fas fa-check-circle me-1"></i> ĐÃ XÁC THỰC PHÁP LÝ
                </span>
                <h3 class="fw-bold text-body-emphasis font-serif mb-0">Thông Tin Đăng Ký Doanh Nghiệp</h3>
              </div>
              <i class="fas fa-building-shield text-primary opacity-25" style="font-size: 3rem;"></i>
            </div>

            <div class="table-responsive">
              <table class="table table-bordered align-middle small mb-4">
                <tbody>
                  <tr>
                    <th class="bg-body-tertiary w-35 px-3 py-3 text-body-secondary">Tên doanh nghiệp tiếng Việt</th>
                    <td class="px-3 py-3 fw-bold text-body-emphasis">CÔNG TY CỔ PHẦN DỊCH VỤ LƯU TRÚ VÀ KHÁCH SẠN IT HOTEL</td>
                  </tr>
                  <tr>
                    <th class="bg-body-tertiary px-3 py-3 text-body-secondary">Tên giao dịch quốc tế</th>
                    <td class="px-3 py-3 fw-semibold">IT HOTEL HOSPITALITY & HOTEL SERVICES JOINT STOCK COMPANY</td>
                  </tr>
                  <tr>
                    <th class="bg-body-tertiary px-3 py-3 text-body-secondary">Tên thương hiệu vận hành</th>
                    <td class="px-3 py-3 fw-bold text-primary">KHÁCH SẠN ITHOTEL CẦN THƠ </td>
                  </tr>
                  <tr>
                    <th class="bg-body-tertiary px-3 py-3 text-body-secondary">Mã số doanh nghiệp / Mã số thuế</th>
                    <td class="px-3 py-3 fw-bold text-danger">180179180----</td>
                  </tr>
                  <tr>
                    <th class="bg-body-tertiary px-3 py-3 text-body-secondary">Ngày cấp lần đầu</th>
                    <td class="px-3 py-3">19/01/2020-- — Nơi cấp: Phòng Đăng ký kinh doanh - Sở Kế hoạch và Đầu tư TP. ---</td>
                  </tr>
                  <tr>
                    <th class="bg-body-tertiary px-3 py-3 text-body-secondary">Địa chỉ trụ sở chính</th>
                    <td class="px-3 py-3">Quận Ninh Kiều, Thành phố Cần Thơ, Việt Nam</td>
                  </tr>
                  <tr>
                    <th class="bg-body-tertiary px-3 py-3 text-body-secondary">Ngành nghề kinh doanh chính</th>
                    <td class="px-3 py-3">Mã ngành 5510: Dịch vụ lưu trú ngắn ngày (Khách sạn, Biệt thự du lịch, Căn hộ kinh doanh dịch vụ lưu trú)</td>
                  </tr>
                  <tr>
                    <th class="bg-body-tertiary px-3 py-3 text-body-secondary">Website thương mại điện tử</th>
                    <td class="px-3 py-3 fw-semibold text-primary">https://ithotel.ct296.id.vn</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Danh sách giấy phép con chuyên ngành khách sạn -->
            <h5 class="fw-bold text-body-emphasis font-serif mb-3">Các Giấy Phép Chuyên Ngành Lưu Trú Đã Được Cấp</h5>
            <div class="row g-3">
              <div class="col-md-6">
                <div class="p-3 rounded-4 bg-body-tertiary border border-secondary-subtle h-100">
                  <div class="d-flex align-items-center mb-2">
                    <i class="fas fa-shield-alt text-primary fs-4 me-2"></i>
                    <h6 class="fw-bold mb-0 text-body-emphasis">Giấy chứng nhận ANTT</h6>
                  </div>
                  <p class="small text-body-secondary mb-1">
                    Số: <strong>45/GCN-ANTT-PC06</strong> do Phòng Cảnh sát QLHC về TTXH - Công an TP. Cần Thơ cấp.
                  </p>
                  <span class="badge bg-success-subtle text-success small">Đủ điều kiện về An ninh trật tự</span>
                </div>
              </div>

              <div class="col-md-6">
                <div class="p-3 rounded-4 bg-body-tertiary border border-secondary-subtle h-100">
                  <div class="d-flex align-items-center mb-2">
                    <i class="fas fa-fire-extinguisher text-danger fs-4 me-2"></i>
                    <h6 class="fw-bold mb-0 text-body-emphasis">Chứng nhận Thẩm duyệt PCCC</h6>
                  </div>
                  <p class="small text-body-secondary mb-1">
                    Số: <strong>112/TD-PCCC-PC07</strong> do Phòng Cảnh sát PCCC & CNCH - Công an TP. Cần Thơ nghiệm thu.
                  </p>
                  <span class="badge bg-success-subtle text-success small">Đạt chuẩn an toàn PCCC 8 tầng</span>
                </div>
              </div>

              <div class="col-md-6">
                <div class="p-3 rounded-4 bg-body-tertiary border border-secondary-subtle h-100">
                  <div class="d-flex align-items-center mb-2">
                    <i class="fas fa-star text-warning fs-4 me-2"></i>
                    <h6 class="fw-bold mb-0 text-body-emphasis">Quyết định Công nhận Hạng</h6>
                  </div>
                  <p class="small text-body-secondary mb-1">
                    Số: <strong>296/QĐ-SVHTTDL</strong> do Sở Văn hóa, Thể thao và Du lịch TP. Cần Thơ thẩm định và cấp phép.
                  </p>
                  <span class="badge bg-warning-subtle text-warning-emphasis small">Đạt tiêu chuẩn Cơ sở lưu trú du lịch</span>
                </div>
              </div>

              <div class="col-md-6">
                <div class="p-3 rounded-4 bg-body-tertiary border border-secondary-subtle h-100">
                  <div class="d-flex align-items-center mb-2">
                    <i class="fas fa-utensils text-success fs-4 me-2"></i>
                    <h6 class="fw-bold mb-0 text-body-emphasis">Chứng nhận Vệ sinh ATTP</h6>
                  </div>
                  <p class="small text-body-secondary mb-1">
                    Số: <strong>88/2026/ATTP-CNĐK</strong> cấp cho khu vực Nhà hàng Buffet Á - Âu & Dịch vụ Ẩm thực tại phòng.
                  </p>
                  <span class="badge bg-success-subtle text-success small">Đạt chuẩn An toàn thực phẩm</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Cột phải: Con dấu mô phỏng bản cứng Giấy phép & Liên hệ pháp chế -->
        <div class="col-12 col-lg-4">
          <div class="surface-card p-4 mb-4 text-center">
            <div class="cert-box rounded-4 p-4">
              <i class="fas fa-award text-warning mb-3" style="font-size: 3.25rem;" aria-hidden="true"></i>
              <h6 class="fw-bold text-uppercase font-serif text-body-emphasis mb-1">CHỨNG NHẬN ĐĂNG KÝ</h6>
              <p class="small text-body-secondary mb-3">Bản điện tử công khai trên cổng thông tin chính thức của ITHotel</p>
              <div class="bg-body p-3 rounded-3 border small text-start mb-3">
                <div class="mb-1"><strong>Đơn vị:</strong> IT Group JSC</div>
                <div class="mb-1"><strong>Mã số ĐKKD:</strong> 180179180----</div>
                <div class="mb-1"><strong>Tình trạng:</strong> <span class="text-success fw-bold">Đang hoạt động</span></div>
                <div><strong>Cổng thanh toán:</strong> Tích hợp VNPay</div>
              </div>
              <router-link to="/policy" class="btn btn-sm btn-outline-primary rounded-pill fw-bold w-100 py-2">
                <i class="fas fa-scale-balanced me-1" aria-hidden="true"></i>Xem toàn bộ Điều khoản pháp lý
              </router-link>
            </div>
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
  max-width: 580px;
  font-size: clamp(0.9rem, 2vw, 1.05rem);
  color: rgba(248, 250, 252, 0.88);
}
.cert-box {
  background-color: var(--color-accent-subtle);
  border: 2px solid var(--color-accent-border);
}
.w-35 {
  width: 35%;
}
</style>