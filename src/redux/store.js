import { configureStore } from '@reduxjs/toolkit';
import appReducer from './userSlice';
import cartReducer from './cartSlice'


export const store = configureStore({
  reducer: {
    user: appReducer,
    cart: cartReducer,
  },
});