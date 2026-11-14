import { toast } from 'sonner'
import { Toast } from './Toast'
import type { ToastOptions } from './Toast'

type ToastId = ReturnType<typeof toast.custom>

export function showToast({ duration, ...options }: ToastOptions): ToastId {
  return toast.custom(id => <Toast {...options} onDismiss={() => dismissToast(id)} />, {
    position: options.layout === 'hug' ? 'bottom-center' : undefined,
    duration: duration ?? (options.action ? Infinity : undefined),
  })
}

export function dismissToast(id: ToastId) {
  toast.dismiss(id)
}
