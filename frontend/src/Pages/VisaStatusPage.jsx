import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const VisaStatusPage = () => {
    const { user } = useAuth();
    const userId = user?.employeeId;

    const [visaDocuments, setVisaDocuments] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedStepIndex, setSelectedStepIndex] = useState(0);
    const [ackChecked, setAckChecked] = useState(false);

    // Enhanced steps with more detailed text
    const visaSteps = [
        {
            type: "OPT Receipt",
            description: (
                <>
                    <p className="mb-2">
                        Your <strong>OPT Receipt</strong> is crucial evidence that you have applied for Optional Practical Training.
                        Upload a clear, legible copy so we can verify your application status.
                    </p>
                    <p className="mb-2">
                        Make sure your receipt shows your full name, receipt number, and other relevant details.
                        Any missing or unreadable information could delay your application.
                    </p>
                </>
            ),
            nextMessage: "Please upload a copy of your OPT EAD.",
        },
        {
            type: "OPT EAD",
            description: (
                <>
                    <p className="mb-2">
                        The <strong>OPT EAD</strong> (Employment Authorization Document) allows you to work in the U.S.
                        during your OPT period. Upload a copy that clearly shows your photo, name, and expiration date.
                    </p>
                    <p className="mb-2">
                        Double-check that the card is not expired and all information is accurate.
                        Keep the original card safe at all times.
                    </p>
                </>
            ),
            nextMessage: "Please download and fill out the I-983 form.",
        },
        {
            type: "I-983",
            description: (
                <>
                    <p className="mb-2">
                        The <strong>I-983</strong> form outlines your <em>STEM OPT training plan</em> with your employer.
                        It must be completed carefully to ensure compliance with USCIS regulations.
                    </p>
                    <p className="mb-2">
                        Provide accurate details about your job duties, learning objectives, and evaluation plan.
                        Once approved, your DSO will issue you a new I-20 reflecting the STEM extension.
                    </p>
                </>
            ),
            nextMessage:
                "Please send the I-983 along with all necessary documents to your school and upload the new I-20.",
        },
        {
            type: "I-20",
            description: (
                <>
                    <p className="mb-2">
                        The <strong>I-20</strong> is issued by your school and reflects your latest program dates.
                        After your I-983 is approved, your DSO will provide you with a new I-20 for the STEM OPT period.
                    </p>
                    <p className="mb-2">
                        Upload this document so our HR team can verify your updated program dates and confirm your legal status.
                    </p>
                </>
            ),
            nextMessage: "Please upload your OPT STEM Receipt.",
        },
        {
            type: "OPT STEM Receipt",
            description: (
                <>
                    <p className="mb-2">
                        The <strong>OPT STEM Receipt</strong> proves that you have submitted your STEM OPT extension application.
                        It typically includes a receipt number and filing date.
                    </p>
                    <p className="mb-2">
                        This receipt must be valid and correspond to your new I-20. If the details do not match,
                        your application might be delayed or rejected by USCIS.
                    </p>
                </>
            ),
            nextMessage: "Please upload your OPT STEM EAD.",
        },
        {
            type: "OPT STEM EAD",
            description: (
                <>
                    <p className="mb-2">
                        The <strong>OPT STEM EAD</strong> is your final Employment Authorization Document for the STEM extension.
                        This card allows you to continue working under STEM OPT regulations.
                    </p>
                    <p className="mb-2">
                        Once this is approved, you will have completed the entire OPT STEM process.
                        Keep this card in a safe place, as it proves your work authorization status.
                    </p>
                </>
            ),
            nextMessage: "All documents have been approved. Congratulations!",
        },
    ];

    // Fetch visa documents from the backend
    const fetchVisaDocuments = async () => {
        if (!userId) {
            console.error("User ID is missing");
            return;
        }
        try {
            const token = localStorage.getItem("jwt");
            const response = await axios.get(`http://localhost:8080/employees/visa-status/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.status === 200) {
                setVisaDocuments(response.data);
            } else {
                setVisaDocuments([]);
            }
        } catch (error) {
            console.error("Error fetching visa documents:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (userId) {
            fetchVisaDocuments();
        }
    }, [userId]);

    // Return the status for a given document type
    const getDocumentStatus = (type) => {
        const doc = visaDocuments.find((d) => d.documentType.toLowerCase() === type.toLowerCase());
        if (doc) return doc.status.toLowerCase(); // "pending", "approved", "rejected"
        return "not_uploaded";
    };

    // Return the fileUrl (if any) for a given document type
    const getDocumentUrl = (type) => {
        const doc = visaDocuments.find((d) => d.documentType.toLowerCase() === type.toLowerCase());
        return doc?.fileUrl || null;
    };

    // Return HR feedback if any
    const getHRFeedback = (type) => {
        const doc = visaDocuments.find((d) => d.documentType.toLowerCase() === type.toLowerCase());
        return doc ? doc.hrFeedback : "";
    };

    // Check if a step is locked (previous step not approved)
    const isStepLocked = (index) => {
        if (index === 0) return false; // first step never locked
        const prevStepType = visaSteps[index - 1].type;
        const prevStatus = getDocumentStatus(prevStepType);
        return prevStatus !== "approved";
    };

    // Decide if we can show the upload section: if doc is "not_uploaded" or "rejected"
    const canUpload = (status) => {
        return status === "not_uploaded" || status === "rejected";
    };

    const handleSelectStep = (index) => {
        if (isStepLocked(index)) {
            alert("Please complete the previous step first.");
            return;
        }
        setSelectedStepIndex(index);
        setAckChecked(false);
        setSelectedFile(null);
    };

    const handleFileChange = (e) => {
        setSelectedFile(e.target.files[0]);
    };

    // Upload the file for the currently selected step
    const handleUpload = async (documentType) => {
        if (!selectedFile) {
            alert("Please select a file first.");
            return;
        }
        if (!ackChecked) {
            alert("Please check the acknowledgement box first.");
            return;
        }
        if (!userId) {
            alert("User ID is missing.");
            return;
        }

        const formData = new FormData();
        formData.append("file", selectedFile);

        try {
            const token = localStorage.getItem("jwt");
            const response = await axios.post(
                `http://localhost:8080/employees/visa-status/upload/${userId}/${documentType}`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            if (response.data && response.data.fileUrl) {
                alert("File uploaded successfully!");
                setSelectedFile(null);
                setAckChecked(false);
                fetchVisaDocuments();
            } else {
                alert("Upload succeeded, but no file URL returned.");
            }
        } catch (error) {
            console.error("Error uploading file:", error);
            alert("Error uploading file. Please try again.");
        }
    };


    // Download the file for the currently selected step
    const handleDownload = async (documentType) => {
        const fileUrl = getDocumentUrl(documentType);
        if (!fileUrl) {
            alert("File not available for download.");
            return;
        }
        // 假设 fileUrl 格式为 "https://.../some/path", 提取实际路径部分
        const filePath = fileUrl.split(".com/")[1];
        if (!filePath) {
            alert("Invalid file path.");
            return;
        }
        try {
            const token = localStorage.getItem("jwt");
            const response = await axios.get(
                `http://localhost:8080/employees/visa-status/download/${userId}?filePath=${encodeURIComponent(filePath)}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            const downloadUrl = response.data.downloadUrl;
            if (downloadUrl) {
                window.open(downloadUrl, "_blank");
            } else {
                alert("Failed to retrieve download URL.");
            }
        } catch (error) {
            console.error("Error downloading file:", error);
            alert("Error downloading file.");
        }
    };


    // The currently selected step
    const currentStep = visaSteps[selectedStepIndex];
    const currentStatus = getDocumentStatus(currentStep.type);
    const currentFeedback = getHRFeedback(currentStep.type);
    const currentFileUrl = getDocumentUrl(currentStep.type);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top header */}
            <header className="bg-blue-600 text-white p-4 shadow-md">
                <h1 className="text-3xl font-bold text-center">Visa Status Management</h1>
            </header>

            <div className="flex">
                {/* Left sidebar: Steps list */}
                <aside className="w-1/4 bg-white p-4 border-r border-gray-200">
                    <h2 className="text-xl font-semibold mb-4">Steps</h2>
                    <ul className="relative">
                        {visaSteps.map((step, index) => {
                            const status = getDocumentStatus(step.type);
                            let bgColor = "bg-gray-100";
                            if (status === "approved") bgColor = "bg-green-100";
                            else if (status === "pending") bgColor = "bg-yellow-100";
                            else if (status === "rejected") bgColor = "bg-red-100";

                            const locked = isStepLocked(index);
                            const stepClasses = locked
                                ? "opacity-50 cursor-not-allowed"
                                : "cursor-pointer";

                            return (
                                <li key={index} className="relative mb-6">
                                    <div
                                        className={`${bgColor} ${stepClasses} p-3 rounded transition-all ${
                                            selectedStepIndex === index ? "border-2 border-blue-500" : ""
                                        }`}
                                        onClick={() => !locked && handleSelectStep(index)}
                                    >
                                        <div className="flex justify-between">
                                            <span className="font-medium">{step.type}</span>
                                            <span className="text-sm">
                        {status === "approved"
                            ? "✓"
                            : status === "pending"
                                ? "⌛"
                                : status === "rejected"
                                    ? "✗"
                                    : "-"}
                      </span>
                                        </div>
                                    </div>
                                    {/* Arrow icon to next step */}
                                    {index < visaSteps.length - 1 && (
                                        <div className="flex justify-center">
                                            <span className="text-gray-400 text-2xl -mt-2">↓</span>
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </aside>

                {/* Right panel: Selected step details and actions */}
                <main className="flex-1 p-6">
                    {loading ? (
                        <p className="text-center">Loading...</p>
                    ) : (
                        <div className="bg-white p-6 rounded shadow-md">
                            <h2 className="text-2xl font-bold mb-2">{currentStep.type}</h2>

                            {/* Step description (long text) */}
                            <div className="text-gray-700 text-base mb-4">{currentStep.description}</div>

                            {/* Status message */}
                            {currentStatus === "pending" && (
                                <p className="text-yellow-600 mb-4">
                                    Waiting for HR to approve your {currentStep.type}.
                                </p>
                            )}
                            {currentStatus === "approved" && (
                                <p className="text-green-600 mb-4">{currentStep.nextMessage}</p>
                            )}
                            {currentStatus === "rejected" && (
                                <p className="text-red-600 mb-4">
                                    Rejected by HR: {currentFeedback}
                                </p>
                            )}
                            {currentStatus === "not_uploaded" && (
                                <p className="text-gray-600 mb-4">
                                    Please upload your {currentStep.type}.
                                </p>
                            )}

                            {/* Show the file name if exists */}
                            {currentFileUrl && (
                                <div className="mb-4">
                                    <p className="text-sm text-gray-500">
                                        Uploaded file:{" "}
                                        <span className="underline">
                      {decodeURIComponent(currentFileUrl.split("/").pop())}
                    </span>
                                    </p>
                                </div>
                            )}

                            {/* Download button if doc is uploaded (pending/approved/rejected) */}
                            {currentStatus !== "not_uploaded" && (
                                <button
                                    onClick={() => handleDownload(currentStep.type)}
                                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 mr-4"
                                >
                                    Download Document
                                </button>
                            )}

                            {/* Upload section if doc is not_uploaded or rejected */}
                            {canUpload(currentStatus) && (
                                <div className="mt-4">
                                    {/* Acknowledgement checkbox */}
                                    <label className="flex items-start mb-3">
                                        <input
                                            type="checkbox"
                                            className="mt-1 mr-2"
                                            checked={ackChecked}
                                            onChange={(e) => setAckChecked(e.target.checked)}
                                        />
                                        <span className="text-sm text-gray-700">
                      I have carefully read the above instructions and confirm that the uploaded file meets all requirements.
                    </span>
                                    </label>

                                    <div className="flex items-center space-x-4">
                                        <input
                                            type="file"
                                            onChange={handleFileChange}
                                            className="border p-1 rounded"
                                        />
                                        <button
                                            onClick={() => handleUpload(currentStep.type)}
                                            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                                        >
                                            {currentStatus === "rejected" ? "Re-upload Document" : "Upload Document"}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default VisaStatusPage;
