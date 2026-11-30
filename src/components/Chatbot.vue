<template>
  <div class="chatbot-container">
    <!-- =====================================================================
         CỬA SỔ TRỢ LÝ AI CONCIERGE
         ===================================================================== -->
    <Transition name="chat-pop">
      <div
        v-if="isOpen"
        class="card chat-window overflow-hidden mb-2 mb-lg-3"
        :class="{ 'is-expanded': isExpanded }"
        role="dialog"
        aria-label="Trợ lý ảo ITHotel AI Concierge"
        @keydown.esc="isOpen = false"
      >
        <!-- HEADER SANG TRỌNG -->
        <div class="chat-header d-flex justify-content-between align-items-center px-3 py-2">
          <div class="d-flex align-items-center gap-2 min-w-0">
            <span class="chat-bot-avatar d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0" aria-hidden="true">
              <i class="fas fa-robot"></i>
            </span>
            <div class="lh-sm min-w-0">
              <h6 class="mb-0 fw-bold text-white text-truncate" style="font-size: 0.9375rem;">
                ITHotel AI Concierge
              </h6>
              <span class="chat-status-text d-inline-flex align-items-center gap-1">
                <span class="online-pulse-dot" aria-hidden="true"></span>
                <span>Tư vấn trực tuyến 24/7</span>
              </span>
            </div>
          </div>

          <div class="d-flex align-items-center gap-1 flex-shrink-0">
            <!-- Nút phóng to / thu nhỏ khung chat trên Tablet & Desktop -->
            <button
              type="button"
              class="btn chat-header-icon-btn d-none d-sm-inline-flex align-items-center justify-content-center"
              @click="isExpanded = !isExpanded"
              :title="isExpanded ? 'Thu nhỏ khung chat' : 'Mở rộng khung chat'"
              :aria-label="isExpanded ? 'Thu nhỏ khung chat' : 'Mở rộng khung chat'"
            >
              <i :class="isExpanded ? 'fas fa-compress-alt' : 'fas fa-expand-alt'" aria-hidden="true"></i>
            </button>

            <!-- Nút làm mới đoạn hội thoại -->
            <button
              type="button"
              class="btn chat-header-icon-btn d-inline-flex align-items-center justify-content-center"
              @click="resetChat"
              :disabled="isLoading"
              title="Làm mới cuộc trò chuyện"
              aria-label="Làm mới cuộc trò chuyện"
            >
              <i class="fas fa-rotate-right" aria-hidden="true"></i>
            </button>

            <!-- Nút đóng -->
            <button
              type="button"
              class="btn chat-header-icon-btn d-inline-flex align-items-center justify-content-center"
              @click="isOpen = false"
              title="Thu gọn trợ lý"
              aria-label="Đóng cửa sổ trợ lý ảo"
            >
              <i class="fas fa-chevron-down" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        <!-- THÂN CUỘC TRÒ CHUYỆN -->
        <div class="card-body chat-body d-flex flex-column gap-3 p-3" ref="chatBody">
          <div
            v-for="(msg, idx) in messages"
            :key="idx"
            class="d-flex flex-column"
            :class="msg.role === 'user' ? 'align-items-end' : 'align-items-start'"
          >
            <div
              class="chat-bubble px-3 py-2"
              :class="msg.role === 'user' ? 'chat-bubble-user ms-4' : 'chat-bubble-bot me-3'"
            >
              <!-- Hiển thị tách dòng & gạch đầu dòng rõ ràng, an toàn tuyệt đối (không dùng v-html) -->
              <div class="chat-lines d-flex flex-column gap-1">
                <template v-for="(line, lIdx) in parseMessageLines(msg.text)" :key="lIdx">
                  <div v-if="line.type === 'bullet'" class="d-flex align-items-start gap-2 chat-bullet-row">
                    <span class="bullet-dot mt-1 flex-shrink-0" aria-hidden="true">•</span>
                    <span>{{ line.content }}</span>
                  </div>
                  <div v-else-if="line.type === 'spacer'" style="height: 4px;"></div>
                  <div v-else class="chat-paragraph">{{ line.content }}</div>
                </template>
              </div>

              <!-- Nút điều hướng thông minh gợi ý dưới câu trả lời của Bot -->
              <div v-if="msg.role === 'bot' && msg.action" class="mt-2 pt-2 chat-action-divider">
                <router-link
                  :to="msg.action.to"
                  class="btn btn-sm chat-quick-link-btn rounded-pill px-3 fw-semibold d-inline-flex align-items-center gap-1"
                  @click="handleActionNavigate"
                >
                  <i :class="msg.action.icon" aria-hidden="true"></i>
                  <span>{{ msg.action.label }}</span>
                  <i class="fas fa-arrow-right ms-1" style="font-size: 0.7rem;" aria-hidden="true"></i>
                </router-link>
              </div>
            </div>

            <span v-if="msg.time" class="chat-msg-time mt-1 px-1">
              {{ msg.time }}
            </span>
          </div>

          <!-- Hiệu ứng AI đang gõ 3 chấm mượt mà -->
          <div v-if="isLoading" class="align-self-start chat-bubble chat-bubble-bot px-3 py-2 d-inline-flex align-items-center gap-2">
            <div class="typing-dots" aria-hidden="true">
              <span></span><span></span><span></span>
            </div>
            <span class="small text-body-secondary">AI đang tra cứu...</span>
          </div>
        </div>

        <!-- DẢI CÂU HỎI GỢI Ý NHANH 1 CHẠM -->
        <div class="quick-prompts-strip px-2 py-2 d-flex align-items-center gap-1 overflow-x-auto">
          <button
            v-for="chip in quickPrompts"
            :key="chip.label"
            type="button"
            class="btn quick-prompt-chip rounded-pill text-nowrap flex-shrink-0"
            :disabled="isLoading"
            @click="askPrompt(chip.prompt)"
          >
            <i :class="chip.icon" class="me-1" aria-hidden="true"></i>{{ chip.label }}
          </button>
        </div>

        <!-- Ô NHẬP TIN NHẮN -->
        <div class="card-footer chat-footer p-2">
          <form @submit.prevent="sendMessage" class="d-flex align-items-center gap-2">
            <div class="position-relative flex-grow-1">
              <input
                ref="inputRef"
                type="text"
                v-model="userInput"
                maxlength="500"
                class="form-control chat-input rounded-pill ps-3 pe-5"
                placeholder="Hỏi giá phòng, dịch vụ, quy định..."
                aria-label="Nhập tin nhắn gửi trợ lý ảo"
                :disabled="isLoading"
              >
              <span
                v-if="userInput.length >= 380"
                class="char-counter-hint"
                :class="userInput.length >= 480 ? 'text-danger fw-bold' : 'text-body-secondary'"
              >
                {{ userInput.length }}/500
              </span>
            </div>
            <button
              class="btn btn-primary chat-send-btn rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
              type="submit"
              :disabled="isLoading || !userInput.trim()"
              aria-label="Gửi tin nhắn"
            >
              <i class="fas fa-paper-plane" aria-hidden="true"></i>
            </button>
          </form>
        </div>
      </div>
    </Transition>

    <!-- NÚT MỞ BONG BÓNG CHAT -->
    <button
      type="button"
      @click="toggleChat"
      class="btn btn-primary rounded-circle chat-toggle-btn d-inline-flex justify-content-center align-items-center position-relative"
      :aria-expanded="isOpen"
      :aria-label="isOpen ? 'Thu gọn trợ lý ảo' : 'Mở trợ lý ảo tư vấn đặt phòng'"
    >
      <i :class="isOpen ? 'fas fa-times' : 'fas fa-comment-dots'" aria-hidden="true"></i>
      <span v-if="!hasOpenedOnce && !isOpen" class="launcher-badge-dot" aria-hidden="true"></span>
    </button>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import api from '../utils/axios'
