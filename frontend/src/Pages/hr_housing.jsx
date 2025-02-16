import React, { useState, useEffect } from 'react';
import { Button, Collapse, List, Modal, Form, Input, Popconfirm } from 'antd';

const { Panel } = Collapse;

const credentials = btoa(`admin:admin`);

const HRPage = () => {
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

    useEffect(() => {
        fetch('http://localhost:8080/houses/landlord',
            {headers: {
                "Authorization": `Basic ${credentials}`,
                "Content-Type": "application/json"
            }})
            .then(response => response.json())
            .then(data => setLandlords(data))
            .catch(error => console.error('Error fetching landlords:', error));
    }, []);

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isHouseModalVisible, setIsHouseModalVisible] = useState(false);
    const [isFacilityModalVisible, setIsFacilityModalVisible] = useState(false);
    const [selectedLandlordId, setSelectedLandlordId] = useState(null);
    const [selectedHouseId, setSelectedHouseId] = useState(null);
    const [newLandlord, setNewLandlord] = useState({ firstName: '', lastName: '', email: '', cellPhone: '', houses: [] });
    const [newHouse, setNewHouse] = useState({ address: '', maxOccupant: '' });
    const [newFacility, setNewFacility] = useState({ type: '', description: '', quantity: '' });
    const [form] = Form.useForm();
    const [houseForm] = Form.useForm();
    const [facilityForm] = Form.useForm();

    const addLandlord = () => {
        setLandlords([...landlords, { id: Date.now(), ...newLandlord }]);
        setIsModalVisible(false);
        setNewLandlord({ firstName: '', lastName: '', email: '', cellPhone: '', houses: [] });
        form.resetFields();
    };

    const addHouse = () => {
        if (selectedLandlordId !== null) {
            setLandlords(prevLandlords => prevLandlords.map(landlord =>
                landlord.id === selectedLandlordId
                    ? { ...landlord, houses: [...landlord.houses, { id: Date.now(), ...newHouse, currentResidents: 0, facilities: [] }] }
                    : landlord
            ));
            setIsHouseModalVisible(false);
            setNewHouse({ address: '', maxOccupant: '' });
            houseForm.resetFields();
        }
    };

    const deleteHouse = (landlordId, houseId) => {
        setLandlords(prevLandlords => prevLandlords.map(landlord =>
            landlord.id === landlordId
                ? { ...landlord, houses: landlord.houses.filter(house => house.id !== houseId) }
                : landlord
        ));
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
            setIsFacilityModalVisible(false);
            setNewFacility({ type: '', description: '', quantity: 1 });
        }
    };

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <h2 className="text-xl font-bold mb-4">Landlords</h2>
            <Collapse accordion className="bg-white rounded shadow">
                {landlords.map((landlord) => (
                    <Panel header={<span className="text-lg font-semibold text-blue-600">{landlord.firstName} {landlord.lastName}</span>} key={landlord.id}>
                        <p className="text-gray-700">Email: {landlord.email}</p>
                        <p className="text-gray-700">Phone: {landlord.cellPhone}</p>
                        <h3 className="text-lg font-semibold mt-4">Houses</h3>
                        <Collapse className="bg-gray-50 rounded">
                            {landlord.houses.map((house) => (
                                <Panel
                                    header={<span className="text-lg font-medium text-green-600">{house.address}</span>}
                                    key={house.id}>
                                    <p><strong>Address:</strong> {house.address}</p>
                                    <p><strong>Number of Current Residents:</strong> {house.currentResidents}</p>
                                    <p><strong>Number of beds:</strong> {house.beds}</p>
                                    <p><strong>Number of mattresses:</strong> {house.mattresses}</p>
                                    <p><strong>Number of tables:</strong> {house.tables}</p>
                                    <p><strong>Number of chairs:</strong> {house.chairs}</p>
                                    <Button onClick={() => {setSelectedHouseId(house.id);setIsFacilityModalVisible(true);}} type="default" className="mt-2">
                                        Add Facility
                                    </Button>
                                    <h4 className="text-lg font-semibold mt-4">Facilities</h4>
                                    <Collapse className="bg-gray-50 rounded">
                                        {house.facilities.map((facility) => (
                                            <Panel header={<span
                                                className="text-md font-medium text-yellow-600">{facility.type}</span>}
                                                   key={facility.id}>
                                                <p><strong>Description:</strong> {facility.description}</p>
                                                <p><strong>Quantity:</strong> {facility.quantity}</p>
                                                <h5 className="text-lg font-semibold mt-4">Facility report</h5>
                                                <Collapse className="bg-gray-50 rounded">
                                                    {facility.facilityReports.map((report) => (
                                                        <Panel header={<span
                                                            className="text-md font-medium text-red-600">{report.title}</span>}
                                                               key={report.id}>
                                                            <p><strong>Description:</strong> {report.description}</p>
                                                            <p><strong>Status:</strong> {report.status}</p>
                                                            <p><strong>Date:</strong> {new Date(report.createDate).toLocaleString()}</p>
                                                            <h5 className="text-lg font-semibold mt-4">Comments</h5>
                                                            <Collapse className="bg-gray-50 rounded">
                                                                {report.reportDetails.map((detail) => (
                                                                    <Panel header={<span
                                                                        className="text-md font-medium text-purple-600">{detail.createdBy}</span>}
                                                                           key={detail.id}>
                                                                        <p><strong>Comment:</strong> {detail.comment}</p>
                                                                        <p><strong>Date:</strong> {new Date(detail.createDate).toLocaleString()}</p>
                                                                        <p><strong>Who:</strong> {detail.employeeId}</p>
                                                                    </Panel>
                                                                ))}
                                                            </Collapse>
                                                        </Panel>
                                                    ))}
                                                </Collapse>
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
                </Form>
            </Modal>
            <Modal title="Add New facility" visible={isFacilityModalVisible} onOk={addFacility} onCancel={() => setIsFacilityModalVisible(false)}>
                <Form layout="vertical" form={facilityForm}>
                    <Form.Item label="Type" name="type">
                        <Input onChange={(e) => setNewFacility({ ...newFacility, type: e.target.value })} />
                    </Form.Item>
                    <Form.Item label="Description" name="description">
                        <Input onChange={(e) => setNewFacility({ ...newFacility, description: e.target.value })} />
                    </Form.Item>
                    <Form.Item label="Quantity" name="quantity">
                        <Input type="number" onChange={(e) => setNewFacility({ ...newFacility, quantity: e.target.value })} />
                   </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default HRPage;
