export type ToastVariant = 'success' | 'error' | 'info';

export function showToast(message: string, variant: ToastVariant = 'info'): void {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const toast = document.createElement('div');
  toast.className = `toast ${variant}`;
  toast.innerHTML = `<span class="toast-dot"></span><span></span>`;
  const textSpan = toast.querySelector('span:last-child');
  if (textSpan) textSpan.textContent = message;

  root.appendChild(toast);

  window.setTimeout(() => {
    toast.classList.add('is-leaving');
    window.setTimeout(() => {
      toast.remove();
    }, 240);
  }, 3400);
}
