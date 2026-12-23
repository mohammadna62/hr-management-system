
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
      // Login and logout should not trigger token refresh
      if (
        (url === '/auth/login' || url === '/auth/logout') &&
        res.status === 401
      ) {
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

        if (result.success) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');

          // Store the new session
          localStorage.setItem('accessToken', result.data.accessToken);
          localStorage.setItem('refreshToken', result.data.refreshToken);
          window.location.reload();
        } else {
          window.location.href = '../login.html';
        }
      } catch {
        window.location.href = '../login.html';
      }
    } else {
      window.location.href = '../login.html';
    }
  }

  // Bad Request with a single message
  if (typeof error.message === 'string') {
    showToast(error.message, 'error');
    return;
  }

  showToast('Server error', 'error');
}