import { useAuthStore } from '../stores/authStore'

const authStore = useAuthStore()

const isOpen = ref(false)
const isExpanded = ref(false)
const hasOpenedOnce = ref(false)
const userInput = ref('')
const isLoading = ref(false)
const chatBody = ref(null)
const inputRef = ref(null)

const getNowTime = () =>
  new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })

const buildWelcomeMessage = () => {
  const customerName = authStore.isAuthenticated && authStore.role === 'CUSTOMER' && authStore.user?.firstName
    ? ` ${authStore.user.firstName}`
    : ''
  return {
    role: 'bot',
    text: `Xin chào${customerName}! Mình là trợ lý AI của ITHotel.\nMình có thể tra cứu nhanh bảng giá phòng giờ & đêm, dịch vụ tại phòng, hạng thẻ VIP hoặc kiểm tra đơn đặt phòng giúp bạn.`,
    time: getNowTime(),
    action: null
  }
}

const messages = ref([buildWelcomeMessage()])

// Danh sách chip câu hỏi gợi ý thông minh theo trạng thái đăng nhập
const quickPrompts = computed(() => {
  const base = [
    { label: 'Bảng giá phòng', icon: 'fas fa-tags text-warning', prompt: 'Cho mình xem bảng giá các hạng phòng theo giờ và qua đêm' },
    { label: 'Dịch vụ tại phòng', icon: 'fas fa-concierge-bell text-primary', prompt: 'Khách sạn hiện có những dịch vụ tận phòng nào?' },
    { label: 'Quy định cọc & hủy', icon: 'fas fa-shield-halved text-success', prompt: 'Chính sách đặt cọc, ân hạn 15 phút và hủy phòng như thế nào?' },
    { label: 'Đặc quyền thẻ VIP', icon: 'fas fa-gem text-info', prompt: 'Các hạng thẻ thành viên ITHotel được giảm giá bao nhiêu?' }
  ]
  if (authStore.isAuthenticated && authStore.role === 'CUSTOMER') {
    base.unshift({
      label: 'Đơn gần nhất của tôi',
      icon: 'fas fa-receipt text-danger',
      prompt: 'Kiểm tra giúp mình trạng thái đơn đặt phòng gần nhất'
    })
  }
  return base
})

