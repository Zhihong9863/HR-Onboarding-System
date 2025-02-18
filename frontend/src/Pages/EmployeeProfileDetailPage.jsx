import React, { useState, useEffect } from "react";
import axios from "axios";
import {useParams} from "react-router-dom";

const EmployeeProfileDetailPage = () => {
    const { id } = useParams();

    const employeeId =id;

    // Original data (for discarding changes)
    const [originalProfile, setOriginalProfile] = useState(null);

    // Current data being edited
    const [profile, setProfile] = useState(null);

    // Final documents (from application-service)
    const [finalDocs, setFinalDocs] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Track edit states
    const [editState, setEditState] = useState({
        name: false,
        address: false,
        contact: false,
        employment: false,
        emergency: false,
    });

    // ------------------- Fetch Profile & Final Docs -------------------
    useEffect(() => {
        if (!employeeId) {
            setLoading(false);
            return;
        }
        const fetchProfile = axios.get(
            `http://localhost:8080/employees/profile/${employeeId}`,
            { headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` } }
        );
        const fetchDocs = axios.get(
            `http://localhost:8080/documents/employee/${employeeId}`,
            { headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` } }
        );

        Promise.all([fetchProfile, fetchDocs])
            .then(([resProfile, resDocs]) => {
                const emp = resProfile.data;

                // ensure addresses has length >= 5
                if (!emp.addresses || emp.addresses.length < 5) {
                    emp.addresses = [
                        emp.addresses?.[0] || "",
                        emp.addresses?.[1] || "",
                        emp.addresses?.[2] || "",
                        emp.addresses?.[3] || "",
                        emp.addresses?.[4] || "",
                    ];
                }
                // ensure contacts has length >= 5
                if (!emp.contacts || emp.contacts.length < 5) {
                    emp.contacts = [
                        emp.contacts?.[0] || "",
                        emp.contacts?.[1] || "",
                        emp.contacts?.[2] || "",
                        emp.contacts?.[3] || "",
                        emp.contacts?.[4] || "",
                    ];
                }
                // ensure visaStatuses has length >= 5
                if (!emp.visaStatuses || emp.visaStatuses.length < 5) {
                    emp.visaStatuses = [
                        emp.visaStatuses?.[0] || "",
                        emp.visaStatuses?.[1] || "",
                        emp.visaStatuses?.[2] || "",
                        emp.visaStatuses?.[3] || "",
                        emp.visaStatuses?.[4] || "",
                    ];
                }

                setProfile(emp);
                setOriginalProfile(JSON.parse(JSON.stringify(emp))); // deep copy
                setFinalDocs(resDocs.data);
            })
            .catch((err) => {
                console.error("Error fetching data:", err);
                setError("Failed to fetch profile/documents");
            })
            .finally(() => setLoading(false));
    }, [employeeId]);


    // ------------------- Download a final doc => GET /employees/{employeeId}/presign?key=... -------------------
    const handleDownloadDoc = async (doc) => {
        try {
            const url = `http://localhost:8080/employees/${employeeId}/presign?key=${encodeURIComponent(doc.path)}`;
            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
            });
            if (!res.ok) throw new Error("Failed to get presigned url");
            const data = await res.json();
            window.open(data.presignedUrl, "_blank");
        } catch (err) {
            setError(err.message);
        }
    };

    // ------------------- Render Sections -------------------

    // Name & Profile Photo
    const renderNameSection = () => (
        <div className="border p-4 rounded-md mb-4">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold">Name</h3>
            </div>

            {/* Profile Picture */}
            <div className="flex justify-center mb-4">
                <div className="relative">
                    <img
                        src={profile.profilePictureUrl || "/images/avatar_placeholder.png"}
                        alt="Profile"
                        className="w-32 h-32 object-cover rounded-full border"
                    />
                </div>
            </div>

            {/* Name fields */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium">First Name</label>
                    <input
                        type="text"
                        name="firstName"
                        value={profile.firstName || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Last Name</label>
                    <input
                        type="text"
                        name="lastName"
                        value={profile.lastName || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Middle Name</label>
                    <input
                        type="text"
                        name="middleName"
                        value={profile.middleName || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Preferred Name</label>
                    <input
                        type="text"
                        name="preferredName"
                        value={profile.preferredName || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div className="col-span-2">
                    <label className="block text-sm font-medium">Email</label>
                    <input
                        type="email"
                        name="email"
                        value={profile.email || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div className="col-span-2">
                    <label className="block text-sm font-medium">SSN</label>
                    <input
                        type="text"
                        name="ssn"
                        value={profile.ssn || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Date of Birth</label>
                    <input
                        type="date"
                        name="dob"
                        value={profile.dob || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Gender</label>
                    <input
                        type="text"
                        name="gender"
                        value={profile.gender || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
            </div>
        </div>
    );

    // Address
    const renderAddressSection = () => (
        <div className="border p-4 rounded-md mb-4">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold">Address</h3>
            </div>

            {profile.addresses && profile.addresses.length >= 5 ? (
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium">Apt/Building #</label>
                        <input
                            type="text"
                            value={profile.addresses[0] || "N/A"}
                            disabled={true}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Street</label>
                        <input
                            type="text"
                            value={profile.addresses[1] || "N/A"}
                            disabled={true}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">City</label>
                        <input
                            type="text"
                            value={profile.addresses[2] || "N/A"}
                            disabled={true}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">State</label>
                        <input
                            type="text"
                            value={profile.addresses[3] || "N/A"}
                            disabled={true}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-medium">ZIP Code</label>
                        <input
                            type="text"
                            value={profile.addresses[4] || "N/A"}
                            disabled={true}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                </div>
            ) : (
                <p>No Address Information Available</p>
            )}
        </div>
    );

    // Contact info
    const renderContactSection = () => (
        <div className="border p-4 rounded-md mb-4">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold">Contact Info</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium">Cell Phone</label>
                    <input
                        type="text"
                        name="cellPhone"
                        value={profile.cellPhone || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Work Phone</label>
                    <input
                        type="text"
                        name="alternatePhone"
                        value={profile.alternatePhone || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
            </div>
        </div>
    );

    // Employment & Visa (split into two sub-grids for clarity)
    const renderEmploymentSection = () => (
        <div className="border p-4 rounded-md mb-4">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold">Employment &amp; Visa Status</h3>
            </div>

            {/* Row 1: the "visaStatuses" array fields */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium">Visa Type</label>
                    <input
                        type="text"
                        value={profile.visaStatuses?.[0] || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Start Date</label>
                    <input
                        type="date"
                        value={profile.visaStatuses?.[2] || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">End Date</label>
                    <input
                        type="date"
                        value={profile.visaStatuses?.[3] || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div className="col-span-2">
                    <label className="block text-sm font-medium">Last Modification Date</label>
                    <input
                        type="datetime-local"
                        value={profile.visaStatuses?.[4] || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
            </div>

            <hr className="my-4" />

            <div className="grid grid-cols-2 gap-4">

                <div>
                    <label className="block text-sm font-medium">Employment Start Date</label>
                    <input
                        type="date"
                        name="startDate"
                        value={profile.startDate || ""}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Employment End Date</label>
                    <input
                        type="date"
                        name="endDate"
                        value={profile.endDate || ""}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div className="col-span-2">
                    <label className="block text-sm font-medium">House ID</label>
                    <input
                        type="text"
                        name="houseId"
                        value={profile.houseId || "N/A"}
                        disabled={true}
                        className="w-full border p-2 rounded"
                    />
                </div>
            </div>
        </div>
    );

    // Emergency contact
    const renderEmergencySection = () => (
        <div className="border p-4 rounded-md mb-4">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold">Emergency Contact</h3>
            </div>
            {profile.contacts && profile.contacts.length >= 5 ? (
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium">First Name</label>
                        <input
                            type="text"
                            value={profile.contacts[0] || "N/A"}
                            disabled={true}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Last Name</label>
                        <input
                            type="text"
                            value={profile.contacts[1] || "N/A"}
                            disabled={true}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Phone</label>
                        <input
                            type="text"
                            value={profile.contacts[2] || "N/A"}
                            disabled={true}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Email</label>
                        <input
                            type="email"
                            value={profile.contacts[3] || "N/A"}
                            disabled={true}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-medium">Relationship</label>
                        <input
                            type="text"
                            value={profile.contacts[4] || "N/A"}
                            disabled={true}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                </div>
            ) : (
                <p>No Emergency Contact Information</p>
            )}
        </div>
    );

    // Final documents from finalDocs
    const renderDocumentsSection = () => (
        <div className="border p-4 rounded-md mb-4">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold">Personal Documents</h3>
            </div>
            {finalDocs.length > 0 ? (
                <ul className="space-y-2">
                    {finalDocs.map((doc) => (
                        <li key={doc.id} className="flex items-center justify-between">
                            <span className="font-medium">{doc.title || "Untitled Document"}</span>
                            <button
                                onClick={() => handleDownloadDoc(doc)}
                                className="text-blue-600 hover:underline"
                            >
                                Download
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No documents uploaded.</p>
            )}
        </div>
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100">
                <div className="loader ease-linear rounded-full border-4 border-gray-300 border-t-blue-500 h-12 w-12 animate-spin"></div>
            </div>
        );
    }

    if (!profile) {
        return <div className="text-center text-red-500">No Employee Data Found</div>;
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="w-full max-w-3xl p-6 bg-white rounded-lg shadow-lg">
                <h2 className="text-3xl font-bold text-center text-blue-700 mb-6">
                    Employee Profile
                </h2>
                {error && (
                    <p className="text-red-600 text-center mb-4">{error}</p>
                )}

                {/* Sections */}
                {renderNameSection()}
                {renderAddressSection()}
                {renderContactSection()}
                {renderEmploymentSection()}
                {renderEmergencySection()}
                {renderDocumentsSection()}

            </div>
        </div>
    );
};

export default EmployeeProfileDetailPage;
