// src/redux/store.js
import { configureStore } from '@reduxjs/toolkit';

// Dummy reducer to prevent Redux error
const dummyReducer = (state = {}) => state;

export const store = configureStore({
  reducer: {
    app: dummyReducer,
  }
});
