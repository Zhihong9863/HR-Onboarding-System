import { configureStore } from '@reduxjs/toolkit';
import onboardingReducer from './onboardingSlice';
import authReducer from './authSlice';

export const store = configureStore({
    reducer: {
        onboarding: onboardingReducer,
        auth: authReducer,
    },
});
