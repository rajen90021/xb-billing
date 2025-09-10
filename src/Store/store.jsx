// src/store.js
import { configureStore } from '@reduxjs/toolkit';
import cartslice from '../Redux/cartslice';
import authReducer from '../Redux/authSlice';

const store = configureStore({
  reducer: {
    cart: cartslice, // Updated key to match slice name
    auth: authReducer,
  },
});

export default store;
