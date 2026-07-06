import axios from "axios";

const api = axios.create({ baseURL: "/api", headers: { "Content-Type": "application/json" } });

// Attach access token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401 TOKEN_EXPIRED
let isRefreshing = false;
let pending = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && error.response?.data?.code === "TOKEN_EXPIRED" && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => pending.push({ resolve, reject }))
          .then((token) => { original.headers.Authorization = `Bearer ${token}`; return api(original); });
      }
      original._retry = true;
      isRefreshing = true;
      try {
        const refreshToken = localStorage.getItem("refreshToken");
        const { data } = await axios.post("/api/auth/refresh-token", { refreshToken });
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);
        pending.forEach((p) => p.resolve(data.accessToken));
        pending = [];
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch (e) {
        pending.forEach((p) => p.reject(e));
        pending = [];
        localStorage.clear();
        window.location.href = "/login";
        return Promise.reject(e);
      } finally { isRefreshing = false; }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (d) => api.post("/auth/register", d),
  login: (d) => api.post("/auth/login", d),
  logout: () => api.post("/auth/logout"),
  getMe: () => api.get("/auth/me"),
};

export const postsAPI = {
  getAll: (params) => api.get("/posts", { params }),
  getOne: (id) => api.get(`/posts/${id}`),
  create: (d) => api.post("/posts", d),
  update: (id, d) => api.put(`/posts/${id}`, d),
  delete: (id) => api.delete(`/posts/${id}`),
  getMyPosts: () => api.get("/posts/my-posts"),
};

export const commentsAPI = {
  getAll: (postId) => api.get(`/posts/${postId}/comments`),
  create: (postId, d) => api.post(`/posts/${postId}/comments`, d),
  delete: (postId, id) => api.delete(`/posts/${postId}/comments/${id}`),
};

export default api;
