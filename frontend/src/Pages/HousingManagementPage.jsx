// src/Pages/HousingManagementPage.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

function HousingManagementPage() {
    const { user } = useAuth();
    const token = localStorage.getItem("jwt"); // 或直接从 user / context 中取
    const [houses, setHouses] = useState([]);
    const [selectedHouse, setSelectedHouse] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // TODO: 如果要从后端获取真实数据，替换下面的 setTimeout + fakeHouses
        // 示例：
        // fetch("http://localhost:8080/houses/all", {
        //   headers: {
        //     Authorization: `Bearer ${token}`
        //   }
        // })
        //   .then((res) => res.json())
        //   .then((data) => {
        //     setHouses(data);
        //     setLoading(false);
        //   })
        //   .catch((err) => {
        //     console.error("Error fetching houses:", err);
        //     setLoading(false);
        //   });

        // 这里先模拟 1 秒后返回假数据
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
    }, [token]);

    const handleSelectHouse = (house) => {
        if (selectedHouse && selectedHouse.id === house.id) {
            // If we click the same house again, collapse its details
            setSelectedHouse(null);
        } else {
            setSelectedHouse(house);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100">
                <p className="text-lg font-semibold">Loading housing data...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-5xl mx-auto">
                <h1 className="text-3xl font-bold mb-6 text-center">Housing Management</h1>

                {houses.length === 0 ? (
                    <div className="text-center text-gray-500">No houses available.</div>
                ) : (
                    <div className="space-y-4">
                        {houses.map((house) => {
                            const isSelected = selectedHouse && selectedHouse.id === house.id;
                            return (
                                <div
                                    key={house.id}
                                    className="bg-white shadow p-4 rounded border border-gray-100"
                                >
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <p className="font-semibold text-lg text-blue-700">
                                                {house.address}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Landlord: {house.landlordName} ({house.landlordPhone})
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleSelectHouse(house)}
                                            className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 focus:outline-none"
                                        >
                                            {isSelected ? "Hide Details" : "Show Details"}
                                        </button>
                                    </div>

                                    {isSelected && (
                                        <div className="mt-4 bg-gray-50 border rounded p-3">
                                            <h2 className="font-medium text-gray-800 mb-2">House Details</h2>
                                            <p className="text-sm text-gray-700 mb-1">
                                                <strong>Landlord Email:</strong> {house.landlordEmail}
                                            </p>

                                            <div className="mt-3">
                                                <h3 className="font-medium text-md text-gray-800">Residents:</h3>
                                                {house.residents.length === 0 ? (
                                                    <p className="text-sm text-gray-500 mb-2">
                                                        No residents yet.
                                                    </p>
                                                ) : (
                                                    <ul className="list-disc list-inside mb-2 text-sm">
                                                        {house.residents.map((r, idx) => (
                                                            <li key={idx}>
                                                                <span className="text-gray-800 font-medium">{r.name}</span>
                                                                {" - "}
                                                                <span className="text-gray-600">{r.phone}</span>
                                                                {" - "}
                                                                <span className="text-gray-600 italic">{r.car}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </div>

                                            <div className="mt-3">
                                                <h3 className="font-medium text-md text-gray-800">
                                                    Facility Reports:
                                                </h3>
                                                {house.facilityReports.length === 0 ? (
                                                    <p className="text-sm text-gray-500">No facility reports.</p>
                                                ) : (
                                                    <ul className="list-disc list-inside text-sm space-y-1">
                                                        {house.facilityReports.map((rep) => (
                                                            <li key={rep.id}>
                                <span className="text-gray-800 font-medium">
                                  {rep.title}
                                </span>
                                                                {" - "}
                                                                <span className="text-gray-600">
                                  Status: {rep.status}
                                </span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default HousingManagementPage;
