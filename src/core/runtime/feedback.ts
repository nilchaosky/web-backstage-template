import type { MessageInstance } from 'antd/es/message/interface'
import type { ModalStaticFunctions } from 'antd/es/modal/confirm'
import type { NotificationInstance } from 'antd/es/notification/interface'

interface FeedbackRuntime {
  message: MessageInstance
  modal: Omit<ModalStaticFunctions, 'warn'>
  notification: NotificationInstance
}

class FeedbackService {
  private runtime: FeedbackRuntime | null = null

  init(runtime: FeedbackRuntime) {
    this.runtime = runtime
  }

  clear() {
    this.runtime = null
  }

  success(content: string) {
    this.runtime?.message.success(content)
  }

  error(content: string) {
    if (this.runtime) {
      this.runtime.message.error(content)
      return
    }

    console.error(content)
  }
}

export const feedbackService = new FeedbackService()
export type { FeedbackRuntime }
