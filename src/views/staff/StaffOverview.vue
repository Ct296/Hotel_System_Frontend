<template>
  <div class="staff-overview pb-4">
    <div v-if="isLoading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Đang tải...</span>
      </div>
    </div>

    <div v-else>
      <!-- HÀNG 1: 4 THẺ KPI (2x2 trên iPad/Tablet, 4 cột trên màn hình lớn) -->
      <div class="row g-3 g-md-4 mb-4">
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm rounded-4 h-100 bg-warning text-dark">
            <div class="card-body p-4 d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-uppercase mb-1 fw-bold opacity-75 small">Booking chờ cọc</h6>
                <h2 class="fw-bold mb-0">{{ overviewData.pendingBookingCount || 0 }}</h2>
              </div>
              <div class="fs-1 opacity-50" aria-hidden="true"><i class="fas fa-hourglass-half"></i></div>
            </div>
          </div>
        </div>
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm rounded-4 h-100 bg-primary text-white">
            <div class="card-body p-4 d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-uppercase mb-1 fw-bold opacity-75 small">Khách đến hôm nay</h6>
                <h2 class="fw-bold mb-0">{{ overviewData.todayArrivalsCount || 0 }}</h2>
              </div>
              <div class="fs-1 opacity-50" aria-hidden="true"><i class="fas fa-door-open"></i></div>
            </div>
          </div>
        </div>
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm rounded-4 h-100 bg-success text-white">
            <div class="card-body p-4 d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-uppercase mb-1 fw-bold opacity-75 small">Đang lưu trú</h6>
                <h2 class="fw-bold mb-0">{{ overviewData.checkedInCount || 0 }}</h2>
              </div>
              <div class="fs-1 opacity-50" aria-hidden="true"><i class="fas fa-bed"></i></div>
            </div>
          </div>
        </div>
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm rounded-4 h-100 bg-danger text-white">
            <div class="card-body p-4 d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-uppercase mb-1 fw-bold opacity-75 small">Phòng cần dọn</h6>
                <h2 class="fw-bold mb-0">{{ overviewData.checkedOutCount || 0 }}</h2>
              </div>
              <div class="fs-1 opacity-50" aria-hidden="true"><i class="fas fa-broom"></i></div>
            </div>
          </div>
        </div>
      </div>

      <!-- HÀNG 2: BIỂU ĐỒ TRẠNG THÁI HIỆN ĐẠI & BẢNG KHÁCH ĐẾN -->
      <div class="row g-4">
        <!-- Cột Trái: Biểu đồ Donut mảnh có tâm số liệu + Danh sách 3 trạng thái vật lý -->
        <div class="col-12 col-xl-5">
          <div class="surface-card h-100 d-flex flex-column">
            <div class="p-3 p-md-4 pb-0">
              <h6 class="fw-bold text-body-emphasis mb-1">
                <i class="fas fa-chart-pie text-primary me-2" aria-hidden="true"></i>Trạng thái cơ sở vật chất phòng
              </h6>
              <p class="text-xs text-body-secondary mb-0">
                Chạm để lọc nhanh · Lịch khách ở theo khung giờ xem tại mục <strong>Timeline</strong> &amp; <strong>Khách đang ở</strong>
              </p>
            </div>

            <div class="p-3 p-md-4 flex-grow-1 d-flex flex-column flex-sm-row align-items-center justify-content-center gap-4">
              <!-- Vòng Donut thanh mảnh kèm Tổng phòng chính giữa -->
              <div class="donut-ring-wrap position-relative flex-shrink-0" v-if="chartData">
                <Doughnut :data="chartData" :options="chartOptions" />
                <div class="donut-center-label text-center">
                  <div class="h3 fw-bold text-body-emphasis mb-0 lh-1">{{ totalRoomCount }}</div>
                  <div class="text-xs text-body-secondary fw-semibold mt-1">Tổng phòng</div>
                </div>
              </div>

              <!-- Bảng chỉ số trạng thái rõ ràng (Số phòng + Tỷ lệ %) -->
              <div class="status-breakdown-list d-flex flex-column gap-2 w-100">
                <button
                  v-for="item in statusBreakdown"
                  :key="item.key"
                  type="button"
                  class="status-stat-item d-flex align-items-center justify-content-between px-3 py-2 text-start"
                  :class="{ 'is-active': filterStatus === item.key }"
                  @click="toggleQuickStatusFilter(item.key)"
                >
                  <span class="d-inline-flex align-items-center gap-2">
                    <span class="status-dot" :style="{ backgroundColor: item.color }" aria-hidden="true"></span>
                    <span class="fw-semibold text-body-emphasis small">{{ item.label }}</span>
                  </span>
                  <span class="d-inline-flex align-items-center gap-2">
                    <strong class="text-body-emphasis">{{ item.count }}</strong>
                    <span class="status-pct-badge">{{ item.percent }}%</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Cột Phải: Bảng danh sách khách chuẩn bị đến -->
        <div class="col-12 col-xl-7">
          <div class="surface-card h-100 d-flex flex-column">
            <div class="p-3 p-md-4 pb-2 d-flex justify-content-between align-items-center">
              <h6 class="fw-bold text-body-emphasis mb-0">
                <i class="fas fa-user-clock text-warning me-2" aria-hidden="true"></i>Khách chuẩn bị Check-in hôm nay
              </h6>
              <router-link to="/employee/staff/bookings" class="btn btn-sm btn-outline-primary fw-semibold px-3">
                Xem tất cả
              </router-link>
            </div>
            <div class="p-3 p-md-4 pt-2 flex-grow-1">
              <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-secondary small">
                    <tr>
                      <th class="ps-3">Khách hàng</th>
                      <th>Phòng</th>
                      <th class="text-end pe-3">Giờ nhận</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="!overviewData.todayArrivalsList || overviewData.todayArrivalsList.length === 0">
                      <td colspan="3" class="text-center text-body-secondary py-4">Hôm nay chưa có lịch khách đến chờ nhận phòng.</td>
                    </tr>
                    <tr v-else v-for="a in overviewData.todayArrivalsList.slice(0, 5)" :key="a.id">
                      <td class="ps-3 fw-semibold text-body-emphasis">
                        {{ a.customer?.user?.lastName }} {{ a.customer?.user?.firstName }}
                      </td>
                      <td>
                        <span class="badge bg-primary-subtle text-primary fw-bold px-2 py-1">
                          P.{{ a.rentalDetails[0]?.room?.name }}
                        </span>
                      </td>
                      <td class="text-end pe-3 fw-bold text-primary">{{ formatTime(a.rentalDetails[0]?.checkinDate) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- HÀNG 3: BẢNG DANH SÁCH PHÒNG KÈM BỘ LỌC & SẮP XẾP ĐẦY ĐỦ -->
      <div class="row mt-4">
        <div class="col-12">
          <div class="surface-card overflow-hidden">
            <!-- Header & Thanh công cụ Lọc / Sắp xếp (Tối ưu cho cả iPad & Desktop) -->
            <div class="p-3 p-md-4 border-bottom">
              <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <div class="d-flex align-items-center gap-2">
                  <h6 class="fw-bold text-body-emphasis mb-0">
                    <i class="fas fa-door-open text-primary me-2" aria-hidden="true"></i>Danh sách &amp; Tra cứu phòng
                  </h6>
                  <span class="badge result-count-badge rounded-pill px-3 py-1">
                    Hiển thị {{ filteredAndSortedRooms.length }} / {{ (overviewData.rooms || []).length }} phòng
                  </span>
                </div>

                <button
                  v-if="hasActiveRoomFilters"
                  type="button"
                  class="btn btn-sm btn-outline-secondary fw-semibold"
                  @click="resetRoomFilters"
                >
                  <i class="fas fa-rotate-left me-1" aria-hidden="true"></i>Đặt lại bộ lọc
                </button>
              </div>

              <!-- Dải điều khiển Tìm kiếm + Lọc Trạng thái + Lọc Hạng phòng + Lọc Tầng + Sắp xếp -->
              <div class="row g-2 align-items-center">
                <div class="col-12 col-md-6 col-xl-3">
                  <div class="input-group">
                    <span class="input-group-text filter-addon" aria-hidden="true">
                      <i class="fas fa-search"></i>
                    </span>
                    <input
                      type="text"
                      v-model="searchRoomQuery"
                      class="form-control filter-control"
                      placeholder="Tìm số phòng, hạng phòng..."
                      aria-label="Tìm kiếm phòng"
                    >
                    <button
                      v-if="searchRoomQuery"
                      type="button"
                      class="btn btn-outline-secondary border-start-0"
                      @click="searchRoomQuery = ''"
                      aria-label="Xóa từ khóa"
                    >
                      <i class="fas fa-times" aria-hidden="true"></i>
                    </button>
                  </div>
                </div>

                <div class="col-6 col-md-6 col-xl-2">
                  <select v-model="filterStatus" class="form-select filter-control" aria-label="Lọc theo trạng thái phòng">
                    <option value="ALL">Mọi trạng thái</option>
                    <option value="AVAILABLE">Sẵn sàng (Trống)</option>
                    <option value="CLEANING">Đang dọn dẹp</option>
                    <option value="MAINTENANCE">Đang bảo trì</option>
                  </select>
                </div>

                <div class="col-6 col-md-4 col-xl-3">
                  <select v-model="filterRoomType" class="form-select filter-control" aria-label="Lọc theo hạng phòng">
                    <option value="ALL">Mọi hạng phòng</option>
                    <option v-for="typeName in uniqueRoomTypes" :key="typeName" :value="typeName">
                      {{ typeName }}
                    </option>
                  </select>
                </div>

                <div class="col-6 col-md-4 col-xl-2">
                  <select v-model="filterLocation" class="form-select filter-control" aria-label="Lọc theo tầng hoặc vị trí">
                    <option value="ALL">Mọi tầng / vị trí</option>
                    <option v-for="loc in uniqueLocations" :key="loc" :value="loc">
                      {{ loc }}
                    </option>
                  </select>
                </div>

                <div class="col-6 col-md-4 col-xl-2">
                  <select v-model="sortRoomBy" class="form-select filter-control" aria-label="Sắp xếp danh sách phòng">
                    <option value="room_asc">Số phòng: Tăng dần</option>
                    <option value="room_desc">Số phòng: Giảm dần</option>
                    <option value="available_first">Ưu tiên: Phòng trống</option>
                    <option value="price_asc">Giá giờ: Thấp → Cao</option>
                    <option value="price_desc">Giá giờ: Cao → Thấp</option>
                    <option value="capacity_desc">Sức chứa: Lớn nhất</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Bảng dữ liệu phòng -->
            <div class="table-responsive room-table-scroll">
              <table class="table table-hover align-middle mb-0 custom-table">
                <thead class="table-secondary text-body-secondary" style="font-size: 0.75rem;">
                  <tr>
                    <th class="px-4 py-3 fw-bold border-0 text-uppercase text-nowrap">Phòng</th>
                    <th class="py-3 fw-bold border-0 text-uppercase">Hạng phòng</th>
                    <th class="py-3 fw-bold border-0 text-uppercase text-end text-nowrap">Đơn giá</th>
                    <th class="py-3 fw-bold border-0 text-uppercase text-center text-nowrap">Sức chứa</th>
                    <th class="py-3 fw-bold border-0 text-uppercase d-none d-lg-table-cell">Tiện ích</th>
                    <th class="py-3 fw-bold border-0 text-uppercase text-center text-nowrap">Trạng thái</th>
                    <th class="px-4 py-3 fw-bold border-0 text-end text-nowrap">Chi tiết</th>
                  </tr>
                </thead>
                <tbody class="border-top-0">
                  <tr v-if="filteredAndSortedRooms.length === 0">
                    <td colspan="7" class="text-center py-5 text-body-secondary">
                      Không tìm thấy phòng phù hợp với điều kiện lọc hiện tại.
                    </td>
                  </tr>
                  <tr v-else v-for="r in filteredAndSortedRooms" :key="r.id" class="table-row-hover border-bottom border-secondary-subtle">
                    <td class="px-4 py-3 text-nowrap">
                      <div class="fw-bold text-primary fs-6">P.{{ r.name }}</div>
                      <div class="text-body-secondary small mt-1">
                        <i class="fas fa-map-marker-alt text-danger me-1" aria-hidden="true"></i>{{ r.location }}
                      </div>
                    </td>

                    <td>
                      <div class="fw-bold text-body-emphasis">{{ r.roomType?.name || 'N/A' }}</div>
                      <div class="text-body-secondary small mt-1">
                        {{ r.roomType?.bed }} <span v-if="r.roomType?.area">· {{ r.roomType.area }}m&sup2;</span>
                      </div>
                    </td>

                    <td class="text-end text-nowrap">
                      <div class="fw-bold text-success small">{{ formatPrice(r.roomType?.basePrice) }}/h</div>
                      <div class="text-body-secondary" style="font-size: 0.78rem;">{{ formatPrice(r.roomType?.dailyPrice || 0) }}/đêm</div>
                    </td>

                    <td class="text-center text-nowrap">
                      <span class="badge bg-body-secondary text-body-emphasis border border-secondary-subtle me-1 px-2 py-1" title="Người lớn">
                        <i class="fas fa-user text-secondary me-1" aria-hidden="true"></i>{{ r.roomType?.adultMax || 0 }}
                      </span>
                      <span class="badge bg-body-secondary text-body-emphasis border border-secondary-subtle px-2 py-1" title="Trẻ em">
                        <i class="fas fa-child text-secondary me-1" aria-hidden="true"></i>{{ r.roomType?.childrenMax || 0 }}
                      </span>
                    </td>

                    <td class="d-none d-lg-table-cell">
                      <div v-if="r.roomType?.roomAmenities && r.roomType.roomAmenities.length > 0" class="d-flex flex-wrap gap-1" style="max-width: 220px;">
                        <span v-for="ra in r.roomType.roomAmenities.slice(0, 2)" :key="ra.amenity?.id" class="badge bg-body border border-secondary-subtle text-body-emphasis fw-normal px-2 py-1">
                          {{ ra.amenity?.name }}
                        </span>
                        <span v-if="r.roomType.roomAmenities.length > 2" class="badge bg-body border border-secondary-subtle text-body-secondary fw-normal px-2 py-1">
                          +{{ r.roomType.roomAmenities.length - 2 }}
                        </span>
                      </div>
                      <span v-else class="text-body-secondary small fst-italic">Chưa có</span>
                    </td>

                    <td class="text-center text-nowrap">
                      <span
                        class="badge rounded-pill fw-bold px-3 py-2"
                        :class="r.status === 'AVAILABLE' ? 'bg-success-subtle text-success' : (r.status === 'CLEANING' ? 'bg-info-subtle text-info' : 'bg-warning-subtle text-warning')"
                      >
                        {{ r.status === 'AVAILABLE' ? 'SẴN SÀNG' : r.status === 'CLEANING' ? 'ĐANG DỌN' : 'BẢO TRÌ' }}
                      </span>
                    </td>

                    <td class="text-end px-4 text-nowrap">
                      <button class="btn btn-sm btn-outline-primary rounded-pill fw-semibold px-3 py-1" @click="viewRoomDetails(r)">
                        <i class="fas fa-list me-1" aria-hidden="true"></i>Xem
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL CHI TIẾT TƯ VẤN (CỦA STAFF) -->
    <div v-if="showRoomDetailModal" class="modal fade show" tabindex="-1" style="display: block; background: rgba(2, 6, 23, 0.58); backdrop-filter: blur(3px); z-index: 1060;">
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content border-0 shadow-lg rounded-4">
          <div class="modal-header modal-navy-header text-white border-0">
            <h5 class="modal-title fw-bold">
              <i class="fas fa-info-circle me-2 text-warning" aria-hidden="true"></i>Chi tiết Phòng: {{ selectedRoom?.name }}
            </h5>
            <button type="button" class="btn-close btn-close-white" @click="showRoomDetailModal = false" aria-label="Đóng"></button>
          </div>

          <div class="modal-body p-4" v-if="selectedRoom">
            <div class="row g-4">
              <!-- Cột trái: Thông tin hạng phòng & Giá -->
              <div class="col-md-6 border-md-end">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <h5 class="fw-bold text-primary mb-0">{{ selectedRoom.roomType?.name }}</h5>
                  <span
                    class="badge rounded-pill fw-bold px-3 py-1"
                    :class="selectedRoom.status === 'AVAILABLE' ? 'bg-success' : (selectedRoom.status === 'CLEANING' ? 'bg-info text-white' : 'bg-warning text-dark')"
                  >
                    {{ selectedRoom.status === 'AVAILABLE' ? 'SẴN SÀNG' : selectedRoom.status === 'CLEANING' ? 'ĐANG DỌN' : 'BẢO TRÌ' }}
                  </span>
                </div>
                <p class="text-body-secondary small mb-3">
                  <i class="fas fa-map-marker-alt text-danger me-1" aria-hidden="true"></i>Vị trí: {{ selectedRoom.location }}
                </p>

                <div class="d-flex flex-wrap gap-2 mb-3">
                  <span class="badge bg-body-secondary border border-secondary-subtle text-body-emphasis px-2 py-1">
                    <i class="fas fa-bed text-secondary me-1" aria-hidden="true"></i>{{ selectedRoom.roomType?.bed }}
                  </span>
                  <span class="badge bg-body-secondary border border-secondary-subtle text-body-emphasis px-2 py-1">
                    <i class="fas fa-user-friends text-secondary me-1" aria-hidden="true"></i>{{ selectedRoom.roomType?.adultMax }} NL, {{ selectedRoom.roomType?.childrenMax }} TE
                  </span>
                  <span class="badge bg-body-secondary border border-secondary-subtle text-body-emphasis px-2 py-1">
                    <i class="fas fa-vector-square text-secondary me-1" aria-hidden="true"></i>{{ selectedRoom.roomType?.area }} m&sup2;
                  </span>
                </div>

                <div class="bg-body-secondary p-3 rounded-3 border border-secondary-subtle mb-3">
                  <p class="mb-1 small"><strong>Giá theo giờ:</strong> <span class="text-success fw-bold ms-2">{{ formatPrice(selectedRoom.roomType?.basePrice) }}/h</span></p>
                  <p class="mb-1 small"><strong>Giá qua đêm:</strong> <span class="text-primary fw-bold ms-2">{{ formatPrice(selectedRoom.roomType?.dailyPrice || 0) }}/đêm</span></p>
                  <p class="mb-0 small"><strong>Tiền cọc:</strong> <span class="text-danger fw-bold ms-2">{{ selectedRoom.roomType?.depositPercent }}%</span></p>
                </div>

                <h6 class="fw-bold text-body-emphasis small">Tiện ích:</h6>
                <div v-if="selectedRoom.roomType?.roomAmenities && selectedRoom.roomType.roomAmenities.length > 0" class="d-flex flex-wrap gap-1 mb-3">
                  <span v-for="ra in selectedRoom.roomType.roomAmenities" :key="ra.amenity?.id" class="badge bg-body text-body-emphasis border border-secondary-subtle">
                    {{ ra.amenity?.name }}
                  </span>
                </div>
                <div v-else class="text-body-secondary small fst-italic mb-3">Chưa có tiện ích</div>
              </div>

              <!-- Cột phải: Danh sách các phòng cùng hạng -->
              <div class="col-md-6">
                <h6 class="fw-bold text-body-emphasis mb-2">
                  <i class="fas fa-layer-group text-warning me-2" aria-hidden="true"></i>Hạng phòng này áp dụng cho:
                </h6>
                <p class="small text-body-secondary mb-3">Các phòng vật lý dưới đây có cùng mức giá và tiện ích.</p>

                <div class="d-flex flex-wrap gap-2">
                  <span
                    v-for="r in sameTypeRooms"
                    :key="r.id"
                    class="badge fs-6 py-2 px-3 shadow-sm border border-secondary-subtle"
                    :class="r.id === selectedRoom.id ? 'bg-primary text-white' : (r.status === 'AVAILABLE' ? 'bg-success-subtle text-success' : 'bg-body text-body-emphasis')"
                  >
                    P. {{ r.name }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer border-0">
            <button type="button" class="btn btn-secondary fw-semibold px-4" @click="showRoomDetailModal = false">Đóng</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../../utils/axios'
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement } from 'chart.js'
import { Doughnut } from 'vue-chartjs'
import { formatPrice } from '../../utils/formatters'
import { useThemeStore } from '../../stores/themeStore'

ChartJS.register(Title, Tooltip, Legend, ArcElement)

const themeStore = useThemeStore()
const overviewData = ref({})
const isLoading = ref(true)

const formatTime = (val) => (val ? new Date(val).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false }) : '')