// Phân tích dòng văn bản để hiển thị danh sách gạch đầu dòng sạch đẹp mà không cần v-html
const parseMessageLines = (rawText) => {
  if (!rawText) return []
  return String(rawText).split('\n').map(line => {
    const trimmed = line.trim()
    if (!trimmed) return { type: 'spacer', content: '' }
    if (/^[-•*]\s+/.test(trimmed)) {
      return { type: 'bullet', content: trimmed.replace(/^[-•*]\s+/, '') }
    }
    return { type: 'text', content: trimmed }
  })
}

// Tự động đính kèm nút chuyển trang phù hợp với chủ đề câu trả lời
const detectSuggestedAction = (userText, botReply) => {
  const combined = `${userText} ${botReply}`.toLowerCase()
  if (authStore.isAuthenticated && authStore.role === 'CUSTOMER' && (combined.includes('mã đơn') || combined.includes('đơn gần nhất') || combined.includes('hạng thẻ hiện tại'))) {
    return { to: '/customer/profile', label: 'Mở Hồ sơ & Đơn đặt của tôi', icon: 'fas fa-id-card' }
  }
  if (combined.includes('dịch vụ') || combined.includes('buffet') || combined.includes('limousine') || combined.includes('spa')) {
    return { to: '/services', label: 'Khám phá trang Dịch vụ', icon: 'fas fa-concierge-bell' }
  }
  if (combined.includes('/giờ') || combined.includes('/đêm') || combined.includes('hạng phòng') || combined.includes('loại phòng')) {
    return { to: '/rooms', label: 'Tìm & Đặt phòng trống ngay', icon: 'fas fa-door-open' }
  }
  if (combined.includes('quy định') || combined.includes('chính sách') || combined.includes('ân hạn')) {
    return { to: '/policy', label: 'Xem chi tiết Chính sách', icon: 'fas fa-file-shield' }
  }
  return null
}

