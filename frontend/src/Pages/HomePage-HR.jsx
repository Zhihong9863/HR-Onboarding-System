import React, { useEffect, useState } from 'react';

const HRHomePage = () => {
    const [statusList, setStatusList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const mockDataFetch = () => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const data = [
                        { id: 1, name: 'Alice Chen', workAuthorization: 'F1/OPT', expirationDate: '2025-12-31', daysLeft: 420 },
                        { id: 2, name: 'Bob Li', workAuthorization: 'H1-B', expirationDate: '2024-08-15', daysLeft: 180 },
                        { id: 3, name: 'Charlie Wang', workAuthorization: 'F1/OPT STEM', expirationDate: '2025-05-10', daysLeft: 90 }
                    ];
                    resolve(data);
                }, 1000);
            });
        };

        mockDataFetch()
            .then((res) => {
                setStatusList(res);
                setLoading(false);
            })
            .catch((err) => {
                setError('Failed to fetch mock data.');
                setLoading(false);
            });
    }, []);

    if (loading) {
        return <div style={{
            display: "flex", justifyContent: "center", alignItems: "center",
            height: "100vh", fontSize: "20px"
        }}>Loading...</div>;
    }

    if (error) {
        return <div style={{
            display: "flex", justifyContent: "center", alignItems: "center",
            height: "100vh", fontSize: "20px", color: "red"
        }}>Error: {error}</div>;
    }

    return (
        <div style={{
            display: "flex", justifyContent: "center", alignItems: "center",
            height: "100vh", flexDirection: "column", textAlign: "center"
        }}>
            <h1>HR Home Page</h1>
            <p>Below is a mock table of employee visa statuses.</p>
            <table border="1" cellPadding="8" style={{
                borderCollapse: 'collapse', width: '60%', maxWidth: '700px',
                textAlign: "center"
            }}>
                <thead>
                <tr>
                    <th>Name</th>
                    <th>Work Authorization</th>
                    <th>Expiration Date</th>
                    <th>Days Left</th>
                </tr>
                </thead>
                <tbody>
                {statusList.map((item) => (
                    <tr key={item.id}>
                        <td>{item.name}</td>
                        <td>{item.workAuthorization}</td>
                        <td>{item.expirationDate}</td>
                        <td>{item.daysLeft}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default HRHomePage;