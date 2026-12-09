// Global flag to indicate mock environment (set by enableMocking)
let isMockEnvironment = false;

export function showToast(msg, type = 'info') {
  // Don't show toast in MSW/mock environments - skip DOM operations there
  if (!window || !document) return;
  
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toast-msg');
  if (!toast || !msgEl) return;
  msgEl.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 4000);
}

export function enableMockToastMode() {
  isMockEnvironment = true;
}
