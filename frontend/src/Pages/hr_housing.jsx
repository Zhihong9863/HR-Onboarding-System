import React, { useState, useEffect } from 'react';
import { useAuth } from "../context/AuthContext";

const HRPage = () => {
    const { user } = useAuth();
    const currentEmployeeId = user?.employeeId || "defaultEmployeeId";
    const token = localStorage.getItem("jwt");

    const [landlords, setLandlords] = useState([
        {
            id: 1,
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@example.com',
            cellPhone: '+1-555-1111',
            houses: [
                {
                    id: 1,
                    address: '123 Main St, NY',
                    maxOccupant: 4,
                    currentResidents: 0,
                    beds: 0,
                    tables: 0,
                    mattresses: 0,
                    chairs: 0,
                    employees: [],
                    facilities: [
                        {
                            id: 1,
                            type: 'Kitchen',
                            description: 'Modern kitchen with appliances',
                            quantity: 1,
                            facilityReports: [
                                {
                                    id: 1,
                                    title: 'Broken Sink',
                                    description: 'The kitchen sink is leaking',
                                    createDate: '2025-02-11T00:46:31',
                                    status: 'Pending',
                                    reportDetails: [
                                        {
                                            id: 1,
                                            employeeId: '65a2f9d3b0e7c12345678901',
                                            comment: 'Checked the pipes, needs replacement',
                                            createDate: '2025-02-11T00:46:35',
                                            createdBy: 'Alice Smith'
                                        }
                                    ].sort((a, b) => new Date(b.createDate) - new Date(a.createDate))
                                }
                            ].sort((a, b) => new Date(b.createDate) - new Date(a.createDate))
                        }
                    ]
                }
            ]
        }
    ]);

    const [employeeNames, setEmployeeNames] = useState({});
    const [isLandlordModalVisible, setIsLandlordModalVisible] = useState(false);
    const [isHouseModalVisible, setIsHouseModalVisible] = useState(false);
    const [isFacilityModalVisible, setIsFacilityModalVisible] = useState(false);
    const [isCommentModalVisible, setIsCommentModalVisible] = useState(false);

    const [selectedLandlordId, setSelectedLandlordId] = useState(null);
    const [selectedHouseId, setSelectedHouseId] = useState(null);
    const [selectedReportId, setSelectedReportId] = useState(null);
    const [selectedCommentId, setSelectedCommentId] = useState(null);
    const [isEdit, setIsEdit] = useState(false);

    const [newLandlord, setNewLandlord] = useState({ firstName: '', lastName: '', email: '', cellPhone: '', houses: [] });
    const [newHouse, setNewHouse] = useState({ address: '', maxOccupant: '', beds: 0, tables: 0, mattresses: 0, chairs: 0, employees: [] });
    const [newFacility, setNewFacility] = useState({ type: '', description: '', quantity: '' });
    const [commentText, setCommentText] = useState("");

    useEffect(() => {
        fetch('http://localhost:8080/houses/landlord', {
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("jwt")}`,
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
                "Authorization": `Bearer ${localStorage.getItem("jwt")}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ ids: employeeIds })
        })
            .then(response => response.json())
            .then(data => setEmployeeNames(data))
            .catch(error => console.error('Error fetching employee names:', error));
    };

    const addLandlord = () => {
        setLandlords([...landlords, { id: Date.now(), ...newLandlord }]);
        setNewLandlord({ firstName: '', lastName: '', email: '', cellPhone: '', houses: [] });
        setIsLandlordModalVisible(false);
    };

    const addHouse = () => {
        if (selectedLandlordId !== null) {
            const houseWithLandlord = { ...newHouse, landlordId: selectedLandlordId };
            fetch('http://localhost:8080/houses', {
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem("jwt")}`,
                    "Content-Type": "application/json"
                },
                method: 'POST',
                body: JSON.stringify(houseWithLandlord)
            })
                .then(response => {
                    if (!response.ok) {
                        return response.json().then(err => { throw new Error(err.message || 'Failed to add house'); });
                    }
                    return response.json();
                })
                .then(data => {
                    setLandlords(prevLandlords => prevLandlords.map(landlord =>
                        landlord.id === selectedLandlordId
                            ? { ...landlord, houses: [...landlord.houses, data] }
                            : landlord
                    ));
                    setNewHouse({ address: '', maxOccupant: '', beds: 0, tables: 0, mattresses: 0, chairs: 0, employees: [] });
                    setIsHouseModalVisible(false);
                })
                .catch(error => console.error('Error adding house:', error.message));
        }
    };

    const deleteHouse = (landlordId, houseId) => {
        fetch(`http://localhost:8080/houses/${houseId}`, {
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("jwt")}`,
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
                "Authorization": `Bearer ${localStorage.getItem("jwt")}`,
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

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <h2 className="text-2xl font-bold text-center mb-6">Landlords</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {landlords.map(landlord => (
                    <div key={landlord.id} className="bg-white rounded-lg shadow p-4">
                        <div className="mb-4 border-b pb-2">
                            <h3 className="text-xl font-semibold text-blue-600">
                                {landlord.firstName} {landlord.lastName}
                            </h3>
                            <p className="text-gray-600">Email: {landlord.email}</p>
                            <p className="text-gray-600">Phone: {landlord.cellPhone}</p>
                        </div>
                        <div>
                            <h4 className="text-lg font-medium text-gray-800 mb-2">Houses</h4>
                            {landlord.houses?.map(house => (
                                <div key={house.id} className="border rounded p-3 mb-3">
                                    <div className="flex justify-between items-center">
                                        <h5 className="text-lg font-semibold text-green-600">Address: {house.address}</h5>
                                        <button
                                            onClick={() => deleteHouse(landlord.id, house.id)}
                                            className="text-red-500 hover:text-red-700 text-sm"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                    <div className="mt-2 text-sm text-gray-700">
                                        <p>Residents: {house.employees?.length || 0}</p>
                                        <p>Beds: {house.beds}</p>
                                        <p>Mattresses: {house.mattresses}</p>
                                        <p>Tables: {house.tables}</p>
                                        <p>Chairs: {house.chairs}</p>
                                    </div>
                                    <div className="mt-3">
                                        <h6 className="font-medium text-gray-800">Facilities</h6>
                                        {house.facilities?.map(facility => (
                                            <div key={facility.id} className="border rounded p-2 mt-2">
                                                <p className="text-yellow-600 font-semibold">{facility.type}</p>
                                                <p className="text-gray-600">Description: {facility.description}</p>
                                                <p className="text-gray-600">Quantity: {facility.quantity}</p>
                                                <div className="mt-2">
                                                    <h6 className="text-red-600 font-semibold">Reports</h6>
                                                    {facility.facilityReports?.map(report => (
                                                        <div key={report.id} className="border-t pt-2 mt-2">
                                                            <p className="text-red-600 font-medium">{report.title}</p>
                                                            <p className="text-gray-600">Description: {report.description}</p>
                                                            <p className="text-gray-600">Status: {report.status}</p>
                                                            <p className="text-gray-600 text-xs">
                                                                Date: {new Date(report.createDate).toLocaleString()}
                                                            </p>
                                                            <p className="text-gray-600">By: {employeeNames[report.employeeId] || report.employeeId}</p>
                                                            <div className="mt-2">
                                                                <h6 className="font-medium text-purple-600">Comments</h6>
                                                                <button
                                                                    onClick={() => openCommentModal(report.id)}
                                                                    className="text-blue-500 hover:underline text-sm"
                                                                >
                                                                    Add Comment
                                                                </button>
                                                                {report.reportDetails?.map(detail => (
                                                                    <div key={detail.id} className="border rounded p-2 mt-2 bg-gray-50">
                                                                        <p className="text-sm text-gray-700">{detail.comment}</p>
                                                                        <p className="text-xs text-gray-500">
                                                                            Date: {new Date(detail.createDate).toLocaleString()}
                                                                        </p>
                                                                        <p className="text-xs text-gray-500">
                                                                            By: {employeeNames[detail.employeeId] || detail.employeeId}
                                                                        </p>
                                                                        {detail.employeeId === currentEmployeeId && (
                                                                            <button
                                                                                onClick={() => openCommentModal(report.id, detail.comment, detail.id)}
                                                                                className="text-blue-500 hover:underline text-xs"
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
                                        ))}
                                    </div>
                                    <button
                                        onClick={() => {
                                            setSelectedLandlordId(landlord.id);
                                            setIsHouseModalVisible(true);
                                        }}
                                        className="mt-3 bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 text-sm"
                                    >
                                        Add House
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            <div className="flex justify-center mt-6">
                <button
                    onClick={() => setIsLandlordModalVisible(true)}
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                >
                    Add Landlord
                </button>
            </div>

            {/* 添加房东弹窗 */}
            {isLandlordModalVisible && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white rounded-lg shadow-lg p-6 w-96">
                        <h3 className="text-xl font-semibold mb-4">Add New Landlord</h3>
                        <input
                            type="text"
                            placeholder="First Name"
                            value={newLandlord.firstName}
                            onChange={(e) => setNewLandlord({ ...newLandlord, firstName: e.target.value })}
                            className="w-full border p-2 mb-2 rounded"
                        />
                        <input
                            type="text"
                            placeholder="Last Name"
                            value={newLandlord.lastName}
                            onChange={(e) => setNewLandlord({ ...newLandlord, lastName: e.target.value })}
                            className="w-full border p-2 mb-2 rounded"
                        />
                        <input
                            type="email"
                            placeholder="Email"
                            value={newLandlord.email}
                            onChange={(e) => setNewLandlord({ ...newLandlord, email: e.target.value })}
                            className="w-full border p-2 mb-2 rounded"
                        />
                        <input
                            type="text"
                            placeholder="Cell Phone"
                            value={newLandlord.cellPhone}
                            onChange={(e) => setNewLandlord({ ...newLandlord, cellPhone: e.target.value })}
                            className="w-full border p-2 mb-2 rounded"
                        />
                        <div className="flex justify-end">
                            <button onClick={() => setIsLandlordModalVisible(false)} className="mr-2 px-4 py-2">
                                Cancel
                            </button>
                            <button onClick={addLandlord} className="bg-green-500 text-white px-4 py-2 rounded">
                                Add
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 添加房屋弹窗 */}
            {isHouseModalVisible && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white rounded-lg shadow-lg p-6 w-96">
                        <h3 className="text-xl font-semibold mb-4">Add New House</h3>
                        <input
                            type="text"
                            placeholder="Address"
                            value={newHouse.address}
                            onChange={(e) => setNewHouse({ ...newHouse, address: e.target.value })}
                            className="w-full border p-2 mb-2 rounded"
                        />
                        <input
                            type="number"
                            placeholder="Max Occupant"
                            value={newHouse.maxOccupant}
                            onChange={(e) => setNewHouse({ ...newHouse, maxOccupant: e.target.value })}
                            className="w-full border p-2 mb-2 rounded"
                        />
                        <input
                            type="number"
                            placeholder="Beds"
                            value={newHouse.beds}
                            onChange={(e) => setNewHouse({ ...newHouse, beds: e.target.value })}
                            className="w-full border p-2 mb-2 rounded"
                        />
                        <input
                            type="number"
                            placeholder="Mattresses"
                            value={newHouse.mattresses}
                            onChange={(e) => setNewHouse({ ...newHouse, mattresses: e.target.value })}
                            className="w-full border p-2 mb-2 rounded"
                        />
                        <input
                            type="number"
                            placeholder="Tables"
                            value={newHouse.tables}
                            onChange={(e) => setNewHouse({ ...newHouse, tables: e.target.value })}
                            className="w-full border p-2 mb-2 rounded"
                        />
                        <input
                            type="number"
                            placeholder="Chairs"
                            value={newHouse.chairs}
                            onChange={(e) => setNewHouse({ ...newHouse, chairs: e.target.value })}
                            className="w-full border p-2 mb-2 rounded"
                        />
                        <div className="flex justify-end">
                            <button onClick={() => setIsHouseModalVisible(false)} className="mr-2 px-4 py-2">
                                Cancel
                            </button>
                            <button onClick={addHouse} className="bg-blue-500 text-white px-4 py-2 rounded">
                                Add
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 评论弹窗 */}
            {isCommentModalVisible && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white rounded-lg shadow-lg p-6 w-96">
                        <h3 className="text-xl font-semibold mb-4">{isEdit ? "Edit Comment" : "Add Comment"}</h3>
                        <textarea
                            placeholder="Comment"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            className="w-full border p-2 mb-4 rounded"
                            rows="4"
                        ></textarea>
                        <div className="flex justify-end">
                            <button onClick={() => setIsCommentModalVisible(false)} className="mr-2 px-4 py-2">
                                Cancel
                            </button>
                            <button onClick={handleCommentSubmit} className="bg-blue-500 text-white px-4 py-2 rounded">
                                {isEdit ? "Update" : "Submit"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 添加设施弹窗（可按需开启） */}
            {isFacilityModalVisible && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white rounded-lg shadow-lg p-6 w-96">
                        <h3 className="text-xl font-semibold mb-4">Add New Facility</h3>
                        <input
                            type="text"
                            placeholder="Type"
                            value={newFacility.type}
                            onChange={(e) => setNewFacility({ ...newFacility, type: e.target.value })}
                            className="w-full border p-2 mb-2 rounded"
                        />
                        <input
                            type="text"
                            placeholder="Description"
                            value={newFacility.description}
                            onChange={(e) => setNewFacility({ ...newFacility, description: e.target.value })}
                            className="w-full border p-2 mb-2 rounded"
                        />
                        <input
                            type="number"
                            placeholder="Quantity"
                            value={newFacility.quantity}
                            onChange={(e) => setNewFacility({ ...newFacility, quantity: e.target.value })}
                            className="w-full border p-2 mb-2 rounded"
                        />
                        <div className="flex justify-end">
                            <button onClick={() => setIsFacilityModalVisible(false)} className="mr-2 px-4 py-2">
                                Cancel
                            </button>
                            <button onClick={addFacility} className="bg-blue-500 text-white px-4 py-2 rounded">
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
