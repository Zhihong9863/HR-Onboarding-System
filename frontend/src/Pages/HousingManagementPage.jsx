// src/Pages/HousingManagementPage.jsx
import React, { useState, useEffect } from "react";

function HousingManagementPage() {
    const [houses, setHouses] = useState([]);
    const [selectedHouse, setSelectedHouse] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate fetching houses data
        setTimeout(() => {
            const fakeHouses = [
                {
                    id: 101,
                    address: "1234 Main St, Apt 2, NY",
                    landlordName: "John Landlord",
                    landlordPhone: "123-456-7890",
                    landlordEmail: "landlord@mail.com",
                    residents: [
                        { name: "Alice", phone: "111-222-3333", car: "Toyota Corolla" },
                        { name: "Bob", phone: "444-555-6666", car: "Honda Civic" }
                    ],
                    facilityReports: [
                        { id: 1, title: "Broken Heater", status: "Open" },
                        { id: 2, title: "Leaky Faucet", status: "In Progress" }
                    ]
                },
                {
                    id: 102,
                    address: "5678 Second St, Apt 5, NJ",
                    landlordName: "Michael Landlord",
                    landlordPhone: "999-888-7777",
                    landlordEmail: "mike@mail.com",
                    residents: [],
                    facilityReports: []
                }
            ];
            setHouses(fakeHouses);
            setLoading(false);
        }, 1000);
    }, []);

    const handleSelectHouse = (house) => {
        if (selectedHouse && selectedHouse.id === house.id) {
            // If we click the same house again, collapse its details
            setSelectedHouse(null);
        } else {
            setSelectedHouse(house);
        }
    };

    if (loading) {
        return <div className="p-4">Loading...</div>;
    }

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">Housing Management</h1>

            <div className="space-y-4">
                {houses.map((house) => (
                    <div key={house.id} className="border p-3 rounded">
                        <div className="flex justify-between items-center">
                            <div>
                                <p><strong>Address:</strong> {house.address}</p>
                                <p><strong>Landlord:</strong> {house.landlordName} ({house.landlordPhone})</p>
                            </div>
                            <button
                                onClick={() => handleSelectHouse(house)}
                                className="bg-blue-500 text-white px-3 py-1 rounded"
                            >
                                {selectedHouse && selectedHouse.id === house.id
                                    ? "Hide Details"
                                    : "Show Details"}
                            </button>
                        </div>

                        {selectedHouse && selectedHouse.id === house.id && (
                            <div className="mt-3 bg-gray-50 p-3 border rounded">
                                <h2 className="font-medium mb-2">House Details</h2>
                                <p><strong>Landlord Email:</strong> {house.landlordEmail}</p>
                                <hr className="my-2" />

                                <h3 className="font-medium">Residents:</h3>
                                {house.residents.length === 0 ? (
                                    <p className="mb-2">No residents yet.</p>
                                ) : (
                                    <ul className="list-disc list-inside mb-2">
                                        {house.residents.map((r, idx) => (
                                            <li key={idx}>
                                                {r.name} - {r.phone} - {r.car}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <hr className="my-2" />

                                <h3 className="font-medium">Facility Reports:</h3>
                                {house.facilityReports.length === 0 ? (
                                    <p>No facility reports.</p>
                                ) : (
                                    <ul className="list-disc list-inside">
                                        {house.facilityReports.map((rep) => (
                                            <li key={rep.id}>
                                                {rep.title} - Status: {rep.status}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default HousingManagementPage;