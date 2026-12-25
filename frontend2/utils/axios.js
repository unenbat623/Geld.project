import axios from "axios";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://geld-api.batbaatarunenbat20.workers.dev"
    : "http://localhost:8787");

const TOKEN_KEY = "geld_token";

const myAxios = axios.create({ baseURL: API_URL });

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

myAxios.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Uploaded images are stored by the API as paths such as /images/... */
export const imageUrl = (path) => (path?.startsWith("/images/") ? API_URL + path : path);

export default myAxios;
