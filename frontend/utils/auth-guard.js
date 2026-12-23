
(function () {
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  const role = localStorage.getItem('role');

  if (!accessToken || !refreshToken || role !== 'employee') {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('role');

    window.location.replace('../login.html');
  }
})();