const scrollToBottom = async () => {
  await nextTick()
  if (chatBody.value) {
    chatBody.value.scrollTop = chatBody.value.scrollHeight
  }
}

const toggleChat = async () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    hasOpenedOnce.value = true
    await nextTick()
    inputRef.value?.focus()
    scrollToBottom()
  }
}

const handleActionNavigate = () => {
  if (window.innerWidth < 768) {
    isOpen.value = false
  }
}

const resetChat = async () => {
  messages.value = [buildWelcomeMessage()]
  try {
    await api.post('/api/chat/reset')
  } catch (e) {
    // Bỏ qua nếu phiên chưa khởi tạo trên server
  }
  scrollToBottom()
}

const askPrompt = (promptText) => {
  userInput.value = promptText
  sendMessage()
}

const sendMessage = async () => {
  const messageToSend = userInput.value.trim()
  if (!messageToSend || isLoading.value) return

  messages.value.push({
    role: 'user',
    text: messageToSend,
    time: getNowTime()
  })
  userInput.value = ''
  isLoading.value = true
  scrollToBottom()

  try {
    const res = await api.post('/api/chat', { message: messageToSend })
    const replyText = res.data?.reply || 'Mình chưa nhận được phản hồi, bạn thử hỏi lại nhé.'
    messages.value.push({
      role: 'bot',
      text: replyText,
      time: getNowTime(),
      action: detectSuggestedAction(messageToSend, replyText)
    })
  } catch (error) {
    const serverReply = error.response?.data?.reply
    messages.value.push({
      role: 'bot',
      text: serverReply || 'Xin lỗi, kết nối đến máy chủ tư vấn đang tạm gián đoạn. Bạn vui lòng thử lại sau giây lát nhé.',
      time: getNowTime(),
      action: null
    })
  } finally {
    isLoading.value = false
    scrollToBottom()
  }
}
</script>

<style scoped>
.chatbot-container {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1042;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  transition: bottom var(--duration-normal) var(--ease-standard);
}

:global(body.has-booking-bar) .chatbot-container {
  bottom: 96px;
}

/* Hiệu ứng mở/đóng mượt mà */
.chat-pop-enter-active,
.chat-pop-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
  transform-origin: bottom right;
}

.chat-pop-enter-from,
.chat-pop-leave-to {
  opacity: 0;
  transform: scale(0.94) translateY(8px);
}

.chat-window {
  width: 375px;
  height: 510px;
  max-height: calc(100dvh - 110px);
  display: flex;
  flex-direction: column;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  transition: width 0.22s ease, height 0.22s ease;
}

.chat-window.is-expanded {
  width: min(480px, calc(100vw - 48px));
  height: min(640px, calc(100dvh - 100px));
}

.chat-header {
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  min-height: 58px;
}

.chat-bot-avatar {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  color: #1e3a8a;
  font-size: 0.98rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
}

.chat-status-text {
  font-size: 0.74rem;
  color: rgba(241, 245, 249, 0.85);
}

.online-pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: #4ade80;
  box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.25);
}

.chat-header-icon-btn {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-pill);
  color: rgba(255, 255, 255, 0.88);
  background-color: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.15);
  font-size: 0.82rem;
}

