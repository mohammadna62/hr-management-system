
function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');

  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.style.position = 'fixed';
    container.style.bottom = '24px';
    container.style.right = '24px';
    container.style.zIndex = '9999';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '10px';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.innerText = message;
  toast.style.padding = '12px 16px';
  toast.style.borderRadius = '12px';
  toast.style.fontSize = '14px';
  toast.style.color = '#fff';
  toast.style.boxShadow = '0 8px 20px rgba(0,0,0,.15)';
  toast.style.opacity = '0';
  toast.style.transition = 'all .3s ease';

  const colors = {
    success: '#16a34a',
    error: '#dc2626',
    info: '#2563eb'
  };

  toast.style.background = colors[type] || colors.info;

  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
