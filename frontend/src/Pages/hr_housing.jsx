import React, { useState, useEffect } from 'react';
import {Button, Collapse, List, Modal, Form, Input, Popconfirm, Select, Spin} from 'antd';
import { useAuth } from "../context/AuthContext";

const { Panel } = Collapse;

const credentials = btoa(`admin:admin`);


const HRPage = () => {
    const { user } = useAuth();
    const currentEmployeeId = user?.employeeId || "defaultEmployeeId";
    console.log("currentEmployeeId:"+currentEmployeeId);

    const [loading, setLoading] = useState(true);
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


    const fetchEmployeeNames = (employeeIds) => {
        if (employeeIds.length === 0) return;
        fetch("http://localhost:8081/employees/names", {
            method: "POST",
            headers: {
                "Authorization": `Basic ${credentials}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ ids: employeeIds })
        })
        .then(response => response.json())
        .then(data => setEmployeeNames(data))
        .catch(error => console.error('Error fetching employee names:', error));
    };

    const [employeeNames, setEmployeeNames] = useState({});
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isHouseModalVisible, setIsHouseModalVisible] = useState(false);
    const [isFacilityModalVisible, setIsFacilityModalVisible] = useState(false);
    const [selectedLandlordId, setSelectedLandlordId] = useState(null);
    const [selectedHouseId, setSelectedHouseId] = useState(null);
    const [newLandlord, setNewLandlord] = useState({ firstName: '', lastName: '', email: '', cellPhone: '', houses: [] });
    const [newHouse, setNewHouse] = useState({ address: '', maxOccupant: '' ,beds: 0, tables: 0, mattresses: 0, chairs: 0, employees: [] });
    const [newFacility, setNewFacility] = useState({ type: '', description: '', quantity: '' });
    const [form] = Form.useForm();
    const [houseForm] = Form.useForm();
    const [facilityForm] = Form.useForm();
    const [isCommentModalVisible, setIsCommentModalVisible] = useState(false);
    const [selectedReportId, setSelectedReportId] = useState(null);
    const [commentText, setCommentText] = useState("");
    const [isEdit, setIsEdit] = useState(false);
    const [selectedCommentId, setSelectedCommentId] = useState(null);
    const [isStatusModalVisible, setIsStatusModalVisible] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState("open");


    useEffect(() => {
        fetch('http://localhost:8080/houses/landlord', {
            headers: {
                "Authorization": `Basic ${credentials}`,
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
                setLoading(false);
            })
            .catch(error => {
                console.error('Error fetching landlords:', error);
                setLoading(false);});
    }, []);

    if (loading) {
        return <Spin size="large" className="flex justify-center items-center min-h-screen" />;
    }

    const addLandlord = () => {
        setLandlords([...landlords, { id: Date.now(), ...newLandlord }]);
        setIsModalVisible(false);
        setNewLandlord({ firstName: '', lastName: '', email: '', cellPhone: '', houses: [] });
        form.resetFields();
    };



    const openCommentModal = (reportId, existingComment = "", commentId = null) => {
        setSelectedReportId(reportId);
        setCommentText(existingComment);
        setIsEdit(!!existingComment);
        setSelectedCommentId(commentId);
        setIsCommentModalVisible(true);
    };

    const   open = () => {

        setIsCommentModalVisible(true);
    }

    const addHouse = () => {
        if (selectedLandlordId !== null) {
            const houseWithLandlord = { ...newHouse, landlordId: selectedLandlordId };
            fetch('http://localhost:8080/houses', {
                headers: {
                    "Authorization": `Basic ${credentials}`,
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
                setIsHouseModalVisible(false);
                setNewHouse({ address: '', maxOccupant: '', beds: 0, tables: 0, mattresses: 0, chairs: 0, employees: [] });
                houseForm.resetFields();
            })
            .catch(error => console.error('Error adding house:', error.message));
        }
    };

    const deleteHouse = (landlordId, houseId) => {
        fetch(`http://localhost:8080/houses/${houseId}`, {
            headers: {
                "Authorization": `Basic ${credentials}`,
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
            .then(data => {
                console.log(data);
                setLandlords(prevLandlords => prevLandlords.map(landlord =>
                    landlord.id === landlordId
                        ? { ...landlord, houses: landlord.houses.filter(house => house.id !== houseId) }
                        : landlord
                ));
            })
            .catch(error => console.error('Error deleting house:', error.message));
    };

    const handleCommentSubmit = () => {
        if (!selectedReportId || !commentText.trim()) return;

        const method = isEdit ? "PATCH" : "POST";
        const url = "http://localhost:8080/houses/facility-report-details";
        const requestBody = isEdit ?
            { id: selectedCommentId, comment: commentText } :
            { employeeId: currentEmployeeId, comment: commentText, facilityReport: { id: selectedReportId } };

        fetch(url, {
            method: method,
            headers: {
                "Authorization": `Basic ${credentials}`,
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
                                            : [newComment,...report.reportDetails]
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

    const editStatus = () => {
        if (!selectedReportId || !selectedStatus) return;

        fetch(`http://localhost:8080/houses/facility-reports`, {
            method: "PATCH",
            headers: {
                "Authorization": `Basic ${credentials}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ id: selectedReportId, status: selectedStatus })
        })
            .then(response => response.json())
            .then(() => {
                setIsStatusModalVisible(false);
                setSelectedReportId(null);
                setLandlords(prevLandlords => prevLandlords.map(landlord => ({
                    ...landlord,
                    houses: landlord.houses.map(house => ({
                        ...house,
                        facilities: house.facilities.map(facility => ({
                            ...facility,
                            facilityReports: facility.facilityReports.map(report => {
                                if (report.id === selectedReportId) {
                                    return { ...report, status: selectedStatus };
                                }
                                return report;
                            })
                        }))
                    }))
                })));
            })
            .catch(error => console.error('Error updating status:', error));
    }

    //
    // const addFacility = () => {
    //     if (selectedHouseId !== null) {
    //         setLandlords(prevLandlords => prevLandlords.map(landlord => ({
    //             ...landlord,
    //             houses: landlord.houses.map(house =>
    //                 house.id === selectedHouseId
    //                     ? { ...house, facilities: [...house.facilities, { id: Date.now(), ...newFacility }] }
    //                     : house
    //             )
    //         })));
    //         setIsFacilityModalVisible(false);
    //         setNewFacility({ type: '', description: '', quantity: 1 });
    //     }
    // };

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <h2 className="text-xl font-bold mb-4">Landlords</h2>
            <Collapse accordion className="bg-white rounded shadow">
                {landlords.map((landlord) => (
                    <Panel header={<span className="text-lg font-semibold text-blue-600">{landlord.firstName} {landlord.lastName}'s houses</span>} key={landlord.id}>

                        <p className="text-gray-700">Landlord Email: {landlord.email}</p>
                        <p className="text-gray-700">Landlord Phone: {landlord.cellPhone}</p>
                        <h3 className="text-lg font-semibold mt-4">Houses</h3>
                        <Collapse className="bg-gray-50 rounded">
                            {landlord.houses?.map((house) => (
                                <Panel
                                    header={<span className="text-lg font-medium text-green-600">Address: {house.address}</span>}
                                    key={house.id}>
                                    <p><strong>Address:</strong> {house.address}</p>
                                    <p><strong>Number of Current Residents:</strong> {house.employees?.length || 0}</p>
                                    <p><strong>Number of beds:</strong> {house.beds}</p>
                                    <p><strong>Number of mattresses:</strong> {house.mattresses}</p>
                                    <p><strong>Number of tables:</strong> {house.tables}</p>
                                    <p><strong>Number of chairs:</strong> {house.chairs}</p>
                                    {/*<Button onClick={() => {*/}
                                    {/*    setSelectedHouseId(house.id);*/}
                                    {/*    setIsFacilityModalVisible(true);*/}
                                    {/*}} type="default" className="mt-2">*/}
                                    {/*    Add Facility*/}
                                    {/*</Button>*/}
                                    <h4 className="text-lg font-semibold mt-4">Facilities</h4>
                                    <Collapse className="bg-gray-50 rounded">
                                        {house.facilities?.map((facility) => (
                                            <Panel header={<span
                                                className="text-md font-medium text-yellow-600">{facility.type}</span>}
                                                   key={facility.id}>
                                                <p><strong>Description:</strong> {facility.description}</p>
                                                <p><strong>Quantity:</strong> {facility.quantity}</p>
                                                <h5 className="text-lg font-semibold mt-4">Facility report</h5>
                                                <Collapse className="bg-gray-50 rounded">
                                                    {facility.facilityReports?.map((report) => (
                                                        <Panel header={<span
                                                            className="text-md font-medium text-red-600">{report.title}</span>}
                                                               key={report.id}>
                                                            <p><strong>Description:</strong> {report.description}</p>
                                                            <p><strong>Status:</strong> {report.status}</p>
                                                            <p><strong>Date:</strong> {new Date(report.createDate).toLocaleString()}</p>
                                                            <p><strong>Who:</strong> {employeeNames[report.employeeId] || report.employeeId}</p>


                                                            <Button onClick={() => {setIsStatusModalVisible(true);setSelectedReportId(report.id)}}>Edit status</Button>
                                                            <h5 className="text-lg font-semibold mt-4">Comments</h5>
                                                            <Button onClick={() => openCommentModal(report.id)}>Add Comment</Button>
                                                            <Collapse className="bg-gray-50 rounded">
                                                                {report.reportDetails.map((detail) => (
                                                                    <Panel header={<span
                                                                        className="text-md font-medium text-purple-600">{new Date(detail.createDate).toLocaleString()}</span>}
                                                                           key={detail.id}>
                                                                        <p><strong>Content:</strong> {detail.comment}</p>
                                                                        <p><strong>Date:</strong> {new Date(detail.createDate).toLocaleString()}</p>
                                                                        <p><strong>Who:</strong> {employeeNames[detail.employeeId] || detail.employeeId}</p>
                                                                        {detail.employeeId === currentEmployeeId && (
                                                                            <Button onClick={() => openCommentModal(report.id, detail.comment, detail.id)}>Edit Comment</Button>
                                                                        )}
                                                                    </Panel>
                                                                ))}
                                                            </Collapse>
                                                        </Panel>
                                                    ))}
                                                </Collapse>
                                            </Panel>
                                        ))}
                                    </Collapse>
                                    <h4 className="text-lg font-semibold mt-4">Employees</h4>
                                    <Collapse className="bg-gray-50 rounded">
                                        {house.employees.map((employee) => (
                                            <Panel header={<span
                                                className="text-md font-medium text-purple-600">{employee.preferredName}</span>}
                                                   key={employee.id}>


                                                <p><strong>Name:</strong><a href={`/employee/${employee.employeeId}`}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer">
                                                    {employee.lastName} {employee.firstName}
                                                </a></p>
                                                <p><strong>Phone:</strong> {employee.cellPhone}</p>
                                                <p><strong>Email:</strong> {employee.email}</p>
                                                <p><strong>Car:</strong> {employee.car || "N/A"}</p>
                                            </Panel>
                                        ))}
                                    </Collapse>
                                    <Popconfirm title="Sure to delete?"
                                                onConfirm={() => deleteHouse(landlord.id, house.id)}>
                                    <Button type="danger" className="mt-2">Delete house</Button>
                                    </Popconfirm>
                                </Panel>
                            ))}
                        </Collapse>
                        <Button onClick={() => { setSelectedLandlordId(landlord.id); setIsHouseModalVisible(true); }} type="default" className="mt-2">
                            Add a House
                        </Button>
                    </Panel>
                ))}
            </Collapse>
            <Modal title={isEdit ? "Edit Comment" : "Add Comment"} visible={isCommentModalVisible} onOk={handleCommentSubmit} onCancel={() => setIsCommentModalVisible(false)}>
                <Form layout="vertical">
                    <Form.Item label="Comment">
                        <Input.TextArea value={commentText} onChange={(e) => setCommentText(e.target.value)} />
                    </Form.Item>
                </Form>
            </Modal>
            <Button onClick={() => setIsModalVisible(true)} type="primary" className="mt-4">
                Add a Landlord
            </Button>
            <Modal title="Add New Landlord" visible={isModalVisible} onOk={addLandlord} onCancel={() => setIsModalVisible(false)}>
                <Form layout="vertical" form={form}>
                    <Form.Item label="First Name" name="firstName">
                        <Input onChange={(e) => setNewLandlord({ ...newLandlord, firstName: e.target.value })} />
                    </Form.Item>
                    <Form.Item label="Last Name" name="lastName">
                        <Input onChange={(e) => setNewLandlord({ ...newLandlord, lastName: e.target.value })} />
                    </Form.Item>
                    <Form.Item label="Email" name="email">
                        <Input onChange={(e) => setNewLandlord({ ...newLandlord, email: e.target.value })} />
                    </Form.Item>
                    <Form.Item label="Phone" name="cellPhone">
                        <Input onChange={(e) => setNewLandlord({ ...newLandlord, cellPhone: e.target.value })} />
                    </Form.Item>
                </Form>
            </Modal>
            <Modal title="Add New House" visible={isHouseModalVisible} onOk={addHouse} onCancel={() => setIsHouseModalVisible(false)}>
                <Form layout="vertical" form={houseForm}>
                    <Form.Item label="Address" name="address">
                        <Input onChange={(e) => setNewHouse({ ...newHouse, address: e.target.value })} />
                    </Form.Item>
                    <Form.Item label="Max Occupant" name="maxOccupant">
                        <Input type="number" onChange={(e) => setNewHouse({ ...newHouse, maxOccupant: e.target.value })} />
                    </Form.Item>
                    <Form.Item label="Beds" name="beds">
                        <Input type="number" onChange={(e) => setNewHouse({ ...newHouse, beds: e.target.value })} />
                    </Form.Item>
                    <Form.Item label="Mattresses" name="mattresses">
                        <Input type="number" onChange={(e) => setNewHouse({ ...newHouse, mattresses: e.target.value })} />
                    </Form.Item>
                    <Form.Item label="Tables" name="tables">
                        <Input type="number" onChange={(e) => setNewHouse({ ...newHouse, tables: e.target.value })} />
                    </Form.Item>
                    <Form.Item label="Chairs" name="chairs">
                        <Input type="number" onChange={(e) => setNewHouse({ ...newHouse, chairs: e.target.value })} />
                    </Form.Item>
                </Form>
            </Modal>
            {/*<Modal title="Add New facility" visible={isFacilityModalVisible} onOk={addFacility} onCancel={() => setIsFacilityModalVisible(false)}>*/}
            {/*    <Form layout="vertical" form={facilityForm}>*/}
            {/*        <Form.Item label="Type" name="type">*/}
            {/*            <Input onChange={(e) => setNewFacility({ ...newFacility, type: e.target.value })} />*/}
            {/*        </Form.Item>*/}
            {/*        <Form.Item label="Description" name="description">*/}
            {/*            <Input onChange={(e) => setNewFacility({ ...newFacility, description: e.target.value })} />*/}
            {/*        </Form.Item>*/}
            {/*        <Form.Item label="Quantity" name="quantity">*/}
            {/*            <Input type="number" onChange={(e) => setNewFacility({ ...newFacility, quantity: e.target.value })} />*/}
            {/*       </Form.Item>*/}
            {/*    </Form>*/}
            {/*</Modal>*/}
            <Modal title="Edit Status" visible={isStatusModalVisible} onOk={editStatus} onCancel={() => setIsStatusModalVisible(false)}>
                <Form layout="vertical">
                    <Form.Item label="Select Status">
                        <Select value={selectedStatus} onChange={setSelectedStatus}>
                            <Option value="open">Open</Option>
                            <Option value="in progressing">In Progressing</Option>
                            <Option value="done">Done</Option>
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default HRPage;
