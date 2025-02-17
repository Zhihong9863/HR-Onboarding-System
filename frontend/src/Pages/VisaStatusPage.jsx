import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext"; // Import useAuth

const VisaStatusPage = () => {
    const { user } = useAuth(); // Retrieve authenticated user
    const [visaDocuments, setVisaDocuments] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(true);

    const userId = user?.employeeId; // Dynamically retrieve employeeId

    const visaSteps = [
        { type: "OPT Receipt", message: "Please upload a copy of your OPT EAD" },
        { type: "OPT EAD", message: "Please download and fill out the I-983 form" },
        { type: "I-983", message: "Please send the I-983 along with all necessary documents to your school and upload the new I-20" },
        { type: "I-20", message: "Please upload your OPT STEM Receipt" },
        { type: "OPT STEM Receipt", message: "Please upload your OPT STEM EAD" },
        { type: "OPT STEM EAD", message: "All documents have been approved" },
    ];

    useEffect(() => {
        if (userId) {
        fetchVisaDocuments();
        }
    }, [userId]);// Run when userId is available

    const fetchVisaDocuments = async () => {
        if (!userId) {
            console.error("Error: userId is undefined or null.");
            return;
        }
        try {
            const response = await axios.get(`http://localhost:8081/employees/visa-status/${userId}`);
            if (response.status === 200) {
                setVisaDocuments(response.data);
            } else {
                console.warn("No visa documents found, returning empty list.");
                setVisaDocuments([]);
            }

        } catch (error) {
            console.error("Error fetching visa documents:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (event) => {
        setSelectedFile(event.target.files[0]);
    };

    const handleUpload = async (documentType) => {
        if (!selectedFile) {
            alert("Please select a file first.");
            return;
        }

        if (!userId) {
            alert("User ID is missing. Please log in again.");
            return;
        }

        const formData = new FormData();
        formData.append("file", selectedFile);

        try {
            console.log(`Uploading ${documentType} for user ${userId}...`);

            const response = await axios.post(
                `http://localhost:8081/employees/visa-status/upload/${userId}/${documentType}`,
                formData,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                }
            );

            if (response.data && response.data.fileUrl) {
                console.log("Uploaded File URL:", response.data.fileUrl);
                alert("File uploaded successfully!");
                // 🟢 Store the correct file name in the frontend state

                setSelectedFile(null);
                fetchVisaDocuments(); // Refresh document list
            } else {
                console.error("Upload succeeded but no file URL returned:", response.data);
                alert("Upload successful, but no file URL returned.");
            }
        } catch (error) {
            console.error("Error uploading file:", error);
            alert("Error uploading file. Please try again.");
        }
    };


    const handleDownload = async (documentType) => {
        try {
            if (!visaDocuments || visaDocuments.length === 0) {
                alert("No visa documents available for download.");
                return;
            }

            // Find the correct document
            const document = visaDocuments.find(doc => doc.documentType === documentType);
            if (!document) {
                alert(`No document found for ${documentType}`);
                return;
            }

            const fileUrl = document.fileUrl; // Get full S3 URL from MongoDB
            if (!fileUrl) {
                alert("File URL not found.");
                return;
            }

            // Extract the correct file path from the S3 URL (everything after .com/)
            const filePath = fileUrl.split(".com/")[1];
            console.log("Requesting download for:", filePath);

            // Request the pre-signed URL from the backend
            const response = await axios.get(
                `http://localhost:8081/employees/visa-status/download/${userId}?filePath=${encodeURIComponent(filePath)}`
            );

            console.log("Backend response:", response); // Debugging line

            const downloadUrl = response.data; // Pre-signed S3 URL

            if (downloadUrl) {
                // ✅ Directly open the file in a new tab
                window.open(downloadUrl, "_blank");

                // ✅ Optionally, create a temporary download link (for browsers that block auto-opening)
                const link = document.createElement("a");
                link.href = downloadUrl;
                link.setAttribute("download", fileUrl.split("/").pop()); // Extract filename
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } else {
                alert("Failed to retrieve download URL from backend.");
                console.error("Response received:", response);
            }
        } catch (error) {
            console.error("Error downloading file:", error);
            // alert(`Error downloading file: ${error.response ? error.response.data : error.message}`);
        }
    };





    const getDocumentStatus = (type) => {
        const document = visaDocuments.find((doc) => doc.documentType === type);
        return document ? document.status : "not_uploaded";
    };

    const getHRFeedback = (type) => {
        const document = visaDocuments.find((doc) => doc.documentType === type);
        return document?.hrFeedback || "";
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-3xl p-6 bg-white rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-center mb-4">Visa Status Management</h2>

                {loading ? <p className="text-center">Loading...</p> : (
                    visaSteps.map((step, index) => {
                        const status = getDocumentStatus(step.type);
                        const isPreviousApproved = index === 0 || getDocumentStatus(visaSteps[index - 1].type) === "approved";
                        const canUpload = isPreviousApproved && status === "not_uploaded";
                        const canDownload = status !== "not_uploaded";
                        const feedback = getHRFeedback(step.type);

                        return (
                            <div key={index} className={`p-4 border ${status === "approved" ? "border-green-500" : status === "pending" ? "border-yellow-500" : "border-gray-400"} rounded-lg my-4`}>
                                <h3 className="text-lg font-semibold">{step.type}</h3>

                                {status === "pending" && <p className="text-yellow-600">Waiting for HR to approve your {step.type}.</p>}
                                {status === "approved" && <p className="text-green-600">{step.message}</p>}
                                {status === "rejected" && (
                                    <div>
                                        <p className="text-red-600">Rejected by HR: {feedback}</p>
                                    </div>
                                )}

                                {canDownload && (
                                    <button onClick={() => handleDownload(step.type)} className="px-3 py-1 text-white bg-blue-500 rounded hover:bg-blue-600 mt-2">
                                        Download
                                    </button>
                                )}

                                {canUpload && (
                                    <div className="mt-2">
                                        <input type="file" onChange={handleFileChange} className="mb-2" />
                                        <button onClick={() => handleUpload(step.type)} className="px-3 py-1 text-white bg-green-500 rounded hover:bg-green-600">
                                            Upload
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default VisaStatusPage;
