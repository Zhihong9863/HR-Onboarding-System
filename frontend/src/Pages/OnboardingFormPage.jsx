import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const OnboardingFormPage = () => {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        middleName: "",
        preferredName: "",
        profilePicture: "", // S3 presigned URL
        addressApt: "",
        street: "",
        city: "",
        state: "",
        zip: "",
        cellPhone: "",
        workPhone: "",
        carMake: "",
        carModel: "",
        carColor: "",
        email: "",
        ssn: "",
        dob: "",
        gender: "",
        citizen: "",
        visaType: "",
        visaStartDate: "",
        visaEndDate: "",
        driverLicenseNumber: "",
        driverLicenseExpiration: "",
        driverLicenseFile: "", // S3 presigned URL
        referenceFirstName: "",
        referenceLastName: "",
        referenceMiddleName: "",
        referencePhone: "",
        referenceEmail: "",
        referenceRelationship: "",
        emergencyFirstName: "",
        emergencyLastName: "",
        emergencyMiddleName: "",
        emergencyPhone: "",
        emergencyEmail: "",
        emergencyRelationship: "",
    });

    // Store the additional files uploaded by the user in step 5 (S3 URL)
    const [additionalDocs, setAdditionalDocs] = useState([]);

    const [currentStep, setCurrentStep] = useState(1);
    const [error, setError] = useState("");
    const [ssnError, setSsnError] = useState("");
    const navigate = useNavigate();
    const { user } = useAuth();

    // ------------------- Preloading employee information (if any) -------------------
    useEffect(() => {
        if (user && user.employeeId) {
            // 1) Ensure that the Employee record exists in MongoDB (if it does not exist, create an empty record)
            fetch(`http://localhost:8081/employees/init/${user.employeeId}`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
            })
                .then((res) => res.json())
                .then((data) => {
                    console.log("initEmployee done:", data);
                })
                .catch((err) => console.error("initEmployee error:", err));

            // 2) Retrieve existing employee information and fill it into the form
            fetch(`http://localhost:8081/employees/${user.employeeId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
            })
                .then((res) => {
                    if (!res.ok) {
                        throw new Error("Failed to fetch employee info");
                    }
                    return res.json();
                })
                .then((emp) => {
                    // Backfill the form based on the fields returned by the backend
                    setFormData((prev) => ({
                        ...prev,
                        firstName: emp.firstName || "",
                        lastName: emp.lastName || "",
                        middleName: emp.middleName || "",
                        preferredName: emp.preferredName || "",
                        profilePicture: emp.profilePicture || "",
                        addressApt: emp.addressApt || "",
                        street: emp.street || "",
                        city: emp.city || "",
                        state: emp.state || "",
                        zip: emp.zip || "",
                        cellPhone: emp.cellPhone || "",
                        workPhone: emp.alternatePhone || "",
                        carMake: emp.carMake || "",
                        carModel: emp.carModel || "",
                        carColor: emp.carColor || "",
                        email: emp.email || "",
                        ssn: emp.ssn || "",
                        dob: emp.dob || "",
                        gender: emp.gender || "",
                        citizen: emp.citizen || "",
                        visaType: emp.visaType || "",
                        visaStartDate: emp.visaStartDate || "",
                        visaEndDate: emp.visaEndDate || "",
                        driverLicenseNumber: emp.driverLicenseNumber || "",
                        driverLicenseExpiration: emp.driverLicenseExpiration || "",
                        driverLicenseFile: emp.driverLicenseFile || "",
                        referenceFirstName: emp.referenceFirstName || "",
                        referenceLastName: emp.referenceLastName || "",
                        referenceMiddleName: emp.referenceMiddleName || "",
                        referencePhone: emp.referencePhone || "",
                        referenceEmail: emp.referenceEmail || "",
                        referenceRelationship: emp.referenceRelationship || "",
                        emergencyFirstName: emp.emergencyFirstName || "",
                        emergencyLastName: emp.emergencyLastName || "",
                        emergencyMiddleName: emp.emergencyMiddleName || "",
                        emergencyPhone: emp.emergencyPhone || "",
                        emergencyEmail: emp.emergencyEmail || "",
                        emergencyRelationship: emp.emergencyRelationship || "",
                    }));

                })
                .catch((err) => console.error("Fetching employee info error:", err));
        }
    }, [user]);

    // ------------------- Verify SSN -------------------
    const validateSSN = (value) => {
        const regex = /^\d{3}-\d{2}-\d{4}$/;
        return regex.test(value);
    };

    // ------------------- Upload files to employee service=>S3 -------------------
    const uploadFile = async (fieldName, file) => {
        const fileData = new FormData();
        fileData.append("file", file);
        try {
            const res = await fetch(
                `http://localhost:8081/employees/upload/${user.employeeId}`,
                {
                    method: "POST",
                    body: fileData,
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                    },
                }
            );
            if (!res.ok) {
                throw new Error("File upload failed");
            }
            const data = await res.json();
            // Data.fileURL is the pre registered URL for S3
            setFormData((prev) => ({ ...prev, [fieldName]: data.fileUrl }));
        } catch (err) {
            console.error("Upload failed:", err);
            setError("File upload error. Please try again.");
        }
    };

    // Specially upload the files selected by the user in 'Additional Documents'
    const uploadAdditionalFile = async (index, file) => {
        try {
            const fileData = new FormData();
            fileData.append("file", file);

            const res = await fetch(
                `http://localhost:8081/employees/upload/${user.employeeId}`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                    },
                    body: fileData,
                }
            );
            if (!res.ok) {
                throw new Error("File upload failed");
            }
            const data = await res.json();
            const fileUrl = data.fileUrl;

            setAdditionalDocs((prevDocs) => {
                const newDocs = [...prevDocs];
                newDocs[index] = { ...newDocs[index], fileUrl };
                return newDocs;
            });
        } catch (err) {
            console.error("Upload failed:", err);
            setError("File upload error. Please try again.");
        }
    };

    // ------------------- Process input box&file box changes -------------------
    const handleChange = async (e) => {
        const { name, value, type, files } = e.target;
        if (type === "file" && files && files[0]) {
            await uploadFile(name, files[0]);
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
            if (name === "ssn") {
                if (value && !validateSSN(value)) {
                    setSsnError("SSN must be in the format 123-45-6789");
                } else {
                    setSsnError("");
                }
            }
        }
        setError("");
    };

    // File input for Additional Documents
    const handleAdditionalDocFileChange = (index, e) => {
        const file = e.target.files[0];
        if (file) {
            uploadAdditionalFile(index, file);
        }
    };

    // ------------------- Multi step form control -------------------
    const handleNext = () => setCurrentStep((prev) => prev + 1);
    const handlePrevious = () => setCurrentStep((prev) => prev - 1);

    const handleSaveDraft = () => {
        console.log("Saving draft data (front-end only):", formData, additionalDocs);
        alert("Draft saved (front-end demo only).");
    };

    // ------------------- Final submission -------------------
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.firstName || !formData.lastName || !formData.preferredName) {
            setError("Please fill in all required fields (first/last/preferred).");
            return;
        }
        if (formData.ssn && !validateSSN(formData.ssn)) {
            setError("Please enter a valid SSN (e.g., 123-45-6789).");
            return;
        }

        try {
            // 1) update Employee
            const employeeToUpdate = {
                firstName: formData.firstName,
                lastName: formData.lastName,
                middleName: formData.middleName,
                preferredName: formData.preferredName,
                profilePicture: formData.profilePicture,
                addressApt: formData.addressApt,
                street: formData.street,
                city: formData.city,
                state: formData.state,
                zip: formData.zip,
                cellPhone: formData.cellPhone,
                alternatePhone: formData.workPhone,
                carMake: formData.carMake,
                carModel: formData.carModel,
                carColor: formData.carColor,
                email: formData.email,
                ssn: formData.ssn,
                dob: formData.dob,
                gender: formData.gender,
                citizen: formData.citizen,
                visaType: formData.visaType,
                visaStartDate: formData.visaStartDate,
                visaEndDate: formData.visaEndDate,
                driverLicenseNumber: formData.driverLicenseNumber,
                driverLicenseExpiration: formData.driverLicenseExpiration,
                driverLicenseFile: formData.driverLicenseFile,

                referenceFirstName: formData.referenceFirstName,
                referenceLastName: formData.referenceLastName,
                referenceMiddleName: formData.referenceMiddleName,
                referencePhone: formData.referencePhone,
                referenceEmail: formData.referenceEmail,
                referenceRelationship: formData.referenceRelationship,

                emergencyFirstName: formData.emergencyFirstName,
                emergencyLastName: formData.emergencyLastName,
                emergencyMiddleName: formData.emergencyMiddleName,
                emergencyPhone: formData.emergencyPhone,
                emergencyEmail: formData.emergencyEmail,
                emergencyRelationship: formData.emergencyRelationship,
            };


            const empUpdateRes = await fetch(
                `http://localhost:8081/employees/profile/update/${user.employeeId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                    },
                    body: JSON.stringify(employeeToUpdate),
                }
            );
            if (!empUpdateRes.ok) {
                const errMsg = await empUpdateRes.text();
                throw new Error("Failed to update employee record: " + errMsg);
            }

            // 2) Check if there is already an Application (possibly REJECTED), if so=>PUT=>status=DRAFT; Otherwise, POST=>DRAFT
            let existingApp = null;
            try {
                const checkRes = await fetch(
                    `http://localhost:8082/applications/employee/${user.employeeId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                        },
                    }
                );
                if (checkRes.ok) {
                    existingApp = await checkRes.json();
                }
            } catch (err) {
                console.log("No existing application or error fetching it:", err);
            }

            let appUrl = "http://localhost:8082/applications";
            let appMethod = "POST";
            const appBody = {
                employeeId: user.employeeId,
                applicationType: "Onboarding",
                comment: "User submitted/updated onboarding form",
                status: "DRAFT",
                data: formData,
            };

            if (existingApp && (existingApp.status === "REJECTED" || existingApp.status === "DRAFT")) {
                // If there is already an application and it is REJECTED or DRAFT, update it
                appUrl = `http://localhost:8082/applications/employee/${user.employeeId}`;
                appMethod = "PUT";
            }

            const appRes = await fetch(appUrl, {
                method: appMethod,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
                body: JSON.stringify(appBody),
            });
            if (!appRes.ok) {
                const errMsg = await appRes.text();
                throw new Error("Failed to create/update application: " + errMsg);
            }

            // 3) If the "driver's license file" has already been uploaded in the form, insert a line in the digitad_document table
            if (formData.driverLicenseFile) {
                const docBody = {
                    employeeId: user.employeeId,
                    title: "Driver License",
                    path: formData.driverLicenseFile,
                    description: "Uploaded from OnboardingFormPage",
                };
                const docRes = await fetch("http://localhost:8082/documents", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                    },
                    body: JSON.stringify(docBody),
                });
                if (!docRes.ok) {
                    const errMsg = await docRes.text();
                    throw new Error("Failed to create digital_document: " + errMsg);
                }
            }

            // 4) If the user uploads additional files in step 5, they should also be inserted into the digitad_document
            for (const doc of additionalDocs) {
                if (doc.fileUrl) {
                    const docBody = {
                        employeeId: user.employeeId,
                        title: "Additional Document",
                        path: doc.fileUrl,
                        description: "Uploaded from OnboardingFormPage Step 5",
                    };
                    const docRes = await fetch("http://localhost:8082/documents", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                        },
                        body: JSON.stringify(docBody),
                    });
                    if (!docRes.ok) {
                        const errMsg = await docRes.text();
                        throw new Error(
                            "Failed to create digital_document for additional doc: " + errMsg
                        );
                    }
                }
            }

            // 5) Submitted successfully=>Go to OnboardingHomePage=>It will detect status=DRAFT=>Ask the user to go to Documents
            navigate("/onboarding");
        } catch (err) {
            setError(err.message);
        }
    };

    // file preview
    const renderFilePreview = (fileUrl) => {
        if (!fileUrl) return null;
        const lowerUrl = fileUrl.toLowerCase();
        if (
            lowerUrl.endsWith(".jpg") ||
            lowerUrl.endsWith(".jpeg") ||
            lowerUrl.endsWith(".png") ||
            lowerUrl.endsWith(".gif")
        ) {
            return (
                <img
                    src={fileUrl}
                    alt="Preview"
                    className="h-24 w-24 object-cover rounded-full border"
                />
            );
        }

        return (
            <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
            >
                Preview File
            </a>
        );
    };

    const handleAddAdditionalDoc = () => {
        setAdditionalDocs((prev) => [...prev, { fileUrl: "" }]);
    };

    const handleRemoveAdditionalDoc = (index) => {
        setAdditionalDocs((prev) => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <div className="flex flex-1 p-4">
                {/* 左侧 Steps */}
                <div className="hidden md:block w-1/4 p-6 bg-white rounded-lg shadow-lg">
                    <h2 className="text-2xl font-bold mb-4 text-blue-700">Onboarding Steps</h2>
                    <ol className="space-y-3">
                        <li
                            className={`p-3 rounded ${
                                currentStep === 1 ? "bg-blue-100 font-bold" : "bg-gray-100"
                            }`}
                        >
                            1. Personal Info
                        </li>
                        <li
                            className={`p-3 rounded ${
                                currentStep === 2 ? "bg-blue-100 font-bold" : "bg-gray-100"
                            }`}
                        >
                            2. Contact & Address
                        </li>
                        <li
                            className={`p-3 rounded ${
                                currentStep === 3 ? "bg-blue-100 font-bold" : "bg-gray-100"
                            }`}
                        >
                            3. Work & Immigration
                        </li>
                        <li
                            className={`p-3 rounded ${
                                currentStep === 4 ? "bg-blue-100 font-bold" : "bg-gray-100"
                            }`}
                        >
                            4. References & Emergency
                        </li>
                        <li
                            className={`p-3 rounded ${
                                currentStep === 5 ? "bg-blue-100 font-bold" : "bg-gray-100"
                            }`}
                        >
                            5. Additional Documents
                        </li>
                    </ol>
                </div>

                <div className="flex-1 p-4 md:p-8">
                    <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-xl">
                        <h2 className="text-3xl font-bold text-center text-blue-700 mb-6">
                            Application Form
                        </h2>
                        {error && <p className="text-red-600 mb-4 text-center">{error}</p>}

                        <form onSubmit={handleSubmit}>
                            {/* Step 1: Personal Info */}
                            {currentStep === 1 && (
                                <div>
                                    <h3 className="text-2xl font-semibold mb-4">
                                        Personal Information
                                    </h3>
                                    <div className="grid grid-cols-2 gap-6 mb-6">
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                First Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="firstName"
                                                value={formData.firstName}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Last Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="lastName"
                                                value={formData.lastName}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Middle Name
                                            </label>
                                            <input
                                                type="text"
                                                name="middleName"
                                                value={formData.middleName}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Preferred Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="preferredName"
                                                value={formData.preferredName}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="mb-6">
                                        <label className="block mb-2 font-medium">
                                            Profile Picture
                                        </label>
                                        <input
                                            type="file"
                                            name="profilePicture"
                                            onChange={handleChange}
                                            className="w-full p-2 border rounded"
                                        />
                                        {formData.profilePicture && (
                                            <div className="mt-3">
                                                {renderFilePreview(formData.profilePicture)}
                                            </div>
                                        )}
                                        <p className="text-sm text-gray-500 mt-2">
                                            Supported formats: JPG, PNG, PDF, DOCX, etc.
                                        </p>
                                    </div>

                                    <div className="flex justify-between">
                                        <button
                                            type="button"
                                            onClick={handleSaveDraft}
                                            className="px-6 py-3 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                                        >
                                            Save Draft
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleNext}
                                            className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Step 2: Contact & Address */}
                            {currentStep === 2 && (
                                <div>
                                    <h3 className="text-2xl font-semibold mb-4">
                                        Contact &amp; Address
                                    </h3>
                                    <div className="grid grid-cols-2 gap-6 mb-6">
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Apartment/Unit
                                            </label>
                                            <input
                                                type="text"
                                                name="addressApt"
                                                placeholder="Apt #123"
                                                value={formData.addressApt}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">Street</label>
                                            <input
                                                type="text"
                                                name="street"
                                                placeholder="123 Main St."
                                                value={formData.street}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">City</label>
                                            <input
                                                type="text"
                                                name="city"
                                                value={formData.city}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">State</label>
                                            <input
                                                type="text"
                                                name="state"
                                                value={formData.state}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">Zip Code</label>
                                            <input
                                                type="text"
                                                name="zip"
                                                value={formData.zip}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Cell Phone
                                            </label>
                                            <input
                                                type="text"
                                                name="cellPhone"
                                                value={formData.cellPhone}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Work Phone
                                            </label>
                                            <input
                                                type="text"
                                                name="workPhone"
                                                value={formData.workPhone}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Email (Read Only)
                                            </label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                readOnly
                                                className="w-full p-3 border rounded bg-gray-100 shadow-sm"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-between">
                                        <button
                                            type="button"
                                            onClick={handlePrevious}
                                            className="px-6 py-3 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                                        >
                                            Previous
                                        </button>
                                        <div className="space-x-4">
                                            <button
                                                type="button"
                                                onClick={handleSaveDraft}
                                                className="px-6 py-3 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                                            >
                                                Save Draft
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleNext}
                                                className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Work & Immigration */}
                            {currentStep === 3 && (
                                <div>
                                    <h3 className="text-2xl font-semibold mb-4">
                                        Work &amp; Immigration
                                    </h3>
                                    <div className="grid grid-cols-2 gap-6 mb-6">
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Car Make
                                            </label>
                                            <input
                                                type="text"
                                                name="carMake"
                                                value={formData.carMake}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Car Model
                                            </label>
                                            <input
                                                type="text"
                                                name="carModel"
                                                value={formData.carModel}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Car Color
                                            </label>
                                            <input
                                                type="text"
                                                name="carColor"
                                                value={formData.carColor}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>

                                        <div>
                                            <label className="block mb-2 font-medium">
                                                SSN <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="ssn"
                                                placeholder="123-45-6789"
                                                value={formData.ssn}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                pattern="\d{3}-\d{2}-\d{4}"
                                                title="SSN must be in the format 123-45-6789"
                                                required
                                            />
                                            {ssnError && (
                                                <p className="text-red-600 text-sm mt-1">
                                                    {ssnError}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Date of Birth <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="date"
                                                name="dob"
                                                value={formData.dob}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Gender <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                name="gender"
                                                value={formData.gender}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                required
                                            >
                                                <option value="">--Select Gender--</option>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Are you a U.S. Citizen? <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                name="citizen"
                                                value={formData.citizen}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                required
                                            >
                                                <option value="">--Select--</option>
                                                <option value="Yes">Yes</option>
                                                <option value="No">No</option>
                                            </select>
                                        </div>
                                        {formData.citizen === "No" && (
                                            <>
                                                <div>
                                                    <label className="block mb-2 font-medium">
                                                        Visa Type <span className="text-red-500">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="visaType"
                                                        value={formData.visaType}
                                                        onChange={handleChange}
                                                        className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block mb-2 font-medium">
                                                        Visa Start Date
                                                    </label>
                                                    <input
                                                        type="date"
                                                        name="visaStartDate"
                                                        value={formData.visaStartDate}
                                                        onChange={handleChange}
                                                        className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block mb-2 font-medium">
                                                        Visa End Date
                                                    </label>
                                                    <input
                                                        type="date"
                                                        name="visaEndDate"
                                                        value={formData.visaEndDate}
                                                        onChange={handleChange}
                                                        className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                    />
                                                </div>
                                            </>
                                        )}

                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Driver License Number
                                            </label>
                                            <input
                                                type="text"
                                                name="driverLicenseNumber"
                                                value={formData.driverLicenseNumber}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Driver License Expiration
                                            </label>
                                            <input
                                                type="date"
                                                name="driverLicenseExpiration"
                                                value={formData.driverLicenseExpiration}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Driver License File
                                            </label>
                                            <input
                                                type="file"
                                                name="driverLicenseFile"
                                                onChange={handleChange}
                                                className="w-full p-2 border rounded"
                                            />
                                            {formData.driverLicenseFile && (
                                                <div className="mt-2">
                                                    {renderFilePreview(formData.driverLicenseFile)}
                                                </div>
                                            )}
                                            <p className="text-sm text-gray-500 mt-1">
                                                Supported formats: PDF, JPG, PNG, DOCX, etc.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex justify-between">
                                        <button
                                            type="button"
                                            onClick={handlePrevious}
                                            className="px-6 py-3 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                                        >
                                            Previous
                                        </button>
                                        <div className="space-x-4">
                                            <button
                                                type="button"
                                                onClick={handleSaveDraft}
                                                className="px-6 py-3 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                                            >
                                                Save Draft
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleNext}
                                                className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 4: References & Emergency Contact */}
                            {currentStep === 4 && (
                                <div>
                                    <h3 className="text-2xl font-semibold mb-4">
                                        References &amp; Emergency Contact
                                    </h3>
                                    <div className="grid grid-cols-1 gap-6 mb-6">
                                        {/* 参考人 */}
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Reference First Name
                                            </label>
                                            <input
                                                type="text"
                                                name="referenceFirstName"
                                                value={formData.referenceFirstName}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Reference Last Name
                                            </label>
                                            <input
                                                type="text"
                                                name="referenceLastName"
                                                value={formData.referenceLastName}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Reference Middle Name
                                            </label>
                                            <input
                                                type="text"
                                                name="referenceMiddleName"
                                                value={formData.referenceMiddleName}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Reference Phone
                                            </label>
                                            <input
                                                type="text"
                                                name="referencePhone"
                                                value={formData.referencePhone}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Reference Email
                                            </label>
                                            <input
                                                type="email"
                                                name="referenceEmail"
                                                value={formData.referenceEmail}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Reference Relationship
                                            </label>
                                            <input
                                                type="text"
                                                name="referenceRelationship"
                                                value={formData.referenceRelationship}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>

                                        {/* 紧急联系人 */}
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Emergency First Name
                                            </label>
                                            <input
                                                type="text"
                                                name="emergencyFirstName"
                                                value={formData.emergencyFirstName}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Emergency Last Name
                                            </label>
                                            <input
                                                type="text"
                                                name="emergencyLastName"
                                                value={formData.emergencyLastName}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Emergency Middle Name
                                            </label>
                                            <input
                                                type="text"
                                                name="emergencyMiddleName"
                                                value={formData.emergencyMiddleName}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Emergency Phone
                                            </label>
                                            <input
                                                type="text"
                                                name="emergencyPhone"
                                                value={formData.emergencyPhone}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Emergency Email
                                            </label>
                                            <input
                                                type="email"
                                                name="emergencyEmail"
                                                value={formData.emergencyEmail}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-2 font-medium">
                                                Emergency Relationship
                                            </label>
                                            <input
                                                type="text"
                                                name="emergencyRelationship"
                                                value={formData.emergencyRelationship}
                                                onChange={handleChange}
                                                className="w-full p-3 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-between">
                                        <button
                                            type="button"
                                            onClick={handlePrevious}
                                            className="px-6 py-3 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                                        >
                                            Previous
                                        </button>
                                        <div className="space-x-4">
                                            <button
                                                type="button"
                                                onClick={handleSaveDraft}
                                                className="px-6 py-3 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                                            >
                                                Save Draft
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleNext}
                                                className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 5: Additional Documents */}
                            {currentStep === 5 && (
                                <div>
                                    <h3 className="text-2xl font-semibold mb-4">
                                        Additional Documents
                                    </h3>
                                    <p className="mb-4 text-gray-600">
                                        If you have any additional documents you want to upload, you
                                        can add them here.
                                    </p>

                                    {additionalDocs.map((doc, index) => (
                                        <div
                                            key={index}
                                            className="mb-4 border p-4 rounded relative"
                                        >
                                            <label className="block mb-2 font-medium">
                                                File #{index + 1}
                                            </label>
                                            <input
                                                type="file"
                                                onChange={(e) =>
                                                    handleAdditionalDocFileChange(index, e)
                                                }
                                                className="w-full p-2 border rounded"
                                            />
                                            {doc.fileUrl && (
                                                <div className="mt-2">
                                                    {renderFilePreview(doc.fileUrl)}
                                                </div>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveAdditionalDoc(index)}
                                                className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={handleAddAdditionalDoc}
                                        className="mb-6 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded"
                                    >
                                        + Add Another Document
                                    </button>

                                    <div className="flex justify-between">
                                        <button
                                            type="button"
                                            onClick={handlePrevious}
                                            className="px-6 py-3 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                                        >
                                            Previous
                                        </button>
                                        <div className="space-x-4">
                                            <button
                                                type="button"
                                                onClick={handleSaveDraft}
                                                className="px-6 py-3 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                                            >
                                                Save Draft
                                            </button>
                                            <button
                                                type="submit"
                                                className="px-6 py-3 bg-green-700 text-white rounded hover:bg-green-800"
                                            >
                                                Submit Application
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OnboardingFormPage;
