import React, { useState, useEffect } from 'react';
import { Button, Collapse, List, Modal, Form, Input, Popconfirm } from 'antd';

const { Panel } = Collapse;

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
                                    ]
                                }
                            ]
                        }
                    ]
                }
            ]
        }
    ]);

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isHouseModalVisible, setIsHouseModalVisible] = useState(false);
    const [newLandlord, setNewLandlord] = useState({ firstName: '', lastName: '', email: '', cellPhone: '', houses: [] });
    const [newHouse, setNewHouse] = useState({ address: '', maxOccupant: '' });
    const [form] = Form.useForm();
    const [houseForm] = Form.useForm();

    const addLandlord = () => {
        setLandlords([...landlords, { id: Date.now(), ...newLandlord }]);
        setIsModalVisible(false);
        setNewLandlord({ firstName: '', lastName: '', email: '', cellPhone: '', houses: [] });
        form.resetFields();
    };

    const addHouse = (landlordId) => {
        setLandlords(prevLandlords => prevLandlords.map(landlord =>
            landlord.id === landlordId
                ? { ...landlord, houses: [...landlord.houses, { id: Date.now(), ...newHouse, currentResidents: 0, facilities: [] }] }
                : landlord
        ));
        setIsHouseModalVisible(false);
        setNewHouse({ address: '', maxOccupant: '' });
        houseForm.resetFields();
    };

    return (
        <div>
            <h2>Landlords</h2>
            <Collapse accordion>
                {landlords.map((landlord) => (
                    <Panel header={<span style={{ color: 'white' }}>{landlord.firstName} {landlord.lastName}</span>} key={landlord.id}>
                        <p>Email: {landlord.email}</p>
                        <p>Phone: {landlord.cellPhone}</p>
                        <h3>Houses</h3>
                        <Collapse>
                            {landlord.houses.map((house) => (
                                <Panel header={<span style={{ color: 'black' }}>Address: {house.address}</span>} key={house.id}>
                                    <p><strong>Address:</strong> {house.address}</p>
                                    <p><strong>Number of Current Residents:</strong> {house.currentResidents}</p>
                                    <h4>Facilities</h4>
                                    <List
                                        dataSource={house.facilities}
                                        renderItem={(facility) => (
                                            <List.Item>
                                                {facility.type}: {facility.description} (x{facility.quantity})
                                            </List.Item>
                                        )}
                                    />
                                    <Popconfirm title="Sure to delete?" onConfirm={() => console.log('Delete house', house.id)}>
                                        <Button type="danger">Delete</Button>
                                    </Popconfirm>
                                </Panel>
                            ))}
                        </Collapse>
                        <Button onClick={() => setIsHouseModalVisible(true)}>Add a House</Button>
                        <Modal title="Add New House" visible={isHouseModalVisible} onOk={() => addHouse(landlord.id)} onCancel={() => setIsHouseModalVisible(false)}>
                            <Form layout="vertical" form={houseForm}>
                                <Form.Item label="Address" name="address">
                                    <Input onChange={(e) => setNewHouse({ ...newHouse, address: e.target.value })} />
                                </Form.Item>
                                <Form.Item label="Max Occupant" name="maxOccupant">
                                    <Input type="number" onChange={(e) => setNewHouse({ ...newHouse, maxOccupant: e.target.value })} />
                                </Form.Item>
                            </Form>
                        </Modal>
                    </Panel>
                ))}
            </Collapse>
            <Button onClick={() => setIsModalVisible(true)} type="primary" style={{ marginTop: 16 }}>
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
        </div>
    );
};

export default HRPage;
