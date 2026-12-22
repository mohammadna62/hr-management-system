async function loginRequest({ mobile, password }) {
  const result = await apiRequest({
    url: '/auth/login',
    method: 'POST',
    body: { mobile, password }
  });

  return result;
}