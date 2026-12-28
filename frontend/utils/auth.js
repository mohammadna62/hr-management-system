
async function loginRequest({ mobile, password }) {
  const result = await apiRequest({
    url: '/auth/login',
    method: 'POST',
    body: { mobile, password },
  });

  if (result?.success && result?.data) {
    saveAuthData(result.data);
  }

  return result;
}

async function registerRequest({
  mobile,
  password,
  firstName,
  lastName,
  email,
}) {
  const body = {
    mobile,
    password,
    firstName,
    lastName,
  };

  if (email) {
    body.email = email;
  }

  return apiRequest({
    url: '/auth/register',
    method: 'POST',
    body,
  });
}
