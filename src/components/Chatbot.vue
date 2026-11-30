<template>
  <div class="chatbot-container">
    <!-- Cửa sổ Chat -->
    <div
      v-if="isOpen"
      class="card chat-window overflow-hidden mb-2 mb-lg-3"
      role="dialog"
      aria-label="Trợ lý ảo ITHotel"
    >
      <div class="chat-header d-flex justify-content-between align-items-center px-3 py-2">
        <div class="d-flex align-items-center gap-2">
          <span class="chat-bot-avatar d-inline-flex align-items-center justify-content-center rounded-circle" aria-hidden="true">
            <i class="fas fa-robot"></i>
          </span>
          <div class="lh-sm">
            <h6 class="mb-0 fw-bold text-white" style="font-size: 0.9375rem;">ITHotel Assistant</h6>
            <span class="chat-status-text">Trực tuyến 24/7</span>
          </div>
        </div>
        <button
          type="button"
          class="btn chat-close-btn d-inline-flex align-items-center justify-content-center"
          @click="isOpen = false"
          aria-label="Đóng cửa sổ trợ lý ảo"
        >
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>

      <div class="card-body chat-body d-flex flex-column gap-2 p-3" ref="chatBody">
        <div
          v-for="(msg, idx) in messages"
          :key="idx"
          class="chat-bubble px-3 py-2"
          :class="msg.role === 'user' ? 'chat-bubble-user align-self-end ms-4' : 'chat-bubble-bot align-self-start me-4'"
        >
          <div class="chat-text">{{ msg.text }}</div>
        </div>
        <div v-if="isLoading" class="align-self-start text-body-secondary small mt-1 d-flex align-items-center gap-2">
          <div class="spinner-grow spinner-grow-sm text-primary" role="status" aria-hidden="true"></div>
          <span>AI đang phản hồi...</span>
        </div>
      </div>

      <div class="card-footer chat-footer p-2">
        <form @submit.prevent="sendMessage" class="d-flex align-items-center gap-2">
          <input
            type="text"
            v-model="userInput"
            class="form-control chat-input rounded-pill px-3"
            placeholder="Nhập câu hỏi về phòng, giá..."
            aria-label="Nhập tin nhắn gửi trợ lý ảo"
            :disabled="isLoading"
          >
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

    <!-- Nút Toggle Bong bóng Chat -->
    <button
      type="button"
      @click="isOpen = !isOpen"
      class="btn btn-primary rounded-circle chat-toggle-btn d-inline-flex justify-content-center align-items-center"
      :aria-expanded="isOpen"
      :aria-label="isOpen ? 'Thu gọn trợ lý ảo' : 'Mở trợ lý ảo tư vấn đặt phòng'"
    >
      <i :class="isOpen ? 'fas fa-times' : 'fas fa-comment-dots'" aria-hidden="true"></i>
    </button>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import api from '../utils/axios'

const isOpen = ref(false)
const userInput = ref('')
const isLoading = ref(false)
const chatBody = ref(null)

const messages = ref([
  { role: 'bot', text: 'Xin chào! Tôi là trợ lý ảo của ITHotel. Tôi có thể giúp gì cho bạn về việc đặt phòng hoặc dịch vụ?' }
])

const scrollToBottom = async () => {
  await nextTick()
  if (chatBody.value) {
    chatBody.value.scrollTop = chatBody.value.scrollHeight
  }
}

const sendMessage = async () => {
  if (!userInput.value.trim()) return

  messages.value.push({ role: 'user', text: userInput.value })
  const messageToSend = userInput.value
  userInput.value = ''
  isLoading.value = true
  scrollToBottom()

  try {
    const res = await api.post('/api/chat', { message: messageToSend })
    messages.value.push({ role: 'bot', text: res.data.reply })
  } catch (error) {
    messages.value.push({ role: 'bot', text: 'Xin lỗi, kết nối đến hệ thống gặp sự cố.' })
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

.chat-window {
  width: 360px;
  height: 460px;
  max-height: calc(100dvh - 120px);
  display: flex;
  flex-direction: column;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

.chat-header {
  background-color: var(--color-navbar-bg);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  min-height: 56px;
}

.chat-bot-avatar {
  width: 34px;
  height: 34px;
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  color: #1e3a8a;
  font-size: 0.95rem;
}

.chat-status-text {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.78);
}

.chat-close-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-pill);
  color: #ffffff;
  background-color: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
}

.chat-close-btn:hover {
  background-color: rgba(255, 255, 255, 0.2);
  color: #ffffff;
}

.chat-body {
  overflow-y: auto;
  flex-grow: 1;
  background-color: var(--color-bg);
}

.chat-bubble {
  border-radius: var(--radius-md);
  max-width: 85%;
}

.chat-bubble-user {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  border-bottom-right-radius: 4px;
}

/* Tương thích hoàn toàn với cả Light & Dark Mode */
.chat-bubble-bot {
  background-color: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-bottom-left-radius: 4px;
  box-shadow: var(--shadow-xs);
}

.chat-text {
  font-size: 0.9rem;
  line-height: 1.45;
  white-space: pre-wrap;
  word-break: break-word;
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

/* Tối ưu cho màn hình Mobile / Tablet (không đè lên Bottom Tab Bar & thanh đặt phòng nổi) */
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
    height: min(65dvh, 430px);
  }
}
</style>
