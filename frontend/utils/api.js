const API_BASE_URL = 'http://localhost:3000/api/v1'; // TODO: Move to environment variables

async function apiRequest({ url, method = 'GET', body = null, auth = false }) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (auth) {
    const token = localStorage.getItem('accessToken');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(API_BASE_URL + url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null,
    });

    const result = await res.json();

    if (!res.ok) {
      // Login errors should not trigger token refresh
      if (url === '/auth/login' && res.status === 401) {
        showToast('Invalid mobile number or password', 'error');
        throw result;
      }

      // Refresh failure means the session has expired
      if (url === '/auth/refresh' && res.status === 401) {
        handleSessionExpired();
        throw result;
      }

      // Logout errors should not trigger token refresh
      if (url === '/auth/logout' && res.status === 401) {
        throw result;
      }

      await handleApiError(result);
      throw result;
    }

    // if (result.message && method != 'GET') {
    //   showToast(result.message, 'success');
    // }

    return result;
  } catch (err) {
    console.error('API Error:', err);
    throw err;
  }
}

function handleSessionExpired() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('role');

  window.location.replace(
    window.location.pathname.includes('/employee-panel/') ||
      window.location.pathname.includes('/manager-panel/')
      ? '../login.html'
      : './login.html',
  );
}

async function handleApiError(error) {
  if (!error) {
    showToast('An unknown error occurred', 'error');
    return;
  }

  // NestJS Validation Errors (array)
  if (Array.isArray(error.message)) {
    error.message.forEach((msg) => showToast(msg, 'error'));
    return;
  }

  // Unauthorized
  if (error.statusCode === 401) {
    const refreshToken = localStorage.getItem('refreshToken');

    if (refreshToken) {
      try {
        const result = await apiRequest({
          url: '/auth/refresh',
          method: 'POST',
          body: { refreshToken: refreshToken },
        });

        if (result.success && result.data) {
          localStorage.setItem('accessToken', result.data.accessToken);
          localStorage.setItem('refreshToken', result.data.refreshToken);

          window.location.reload();
        } else {
          handleSessionExpired();
        }
      } catch {
        handleSessionExpired();
      }
    } else {
      handleSessionExpired();
    }

    return;
  }

  // Bad Request with a single message
  if (typeof error.message === 'string') {
    showToast(error.message, 'error');
    return;
  }

  showToast('Server error', 'error');
}