.chat-header-icon-btn:hover {
  background-color: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.chat-body {
  overflow-y: auto;
  flex-grow: 1;
  background-color: var(--color-bg);
  scroll-behavior: smooth;
}

.chat-body::-webkit-scrollbar {
  width: 5px;
}

.chat-body::-webkit-scrollbar-thumb {
  background-color: var(--color-border-strong);
  border-radius: 999px;
}

.chat-bubble {
  border-radius: 1rem;
  max-width: 88%;
}

.chat-bubble-user {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  border-bottom-right-radius: 4px;
}

.chat-bubble-bot {
  background-color: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-bottom-left-radius: 4px;
  box-shadow: var(--shadow-xs);
}

.chat-lines {
  font-size: 0.885rem;
  line-height: 1.5;
  word-break: break-word;
}

.bullet-dot {
  color: var(--color-accent-text);
  font-weight: 900;
}

.chat-bubble-user .bullet-dot {
  color: #fde68a;
}

.chat-action-divider {
  border-top: 1px dashed var(--color-border);
}

.chat-quick-link-btn {
  font-size: 0.78rem;
  background-color: var(--color-primary-subtle);
  color: var(--color-primary-text);
  border: 1px solid var(--color-primary);
}

.chat-quick-link-btn:hover {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
}

.chat-msg-time {
  font-size: 0.68rem;
  color: var(--color-text-muted);
}

/* Hiệu ứng 3 chấm đang gõ */
.typing-dots {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.typing-dots span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--color-primary-text);
  animation: dotBounce 1.2s infinite ease-in-out both;
}

.typing-dots span:nth-child(1) { animation-delay: -0.24s; }
.typing-dots span:nth-child(2) { animation-delay: -0.12s; }

@keyframes dotBounce {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.45; }
  40% { transform: scale(1); opacity: 1; }
}

/* Dải câu hỏi gợi ý nhanh 1 chạm */
.quick-prompts-strip {
  background-color: var(--color-surface);
  border-top: 1px solid var(--color-border);
  scrollbar-width: none;
}

.quick-prompts-strip::-webkit-scrollbar {
  display: none;
}

.quick-prompt-chip {
  font-size: 0.76rem;
  font-weight: 600;
  padding: 0.28rem 0.75rem;
  background-color: var(--color-surface-muted);
  border: 1px solid var(--color-border);
  color: var(--color-text);
  transition: all var(--duration-fast) var(--ease-standard);
}

.quick-prompt-chip:hover:not(:disabled) {
  background-color: var(--color-primary-subtle);
  border-color: var(--color-primary);
  color: var(--color-primary-text);
}

.chat-footer {
  background-color: var(--color-surface);
  border-top: 1px solid var(--color-border);
}

/* Font size 1rem (16px) ngăn iOS Safari tự động phóng to khi bấm vào ô nhập */
.chat-input {
  font-size: 1rem;
  min-height: 44px;
  background-color: var(--color-bg);
  color: var(--color-text);
  border-color: var(--color-border);
}

.char-counter-hint {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.68rem;
  pointer-events: none;
}

.chat-send-btn {
  width: 44px;
  height: 44px;
}

.chat-toggle-btn {
  width: 54px;
  height: 54px;
  font-size: 1.35rem;
  box-shadow: var(--shadow-lg);
}

.launcher-badge-dot {
  position: absolute;
  top: 3px;
  right: 3px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #22c55e;
  border: 2px solid var(--color-surface);
}

/* Tối ưu cho màn hình Mobile / Tablet */
@media (max-width: 991.98px) {
  .chatbot-container {
    bottom: calc(78px + env(safe-area-inset-bottom, 0px));
    right: 14px;
  }

  :global(body.has-booking-bar) .chatbot-container {
    bottom: calc(150px + env(safe-area-inset-bottom, 0px));
  }

  .chat-toggle-btn {
    width: 50px;
    height: 50px;
    font-size: 1.25rem;
  }
}

@media (max-width: 575.98px) {
  .chat-window {
    width: calc(100vw - 28px);
    height: min(68dvh, 470px);
  }
}
</style>
