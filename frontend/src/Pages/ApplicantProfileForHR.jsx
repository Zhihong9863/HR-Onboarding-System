import React, { useEffect, useState } from "react";

function ApplicantProfileForHR({ applicantId }) {
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!applicantId) {
            setError("Invalid applicant ID.");
            setLoading(false);
            return;
        }

        setLoading(true);

        const token = localStorage.getItem("jwt");
        fetch(`http://localhost:8080/employees/profile/${applicantId}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`Failed to load applicant profile: ${res.status}`);
                }
                return res.json();
            })
            .then((data) => {
                setProfileData(data);
                setError("");
            })
            .catch((err) => {
                setError(err.message);
                console.error("Error loading applicant profile:", err);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [applicantId]);

    if (loading) {
        return <div>Loading applicant profile...</div>;
    }
    if (error) {
        return <div style={{ color: "red" }}>Error: {error}</div>;
    }
    if (!profileData) {
        return <div>No data found for this applicant.</div>;
    }

    // 解构出关键字段，做只读显示
    const {
        firstName,
        middleName,
        lastName,
        preferredName,
        email,
        cellPhone,
        alternatePhone,
        gender,
        ssn,
        dob,
        driverLicense,
        driverLicenseExpiration,
        contacts,
        addresses,
        visaStatuses,
        visaDocuments,
        profilePictureUrl
    } = profileData;

    return (
        <div style={{ padding: 16 }}>
            <h2>Applicant Profile (Read-Only)</h2>

            {/* 头像 */}
            {profilePictureUrl && (
                <div style={{ marginBottom: 8 }}>
                    <img
                        src={profilePictureUrl}
                        alt="Applicant"
                        style={{ width: 150, height: 150, objectFit: "cover" }}
                    />
                </div>
            )}

            <p><strong>First Name:</strong> {firstName}</p>
            <p><strong>Middle Name:</strong> {middleName}</p>
            <p><strong>Last Name:</strong> {lastName}</p>
            <p><strong>Preferred Name:</strong> {preferredName}</p>
            <p><strong>Email:</strong> {email}</p>
            <p><strong>Cell Phone:</strong> {cellPhone}</p>
            <p><strong>Alternate Phone:</strong> {alternatePhone}</p>
            <p><strong>Gender:</strong> {gender}</p>
            <p><strong>SSN:</strong> {ssn}</p>
            <p><strong>Date of Birth:</strong> {dob}</p>
            <p><strong>Driver License:</strong> {driverLicense}</p>
            <p><strong>DL Expiration:</strong> {driverLicenseExpiration}</p>

            {/* contacts, addresses, visaStatuses 可能是数组 */}
            <div style={{ marginTop: 8 }}>
                <h4>Contacts:</h4>
                {Array.isArray(contacts) ? (
                    <ul>
                        {contacts.map((c, idx) => (
                            <li key={idx}>{c}</li>
                        ))}
                    </ul>
                ) : (
                    <p>{contacts}</p>
                )}
            </div>

            <div style={{ marginTop: 8 }}>
                <h4>Addresses:</h4>
                {Array.isArray(addresses) ? (
                    <ul>
                        {addresses.map((addr, idx) => (
                            <li key={idx}>{addr}</li>
                        ))}
                    </ul>
                ) : (
                    <p>{addresses}</p>
                )}
            </div>

            <div style={{ marginTop: 8 }}>
                <h4>Visa Statuses:</h4>
                {Array.isArray(visaStatuses) ? (
                    <ul>
                        {visaStatuses.map((v, idx) => (
                            <li key={idx}>{v}</li>
                        ))}
                    </ul>
                ) : (
                    <p>{visaStatuses}</p>
                )}
            </div>

            <div style={{ marginTop: 8 }}>
                <h4>Visa Documents:</h4>
                {Array.isArray(visaDocuments) && visaDocuments.length > 0 ? (
                    visaDocuments.map((doc, idx) => (
                        <div key={idx} style={{ border: "1px solid #ccc", padding: 8, marginBottom: 8 }}>
                            <p>Type: {doc.documentType}</p>
                            <p>Status: {doc.status}</p>
                            <p>Upload Date: {doc.uploadDate}</p>
                            {doc.fileUrl && (
                                <a href={doc.fileUrl} target="_blank" rel="noreferrer">
                                    Open Document
                                </a>
                            )}
                            {doc.hrFeedback && <p>HR Feedback: {doc.hrFeedback}</p>}
                        </div>
                    ))
                ) : (
                    <p>No visa documents found.</p>
                )}
            </div>


            <button onClick={() => approveApplicant(applicantId)}>Approve</button>
            <button onClick={() => rejectApplicant(applicantId)}>Reject</button>
        </div>
    );
}

export default ApplicantProfileForHR;