// --- DỮ LIỆU BIỂU ĐỒ DONUT & 3 TRẠNG THÁI VẬT LÝ CỦA PHÒNG (AVAILABLE, CLEANING, MAINTENANCE) ---
const statusColors = ['#16a34a', '#0284c7', '#dc2626']

// Tương thích tự động với cả mảng 3 phần tử [available, cleaning, maintenance] và mảng 4 phần tử cũ [available, 0, cleaning, maintenance]
const normalizedStatusCounts = computed(() => {
  const raw = overviewData.value.roomStatusCounts
  if (!Array.isArray(raw)) return [0, 0, 0]
  if (raw.length === 4) {
    return [Number(raw[0]) || 0, Number(raw[2]) || 0, Number(raw[3]) || 0]
  }
  return [Number(raw[0]) || 0, Number(raw[1]) || 0, Number(raw[2]) || 0]
})

const totalRoomCount = computed(() => {
  return normalizedStatusCounts.value.reduce((sum, n) => sum + n, 0)
})

const statusBreakdown = computed(() => {
  const counts = normalizedStatusCounts.value
  const total = totalRoomCount.value
  const defs = [
    { key: 'AVAILABLE', label: 'Sẵn sàng khai thác', count: counts[0], color: statusColors[0] },
    { key: 'CLEANING', label: 'Đang dọn dẹp', count: counts[1], color: statusColors[1] },
    { key: 'MAINTENANCE', label: 'Đang bảo trì', count: counts[2], color: statusColors[2] }
  ]
  return defs.map(d => ({
    ...d,
    percent: total > 0 ? Math.round((d.count / total) * 100) : 0
  }))
})

