export const BACKEND_BASE_URL = 'https://api.ct296.id.vn'

export const DEFAULT_IMAGES = {
  ROOM: `${BACKEND_BASE_URL}/image/default_room.jpg`,
  SERVICE: `${BACKEND_BASE_URL}/image/default_service.jpg`,
  AVATAR: `${BACKEND_BASE_URL}/image/default_avatar_customer.jpg`,
  PLACEHOLDER: 'https://placehold.co/100x100?text=No+Image'
}

// 1. Định dạng tiền tệ (Mặc định có chữ 'đ', truyền false nếu chỉ lấy số như bên Manager)
export const formatPrice = (price, withSymbol = true) => {
  const formatted = new Intl.NumberFormat('vi-VN').format(price || 0)
  return withSymbol ? `${formatted} đ` : formatted
}

export const formatShortPrice = (price) => {
  if (!price) return 0
  if (price >= 1_000_000_000) return (price / 1_000_000_000).toFixed(1) + ' Tỷ'
  if (price >= 1_000_000) return (price / 1_000_000).toFixed(1) + ' Tr'
  if (price >= 1_000) return (price / 1_000).toFixed(1) + ' K'
  return price
}

// 2. Định dạng ngày giờ chuẩn 24h
export const formatDate = (val, fallback = '') => {
  if (!val) return fallback
  return new Date(val).toLocaleDateString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric'
  })
}

export const formatTime = (val, fallback = '') => {
  if (!val) return fallback
  return new Date(val).toLocaleTimeString('vi-VN', {
    hour: '2-digit', minute: '2-digit', hour12: false
  })
}

export const formatDateTime = (val, includeYear = true, fallback = '') => {
  if (!val) return fallback
  const options = {
    day: '2-digit', month: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false
  }
  if (includeYear) options.year = 'numeric'
  return new Date(val).toLocaleString('vi-VN', options)
}

// 2b. Định dạng khoảng thời gian (tự động tách Ngày - Giờ - Phút, không bắt người dùng nhẩm chia 24)
export const formatDurationMinutes = (totalMinutes, { compact = true, showZeroMinutes = false } = {}) => {
  const mins = Math.max(0, Math.floor(Number(totalMinutes) || 0))
  const days = Math.floor(mins / 1440)
  const hours = Math.floor((mins % 1440) / 60)
  const remMins = mins % 60

  if (days > 0) {
    const parts = [`${days} ngày`]
    if (hours > 0) parts.push(compact ? `${hours}h` : `${hours} giờ`)
    if (remMins > 0 || showZeroMinutes) parts.push(compact ? `${remMins}p` : `${remMins} phút`)
    return parts.join(' ')
  }

  if (hours > 0) {
    if (remMins > 0 || showZeroMinutes) {
      return compact ? `${hours}h ${remMins}p` : `${hours} giờ ${remMins} phút`
    }
    return compact ? `${hours}h` : `${hours} giờ`
  }

  const safeMins = Math.max(1, remMins)
  return `${safeMins} phút`
}

export const formatHoursToDayHour = (totalHours, { compact = false, includeRawHours = false } = {}) => {
  const hrs = Math.max(0, Math.round(Number(totalHours) || 0))
  const days = Math.floor(hrs / 24)
  const remHours = hrs % 24

  if (days === 0) {
    return compact ? `${hrs}h` : `${hrs} giờ`
  }

  const hourPart = remHours > 0 ? (compact ? ` ${remHours}h` : ` ${remHours} giờ`) : ''
  const formatted = `${days} ngày${hourPart}`
  return includeRawHours ? `${formatted} (${hrs}h)` : formatted
}

export const getCalendarDaysDiff = (startVal, endVal) => {
  if (!startVal || !endVal) return 0
  const s = new Date(startVal)
  const e = new Date(endVal)
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0
  const startUtc = Date.UTC(s.getFullYear(), s.getMonth(), s.getDate())
  const endUtc = Date.UTC(e.getFullYear(), e.getMonth(), e.getDate())
  return Math.round((endUtc - startUtc) / 86400000)
}

export const formatStayDurationDetail = (detail) => {
  if (!detail) return '1 giờ'
  const hours = Math.max(1, Number(detail.lengthOfStay) || 1)
  if (detail.rentalType === 'DAILY') {
    if (detail.checkinDate) {
      const ci = new Date(detail.checkinDate)
      const co = new Date(ci.getTime() + hours * 3600 * 1000)
      const nights = Math.max(1, getCalendarDaysDiff(ci, co))
      return `${nights} đêm`
    }
    return `${Math.max(1, Math.round(hours / 24))} đêm`
  }
  return formatHoursToDayHour(hours, { compact: false })
}

// 3. Xử lý đường dẫn ảnh & ảnh lỗi
export const resolveImageUrl = (itemOrPath, fallback = DEFAULT_IMAGES.ROOM) => {
  if (!itemOrPath) return fallback
  const path = typeof itemOrPath === 'string'
    ? itemOrPath
    : (itemOrPath.imagePath || itemOrPath.url || itemOrPath.path)
  if (!path || !path.trim()) return fallback
  return path.startsWith('http') ? path : `${BACKEND_BASE_URL}${path.trim()}`
}

export const handleImageError = (e, fallback = DEFAULT_IMAGES.ROOM) => {
  if (e?.target && e.target.src !== fallback) {
    e.target.src = fallback
  }
}

// 4. Tính giá phòng qua đêm (Dùng chung cho Home.vue, Rooms.vue, Booking.vue)
export const getDailyPrice = (roomType) => {
  if (!roomType) return 0
  return roomType.dailyPrice || 0
}

export const getDiscountedDailyPrice = (item) => {
  if (!item) return 0
  const roomType = item.roomType || item // Hỗ trợ truyền vào RoomCard hoặc RoomType
  const daily = getDailyPrice(roomType)
  if (!item.surchargeAmount || !item.basePrice) return daily
  return daily + (daily * (item.surchargeAmount / item.basePrice))
}