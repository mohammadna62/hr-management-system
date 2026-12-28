
const API_BASE_URL = 'http://localhost:3000/api/v1';

// Store authentication tokens and user profile
function saveAuthData(data) {
  if (!data) return;

  if (data.accessToken) {
    localStorage.setItem('accessToken', data.accessToken);
  }

  if (data.refreshToken) {
    localStorage.setItem('refreshToken', data.refreshToken);
  }

  if (data.id !== undefined && data.id !== null) {
    localStorage.setItem('userId', String(data.id));
  }

  if (data.firstName !== undefined) {
    localStorage.setItem('firstName', data.firstName ?? '');
  }

  if (data.lastName !== undefined) {
    localStorage.setItem('lastName', data.lastName ?? '');
  }

  if (data.email !== undefined) {
    localStorage.setItem('email', data.email ?? '');
  }

  if (data.role) {
    localStorage.setItem('role', data.role);
  }
}

// Send API requests
async function apiRequest({
  url,
  method = 'GET',
  body = null,
  auth = false,
}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (auth) {
    const token = localStorage.getItem('accessToken');

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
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

    return result;
  } catch (err) {
    console.error('API Error:', err);

    // Show a message when the server cannot be reached
    if (err instanceof TypeError) {
      showToast('Unable to connect to the server', 'error');
    }

    throw err;
  }
}

// Determine the expected role based on the current panel
function getExpectedRole() {
  const path = window.location.pathname;

  if (path.includes('/employee-panel/')) {
    return 'employee';
  }

  if (path.includes('/manager-panel/')) {
    return 'manager';
  }

  return null;
}

// Check and refresh the current session
async function checkSession() {
  const refreshToken = localStorage.getItem('refreshToken');
  const role = localStorage.getItem('role');
  const expectedRole = getExpectedRole();

  if (
    !refreshToken ||
    !['employee', 'manager'].includes(role) ||
    (expectedRole && role !== expectedRole)
  ) {
    handleSessionExpired();
    return false;
  }

  try {
    const result = await apiRequest({
      url: '/auth/refresh',
      method: 'POST',
      body: { refreshToken },
    });

    if (
      result?.success &&
      result?.data?.accessToken &&
      result?.data?.refreshToken
    ) {
      saveAuthData(result.data);

      if (
        expectedRole &&
        result.data.role &&
        result.data.role !== expectedRole
      ) {
        handleSessionExpired();
        return false;
      }

      return true;
    }

    handleSessionExpired();
    return false;
  } catch (error) {
    if (error?.statusCode !== 401) {
      console.error('Session check failed:', error);
    }

    return false;
  }
}

// Clear session data and redirect to login
function handleSessionExpired() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('role');
  localStorage.removeItem('userId');
  localStorage.removeItem('firstName');
  localStorage.removeItem('lastName');
  localStorage.removeItem('email');

  const isPanelPage =
    window.location.pathname.includes('/employee-panel/') ||
    window.location.pathname.includes('/manager-panel/');

  window.location.replace(
    isPanelPage ? '../login.html' : './login.html',
  );
}

// Handle API errors
async function handleApiError(error) {
  if (!error) {
    showToast('An unknown error occurred', 'error');
    return;
  }

  // NestJS Validation Errors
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
          body: { refreshToken },
        });

        if (
          result?.success &&
          result?.data?.accessToken &&
          result?.data?.refreshToken
        ) {
          saveAuthData(result.data);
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

  // Bad Request or other server messages
  if (typeof error.message === 'string') {
    showToast(error.message, 'error');
    return;
  }

  showToast('Server error', 'error');
}
