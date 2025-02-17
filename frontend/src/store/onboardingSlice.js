import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    step: 1,
    formData: {
        // Step 1: Personal Information
        firstName: "",
        lastName: "",
        middleName: "",
        preferredName: "",
        // Step 2: Contact information, address, vehicle information, email
        address: "",
        cellPhone: "",
        workPhone: "",
        carInfo: "",
        email: "", // The front-end can be pre filled during loading (such as retrieving from registration information)
        // Step 3: Identity information and others
        ssn: "",
        dob: "",
        gender: "",
        citizenshipStatus: "",
        visaType: "",
        hasDriverLicense: "",
        driverLicenseNumber: "",
        driverLicenseExpiry: "",
        // Other fields can be added as needed
    }
};

const onboardingSlice = createSlice({
    name: 'onboarding',
    initialState,
    reducers: {
        nextStep: (state) => {
            if (state.step < 3) state.step += 1;
        },
        prevStep: (state) => {
            if (state.step > 1) state.step -= 1;
        },
        updateFormData: (state, action) => {
            state.formData = { ...state.formData, ...action.payload };
        },
        resetForm: (state) => {
            state.step = 1;
            state.formData = initialState.formData;
        }
    },
});

export const { nextStep, prevStep, updateFormData, resetForm } = onboardingSlice.actions;
export default onboardingSlice.reducer;