const chartData = computed(() => {
  if (!overviewData.value.roomStatusCounts) return null
  return {
    labels: ['Sẵn sàng khai thác', 'Đang dọn dẹp', 'Đang bảo trì'],
    datasets: [{
      backgroundColor: statusColors,
      borderColor: themeStore.isDarkMode ? '#1e293b' : '#ffffff',
      borderWidth: 3,
      hoverOffset: 4,
      data: normalizedStatusCounts.value
    }]
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '74%',
  plugins: {
    legend: { display: false },
    tooltip: {
      padding: 10,
      cornerRadius: 8
    }
  }
}))

// --- QUẢN LÝ TÌM KIẾM, LỌC ĐA TIÊU CHÍ & SẮP XẾP PHÒNG ---
const searchRoomQuery = ref('')
const filterStatus = ref('ALL')
const filterRoomType = ref('ALL')
const filterLocation = ref('ALL')
const sortRoomBy = ref('room_asc')

const showRoomDetailModal = ref(false)
const selectedRoom = ref(null)

const uniqueRoomTypes = computed(() => {
  const rooms = overviewData.value.rooms || []
  const set = new Set()
  rooms.forEach(r => {
    if (r.roomType?.name) set.add(r.roomType.name)
  })
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'))
})

const uniqueLocations = computed(() => {
  const rooms = overviewData.value.rooms || []
  const set = new Set()
  rooms.forEach(r => {
    if (r.location) set.add(r.location)
  })
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }))
})

