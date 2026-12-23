const FRONTEND_ROOT = new URL('../', document.currentScript.src);

async function logout() {
  const accessToken = localStorage.getItem('accessToken');

  try {
    if (accessToken) {
      await apiRequest({
        url: '/auth/logout',
        method: 'POST',
        auth: true,
      });
    }
  } catch (error) {
    console.error('Logout request failed:', error);
  } finally {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('role');

    window.location.href = new URL('login.html', FRONTEND_ROOT).href;
  }
}

function addLogoutButton() {
  const header = document.querySelector('header');

  if (!header) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Logout';
  button.className = 'logout-button';
  button.addEventListener('click', logout);

  header.appendChild(button);
}

document.addEventListener('DOMContentLoaded', addLogoutButton);