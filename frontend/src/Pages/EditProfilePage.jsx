import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

const EditProfilePage = () => {
    const [employee, setEmployee] = useState(null);
    const [updatedEmployee, setUpdatedEmployee] = useState({});
    const [selectedFile, setSelectedFile] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();

    // 其他 label 定义...
    const addressLabels = ["Building/Apt #", "Street Name", "City", "State", "Zip"];
    const contactLabels = ["First Name", "Last Name", "Cell Phone", "Alternate Phone", "Email", "Relationship", "Type"];
    const visaStatusLabels = ["Visa Type", "Active Flag", "Start Date", "End Date", "Last Modification Date"];
    const personalDocumentLabels = ["Path", "Title", "Comment", "Create Date"];

    useEffect(() => {
        const token = localStorage.getItem("jwt");
        axios.get("http://localhost:8080/employees/profile/2", {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(response => {
                setEmployee(response.data);
                setUpdatedEmployee(response.data);
            })
            .catch(error => console.error("Error fetching profile", error));
    }, []);

    const handleChange = (e) => {
        setUpdatedEmployee({ ...updatedEmployee, [e.target.name]: e.target.value });
    };

    const handleListChange = (index, listName, value) => {
        const updatedList = [...updatedEmployee[listName]];
        updatedList[index] = value;
        setUpdatedEmployee({ ...updatedEmployee, [listName]: updatedList });
    };

    const handleSave = async () => {
        try {
            const token = localStorage.getItem("jwt");
            await axios.put(
                `http://localhost:8080/employees/profile/update/2`,
                updatedEmployee,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            alert("Profile updated successfully!");

            const updatedProfile = await axios.get("http://localhost:8080/employees/profile/2", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setEmployee(updatedProfile.data);
            setUpdatedEmployee(updatedProfile.data);

            navigate("/profile");
        } catch (error) {
            console.error("Error updating profile:", error);
        }
    };

    const handleCancel = () => {
        setShowModal(true);
    };

    const confirmCancel = () => {
        setShowModal(false);
        navigate("/profile");
    };

    const handleFileUpload = async () => {
        if (!selectedFile) {
            alert("Please select a file first.");
            return;
        }
        const formData = new FormData();
        formData.append("file", selectedFile);
        try {
            const token = localStorage.getItem("jwt");
            const response = await axios.post(
                `http://localhost:8080/employees/upload/2`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            alert("File uploaded successfully!");

            // Fetch updated employee data with token
            const updatedProfile = await axios.get("http://localhost:8080/employees/profile/2", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setEmployee(updatedProfile.data);
            setUpdatedEmployee(updatedProfile.data);
            setSelectedFile(null);
        } catch (error) {
            console.error("Error uploading file:", error);
        }
    };

    const handleDownload = async (filePath, event) => {
        if (event) event.preventDefault();
        console.log("handleDownload function triggered!");
        try {
            filePath = filePath.split("/").pop();
            console.log(filePath);
            const token = localStorage.getItem("jwt");
            const response = await axios.get(
                `http://localhost:8080/employees/download/2?filePath=${encodeURIComponent(filePath)}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (response.data.downloadUrl) {
                const downloadUrl = response.data.downloadUrl;
                console.log("Download URL:", downloadUrl);
                const link = document.createElement("a");
                link.href = downloadUrl;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.setAttribute("download", filePath);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } else {
                alert("Failed to get download URL.");
            }
        } catch (error) {
            console.error("Error downloading file:", error);
            alert("Error downloading file.");
        }
    };


    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-2xl p-6 bg-white rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-center mb-4">Edit Profile</h2>

                {employee ? (
                    <form className="space-y-6">
                        {/* Personal Info */}
                        <h3 className="text-lg font-semibold">Personal Info</h3>
                        <div className="grid grid-cols-2 gap-4">
                            {["firstName", "lastName", "preferredName", "email", "cellPhone", "alternatePhone", "dob", "gender"].map((field, index) => (
                                <div key={index} className="flex flex-col">
                                    <label className="text-gray-700 font-medium">{field.replace(/([A-Z])/g, ' $1').trim()}</label>
                                    <input
                                        type="text"
                                        name={field}
                                        value={updatedEmployee[field] || ''}
                                        onChange={handleChange}
                                        className="w-full p-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            ))}
                        </div>

                        {/* Address */}
                        <h3 className="text-lg font-semibold">Address</h3>
                        {updatedEmployee.addresses && updatedEmployee.addresses.slice(1).map((item, index) => (
                            <div key={index+1} className="flex flex-col">
                                <label className="text-gray-700 font-medium">{addressLabels[index]}</label>
                                <input type="text" value={item || ''} onChange={(e) => handleListChange(index+1, "addresses", e.target.value)} className="w-full p-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                            </div>
                        ))}

                        {/* Emergency Contact */}
                        <h3 className="text-lg font-semibold">Emergency Contact</h3>
                        {updatedEmployee.contacts && updatedEmployee.contacts.slice(1).map((item, index) => (
                            <div key={index+1} className="flex flex-col">
                                <label className="text-gray-700 font-medium">{contactLabels[index]}</label>
                                <input type="text" value={item || ''} onChange={(e) => handleListChange(index+1, "contacts", e.target.value)} className="w-full p-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                            </div>
                        ))}

                        {/* Visa Status */}
                        <h3 className="text-lg font-semibold">Visa Status</h3>
                        {updatedEmployee.visaStatuses && updatedEmployee.visaStatuses.slice(1).map((item, index) => (
                            <div key={index+1} className="flex flex-col">
                                <label className="text-gray-700 font-medium">{visaStatusLabels[index]}</label>
                                <input type="text" value={item || ''} onChange={(e) => handleListChange(index+1, "visaStatuses", e.target.value)} className="w-full p-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                            </div>
                        ))}

                        {/* File Upload & Download */}
                        <h3 className="text-lg font-semibold">Upload Personal Documents</h3>
                        <input type="file" onChange={(e) => setSelectedFile(e.target.files[0])} className="mb-4"/>
                        <button type="button" className="px-4 py-2 text-white bg-blue-500 rounded hover:bg-blue-600" onClick={handleFileUpload}>
                            Upload File
                        </button>

                        <h3 className="text-lg font-semibold mt-4">Download Personal Documents</h3>
                        {updatedEmployee.personalDocuments &&
                         updatedEmployee.personalDocuments.map((doc, index) => (
                             <div key={index} className="flex items-center justify-between bg-gray-200 p-2 rounded-md my-2">
                                 <span>{doc.split('/').pop()}</span> {/* Show only file name */}
                                 <button onClick={(event) =>{
                                     console.log("Download button clicked!");
                                     handleDownload(doc.split('/').pop(), event)} }


                                         className="px-2 py-1 text-white bg-green-500 rounded hover:bg-green-600">
                                     Download
                                 </button>
                             </div>
                         ))
                        }

                        {/* Buttons */}
                        <div className="flex justify-between mt-4">
                            <button type="button" className="px-4 py-2 text-white bg-green-500 rounded hover:bg-green-600" onClick={handleSave}>Save</button>
                            <button type="button" className="px-4 py-2 text-white bg-red-500 rounded hover:bg-red-600" onClick={handleCancel}>Cancel</button>
                        </div>
                    </form>
                ) : <p className="text-center">Loading...</p>}
                {/* Confirmation Modal */}
                {showModal && (
                    <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50">
                        <div className="bg-white p-6 rounded shadow-lg">
                            <h3 className="text-lg font-bold">Discard Changes?</h3>
                            <p className="mt-2">Are you sure you want to discard all changes?</p>
                            <div className="flex justify-end mt-4">
                                <button className="px-4 py-2 mr-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300" onClick={() => setShowModal(false)}>No</button>
                                <button className="px-4 py-2 text-white bg-red-500 rounded hover:bg-red-600" onClick={confirmCancel}>Yes, Discard</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EditProfilePage;
