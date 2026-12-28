async function loginRequest({ mobile, password }) {
  return apiRequest({
    url: '/auth/login',
    method: 'POST',
    body: { mobile, password },
  });
}

async function registerRequest({ mobile, password }) {
  return apiRequest({
    url: '/auth/register',
    method: 'POST',
    body: { mobile, password },
  });
}
