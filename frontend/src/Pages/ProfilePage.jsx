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

    // ▼ New: Work Authorization docs (from employee-service's visa-status)
    const [workAuthDocs, setWorkAuthDocs] = useState([]);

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

    // ------------------- 1) Fetch Profile & Final Docs -------------------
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

    // ------------------- 2) Fetch Work Authorization Docs -------------------
    useEffect(() => {
        if (!employeeId) return;
        axios
            .get(`http://localhost:8080/employees/visa-status/${employeeId}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` },
            })
            .then((res) => {
                // This returns an array of VisaDocument:
                // [
                //   {
                //     "userId": "xxx",
                //     "documentType": "I-983",
                //     "fileUrl": "https://.../visa-documents/xxx/I-983/filename.pdf",
                //     "status": "REJECTED",
                //     "hrFeedback": "...",
                //     "uploadDate": "...",
                //   },
                //   ...
                // ]
                setWorkAuthDocs(res.data);
            })
            .catch((err) => {
                console.error("Error fetching work auth docs:", err);
            });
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
                `http://localhost:8080/employees/profile/update/${employeeId}`,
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
                `http://localhost:8080/employees/profile/${employeeId}/upload-photo`,
                formData,
                { headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` } }
            );
            if (res.status === 200) {
                // re-fetch
                const refreshed = await axios.get(
                    `http://localhost:8080/employees/profile/${employeeId}`,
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

    // ------------------- Download Work Auth doc => same logic, but from fileUrl -------------------
    const handleDownloadWorkAuth = async (doc) => {
        if (!doc.fileUrl) return;
        // doc.fileUrl like: "https://hr-onboarding-files.s3.us-east-2.amazonaws.com/visa-documents/xxx/I-983/filename.pdf"
        const filePath = doc.fileUrl.split(".com/")[1];
        if (!filePath) return;
        try {
            const response = await axios.get(
                `http://localhost:8080/employees/visa-status/download/${employeeId}?filePath=${encodeURIComponent(filePath)}`,
                { headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` } }
            );
            const downloadUrl = response.data.downloadUrl;
            if (downloadUrl) {
                window.open(downloadUrl, "_blank");
            }
        } catch (err) {
            console.error("Error downloading work auth doc:", err);
        }
    };

    // ------------------- Render Sections -------------------

    // Modern Card container style for sections
    const SectionCard = ({ title, children, actionButtons }) => (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
                {actionButtons && <div>{actionButtons}</div>}
            </div>
            <div>{children}</div>
        </div>
    );

    // Name & Profile Photo
    const renderNameSection = () => (
        <SectionCard
            title="Name"
            actionButtons={
                editState.name ? (
                    <>
                        <button
                            onClick={() => handleSave("name")}
                            className="mr-3 text-green-600 hover:text-green-800 transition-colors"
                        >
                            Save
                        </button>
                        <button
                            onClick={() => toggleEdit("name")}
                            className="text-red-600 hover:text-red-800 transition-colors"
                        >
                            Cancel
                        </button>
                    </>
                ) : (
                    <button
                        onClick={() => toggleEdit("name")}
                        className="text-blue-600 hover:text-blue-800 transition-colors"
                    >
                        Edit
                    </button>
                )
            }
        >
            {/* Profile Picture */}
            <div className="flex justify-center mb-6">
                <div className="relative">
                    <img
                        src={profile.profilePictureUrl || "/images/avatar_placeholder.png"}
                        alt="Profile"
                        className="w-32 h-32 object-cover rounded-full border border-gray-200"
                    />
                    <label
                        htmlFor="photoUpload"
                        className="absolute bottom-0 right-0 bg-gray-700 text-white text-xs py-1 px-2 rounded cursor-pointer hover:bg-gray-600 transition-colors"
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">First Name</label>
                    <input
                        type="text"
                        name="firstName"
                        value={profile.firstName || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Last Name</label>
                    <input
                        type="text"
                        name="lastName"
                        value={profile.lastName || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Middle Name</label>
                    <input
                        type="text"
                        name="middleName"
                        value={profile.middleName || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Preferred Name</label>
                    <input
                        type="text"
                        name="preferredName"
                        value={profile.preferredName || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input
                        type="email"
                        name="email"
                        value={profile.email || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">SSN</label>
                    <input
                        type="text"
                        name="ssn"
                        value={profile.ssn || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                    <input
                        type="date"
                        name="dob"
                        value={profile.dob || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Gender</label>
                    <input
                        type="text"
                        name="gender"
                        value={profile.gender || ""}
                        onChange={handleInputChange}
                        disabled={!editState.name}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
            </div>
        </SectionCard>
    );

    // Address
    const renderAddressSection = () => (
        <SectionCard
            title="Address"
            actionButtons={
                editState.address ? (
                    <>
                        <button
                            onClick={() => handleSave("address")}
                            className="mr-3 text-green-600 hover:text-green-800 transition-colors"
                        >
                            Save
                        </button>
                        <button
                            onClick={() => toggleEdit("address")}
                            className="text-red-600 hover:text-red-800 transition-colors"
                        >
                            Cancel
                        </button>
                    </>
                ) : (
                    <button
                        onClick={() => toggleEdit("address")}
                        className="text-blue-600 hover:text-blue-800 transition-colors"
                    >
                        Edit
                    </button>
                )
            }
        >
            {profile.addresses && profile.addresses.length >= 5 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Apt/Building #</label>
                        <input
                            type="text"
                            value={profile.addresses[0]}
                            onChange={(e) => {
                                const updated = [...profile.addresses];
                                updated[0] = e.target.value;
                                setProfile((prev) => ({ ...prev, addresses: updated }));
                            }}
                            disabled={!editState.address}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Street</label>
                        <input
                            type="text"
                            value={profile.addresses[1]}
                            onChange={(e) => {
                                const updated = [...profile.addresses];
                                updated[1] = e.target.value;
                                setProfile((prev) => ({ ...prev, addresses: updated }));
                            }}
                            disabled={!editState.address}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">City</label>
                        <input
                            type="text"
                            value={profile.addresses[2]}
                            onChange={(e) => {
                                const updated = [...profile.addresses];
                                updated[2] = e.target.value;
                                setProfile((prev) => ({ ...prev, addresses: updated }));
                            }}
                            disabled={!editState.address}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">State</label>
                        <input
                            type="text"
                            value={profile.addresses[3]}
                            onChange={(e) => {
                                const updated = [...profile.addresses];
                                updated[3] = e.target.value;
                                setProfile((prev) => ({ ...prev, addresses: updated }));
                            }}
                            disabled={!editState.address}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">ZIP Code</label>
                        <input
                            type="text"
                            value={profile.addresses[4]}
                            onChange={(e) => {
                                const updated = [...profile.addresses];
                                updated[4] = e.target.value;
                                setProfile((prev) => ({ ...prev, addresses: updated }));
                            }}
                            disabled={!editState.address}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                </div>
            ) : (
                <p className="text-gray-600">No Address Information Available</p>
            )}
        </SectionCard>
    );

    // Contact info
    const renderContactSection = () => (
        <SectionCard
            title="Contact Info"
            actionButtons={
                editState.contact ? (
                    <>
                        <button
                            onClick={() => handleSave("contact")}
                            className="mr-3 text-green-600 hover:text-green-800 transition-colors"
                        >
                            Save
                        </button>
                        <button
                            onClick={() => toggleEdit("contact")}
                            className="text-red-600 hover:text-red-800 transition-colors"
                        >
                            Cancel
                        </button>
                    </>
                ) : (
                    <button
                        onClick={() => toggleEdit("contact")}
                        className="text-blue-600 hover:text-blue-800 transition-colors"
                    >
                        Edit
                    </button>
                )
            }
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Cell Phone</label>
                    <input
                        type="text"
                        name="cellPhone"
                        value={profile.cellPhone || ""}
                        onChange={handleInputChange}
                        disabled={!editState.contact}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Work Phone</label>
                    <input
                        type="text"
                        name="alternatePhone"
                        value={profile.alternatePhone || ""}
                        onChange={handleInputChange}
                        disabled={!editState.contact}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
            </div>
        </SectionCard>
    );

    // Employment & Visa (split into two sub-grids for clarity)
    const renderEmploymentSection = () => (
        <SectionCard
            title="Employment & Visa Status"
            actionButtons={
                editState.employment ? (
                    <>
                        <button
                            onClick={() => handleSave("employment")}
                            className="mr-3 text-green-600 hover:text-green-800 transition-colors"
                        >
                            Save
                        </button>
                        <button
                            onClick={() => toggleEdit("employment")}
                            className="text-red-600 hover:text-red-800 transition-colors"
                        >
                            Cancel
                        </button>
                    </>
                ) : (
                    <button
                        onClick={() => toggleEdit("employment")}
                        className="text-blue-600 hover:text-blue-800 transition-colors"
                    >
                        Edit
                    </button>
                )
            }
        >
            {/* Row 1: the "visaStatuses" array fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Visa Type</label>
                    <input
                        type="text"
                        value={profile.visaStatuses?.[0] || ""}
                        onChange={(e) => {
                            const updated = [...profile.visaStatuses];
                            updated[0] = e.target.value;
                            setProfile((prev) => ({ ...prev, visaStatuses: updated }));
                        }}
                        disabled={!editState.employment}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Active Flag</label>
                    <select
                        value={profile.visaStatuses?.[1] || ""}
                        onChange={(e) => {
                            const updated = [...profile.visaStatuses];
                            updated[1] = e.target.value;
                            setProfile((prev) => ({ ...prev, visaStatuses: updated }));
                        }}
                        disabled={!editState.employment}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">--Select--</option>
                        <option value="true">True</option>
                        <option value="false">False</option>
                        <option value="1">1</option>
                        <option value="0">0</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Start Date</label>
                    <input
                        type="date"
                        value={profile.visaStatuses?.[2] || ""}
                        onChange={(e) => {
                            const updated = [...profile.visaStatuses];
                            updated[2] = e.target.value;
                            setProfile((prev) => ({ ...prev, visaStatuses: updated }));
                        }}
                        disabled={!editState.employment}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">End Date</label>
                    <input
                        type="date"
                        value={profile.visaStatuses?.[3] || ""}
                        onChange={(e) => {
                            const updated = [...profile.visaStatuses];
                            updated[3] = e.target.value;
                            setProfile((prev) => ({ ...prev, visaStatuses: updated }));
                        }}
                        disabled={!editState.employment}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Last Modification Date</label>
                    <input
                        type="datetime-local"
                        value={profile.visaStatuses?.[4] || ""}
                        onChange={(e) => {
                            const updated = [...profile.visaStatuses];
                            updated[4] = e.target.value;
                            setProfile((prev) => ({ ...prev, visaStatuses: updated }));
                        }}
                        disabled={!editState.employment}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
            </div>

            <hr className="my-6 border-gray-200" />

            <div className="grid grid-cols-1">
                <div>
                    <label className="block text-sm font-medium text-gray-700">House ID</label>
                    <input
                        type="text"
                        name="houseId"
                        value={profile.houseId || ""}
                        onChange={handleInputChange}
                        disabled={!editState.employment}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
            </div>
        </SectionCard>
    );

    // Emergency contact
    const renderEmergencySection = () => (
        <SectionCard
            title="Emergency Contact"
            actionButtons={
                editState.emergency ? (
                    <>
                        <button
                            onClick={() => handleSave("emergency")}
                            className="mr-3 text-green-600 hover:text-green-800 transition-colors"
                        >
                            Save
                        </button>
                        <button
                            onClick={() => toggleEdit("emergency")}
                            className="text-red-600 hover:text-red-800 transition-colors"
                        >
                            Cancel
                        </button>
                    </>
                ) : (
                    <button
                        onClick={() => toggleEdit("emergency")}
                        className="text-blue-600 hover:text-blue-800 transition-colors"
                    >
                        Edit
                    </button>
                )
            }
        >
            {profile.contacts && profile.contacts.length >= 5 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">First Name</label>
                        <input
                            type="text"
                            value={profile.contacts[0]}
                            onChange={(e) => {
                                const updated = [...profile.contacts];
                                updated[0] = e.target.value;
                                setProfile((prev) => ({ ...prev, contacts: updated }));
                            }}
                            disabled={!editState.emergency}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Last Name</label>
                        <input
                            type="text"
                            value={profile.contacts[1]}
                            onChange={(e) => {
                                const updated = [...profile.contacts];
                                updated[1] = e.target.value;
                                setProfile((prev) => ({ ...prev, contacts: updated }));
                            }}
                            disabled={!editState.emergency}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Phone</label>
                        <input
                            type="text"
                            value={profile.contacts[2]}
                            onChange={(e) => {
                                const updated = [...profile.contacts];
                                updated[2] = e.target.value;
                                setProfile((prev) => ({ ...prev, contacts: updated }));
                            }}
                            disabled={!editState.emergency}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            value={profile.contacts[3]}
                            onChange={(e) => {
                                const updated = [...profile.contacts];
                                updated[3] = e.target.value;
                                setProfile((prev) => ({ ...prev, contacts: updated }));
                            }}
                            disabled={!editState.emergency}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Relationship</label>
                        <input
                            type="text"
                            value={profile.contacts[4]}
                            onChange={(e) => {
                                const updated = [...profile.contacts];
                                updated[4] = e.target.value;
                                setProfile((prev) => ({ ...prev, contacts: updated }));
                            }}
                            disabled={!editState.emergency}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                </div>
            ) : (
                <p className="text-gray-600">No Emergency Contact Information</p>
            )}
        </SectionCard>
    );

    // 6) Final documents from finalDocs
    const renderDocumentsSection = () => (
        <SectionCard title="Personal Documents">
            {finalDocs.length > 0 ? (
                <ul className="space-y-3">
                    {finalDocs.map((doc) => (
                        <li key={doc.id} className="flex items-center justify-between border-b pb-2">
                            <span className="font-medium text-gray-700">{doc.title || "Untitled Document"}</span>
                            <button
                                onClick={() => handleDownloadDoc(doc)}
                                className="text-blue-600 hover:underline transition-colors"
                            >
                                Download
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-gray-600">No documents uploaded.</p>
            )}
        </SectionCard>
    );

    // ▼ 7) Work Authorization Documents
    //    We'll group them by documentType, so e.g. "I-983" => multiple files
    const renderWorkAuthorizationSection = () => {
        if (!workAuthDocs || workAuthDocs.length === 0) {
            return (
                <SectionCard title="Work Authorization Documents">
                    <p className="text-gray-600">No visa documents found.</p>
                </SectionCard>
            );
        }

        // Group docs by documentType
        const docsByType = workAuthDocs.reduce((map, doc) => {
            const type = doc.documentType;
            if (!map[type]) map[type] = [];
            map[type].push(doc);
            return map;
        }, {});

        return (
            <SectionCard title="Work Authorization Documents">
                {Object.entries(docsByType).map(([docType, docs]) => (
                    <div key={docType} className="mb-5 pl-4 border-l-2 border-blue-200">
                        <h4 className="text-lg font-semibold text-gray-800 mb-2">{docType}</h4>
                        <ul className="space-y-2 ml-4 list-disc">
                            {docs.map((d, idx) => {
                                // Extract file name from fileUrl
                                const fileName = decodeURIComponent(d.fileUrl.split("/").pop() || "unknown");
                                return (
                                    <li key={idx} className="flex items-center space-x-2">
                                        <span className="text-gray-700">{fileName}</span>
                                        <button
                                            onClick={() => handleDownloadWorkAuth(d)}
                                            className="text-blue-600 hover:underline transition-colors"
                                        >
                                            Download
                                        </button>
                                        <span className="text-sm text-gray-500">({d.status})</span>
                                        {d.hrFeedback && d.status === "REJECTED" && (
                                            <span className="text-sm text-red-500 ml-2">
                                                {d.hrFeedback}
                                            </span>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </SectionCard>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100">
                <div className="loader ease-linear rounded-full border-4 border-gray-300 border-t-blue-500 h-16 w-16 animate-spin"></div>
            </div>
        );
    }

    if (!profile) {
        return <div className="text-center text-red-500">No Employee Data Found</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 py-10">
            <div className="container mx-auto px-4">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                    <h2 className="text-3xl font-bold text-center text-blue-700 mb-8">
                        Employee Profile
                    </h2>
                    {error && (
                        <p className="text-red-600 text-center mb-6">{error}</p>
                    )}

                    {/* 1) Name */}
                    {renderNameSection()}

                    {/* 2) Address */}
                    {renderAddressSection()}

                    {/* 3) Contact Info */}
                    {renderContactSection()}

                    {/* 4) Employment & Visa */}
                    {renderEmploymentSection()}

                    {/* 5) Emergency Contact */}
                    {renderEmergencySection()}

                    {/* 6) Final documents (from application-service) */}
                    {renderDocumentsSection()}

                    {/* 7) Work Authorization (from employee-service) */}
                    {renderWorkAuthorizationSection()}

                    {/* Footer navigation */}
                    <div className="flex justify-end mt-8">
                        <button
                            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                            onClick={() => navigate("/home")}
                        >
                            Back to Home
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