const hasActiveRoomFilters = computed(() => {
  return (
    searchRoomQuery.value.trim() !== '' ||
    filterStatus.value !== 'ALL' ||
    filterRoomType.value !== 'ALL' ||
    filterLocation.value !== 'ALL' ||
    sortRoomBy.value !== 'room_asc'
  )
})

const resetRoomFilters = () => {
  searchRoomQuery.value = ''
  filterStatus.value = 'ALL'
  filterRoomType.value = 'ALL'
  filterLocation.value = 'ALL'
  sortRoomBy.value = 'room_asc'
}

const toggleQuickStatusFilter = (statusKey) => {
  filterStatus.value = filterStatus.value === statusKey ? 'ALL' : statusKey
}

const matchRoomStatus = (room, statusKey) => {
  if (statusKey === 'ALL') return true
  return room.status === statusKey
}

const statusPriority = (status) => {
  if (status === 'AVAILABLE') return 0
  if (status === 'CLEANING') return 1
  return 2
}

const filteredAndSortedRooms = computed(() => {
  let result = [...(overviewData.value.rooms || [])]

  // 1. Tìm kiếm theo số phòng, tên hạng phòng, vị trí hoặc giường
  if (searchRoomQuery.value.trim()) {
    const q = searchRoomQuery.value.toLowerCase().trim()
    result = result.filter(r =>
      r.name?.toLowerCase().includes(q) ||
      r.roomType?.name?.toLowerCase().includes(q) ||
      r.location?.toLowerCase().includes(q) ||
      r.roomType?.bed?.toLowerCase().includes(q)
    )
  }

  // 2. Lọc theo trạng thái
  if (filterStatus.value !== 'ALL') {
    result = result.filter(r => matchRoomStatus(r, filterStatus.value))
  }

  // 3. Lọc theo hạng phòng
  if (filterRoomType.value !== 'ALL') {
    result = result.filter(r => r.roomType?.name === filterRoomType.value)
  }

  // 4. Lọc theo tầng / vị trí
  if (filterLocation.value !== 'ALL') {
    result = result.filter(r => r.location === filterLocation.value)
  }

  // 5. Sắp xếp
  result.sort((a, b) => {
    const nameCompare = (a.name || '').localeCompare(b.name || '', 'vi', { numeric: true })
    if (sortRoomBy.value === 'room_asc') return nameCompare
    if (sortRoomBy.value === 'room_desc') return -nameCompare
    if (sortRoomBy.value === 'available_first') {
      const diff = statusPriority(a.status) - statusPriority(b.status)
      return diff !== 0 ? diff : nameCompare
    }
    if (sortRoomBy.value === 'price_asc') {
      return (a.roomType?.basePrice || 0) - (b.roomType?.basePrice || 0) || nameCompare
    }
    if (sortRoomBy.value === 'price_desc') {
      return (b.roomType?.basePrice || 0) - (a.roomType?.basePrice || 0) || nameCompare
    }
    if (sortRoomBy.value === 'capacity_desc') {
      return (b.roomType?.adultMax || 0) - (a.roomType?.adultMax || 0) || nameCompare
    }
    return nameCompare
  })

  return result
})

