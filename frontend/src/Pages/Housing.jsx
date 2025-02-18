import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from "../context/AuthContext";

const Housing = () => {
    const { user } = useAuth();
    const [loggedInEmployeeId, setLoggedInEmployeeId] = useState(null);
    const [houseId, setHouseId] = useState(null);
    const [houseDetails, setHouseDetails] = useState(null);
    const [facilityReports, setFacilityReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [newReport, setNewReport] = useState({
        title: "",
        description: "",
        facilityId: ""
    });
    const [newComment, setNewComment] = useState({ reportId: "", comment: "" });
    const [editingComment, setEditingComment] = useState(null);
    const [editingText, setEditingText] = useState("");
    const manualEdits = useRef({});
    const [employeeNames, setEmployeeNames] = useState({});

    // ---------- UseEffect: Initialize loggedInEmployeeId ----------
    useEffect(() => {
        if (user?.employeeId) {
            console.log("User loaded, setting employee ID:", user.employeeId);
            setLoggedInEmployeeId(user.employeeId);
        }
    }, [user]);

    // ---------- UseEffect: Once we have employeeId, fetch houseId ----------
    useEffect(() => {
        if (loggedInEmployeeId) {
            fetchEmployeeHouseId();
        }
    }, [loggedInEmployeeId]);

    // ---------- UseEffect: Once we have houseId, fetch main data ----------
    useEffect(() => {
        if (houseId) {
            fetchData();
        }
    }, [houseId]);

    // ---------- Fetch employee's houseId ----------
    const fetchEmployeeHouseId = async () => {
        try {
            const res = await fetch(`http://localhost:8080/employees/${loggedInEmployeeId}`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                    "Content-Type": "application/json"
                }
            });
            if (!res.ok) {
                throw new Error(`Failed to fetch employee: ${res.status}`);
            }
            const data = await res.json();
            setHouseId(data.houseId);
        } catch (err) {
            console.error("Error fetching employee house ID:", err);
            setError("Could not determine house ID. Please try again.");
            setLoading(false);
        }
    };

    // ---------- Fetch main house details & facility reports ----------
    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await fetch(`http://localhost:8080/houses/${houseId}`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                    "Content-Type": "application/json"
                }
            });
            if (!res.ok) {
                throw new Error(`Failed to fetch house details: ${res.status}`);
            }
            const data = await res.json();
            setHouseDetails(data);

            // Flatten facility reports from all facilities
            const reports = data.facilities.flatMap(facility =>
                facility.facilityReports.map(report => ({
                    ...report,
                    facilityType: facility.type,
                    facilityId: facility.id,
                    reportDetails: report.reportDetails.map(comment => ({
                        ...comment,
                        comment: manualEdits.current?.[comment.id]?.comment || comment.comment,
                        lastModificationDate: manualEdits.current?.[comment.id]?.lastModificationDate || comment.lastModificationDate
                    }))
                }))
            );

            // Collect employee IDs
            const employeeIds = new Set();
            employeeIds.add(loggedInEmployeeId);
            data.facilities.forEach(facility => {
                facility.facilityReports.forEach(report => {
                    employeeIds.add(report.employeeId);
                    report.reportDetails.forEach(detail => employeeIds.add(detail.employeeId));
                });
            });
            if (employeeIds.size > 1) {
                fetchEmployeeNames(Array.from(employeeIds));
            }

            setFacilityReports(reports);
        } catch (err) {
            console.error("Error fetching house details:", err);
            setError("Failed to load house details.");
        } finally {
            setLoading(false);
            fetchRoommates();
        }
    };

    // ---------- Fetch roommates info ----------
    const fetchRoommates = async () => {
        try {
            const res = await fetch(`http://localhost:8080/employees/roommate/${houseId}`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                    "Content-Type": "application/json"
                }
            });
            if (res.ok) {
                const data = await res.json();
                setHouseDetails(prevDetails => {
                    const updatedDetails = { ...prevDetails, employees: data };
                    return updatedDetails;
                });
            }
        } catch (err) {
            console.error("Error fetching roommates:", err);
        }
    };

    // ---------- Fetch employee names ----------
    const fetchEmployeeNames = (employeeIds) => {
        if (employeeIds.length === 0) return;
        fetch("http://localhost:8080/employees/names", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ ids: employeeIds })
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Failed to fetch employee names: ${response.status}`);
                }
                return response.json();
            })
            .then(data => setEmployeeNames(data))
            .catch(error => console.error('Error fetching employee names:', error));
    };

    // ---------- Create new facility report ----------
    const handleCreateReport = async () => {
        if (!newReport.title || !newReport.description || !newReport.facilityId) {
            alert("Please fill in all fields and select a facility.");
            return;
        }
        try {
            const res = await fetch("http://localhost:8080/houses/facilityreports", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title: newReport.title,
                    description: newReport.description,
                    status: "OPEN",
                    employeeId: loggedInEmployeeId,
                    facility: { id: newReport.facilityId }
                })
            });
            if (!res.ok) {
                throw new Error(`Failed to create facility report: ${res.status}`);
            }
            await res.json();
            setNewReport({ title: "", description: "", facilityId: "" });
            fetchData();
        } catch (err) {
            console.error("Error submitting facility report:", err);
            alert(err.message);
        }
    };

    // ---------- Add comment to a report ----------
    const handleAddComment = async (reportId) => {
        if (!newComment.comment.trim()) {
            alert("Comment cannot be empty.");
            return;
        }
        try {
            const res = await fetch(`http://localhost:8080/houses/facility-report-details`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    employeeId: loggedInEmployeeId,
                    comment: newComment.comment,
                    facilityReport: { id: reportId }
                })
            });
            if (!res.ok) {
                throw new Error(`Failed to add comment: ${res.status}`);
            }
            await res.json();
            setNewComment({ reportId: "", comment: "" });
            fetchData();
        } catch (err) {
            console.error("Error submitting comment:", err);
            alert(err.message);
        }
    };

    // ---------- Edit an existing comment ----------
    const handleEditComment = async (reportId, commentId) => {
        if (editingComment === commentId) {
            // Save
            const currentTime = new Date().toISOString();
            manualEdits.current[commentId] = { comment: editingText, lastModificationDate: currentTime };

            try {
                const res = await fetch(`http://localhost:8080/houses/facility-report-details`, {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ id: commentId, comment: editingText })
                });
                if (!res.ok) {
                    throw new Error(`Failed to edit comment: ${res.status}`);
                }
                await res.json();
                setEditingComment(null);
                setEditingText("");
                fetchData();
            } catch (err) {
                console.error("Error editing comment:", err);
                alert(err.message);
            }
        } else {
            // Enter edit mode
            const report = facilityReports.find(r => r.id === reportId);
            if (!report) return;
            const comment = report.reportDetails.find(c => c.id === commentId);
            if (!comment) return;
            setEditingComment(commentId);
            setEditingText(comment.comment);
        }
    };

    // ---------- Render ----------
    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100">
                <div className="text-xl font-semibold text-gray-600">Loading...</div>
            </div>
        );
    }

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <h1 className="text-3xl font-bold text-center mb-6 text-gray-800">Housing Details</h1>

            {/* Error Message */}
            {error && (
                <div className="text-center text-red-500 mb-4 font-medium">
                    {error}
                </div>
            )}

            {/* House Info Card */}
            {houseDetails && (
                <div className="bg-white p-6 rounded-lg shadow-md mb-8 max-w-4xl mx-auto">
                    <h2 className="text-xl font-semibold mb-2 text-gray-700">House Information</h2>
                    <p className="mb-1"><strong>Address:</strong> {houseDetails.address}</p>
                    <p className="mb-1"><strong>Max Occupants:</strong> {houseDetails.maxOccupant}</p>

                    {houseDetails.employees && (
                        <div className="mt-4">
                            <h3 className="font-semibold text-gray-600">Roommates:</h3>
                            <ul className="list-disc pl-5 mt-2 space-y-1">
                                {houseDetails.employees.map((roommate, index) => (
                                    <li key={index} className="text-sm text-gray-700">
                                        <p><strong>Preferred Name:</strong> {roommate.preferredName}</p>
                                        <p><strong>Cell Phone:</strong> {roommate.cellPhone}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}

            {/* New Report Form */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-8 max-w-4xl mx-auto">
                <h2 className="text-2xl font-semibold mb-4 text-gray-700">Report an Issue</h2>
                <input
                    type="text"
                    placeholder="Title"
                    value={newReport.title}
                    onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <textarea
                    placeholder="Description"
                    value={newReport.description}
                    onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select
                    value={newReport.facilityId}
                    onChange={(e) => setNewReport({ ...newReport, facilityId: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="">Select a Facility</option>
                    {houseDetails && houseDetails.facilities && houseDetails.facilities.map((facility) => (
                        <option key={facility.id} value={facility.id}>
                            {facility.type} - {facility.description}
                        </option>
                    ))}
                </select>
                <button
                    onClick={handleCreateReport}
                    className="w-full py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium"
                >
                    Submit Report
                </button>
            </div>

            {/* Facility Reports List */}
            <div className="max-w-4xl mx-auto space-y-6">
                {facilityReports
                    .sort((a, b) => new Date(b.createDate) - new Date(a.createDate))
                    .map((report) => (
                        <div key={report.id} className="bg-white p-6 rounded-lg shadow-md">
                            <h3 className="text-xl font-bold mb-2 text-gray-700">
                                {report.title}
                                <span className="text-sm font-medium text-gray-500 ml-2">({report.facilityType})</span>
                            </h3>
                            <p className="mb-2 text-gray-700">
                                <strong>Description:</strong> {report.description}
                            </p>
                            <p className="mb-2 text-gray-700">
                                <strong>Reported by:</strong> {employeeNames[report.employeeId] || report.employeeId}
                            </p>
                            <p className="mb-2 text-gray-700">
                                <strong>Timestamp:</strong> {new Date(report.createDate).toLocaleString()}
                            </p>
                            <p className="mb-2 text-gray-700">
                                <strong>Status:</strong> {report.status}
                            </p>

                            {/* Comments Section */}
                            <div className="mt-4">
                                <h4 className="font-semibold mb-2 text-gray-600">Comments:</h4>
                                {report?.reportDetails?.map((comment) => (
                                    <div key={comment.id} className="border-t border-gray-200 pt-2 mt-2">
                                        <p className="text-sm text-gray-600">
                                            <strong>{employeeNames[comment.employeeId] || comment.employeeId}</strong>{" "}
                                            - {new Date(comment.lastModificationDate).toLocaleString()}
                                        </p>
                                        {editingComment === comment.id ? (
                                            <div className="mt-2">
                                                <textarea
                                                    value={editingText}
                                                    onChange={(e) => setEditingText(e.target.value)}
                                                    className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                                <div className="mt-2 flex space-x-2">
                                                    <button
                                                        onClick={() => handleEditComment(report.id, comment.id)}
                                                        className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setEditingComment(null);
                                                            setEditingText("");
                                                        }}
                                                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="mt-2">
                                                <p className="text-gray-700">{comment.comment}</p>
                                                {comment.employeeId === loggedInEmployeeId && editingComment !== comment.id && (
                                                    <button
                                                        onClick={() => handleEditComment(report.id, comment.id)}
                                                        className="mt-2 px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                                                    >
                                                        Edit
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {/* Add new comment if user is the reporter */}
                                {report.employeeId === loggedInEmployeeId && (
                                    <div className="mt-4">
                                        <textarea
                                            placeholder="Add a comment..."
                                            value={newComment.reportId === report.id ? newComment.comment : ""}
                                            onChange={(e) => setNewComment({ reportId: report.id, comment: e.target.value })}
                                            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        <button
                                            onClick={() => handleAddComment(report.id)}
                                            className="mt-2 w-full py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium"
                                        >
                                            Submit Comment
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                }
            </div>
        </div>
    );
};

export default Housing;
