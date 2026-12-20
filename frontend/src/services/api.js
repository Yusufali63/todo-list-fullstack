const API_BASE_URL = "http://localhost:5000/api";

async function request(path, options = {}, token = null) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("Cannot connect to the server. Make sure your backend is running.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const authAPI = {
  signup: (details) =>
    request("/auth/signup", {
      method: "POST",
      body: JSON.stringify(details),
    }),
  login: (details) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(details),
    }),
};

export const taskAPI = {
  getAll: (token) => request("/tasks", {}, token),
  create: (task, token) =>
    request("/tasks", { method: "POST", body: JSON.stringify(task) }, token),
  update: (id, updates, token) =>
    request(`/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }, token),
  remove: (id, token) =>
    request(`/tasks/${id}`, { method: "DELETE" }, token),
};
