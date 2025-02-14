import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { nextStep, prevStep, updateFormData, resetForm } from "../store/onboardingSlice";

const OnboardingApplication = () => {
    const dispatch = useDispatch();
    const { step, formData } = useSelector((state) => state.onboarding);

    const handleChange = (e) => {
        dispatch(updateFormData({ [e.target.name]: e.target.value }));
    };

    const handleNext = () => {
        dispatch(nextStep());
    };

    const handleBack = () => {
        dispatch(prevStep());
    };

    const handleSubmit = async () => {
        try {
            const response = await fetch("http://localhost:8080/applications", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });
            if (!response.ok) {
                throw new Error("Submission failed");
            }
            alert("Application submitted successfully!");
            dispatch(resetForm());
        } catch (error) {
            alert("Error submitting application: " + error.message);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <div>
                        <h2 className="text-xl font-bold mb-4">Personal Information</h2>
                        <input
                            type="text"
                            name="firstName"
                            placeholder="First Name *"
                            className="border p-2 w-full mb-2"
                            value={formData.firstName}
                            onChange={handleChange}
                        />
                        <input
                            type="text"
                            name="lastName"
                            placeholder="Last Name *"
                            className="border p-2 w-full mb-2"
                            value={formData.lastName}
                            onChange={handleChange}
                        />
                        <input
                            type="text"
                            name="middleName"
                            placeholder="Middle Name"
                            className="border p-2 w-full mb-2"
                            value={formData.middleName}
                            onChange={handleChange}
                        />
                        <input
                            type="text"
                            name="preferredName"
                            placeholder="Preferred Name"
                            className="border p-2 w-full mb-2"
                            value={formData.preferredName}
                            onChange={handleChange}
                        />
                        {/* Can add file upload controls for Profile Picture */}
                    </div>
                );
            case 2:
                return (
                    <div>
                        <h2 className="text-xl font-bold mb-4">Contact and Address</h2>
                        <input
                            type="text"
                            name="address"
                            placeholder="Current Address (Building, Street, City, State, Zip) *"
                            className="border p-2 w-full mb-2"
                            value={formData.address}
                            onChange={handleChange}
                        />
                        <input
                            type="text"
                            name="cellPhone"
                            placeholder="Cell Phone Number *"
                            className="border p-2 w-full mb-2"
                            value={formData.cellPhone}
                            onChange={handleChange}
                        />
                        <input
                            type="text"
                            name="workPhone"
                            placeholder="Work Phone Number"
                            className="border p-2 w-full mb-2"
                            value={formData.workPhone}
                            onChange={handleChange}
                        />
                        <input
                            type="text"
                            name="carInfo"
                            placeholder="Car Info (Make, Model, Color)"
                            className="border p-2 w-full mb-2"
                            value={formData.carInfo}
                            onChange={handleChange}
                        />
                        <input
                            type="email"
                            name="email"
                            placeholder="Email (pre-filled)"
                            className="border p-2 w-full mb-2 bg-gray-200"
                            value={formData.email}
                            onChange={handleChange}
                            disabled
                        />
                    </div>
                );
            case 3:
                return (
                    <div>
                        <h2 className="text-xl font-bold mb-4">Identity and Additional Info</h2>
                        <input
                            type="text"
                            name="ssn"
                            placeholder="SSN *"
                            className="border p-2 w-full mb-2"
                            value={formData.ssn}
                            onChange={handleChange}
                        />
                        <input
                            type="date"
                            name="dob"
                            placeholder="Date of Birth *"
                            className="border p-2 w-full mb-2"
                            value={formData.dob}
                            onChange={handleChange}
                        />
                        <select
                            name="gender"
                            className="border p-2 w-full mb-2"
                            value={formData.gender}
                            onChange={handleChange}
                        >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Prefer not to say">I do not wish to answer</option>
                        </select>
                        <div className="mb-2">
                            <label className="block mb-1 font-medium">Are you a citizen or permanent resident of the U.S.? *</label>
                            <select
                                name="citizenshipStatus"
                                className="border p-2 w-full"
                                value={formData.citizenshipStatus}
                                onChange={handleChange}
                            >
                                <option value="">Select</option>
                                <option value="Citizen">Citizen</option>
                                <option value="Green Card">Green Card</option>
                                <option value="Work Authorization">No</option>
                            </select>
                        </div>
                        {formData.citizenshipStatus === "Work Authorization" && (
                            <div className="mb-2">
                                <input
                                    type="text"
                                    name="visaType"
                                    placeholder="Enter your work authorization type (e.g., H1-B, L2, F1, H4, Other)"
                                    className="border p-2 w-full mb-2"
                                    value={formData.visaType}
                                    onChange={handleChange}
                                />
                                {/* 此处可添加文件上传控件用于OPT Receipt */}
                            </div>
                        )}
                        <div className="mb-2">
                            <label className="block mb-1 font-medium">Do you have a driver's license? *</label>
                            <select
                                name="hasDriverLicense"
                                className="border p-2 w-full"
                                value={formData.hasDriverLicense}
                                onChange={handleChange}
                            >
                                <option value="">Select</option>
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                            </select>
                        </div>
                        {formData.hasDriverLicense === "Yes" && (
                            <div className="mb-2">
                                <input
                                    type="text"
                                    name="driverLicenseNumber"
                                    placeholder="Driver's License Number *"
                                    className="border p-2 w-full mb-2"
                                    value={formData.driverLicenseNumber}
                                    onChange={handleChange}
                                />
                                <input
                                    type="date"
                                    name="driverLicenseExpiry"
                                    placeholder="Expiration Date *"
                                    className="border p-2 w-full mb-2"
                                    value={formData.driverLicenseExpiry}
                                    onChange={handleChange}
                                />
                            </div>
                        )}
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
            <div className="w-full max-w-2xl p-8 bg-white rounded-lg shadow-lg">
                {renderStep()}
                <div className="mt-6 flex justify-between">
                    {step > 1 && (
                        <button
                            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                            onClick={handleBack}
                        >
                            Back
                        </button>
                    )}
                    {step < 3 ? (
                        <button
                            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            onClick={handleNext}
                        >
                            Next
                        </button>
                    ) : (
                        <button
                            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                            onClick={handleSubmit}
                        >
                            Submit Application
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OnboardingApplication;
