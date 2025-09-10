import { createSlice } from "@reduxjs/toolkit";

const initialUser = localStorage.getItem("user")
  ? JSON.parse(localStorage.getItem("user"))
  : null;

const initialState = {
  user: initialUser, // Retrieve user data from localStorage
  token: localStorage.getItem("token") || null, // Retrieve token from localStorage
  isLoggedIn: JSON.parse(localStorage.getItem("isLoggedIn")) || false, // Retrieve isLoggedIn from localStorage
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, actions) {
      const { user, token } = actions.payload;
      state.user = user;
      state.token = token;
      state.isLoggedIn = true;

      // Save user, token, and isLoggedIn to localStorage
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", token);
      localStorage.setItem("isLoggedIn", true);

      console.log("User set in Redux: ", user);
    },
    ClearUser(state) {
      state.user = null;
      state.token = null;
      state.isLoggedIn = false;

      // Remove user, token, and isLoggedIn from localStorage
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.setItem("isLoggedIn", false);
    },
  },
});

export const { setUser, ClearUser } = authSlice.actions;
export default authSlice.reducer;
