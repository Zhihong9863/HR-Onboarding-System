import React, { useState, useEffect } from "react";

const OnboardingDocumentation = () => {
    const [documents, setDocuments] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const response = await fetch("http://localhost:8082/documents");
            const data = await response.json();
            setDocuments(data);
        } catch (error) {
            console.error("Error fetching documents:", error);
        }
    };

    const handleFileChange = (e) => {
        setSelectedFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            alert("Please select a file to upload.");
            return;
        }
        const formData = new FormData();
        formData.append("file", selectedFile);
        try {
            const response = await fetch("http://localhost:8082/documents", {
                method: "POST",
                body: formData,
            });
            if (!response.ok) {
                throw new Error("File upload failed");
            }
            alert("File uploaded successfully");
            fetchDocuments();
        } catch (error) {
            alert("Error: " + error.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <h2 className="text-3xl font-bold mb-6">Onboarding Documents</h2>
            <div className="mb-4">
                <h3 className="text-xl font-semibold mb-2">Upload Document</h3>
                <input type="file" onChange={handleFileChange} className="mb-2" />
                <button
                    onClick={handleUpload}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                    Upload
                </button>
            </div>
            <div>
                <h3 className="text-xl font-semibold mb-4">Document List</h3>
                <ul>
                    {documents.map((doc) => (
                        <li key={doc.id} className="mb-2 flex items-center">
                            <span className="mr-4">{doc.title}</span>
                            <a
                                href={doc.path}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-500 underline"
                            >
                                Download / Preview
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default OnboardingDocumentation;