const sameTypeRooms = computed(() => {
  if (!selectedRoom.value || !overviewData.value.rooms) return []
  return overviewData.value.rooms.filter(r => r.roomType?.id === selectedRoom.value.roomType?.id)
})

const viewRoomDetails = (room) => {
  selectedRoom.value = room
  showRoomDetailModal.value = true
}

const fetchOverview = async () => {
  isLoading.value = true
  try {
    const res = await api.get('/api/staff/overview')
    overviewData.value = res.data
  } catch (error) {
    console.error('Lỗi tổng quan:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => fetchOverview())
</script>

<style scoped>
/* BIỂU ĐỒ DONUT & DANH SÁCH TRẠNG THÁI */
.donut-ring-wrap {
  width: 176px;
  height: 176px;
}

.donut-center-label {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.status-stat-item {
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-muted);
  min-height: 42px;
  cursor: pointer;
  transition: border-color var(--duration-fast) var(--ease-standard),
              background-color var(--duration-fast) var(--ease-standard),
              transform var(--duration-fast) var(--ease-standard);
}

.status-stat-item:hover {
  border-color: var(--color-primary-text);
  background-color: var(--color-primary-subtle);
}

.status-stat-item.is-active {
  border-color: var(--color-primary);
  background-color: var(--color-primary-subtle);
  box-shadow: 0 0 0 2px var(--color-ring);
}

.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-pct-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 42px;
  padding: 0.15rem 0.45rem;
  border-radius: var(--radius-pill);
  font-size: 0.75rem;
  font-weight: 600;
  background-color: var(--color-surface);
  color: var(--color-text-muted);
  border: 1px solid var(--color-border);
}

/* THANH LỌC & BẢNG PHÒNG */
.result-count-badge {
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  font-weight: 600;
  font-size: 0.8rem;
}

.filter-addon {
  background-color: var(--color-surface-muted);
  border-color: var(--color-border);
  color: var(--color-text-muted);
}

.filter-control {
  min-height: 40px;
  font-size: 0.875rem;
  font-weight: 500;
  background-color: var(--color-surface-muted);
  border-color: var(--color-border);
  color: var(--color-text);
}

.room-table-scroll {
  max-height: 540px;
  overflow-y: auto;
}

.room-table-scroll thead th {
  position: sticky;
  top: 0;
  background-color: var(--color-surface-muted) !important;
  z-index: 10;
  box-shadow: inset 0 -1px 0 var(--color-border);
}

.table-row-hover:hover {
  background-color: var(--color-surface-muted) !important;
  transition: background-color var(--duration-fast) var(--ease-standard);
}

.border-bottom {
  border-color: var(--color-border) !important;
}

@media (min-width: 768px) {
  .border-md-end {
    border-right: 1px solid var(--color-border);
  }
}

.modal-navy-header {
  background-color: var(--color-navbar-bg);
}
</style>
