import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const ProfilePage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const employeeId = user?.employeeId;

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
            `http://localhost:8081/employees/profile/${employeeId}`,
            { headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` } }
        );
        const fetchDocs = axios.get(
            `http://localhost:8082/documents/employee/${employeeId}`,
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

    // ------------------- Input Change Handler -------------------
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setProfile((prev) => ({ ...prev, [name]: value }));
    };

    // ------------------- Toggle Edit State -------------------
    const toggleEdit = (section) => {
        if (editState[section]) {
            // currently editing -> user clicked "Cancel"
            if (window.confirm("Discard all changes?")) {
                // revert from originalProfile
                setProfile(JSON.parse(JSON.stringify(originalProfile)));
                setEditState((prev) => ({ ...prev, [section]: false }));
            }
        } else {
            // start editing
            setEditState((prev) => ({ ...prev, [section]: true }));
        }
    };

    // ------------------- Save => PUT /profile/update -------------------
    const handleSave = async (section) => {
        try {
            const res = await axios.put(
                `http://localhost:8081/employees/profile/update/${employeeId}`,
                profile,
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                    },
                }
            );
            setProfile(res.data);
            setOriginalProfile(JSON.parse(JSON.stringify(res.data)));
            setEditState((prev) => ({ ...prev, [section]: false }));
        } catch (err) {
            console.error("Error saving profile", err);
            setError("Failed to update profile");
        }
    };

    // ------------------- Upload Profile Photo -------------------
    const handlePhotoChange = async (e) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];
        try {
            const formData = new FormData();
            formData.append("file", file);

            const res = await axios.post(
                `http://localhost:8081/employees/profile/${employeeId}/upload-photo`,
                formData,
                { headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` } }
            );
            if (res.status === 200) {
                // re-fetch
                const refreshed = await axios.get(
                    `http://localhost:8081/employees/profile/${employeeId}`,
                    { headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` } }
                );
                setProfile(refreshed.data);
                setOriginalProfile(JSON.parse(JSON.stringify(refreshed.data)));
            }
        } catch (err) {
            console.error("Error uploading photo", err);
            setError("Failed to upload profile photo");
        }
    };

    // ------------------- Download a final doc => GET /employees/{employeeId}/presign?key=... -------------------
    const handleDownloadDoc = async (doc) => {
        try {
            const url = `http://localhost:8081/employees/${employeeId}/presign?key=${encodeURIComponent(doc.path)}`;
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
                <div>
                    {editState.name ? (
                        <>
                            <button
                                onClick={() => handleSave("name")}
                                className="mr-2 text-green-600"
                            >
                                Save
                            </button>
                            <button
                                onClick={() => toggleEdit("name")}
                                className="text-red-600"
                            >
                                Cancel
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => toggleEdit("name")}
                            className="text-blue-600"
                        >
                            Edit
                        </button>
                    )}
                </div>
            </div>

            {/* Profile Picture */}
            <div className="flex justify-center mb-4">
                <div className="relative">
                    <img
                        src={profile.profilePictureUrl || "/images/avatar_placeholder.png"}
                        alt="Profile"
                        className="w-32 h-32 object-cover rounded-full border"
                    />
                    <label
                        htmlFor="photoUpload"
                        className="absolute bottom-0 right-0 bg-gray-800 text-white text-sm p-1 rounded cursor-pointer"
                    >
                        Change
                    </label>
                    <input
                        id="photoUpload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePhotoChange}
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
                        value={profile.firstName || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Last Name</label>
                    <input
                        type="text"
                        name="lastName"
                        value={profile.lastName || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Middle Name</label>
                    <input
                        type="text"
                        name="middleName"
                        value={profile.middleName || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Preferred Name</label>
                    <input
                        type="text"
                        name="preferredName"
                        value={profile.preferredName || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div className="col-span-2">
                    <label className="block text-sm font-medium">Email</label>
                    <input
                        type="email"
                        name="email"
                        value={profile.email || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div className="col-span-2">
                    <label className="block text-sm font-medium">SSN</label>
                    <input
                        type="text"
                        name="ssn"
                        value={profile.ssn || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Date of Birth</label>
                    <input
                        type="date"
                        name="dob"
                        value={profile.dob || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Gender</label>
                    <input
                        type="text"
                        name="gender"
                        value={profile.gender || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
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
                <div>
                    {editState.address ? (
                        <>
                            <button
                                onClick={() => handleSave("address")}
                                className="mr-2 text-green-600"
                            >
                                Save
                            </button>
                            <button
                                onClick={() => toggleEdit("address")}
                                className="text-red-600"
                            >
                                Cancel
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => toggleEdit("address")}
                            className="text-blue-600"
                        >
                            Edit
                        </button>
                    )}
                </div>
            </div>

            {profile.addresses && profile.addresses.length >= 5 ? (
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium">Apt/Building #</label>
                        <input
                            type="text"
                            value={profile.addresses[0]}
                            onChange={(e) => {
                                const updated = [...profile.addresses];
                                updated[0] = e.target.value;
                                setProfile((prev) => ({ ...prev, addresses: updated }));
                            }}
                            disabled={!editState.address}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Street</label>
                        <input
                            type="text"
                            value={profile.addresses[1]}
                            onChange={(e) => {
                                const updated = [...profile.addresses];
                                updated[1] = e.target.value;
                                setProfile((prev) => ({ ...prev, addresses: updated }));
                            }}
                            disabled={!editState.address}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">City</label>
                        <input
                            type="text"
                            value={profile.addresses[2]}
                            onChange={(e) => {
                                const updated = [...profile.addresses];
                                updated[2] = e.target.value;
                                setProfile((prev) => ({ ...prev, addresses: updated }));
                            }}
                            disabled={!editState.address}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">State</label>
                        <input
                            type="text"
                            value={profile.addresses[3]}
                            onChange={(e) => {
                                const updated = [...profile.addresses];
                                updated[3] = e.target.value;
                                setProfile((prev) => ({ ...prev, addresses: updated }));
                            }}
                            disabled={!editState.address}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-medium">ZIP Code</label>
                        <input
                            type="text"
                            value={profile.addresses[4]}
                            onChange={(e) => {
                                const updated = [...profile.addresses];
                                updated[4] = e.target.value;
                                setProfile((prev) => ({ ...prev, addresses: updated }));
                            }}
                            disabled={!editState.address}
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
                <div>
                    {editState.contact ? (
                        <>
                            <button
                                onClick={() => handleSave("contact")}
                                className="mr-2 text-green-600"
                            >
                                Save
                            </button>
                            <button
                                onClick={() => toggleEdit("contact")}
                                className="text-red-600"
                            >
                                Cancel
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => toggleEdit("contact")}
                            className="text-blue-600"
                        >
                            Edit
                        </button>
                    )}
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium">Cell Phone</label>
                    <input
                        type="text"
                        name="cellPhone"
                        value={profile.cellPhone || ""}
                        onChange={handleInputChange}
                        disabled={!editState.contact}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Work Phone</label>
                    <input
                        type="text"
                        name="alternatePhone"
                        value={profile.alternatePhone || ""}
                        onChange={handleInputChange}
                        disabled={!editState.contact}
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
                <div>
                    {editState.employment ? (
                        <>
                            <button
                                onClick={() => handleSave("employment")}
                                className="mr-2 text-green-600"
                            >
                                Save
                            </button>
                            <button
                                onClick={() => toggleEdit("employment")}
                                className="text-red-600"
                            >
                                Cancel
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => toggleEdit("employment")}
                            className="text-blue-600"
                        >
                            Edit
                        </button>
                    )}
                </div>
            </div>

            {/* Row 1: the "visaStatuses" array fields */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium">Visa Type</label>
                    <input
                        type="text"
                        value={profile.visaStatuses?.[0] || ""}
                        onChange={(e) => {
                            const updated = [...profile.visaStatuses];
                            updated[0] = e.target.value;
                            setProfile((prev) => ({ ...prev, visaStatuses: updated }));
                        }}
                        disabled={!editState.employment}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Active Flag</label>
                    <select
                        value={profile.visaStatuses?.[1] || ""}
                        onChange={(e) => {
                            const updated = [...profile.visaStatuses];
                            updated[1] = e.target.value;
                            setProfile((prev) => ({ ...prev, visaStatuses: updated }));
                        }}
                        disabled={!editState.employment}
                        className="w-full border p-2 rounded"
                    >
                        <option value="">--Select--</option>
                        <option value="true">True</option>
                        <option value="false">False</option>
                        <option value="1">1</option>
                        <option value="0">0</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium">Start Date</label>
                    <input
                        type="date"
                        value={profile.visaStatuses?.[2] || ""}
                        onChange={(e) => {
                            const updated = [...profile.visaStatuses];
                            updated[2] = e.target.value;
                            setProfile((prev) => ({ ...prev, visaStatuses: updated }));
                        }}
                        disabled={!editState.employment}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">End Date</label>
                    <input
                        type="date"
                        value={profile.visaStatuses?.[3] || ""}
                        onChange={(e) => {
                            const updated = [...profile.visaStatuses];
                            updated[3] = e.target.value;
                            setProfile((prev) => ({ ...prev, visaStatuses: updated }));
                        }}
                        disabled={!editState.employment}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div className="col-span-2">
                    <label className="block text-sm font-medium">Last Modification Date</label>
                    <input
                        type="datetime-local"
                        value={profile.visaStatuses?.[4] || ""}
                        onChange={(e) => {
                            const updated = [...profile.visaStatuses];
                            updated[4] = e.target.value;
                            setProfile((prev) => ({ ...prev, visaStatuses: updated }));
                        }}
                        disabled={!editState.employment}
                        className="w-full border p-2 rounded"
                    />
                </div>
            </div>

            <hr className="my-4" />

            <div className="grid grid-cols-2 gap-4">

                {/*<div>*/}
                {/*    <label className="block text-sm font-medium">Employment Start Date</label>*/}
                {/*    <input*/}
                {/*        type="date"*/}
                {/*        name="startDate"*/}
                {/*        value={profile.startDate || ""}*/}
                {/*        onChange={handleInputChange}*/}
                {/*        disabled={!editState.employment}*/}
                {/*        className="w-full border p-2 rounded"*/}
                {/*    />*/}
                {/*</div>*/}
                {/*<div>*/}
                {/*    <label className="block text-sm font-medium">Employment End Date</label>*/}
                {/*    <input*/}
                {/*        type="date"*/}
                {/*        name="endDate"*/}
                {/*        value={profile.endDate || ""}*/}
                {/*        onChange={handleInputChange}*/}
                {/*        disabled={!editState.employment}*/}
                {/*        className="w-full border p-2 rounded"*/}
                {/*    />*/}
                {/*</div>*/}
                <div className="col-span-2">
                    <label className="block text-sm font-medium">House ID</label>
                    <input
                        type="text"
                        name="houseId"
                        value={profile.houseId || ""}
                        onChange={handleInputChange}
                        disabled={!editState.employment}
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
                <div>
                    {editState.emergency ? (
                        <>
                            <button
                                onClick={() => handleSave("emergency")}
                                className="mr-2 text-green-600"
                            >
                                Save
                            </button>
                            <button
                                onClick={() => toggleEdit("emergency")}
                                className="text-red-600"
                            >
                                Cancel
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => toggleEdit("emergency")}
                            className="text-blue-600"
                        >
                            Edit
                        </button>
                    )}
                </div>
            </div>
            {profile.contacts && profile.contacts.length >= 5 ? (
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium">First Name</label>
                        <input
                            type="text"
                            value={profile.contacts[0]}
                            onChange={(e) => {
                                const updated = [...profile.contacts];
                                updated[0] = e.target.value;
                                setProfile((prev) => ({ ...prev, contacts: updated }));
                            }}
                            disabled={!editState.emergency}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Last Name</label>
                        <input
                            type="text"
                            value={profile.contacts[1]}
                            onChange={(e) => {
                                const updated = [...profile.contacts];
                                updated[1] = e.target.value;
                                setProfile((prev) => ({ ...prev, contacts: updated }));
                            }}
                            disabled={!editState.emergency}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Phone</label>
                        <input
                            type="text"
                            value={profile.contacts[2]}
                            onChange={(e) => {
                                const updated = [...profile.contacts];
                                updated[2] = e.target.value;
                                setProfile((prev) => ({ ...prev, contacts: updated }));
                            }}
                            disabled={!editState.emergency}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Email</label>
                        <input
                            type="email"
                            value={profile.contacts[3]}
                            onChange={(e) => {
                                const updated = [...profile.contacts];
                                updated[3] = e.target.value;
                                setProfile((prev) => ({ ...prev, contacts: updated }));
                            }}
                            disabled={!editState.emergency}
                            className="w-full border p-2 rounded"
                        />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-medium">Relationship</label>
                        <input
                            type="text"
                            value={profile.contacts[4]}
                            onChange={(e) => {
                                const updated = [...profile.contacts];
                                updated[4] = e.target.value;
                                setProfile((prev) => ({ ...prev, contacts: updated }));
                            }}
                            disabled={!editState.emergency}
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

                {/* Footer navigation */}
                <div className="flex justify-end mt-6">
                    <button
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        onClick={() => navigate("/home")}
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;