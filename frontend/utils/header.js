
(function () {
  const scriptElement = document.currentScript;
  const scriptUrl = new URL(scriptElement.src);
  const utilsUrl = new URL('.', scriptUrl);

  // Load shared header stylesheet
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('header.css', utilsUrl).href;
  document.head.appendChild(stylesheet);

  function getUserFullName() {
    const firstName = localStorage.getItem('firstName') || '';
    const lastName = localStorage.getItem('lastName') || '';

    return `${firstName} ${lastName}`.trim() || 'User';
  }

  function getUserRole() {
    const role = localStorage.getItem('role');

    if (!role) return 'Unknown';

    return role.charAt(0).toUpperCase() + role.slice(1);
  }

  function clearAuthData() {
    const keys = [
      'accessToken',
      'refreshToken',
      'role',
      'userId',
      'firstName',
      'lastName',
      'email',
    ];

    keys.forEach(key => localStorage.removeItem(key));
  }

  function getLoginUrl() {
    const path = window.location.pathname;

    if (
      path.includes('/manager-panel/') ||
      path.includes('/employee-panel/')
    ) {
      return '../login.html';
    }

    return './login.html';
  }

  async function logout() {
    const button = document.getElementById('header-logout');

    if (button) {
      button.disabled = true;
      button.innerText = 'Logging out...';
    }

    const refreshToken = localStorage.getItem('refreshToken');

    try {
      if (refreshToken && typeof apiRequest === 'function') {
        await apiRequest({
          url: '/auth/logout',
          method: 'POST',
          body: { refreshToken },
          auth: true,
        });
      }
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      clearAuthData();
      window.location.replace(getLoginUrl());
    }
  }

  function renderHeader() {
    const container = document.getElementById('app-header');

    if (!container) {
      console.error('Header container #app-header was not found.');
      return;
    }

    const header = document.createElement('header');
    header.className = 'app-header';

    const title = document.createElement('h1');
    title.className = 'app-header-title';
    title.textContent = 'Human Resources System';

    const userSection = document.createElement('div');
    userSection.className = 'app-header-user';

    const identity = document.createElement('div');
    identity.className = 'app-header-identity';

    const name = document.createElement('strong');
    name.className = 'app-header-name';
    name.textContent = getUserFullName();

    const separator = document.createElement('span');
    separator.textContent = '|';

    const roleLabel = document.createElement('span');
    roleLabel.textContent = 'Role:';

    const role = document.createElement('strong');
    role.className = 'app-header-role';
    role.textContent = getUserRole();

    identity.append(name, separator, roleLabel, role);

    const logoutButton = document.createElement('button');
    logoutButton.type = 'button';
    logoutButton.id = 'header-logout';
    logoutButton.className = 'app-header-logout';
    logoutButton.textContent = 'Logout';
    logoutButton.addEventListener('click', logout);

    userSection.append(identity, logoutButton);
    header.append(title, userSection);

    container.replaceChildren(header);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderHeader);
  } else {
    renderHeader();
  }
})();
