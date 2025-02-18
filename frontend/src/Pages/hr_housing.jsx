import React, { useState, useEffect } from 'react';
import { useAuth } from "../context/AuthContext";

const HRPage = () => {
    const { user } = useAuth();
    const currentEmployeeId = user?.employeeId || "defaultEmployeeId";
    const token = localStorage.getItem("jwt");

    // ----------------- State ------------------
    const [landlords, setLandlords] = useState([]);
    const [employeeNames, setEmployeeNames] = useState({});

    // Modal States
    const [isLandlordModalVisible, setIsLandlordModalVisible] = useState(false);
    const [isHouseModalVisible, setIsHouseModalVisible] = useState(false);
    const [isFacilityModalVisible, setIsFacilityModalVisible] = useState(false);
    const [isCommentModalVisible, setIsCommentModalVisible] = useState(false);

    // Selection States
    const [selectedLandlordId, setSelectedLandlordId] = useState(null);
    const [selectedHouseId, setSelectedHouseId] = useState(null);
    const [selectedReportId, setSelectedReportId] = useState(null);
    const [selectedCommentId, setSelectedCommentId] = useState(null);
    const [isEdit, setIsEdit] = useState(false);

    // Form States
    const [newLandlord, setNewLandlord] = useState({
        firstName: '',
        lastName: '',
        email: '',
        cellPhone: '',
        houses: []
    });
    const [newHouse, setNewHouse] = useState({
        address: '',
        maxOccupant: '',
        beds: 0,
        tables: 0,
        mattresses: 0,
        chairs: 0,
        employees: []
    });
    const [newFacility, setNewFacility] = useState({
        type: '',
        description: '',
        quantity: ''
    });
    const [commentText, setCommentText] = useState("");

    // ----------------- Pagination ------------------
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 2;
    const [editingStatusReportId, setEditingStatusReportId] = useState(null);
    const [newStatus, setNewStatus] = useState("");
    const indexOfLastLandlord = currentPage * itemsPerPage;
    const indexOfFirstLandlord = indexOfLastLandlord - itemsPerPage;
    const currentLandlords = landlords.slice(indexOfFirstLandlord, indexOfLastLandlord);
    const totalPages = Math.ceil(landlords.length / itemsPerPage);

    const goToNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(prev => prev + 1);
        }
    };
    const goToPrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(prev => prev - 1);
        }
    };

    // ----------------- Expand/Collapse ------------------
    const [expandedLandlordIds, setExpandedLandlordIds] = useState([]);
    const [expandedHouseIds, setExpandedHouseIds] = useState([]);

    const toggleLandlordExpand = (landlordId) => {
        setExpandedLandlordIds(prev => {
            if (prev.includes(landlordId)) {
                return prev.filter(id => id !== landlordId);
            } else {
                return [...prev, landlordId];
            }
        });
    };

    const toggleHouseExpand = (houseId) => {
        setExpandedHouseIds(prev => {
            if (prev.includes(houseId)) {
                return prev.filter(id => id !== houseId);
            } else {
                return [...prev, houseId];
            }
        });
    };

    // ----------------- Data Fetching ------------------
    useEffect(() => {
        fetch('http://localhost:8080/houses/landlord', {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        })
            .then(response => response.json())
            .then(data => {
                setLandlords(data);

                const employeeIds = new Set();
                data.forEach(landlord =>
                    landlord.houses.forEach(house => {
                        house.facilities.forEach(facility => {
                            facility.facilityReports.forEach(report => {
                                employeeIds.add(report.employeeId);
                                report.reportDetails.forEach(detail => employeeIds.add(detail.employeeId));
                            });
                        });
                    })
                );
                employeeIds.add(currentEmployeeId);
                fetchEmployeeNames(Array.from(employeeIds));
            })
            .catch(error => console.error('Error fetching landlords:', error));
    }, [token, currentEmployeeId]);

    const fetchEmployeeNames = (employeeIds) => {
        if (employeeIds.length === 0) return;
        fetch("http://localhost:8080/employees/names", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ ids: employeeIds })
        })
            .then(response => response.json())
            .then(data => setEmployeeNames(data))
            .catch(error => console.error('Error fetching employee names:', error));
    };

    // ----------------- CRUD Handlers ------------------

    const addLandlord = () => {
        fetch("http://localhost:8080/houses/landlord", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newLandlord)
        })
            .then(response => {
                if (!response.ok) {
                    return response.json().then(err => {
                        throw new Error(err.message || "Failed to add landlord");
                    });
                }
                return response.json();
            })
            .then(createdLandlord => {
                setLandlords([...landlords, createdLandlord]);
                setNewLandlord({
                    firstName: "",
                    lastName: "",
                    email: "",
                    cellPhone: "",
                    houses: []
                });
                setIsLandlordModalVisible(false);
            })
            .catch(error => console.error("Error adding landlord:", error.message));
    };

    const addHouse = () => {
        if (selectedLandlordId !== null) {
            const houseWithLandlord = { ...newHouse, landlordId: selectedLandlordId };
            fetch("http://localhost:8080/houses", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(houseWithLandlord)
            })
                .then(response => {
                    if (!response.ok) {
                        return response.json().then(err => {
                            throw new Error(err.message || "Failed to add house");
                        });
                    }
                    return response.json();
                })
                .then(newHouseData => {
                    setLandlords(prevLandlords =>
                        prevLandlords.map(landlord =>
                            landlord.id === selectedLandlordId
                                ? { ...landlord, houses: [...landlord.houses, newHouseData] }
                                : landlord
                        )
                    );
                    setNewHouse({
                        address: "",
                        maxOccupant: "",
                        beds: 0,
                        tables: 0,
                        mattresses: 0,
                        chairs: 0,
                        employees: []
                    });
                    setIsHouseModalVisible(false);
                })
                .catch(error => console.error("Error adding house:", error.message));
        }
    };

    const deleteHouse = (landlordId, houseId) => {
        fetch(`http://localhost:8080/houses/${houseId}`, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            method: 'DELETE'
        })
            .then(response => {
                if (!response.ok) {
                    return response.json().then(err => { throw new Error(err.message || 'Failed to delete house'); });
                }
                return response.json();
            })
            .then(() => {
                setLandlords(prevLandlords => prevLandlords.map(landlord =>
                    landlord.id === landlordId
                        ? { ...landlord, houses: landlord.houses.filter(house => house.id !== houseId) }
                        : landlord
                ));
            })
            .catch(error => console.error('Error deleting house:', error.message));
    };

    const handleStatusSave = (reportId) => {
        fetch(`http://localhost:8080/houses/facilityreports/${reportId}?status=${newStatus}`, {
            method: "PATCH",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Failed to update status");
                }
                return response.json();
            })
            .then((updatedReport) => {
                setLandlords(prevLandlords =>
                    prevLandlords.map(landlord => ({
                        ...landlord,
                        houses: landlord.houses.map(house => ({
                            ...house,
                            facilities: house.facilities.map(facility => ({
                                ...facility,
                                facilityReports: facility.facilityReports.map(report =>
                                    report.id === reportId ? { ...report, status: updatedReport.status } : report
                                )
                            }))
                        }))
                    }))
                );
                setEditingStatusReportId(null);
            })
            .catch(error => console.error("Error updating status:", error));
    };

    const openCommentModal = (reportId, existingComment = "", commentId = null) => {
        setSelectedReportId(reportId);
        setCommentText(existingComment);
        setIsEdit(!!existingComment);
        setSelectedCommentId(commentId);
        setIsCommentModalVisible(true);
    };

    const handleCommentSubmit = () => {
        if (!selectedReportId || !commentText.trim()) return;
        const method = isEdit ? "PATCH" : "POST";
        const url = "http://localhost:8080/houses/facility-report-details";
        const requestBody = isEdit
            ? { id: selectedCommentId, comment: commentText }
            : { employeeId: currentEmployeeId, comment: commentText, facilityReport: { id: selectedReportId } };

        fetch(url, {
            method,
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestBody)
        })
            .then(response => response.json())
            .then((newComment) => {
                setIsCommentModalVisible(false);
                setCommentText("");
                setSelectedCommentId(null);
                setLandlords(prevLandlords => prevLandlords.map(landlord => ({
                    ...landlord,
                    houses: landlord.houses.map(house => ({
                        ...house,
                        facilities: house.facilities.map(facility => ({
                            ...facility,
                            facilityReports: facility.facilityReports.map(report => {
                                if (report.id === selectedReportId) {
                                    return {
                                        ...report,
                                        reportDetails: isEdit
                                            ? report.reportDetails.map(detail =>
                                                detail.id === selectedCommentId ? { ...detail, comment: commentText } : detail
                                            )
                                            : [newComment, ...report.reportDetails]
                                    };
                                }
                                return report;
                            })
                        }))
                    }))
                })));
            })
            .catch(error => console.error('Error submitting comment:', error));
    };

    const addFacility = () => {
        if (selectedHouseId !== null) {
            setLandlords(prevLandlords => prevLandlords.map(landlord => ({
                ...landlord,
                houses: landlord.houses.map(house =>
                    house.id === selectedHouseId
                        ? { ...house, facilities: [...house.facilities, { id: Date.now(), ...newFacility }] }
                        : house
                )
            })));
            setNewFacility({ type: '', description: '', quantity: 1 });
            setIsFacilityModalVisible(false);
        }
    };

    // ----------------- Rendering ------------------
    return (
        <div className="p-8 min-h-screen bg-gradient-to-br from-blue-50 to-white text-gray-800">
            <h2 className="text-3xl font-extrabold text-center mb-8">Landlords</h2>

            {/* Landlords Pagination + List */}
            {currentLandlords.length === 0 && (
                <p className="text-center text-gray-500">No Landlords found.</p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {currentLandlords.map((landlord) => {
                    const isLandlordExpanded = expandedLandlordIds.includes(landlord.id);
                    return (
                        <div
                            key={landlord.id}
                            className="bg-white border border-gray-200 rounded-lg shadow p-6"
                        >
                            {/* Landlord Info */}
                            <div className="mb-4 border-b border-gray-300 pb-2 flex justify-between items-center">
                                <div>
                                    <h3 className="text-xl font-semibold text-blue-700">
                                        {landlord.firstName} {landlord.lastName}
                                    </h3>
                                    <p className="text-sm text-gray-600">Email: {landlord.email}</p>
                                    <p className="text-sm text-gray-600">Phone: {landlord.cellPhone}</p>
                                </div>
                                <button
                                    onClick={() => toggleLandlordExpand(landlord.id)}
                                    className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm px-3 py-1 rounded border border-blue-200"
                                >
                                    {isLandlordExpanded ? 'Hide Houses' : 'Show Houses'}
                                </button>
                            </div>

                            {/* Houses (Accordion) */}
                            {isLandlordExpanded && (
                                <div>
                                    <h4 className="text-lg font-medium text-gray-700 mb-2">Houses</h4>
                                    <div className="max-h-72 overflow-y-auto pr-2">
                                        {landlord.houses?.map((house) => {
                                            const isHouseExpanded = expandedHouseIds.includes(house.id);
                                            return (
                                                <div
                                                    key={house.id}
                                                    className="bg-gray-50 border border-gray-200 rounded p-4 mb-4"
                                                >
                                                    {/* House Header */}
                                                    <div className="flex justify-between items-center">
                                                        <h5 className="text-md font-semibold text-green-600">
                                                            Address: {house.address}
                                                        </h5>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => toggleHouseExpand(house.id)}
                                                                className="bg-gray-100 hover:bg-gray-200 text-xs text-gray-700 px-2 py-1 rounded border border-gray-300"
                                                            >
                                                                {isHouseExpanded ? 'Hide Details' : 'Show Details'}
                                                            </button>
                                                            <button
                                                                onClick={() => deleteHouse(landlord.id, house.id)}
                                                                className="text-red-600 hover:text-red-800 text-sm"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* House Details */}
                                                    {isHouseExpanded && (
                                                        <div className="mt-2 text-sm text-gray-600">
                                                            <div className="mt-2">
                                                                <p>Residents: {house.employees?.length || 0}</p>
                                                                <p>Beds: {house.beds}</p>
                                                                <p>Mattresses: {house.mattresses}</p>
                                                                <p>Tables: {house.tables}</p>
                                                                <p>Chairs: {house.chairs}</p>
                                                            </div>

                                                            {/* Facilities */}
                                                            <div className="mt-3">
                                                                <h6 className="font-medium text-blue-700">Facilities</h6>
                                                                <div className="max-h-56 overflow-y-auto pr-2">
                                                                    {house.facilities?.map((facility) => (
                                                                        <div
                                                                            key={facility.id}
                                                                            className="bg-white border border-gray-200 rounded p-3 mt-2"
                                                                        >
                                                                            <p className="text-yellow-700 font-semibold">
                                                                                {facility.type}
                                                                            </p>
                                                                            <p className="text-gray-600">
                                                                                Description: {facility.description}
                                                                            </p>
                                                                            <p className="text-gray-600">
                                                                                Quantity: {facility.quantity}
                                                                            </p>
                                                                            <div className="mt-2">
                                                                                <h6 className="text-md font-semibold text-red-600">
                                                                                    Reports
                                                                                </h6>
                                                                                <div className="max-h-48 overflow-y-auto pr-2">
                                                                                    {facility.facilityReports?.map((report) => (
                                                                                        <div
                                                                                            key={report.id}
                                                                                            className="border-t pt-2 mt-2 text-sm"
                                                                                        >
                                                                                            <p className="text-red-600 font-medium">
                                                                                                {report.title}
                                                                                            </p>
                                                                                            <p className="text-gray-600">
                                                                                                Description: {report.description}
                                                                                            </p>
                                                                                            <p className="text-gray-600">
                                                                                                Status: {report.status}
                                                                                            </p>
                                                                                            <p className="text-gray-400 text-xs">
                                                                                                Date:{' '}
                                                                                                {new Date(report.createDate).toLocaleString()}
                                                                                            </p>
                                                                                            <p className="text-gray-400 text-xs">
                                                                                                By:{' '}
                                                                                                {employeeNames[report.employeeId] ||
                                                                                                    report.employeeId}
                                                                                            </p>

                                                                                            {editingStatusReportId === report.id ? (
                                                                                                <div className="mt-2">
                                                                                                    <select
                                                                                                        value={newStatus}
                                                                                                        onChange={(e) => setNewStatus(e.target.value)}
                                                                                                        className="border border-gray-300 p-1 rounded mr-2"
                                                                                                    >
                                                                                                        <option value="Open">Open</option>
                                                                                                        <option value="In Progress">In Progress</option>
                                                                                                        <option value="Closed">Closed</option>
                                                                                                    </select>
                                                                                                    <button
                                                                                                        onClick={() => handleStatusSave(report.id)}
                                                                                                        className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-2 py-1 rounded"
                                                                                                    >
                                                                                                        Save
                                                                                                    </button>
                                                                                                    <button
                                                                                                        onClick={() => setEditingStatusReportId(null)}
                                                                                                        className="ml-2 text-xs text-gray-600 hover:underline"
                                                                                                    >
                                                                                                        Cancel
                                                                                                    </button>
                                                                                                </div>
                                                                                            ) : (
                                                                                                <button
                                                                                                    onClick={() => {
                                                                                                        setEditingStatusReportId(report.id);
                                                                                                        setNewStatus(report.status);
                                                                                                    }}
                                                                                                    className="mt-2 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 text-xs px-2 py-1 rounded border border-yellow-300"
                                                                                                >
                                                                                                    Edit Status
                                                                                                </button>
                                                                                            )}
                                                                                            <div className="mt-2">
                                                                                                <h6 className="font-medium text-blue-600">
                                                                                                    Comments
                                                                                                </h6>
                                                                                                <button
                                                                                                    onClick={() => openCommentModal(report.id)}
                                                                                                    className="text-blue-600 hover:underline text-xs"
                                                                                                >
                                                                                                    Add Comment
                                                                                                </button>
                                                                                                {report.reportDetails?.map((detail) => (
                                                                                                    <div
                                                                                                        key={detail.id}
                                                                                                        className="bg-gray-100 border border-gray-300 rounded p-2 mt-2"
                                                                                                    >
                                                                                                        <p className="text-gray-700">
                                                                                                            {detail.comment}
                                                                                                        </p>
                                                                                                        <p className="text-xs text-gray-400">
                                                                                                            Date:{' '}
                                                                                                            {new Date(
                                                                                                                detail.createDate
                                                                                                            ).toLocaleString()}
                                                                                                        </p>
                                                                                                        <p className="text-xs text-gray-400">
                                                                                                            By:{' '}
                                                                                                            {employeeNames[detail.employeeId] ||
                                                                                                                detail.employeeId}
                                                                                                        </p>
                                                                                                        {detail.employeeId ===
                                                                                                            currentEmployeeId && (
                                                                                                                <button
                                                                                                                    onClick={() =>
                                                                                                                        openCommentModal(
                                                                                                                            report.id,
                                                                                                                            detail.comment,
                                                                                                                            detail.id
                                                                                                                        )
                                                                                                                    }
                                                                                                                    className="text-blue-600 hover:underline text-xs"
                                                                                                                >
                                                                                                                    Edit Comment
                                                                                                                </button>
                                                                                                            )}
                                                                                                    </div>
                                                                                                ))}
                                                                                            </div>
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Add House Button */}
                                    <button
                                        onClick={() => {
                                            setSelectedLandlordId(landlord.id);
                                            setIsHouseModalVisible(true);
                                        }}
                                        className="mt-3 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded shadow text-sm"
                                    >
                                        Add House
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Pagination Controls */}
            <div className="flex justify-center items-center mt-6 gap-4">
                {currentPage > 1 && (
                    <button
                        onClick={goToPrevPage}
                        className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 px-4 py-2 rounded shadow"
                    >
                        Prev
                    </button>
                )}
                <span className="text-gray-600">
          Page {currentPage} of {totalPages}
        </span>
                {currentPage < totalPages && (
                    <button
                        onClick={goToNextPage}
                        className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 px-4 py-2 rounded shadow"
                    >
                        Next
                    </button>
                )}
            </div>

            {/* Add Landlord Button */}
            <div className="flex justify-center mt-8">
                <button
                    onClick={() => setIsLandlordModalVisible(true)}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded shadow"
                >
                    Add Landlord
                </button>
            </div>

            {/* ----------------- Modals ----------------- */}

            {/* 添加房东弹窗 */}
            {isLandlordModalVisible && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white border border-gray-300 rounded-lg shadow-2xl p-6 w-96">
                        <h3 className="text-2xl font-bold mb-4 text-gray-800">Add New Landlord</h3>
                        <input
                            type="text"
                            placeholder="First Name"
                            value={newLandlord.firstName}
                            onChange={(e) =>
                                setNewLandlord({ ...newLandlord, firstName: e.target.value })
                            }
                            className="w-full border border-gray-300 bg-white p-2 mb-2 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                        />
                        <input
                            type="text"
                            placeholder="Last Name"
                            value={newLandlord.lastName}
                            onChange={(e) =>
                                setNewLandlord({ ...newLandlord, lastName: e.target.value })
                            }
                            className="w-full border border-gray-300 bg-white p-2 mb-2 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                        />
                        <input
                            type="email"
                            placeholder="Email"
                            value={newLandlord.email}
                            onChange={(e) =>
                                setNewLandlord({ ...newLandlord, email: e.target.value })
                            }
                            className="w-full border border-gray-300 bg-white p-2 mb-2 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                        />
                        <input
                            type="text"
                            placeholder="Cell Phone"
                            value={newLandlord.cellPhone}
                            onChange={(e) =>
                                setNewLandlord({ ...newLandlord, cellPhone: e.target.value })
                            }
                            className="w-full border border-gray-300 bg-white p-2 mb-2 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                        />
                        <div className="flex justify-end">
                            <button
                                onClick={() => setIsLandlordModalVisible(false)}
                                className="mr-2 px-4 py-2 text-gray-600 hover:text-gray-800"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={addLandlord}
                                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded shadow"
                            >
                                Add
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 添加房屋弹窗 */}
            {isHouseModalVisible && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white border border-gray-300 rounded-lg shadow-2xl p-6 w-96">
                        <h3 className="text-2xl font-bold mb-4 text-gray-800">Add New House</h3>
                        <input
                            type="text"
                            placeholder="Address"
                            value={newHouse.address}
                            onChange={(e) =>
                                setNewHouse({ ...newHouse, address: e.target.value })
                            }
                            className="w-full border border-gray-300 bg-white p-2 mb-2 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                        />
                        <input
                            type="number"
                            placeholder="Max Occupant"
                            value={newHouse.maxOccupant}
                            onChange={(e) =>
                                setNewHouse({ ...newHouse, maxOccupant: e.target.value })
                            }
                            className="w-full border border-gray-300 bg-white p-2 mb-2 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                        />
                        <input
                            type="number"
                            placeholder="Beds"
                            value={newHouse.beds}
                            onChange={(e) =>
                                setNewHouse({ ...newHouse, beds: e.target.value })
                            }
                            className="w-full border border-gray-300 bg-white p-2 mb-2 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                        />
                        <input
                            type="number"
                            placeholder="Mattresses"
                            value={newHouse.mattresses}
                            onChange={(e) =>
                                setNewHouse({ ...newHouse, mattresses: e.target.value })
                            }
                            className="w-full border border-gray-300 bg-white p-2 mb-2 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                        />
                        <input
                            type="number"
                            placeholder="Tables"
                            value={newHouse.tables}
                            onChange={(e) =>
                                setNewHouse({ ...newHouse, tables: e.target.value })
                            }
                            className="w-full border border-gray-300 bg-white p-2 mb-2 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                        />
                        <input
                            type="number"
                            placeholder="Chairs"
                            value={newHouse.chairs}
                            onChange={(e) =>
                                setNewHouse({ ...newHouse, chairs: e.target.value })
                            }
                            className="w-full border border-gray-300 bg-white p-2 mb-2 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                        />
                        <div className="flex justify-end">
                            <button
                                onClick={() => setIsHouseModalVisible(false)}
                                className="mr-2 px-4 py-2 text-gray-600 hover:text-gray-800"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={addHouse}
                                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded shadow"
                            >
                                Add
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isCommentModalVisible && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white border border-gray-300 rounded-lg shadow-2xl p-6 w-96">
                        <h3 className="text-2xl font-bold mb-4 text-gray-800">
                            {isEdit ? "Edit Comment" : "Add Comment"}
                        </h3>
                        <textarea
                            placeholder="Comment"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            className="w-full border border-gray-300 bg-white p-2 mb-4 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                            rows="4"
                        />
                        <div className="flex justify-end">
                            <button
                                onClick={() => setIsCommentModalVisible(false)}
                                className="mr-2 px-4 py-2 text-gray-600 hover:text-gray-800"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCommentSubmit}
                                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded shadow"
                            >
                                {isEdit ? "Update" : "Submit"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isFacilityModalVisible && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white border border-gray-300 rounded-lg shadow-2xl p-6 w-96">
                        <h3 className="text-2xl font-bold mb-4 text-gray-800">Add New Facility</h3>
                        <input
                            type="text"
                            placeholder="Type"
                            value={newFacility.type}
                            onChange={(e) =>
                                setNewFacility({ ...newFacility, type: e.target.value })
                            }
                            className="w-full border border-gray-300 bg-white p-2 mb-2 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                        />
                        <input
                            type="text"
                            placeholder="Description"
                            value={newFacility.description}
                            onChange={(e) =>
                                setNewFacility({ ...newFacility, description: e.target.value })
                            }
                            className="w-full border border-gray-300 bg-white p-2 mb-2 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                        />
                        <input
                            type="number"
                            placeholder="Quantity"
                            value={newFacility.quantity}
                            onChange={(e) =>
                                setNewFacility({ ...newFacility, quantity: e.target.value })
                            }
                            className="w-full border border-gray-300 bg-white p-2 mb-2 rounded text-gray-800 focus:outline-none focus:border-blue-400"
                        />
                        <div className="flex justify-end">
                            <button
                                onClick={() => setIsFacilityModalVisible(false)}
                                className="mr-2 px-4 py-2 text-gray-600 hover:text-gray-800"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={addFacility}
                                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded shadow"
                            >
                                Add
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HRPage;
