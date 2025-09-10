import axios from "axios";
import { ClearUser } from "../Redux/authSlice"; // Import the action
import store from './../Store/store';
import { toast } from "react-toastify";

//export const BASE_URL = "https://api-fs45o55lza-uc.a.run.app/";
export const BASE_URL = "http://127.0.0.1:5001/bjm-backend/us-central1/api";

export const myAxios = axios.create({
    baseURL: BASE_URL,
});

// Request interceptor to attach token
myAxios.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        console.log("Token in interceptor:", token);  // Check if the token exists

        if (token) {
            config.headers["Authorization"] = `Bearer ${token}`;
        } else {
            console.log("No token found, user might not be logged in.");
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor to handle session expiration
// Response interceptor to handle session expiration
myAxios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error.response?.status === 401 &&
            error.response?.data?.message === "Session expired. Please log in again."
        ) {
            console.log("Session expired. Redirecting to login page.");

            // Dispatch ClearUser action using store.dispatch
            store.dispatch(ClearUser());

            // Directly redirect to the login page without showing a toast message
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

export default myAxios;


