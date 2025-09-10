import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getCartLengthOfCustomer } from '../Services/Cart.Service';

// Async thunk to fetch the cart length from the API
export const fetchCartLength = createAsyncThunk(
  'cart/fetchCartLength', 
  async (customerId, { rejectWithValue }) => {
    try {
      const cartLength = await getCartLengthOfCustomer(customerId);  // API call
      return cartLength;  // Return the cart length from the API
    } catch (error) {
      return rejectWithValue(error.message); // Return the error message if failed
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    itemCount: 0, // Default cart count
    status: 'idle', // For tracking async request status
    error: null, // To store error if any
  },
  reducers: {
    setItemCount: (state, action) => {
      state.itemCount = action.payload; // Directly set item count
    },
    incrementItemCount: (state, action) => {
      state.itemCount += action.payload || 1; // Increment item count
    },
    decrementItemCount: (state, action) => {
      state.itemCount = Math.max(0, state.itemCount - (action.payload || 1)); // Prevent negative count
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCartLength.pending, (state) => {
        state.status = 'loading'; // Loading state while fetching cart length
      })
      .addCase(fetchCartLength.fulfilled, (state, action) => {
        state.status = 'succeeded'; // Success state
        state.itemCount = action.payload; // Set the cart length from the API response
      })
      .addCase(fetchCartLength.rejected, (state, action) => {
        state.status = 'failed'; // Failed state
        state.error = action.payload; // Store the error message if API fails
      });
  },
});

export const { setItemCount, incrementItemCount, decrementItemCount } = cartSlice.actions;

export default cartSlice.reducer;
