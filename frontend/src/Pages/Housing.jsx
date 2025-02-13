import React, { useState, useEffect, useRef } from 'react';
import '../CSS/HousingPage.css';

const username = "admin";
const password = "admin";
const credentials = btoa(`${username}:${password}`);
const loggedInEmployeeId = "67aabbb55ee6742e79eed6d0"; // Assume logged-in user
const houseId = 1; // Assume logged-in user's house ID

const Housing = () => {
    const [houseDetails, setHouseDetails] = useState({
        id: houseId,
        address: "Loading address...",
        maxOccupant: 0,
        facilities: []
    });

    const [facilityReports, setFacilityReports] = useState([]);
    const [newReport, setNewReport] = useState({
        title: "",
        description: "",
        status: "OPEN",
        employeeId: loggedInEmployeeId,
        facilityId: ""
    });

    const [newComment, setNewComment] = useState({reportId: "", comment: ""});
    const [editingComment, setEditingComment] = useState(null);
    const [editingText, setEditingText] = useState("");
    const [roommates, setRoommates] = useState([]);

    const fetchData = () => {
        fetch(`http://localhost:8080/houses/${houseId}`, {
            method: "GET",
            headers: {
                "Authorization": `Basic ${credentials}`,
                "Content-Type": "application/json"
            }
        })
            .then(response => response.json())
            .then(data => {
                setHouseDetails({
                    id: data.id,
                    address: data.address,
                    maxOccupant: data.maxOccupant,
                    facilities: data.facilities || []
                });

                const reports = data.facilities.flatMap(facility =>
                    facility.facilityReports.map(report => ({
                        ...report,
                        facilityType: facility.type,
                        facilityId: facility.id,
                        reportDetails: report.reportDetails.map(comment => ({
                            ...comment,
                            comment: manualEdits.current[comment.id]?.comment || comment.comment,
                            lastModificationDate:
                                manualEdits.current[comment.id]?.lastModificationDate || comment.lastModificationDate
                        }))
                    }))
                );

                setFacilityReports(reports);
                setTimeout(() => {
                    manualEdits.current = {};
                }, 1000);
            })
            .catch(error => console.error("Error fetching house details:", error));
    };

    const fetchRoommates = () => {
        fetch(`http://localhost:8080/employees/roommate/${houseId}`, {
            method: "GET",
            headers: {
                "Authorization": `Basic ${credentials}`,
                "Content-Type": "application/json"
            }
        })
            .then(response => response.json())
            .then(data => setRoommates(data || []))
            .catch(error => console.error("Error fetching roommates:", error));
    };

    useEffect(() => {
        fetchData();
        fetchRoommates();
    }, []);

    const handleCreateReport = () => {
        if (!newReport.title || !newReport.description || !newReport.facilityId) {
            alert("Please fill in all fields and select a facility.");
            return;
        }

        fetch("http://localhost:8080/houses/facilityreports", {
            method: "POST",
            headers: {
                "Authorization": `Basic ${credentials}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: newReport.title,
                description: newReport.description,
                status: "OPEN",
                employeeId: newReport.employeeId,
                facility: {id: newReport.facilityId}
            })
        })
            .then(response => {
                if (!response.ok) throw new Error("Failed to create facility report");
                return response.json();
            })
            .then(() => {
                setNewReport({
                    title: "",
                    description: "",
                    status: "OPEN",
                    employeeId: loggedInEmployeeId,
                    facilityId: ""
                });
                fetchData();
            })
            .catch(error => console.error("Error submitting facility report:", error));
    };

    const handleAddComment = (reportId) => {
        if (!newComment.comment.trim()) {
            alert("Comment cannot be empty.");
            return;
        }

        fetch(`http://localhost:8080/houses/facility-report-details`, {
            method: "POST",
            headers: {
                "Authorization": `Basic ${credentials}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                employeeId: loggedInEmployeeId,
                comment: newComment.comment,
                facilityReport: {id: reportId}
            })
        })
            .then(response => {
                if (!response.ok) throw new Error("Failed to add comment");
                return response.json();
            })
            .then(() => {
                setNewComment({reportId: "", comment: ""});
                fetchData();
            })
            .catch(error => console.error("Error submitting comment:", error));
    };

    const manualEdits = useRef({});

    const handleEditComment = (reportId, commentId) => {
        if (editingComment === commentId) {
            const currentTime = new Date().toISOString();
            manualEdits.current[commentId] = { comment: editingText, lastModificationDate: currentTime };

            setFacilityReports(prevReports =>
                prevReports.map(report =>
                    report.id === reportId
                        ? {
                            ...report,
                            reportDetails: report.reportDetails.map(comment =>
                                comment.id === commentId
                                    ? { ...comment, comment: editingText, lastModificationDate: currentTime }
                                    : comment
                            )
                        }
                        : report
                )
            );

            fetch(`http://localhost:8080/houses/facility-report-details`, {
                method: "PATCH",
                headers: {
                    "Authorization": `Basic ${credentials}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id: commentId,
                    comment: editingText
                })
            })
                .then(response => {
                    if (!response.ok) throw new Error("Failed to edit comment");
                    return response.json();
                })
                .then(() => {
                    setEditingComment(null);
                    setEditingText("");
                    fetchData();
                })
                .catch(error => console.error("Error editing comment:", error));
        } else {
            const report = facilityReports.find(r => r.id === reportId);
            if (!report) return;
            const comment = report.reportDetails.find(c => c.id === commentId);
            if (!comment) return;
            setEditingComment(commentId);
            setEditingText(comment.comment);
        }
    };



    return (
        <div className="housing-container">
            <h1 className="title">Housing Details</h1>
            <div className="house-details">
                <h2>House Information</h2>
                <p><strong>Address:</strong> {houseDetails.address}</p>
                <p><strong>Max Occupants:</strong> {houseDetails.maxOccupant}</p>

                <div className="roommates">
                    <h3>All people in house</h3>
                    <ul>
                        {roommates.map((roommate, index) => (
                            <li key={index}>
                                <p><strong>Preferred Name:</strong> {roommate.preferredName}</p>
                                <p><strong>Cell Phone:</strong> {roommate.cellPhone}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <div className="facility-reports">
                <h2>Facility Reports</h2>
                <div className="new-report">
                    <h3>Report an Issue</h3>
                    <input
                        type="text"
                        placeholder="Title"
                        value={newReport.title}
                        onChange={(e) => setNewReport({...newReport, title: e.target.value})}
                    />
                    <textarea
                        placeholder="Description"
                        value={newReport.description}
                        onChange={(e) => setNewReport({...newReport, description: e.target.value})}
                    />
                    <select
                        value={newReport.facilityId}
                        onChange={(e) => setNewReport({...newReport, facilityId: e.target.value})}
                    >
                        <option value="">Select a Facility</option>
                        {houseDetails.facilities.map((facility) => (
                            <option key={facility.id} value={facility.id}>
                                {facility.type} - {facility.description}
                            </option>
                        ))}
                    </select>
                    <button onClick={handleCreateReport}>Submit Report</button>
                </div>

                <div className="reports-list">
                    {facilityReports
                        .sort((a, b) => new Date(b.createDate) - new Date(a.createDate))
                        .map((report) => (
                            <div key={report.id} className="report">
                                <h3>Title: {report.title} <span>({report.facilityType})</span></h3>
                                <p><strong>Description: </strong>{report.description}</p>
                                <p><strong>Reported by:</strong> {report.employeeId}</p>
                                <p><strong>Timestamp:</strong> {new Date(report.createDate).toLocaleString()}</p>
                                <p><strong>Status:</strong> {report.status}</p>
                                <div className="comments">
                                    <h4>Comments: </h4>
                                    {report.reportDetails.map((comment) => (
                                        <div key={comment.id} className="comment">
                                            <p>
                                                <strong>{comment.employeeId}</strong> - {new Date(comment.lastModificationDate).toLocaleString()}
                                            </p>

                                            {editingComment === comment.id ? (
                                                <div>
                <textarea
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                />
                                                    <button
                                                        onClick={() => handleEditComment(report.id, comment.id)}>Save
                                                    </button>
                                                    <button onClick={() => {
                                                        setEditingComment(null);
                                                        setEditingText("");
                                                    }}>Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <p>{comment.comment}</p>
                                            )}
                                            {comment.employeeId === loggedInEmployeeId && editingComment !== comment.id && (
                                                <button
                                                    onClick={() => handleEditComment(report.id, comment.id)}>Edit</button>
                                            )}
                                        </div>
                                    ))}

                                    <textarea
                                        placeholder="Add a comment..."
                                        value={newComment.reportId === report.id ? newComment.comment : ""}
                                        onChange={(e) => setNewComment({reportId: report.id, comment: e.target.value})}
                                    />
                                    <button onClick={() => handleAddComment(report.id)}>Submit Comment</button>
                                </div>
                            </div>
                        ))}
                </div>
            </div>
        </div>
    );
};

export default Housing;
