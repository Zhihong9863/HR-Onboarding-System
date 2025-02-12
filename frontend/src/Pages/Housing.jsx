import React, { useState, useEffect } from 'react';
import '../CSS/HousingPage.css';

const username = "admin";
const password = "admin";
const credentials = btoa(`${username}:${password}`);
const loggedInEmployeeId = "E123456"; // Assume logged-in user

const Housing = () => {
    const [houseDetails, setHouseDetails] = useState({
        id: "",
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

    const [newComment, setNewComment] = useState({ reportId: "", comment: "" });
    const [editingComment, setEditingComment] = useState(null);

    const fetchData = () => {
        fetch("http://localhost:8080/house/1", {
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
                        reportDetails: report.reportDetails || []
                    }))
                );

                setFacilityReports(reports);
            })
            .catch(error => console.error("Error fetching house details:", error));
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateReport = () => {
        if (!newReport.title || !newReport.description || !newReport.facilityId) {
            alert("Please fill in all fields and select a facility.");
            return;
        }

        fetch("http://localhost:8080/house/facilityreport", {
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
                facility: { id: newReport.facilityId }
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
        const report = facilityReports.find(r => r.id === reportId);
        if (report.employeeId !== loggedInEmployeeId) {
            alert("You can only add comments to your own reports.");
            return;
        }

        if (!newComment.comment.trim()) {
            alert("Comment cannot be empty.");
            return;
        }

        fetch(`http://localhost:8080/house/facility-report-details`, {
            method: "POST",
            headers: {
                "Authorization": `Basic ${credentials}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                employeeId: loggedInEmployeeId,
                comment: newComment.comment,
                reportId: reportId
            })
        })
            .then(response => {
                if (!response.ok) throw new Error("Failed to add comment");
                return response.json();
            })
            .then(() => {
                setNewComment({ reportId: "", comment: "" });
                fetchData();
            })
            .catch(error => console.error("Error submitting comment:", error));
    };

    const handleEditComment = (commentId, updatedCommentText) => {
        const comment = findCommentById(commentId);
        if (comment && comment.employeeId === loggedInEmployeeId) {
            fetch(`http://localhost:8080/house/facility-report-details/${commentId}`, {
                method: "PUT",
                headers: {
                    "Authorization": `Basic ${credentials}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    comment: updatedCommentText
                })
            })
                .then(response => {
                    if (!response.ok) throw new Error("Failed to update comment");
                    return response.json();
                })
                .then(() => fetchData())
                .catch(error => console.error("Error updating comment:", error));
        } else {
            alert("You can only edit your own comments.");
        }
    };

    const findCommentById = (commentId) => {
        for (const report of facilityReports) {
            const comment = report.reportDetails.find(c => c.id === commentId);
            if (comment) return comment;
        }
        return null;
    };

    return (
        <div className="housing-container">
            <h1 className="title">Housing Details</h1>
            <div className="house-details">
                <h2>House Information</h2>
                <p><strong>Address:</strong> {houseDetails.address}</p>
                <p><strong>Max Occupants:</strong> {houseDetails.maxOccupant}</p>
            </div>
            <div className="facility-reports">
                <h2>Facility Reports</h2>
                <div className="new-report">
                    <h3>Report an Issue</h3>
                    <input
                        type="text"
                        placeholder="Title"
                        value={newReport.title}
                        onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                    />
                    <textarea
                        placeholder="Description"
                        value={newReport.description}
                        onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
                    />
                    <select
                        value={newReport.facilityId}
                        onChange={(e) => setNewReport({ ...newReport, facilityId: e.target.value })}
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
                    {facilityReports.map((report) => (
                        <div key={report.id} className="report">
                            <h3>Title: {report.title} <span>({report.facilityType})</span></h3>
                            <p><strong>Description: </strong>{report.description}</p>
                            <p><strong>Reported by:</strong> {report.employeeId}</p>
                            <p><strong>Timestamp:</strong> {new Date(report.createDate).toLocaleString()}</p>
                            <p><strong>Status:</strong> {report.status}</p>
                            <div className="comments">
                                <h4>Comments</h4>
                                <ul>
                                    {report.reportDetails.map((comment) => (
                                        <li key={comment.id}>
                                            <p><strong>{comment.employeeId}:</strong>
                                                {editingComment === comment.id ?
                                                    <input type="text" value={newComment.comment} onChange={(e) => setNewComment({ ...newComment, comment: e.target.value })} /> :
                                                    comment.comment}
                                                <small>  {new Date(comment.createDate).toLocaleString()}</small>
                                                {comment.employeeId === loggedInEmployeeId &&
                                                    <button onClick={() => editingComment === comment.id ? handleEditComment(comment.id, newComment.comment) : setEditingComment(comment.id)}>
                                                        {editingComment === comment.id ? 'Save' : 'Edit'}
                                                    </button>}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                                {/* Only show the comment input and submit button if the logged-in user is the report creator */}
                                {report.employeeId === loggedInEmployeeId && (
                                    <>
                                        <textarea
                                            placeholder="Add a comment..."
                                            value={newComment.reportId === report.id ? newComment.comment : ""}
                                            onChange={(e) => setNewComment({ reportId: report.id, comment: e.target.value })}
                                        />
                                        <button onClick={() => handleAddComment(report.id)}>Submit Comment</button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Housing;