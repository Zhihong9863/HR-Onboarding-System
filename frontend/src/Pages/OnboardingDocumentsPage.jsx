import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const OnboardingDocumentsPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [documents, setDocuments] = useState([]);
    const [application, setApplication] = useState(null); // null 表示还没创建/或未获取到
    const [loading, setLoading] = useState(true);

    const [file, setFile] = useState(null);
    const [title, setTitle] = useState("");
    const [error, setError] = useState("");

    const employeeId = user?.employeeId;

    // 1) 加载 digital_document & application
    const fetchDocuments = async () => {
        const res = await fetch(`http://localhost:8082/documents/employee/${employeeId}`, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("jwt")}`,
            },
        });
        if (!res.ok) throw new Error("Failed to fetch documents");
        return await res.json();
    };

    const fetchApplication = async () => {
        const res = await fetch(`http://localhost:8082/applications/employee/${employeeId}`, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("jwt")}`,
            },
        });
        if (res.ok) {
            return await res.json(); // { status: PENDING/REJECTED/APPROVED/DRAFT, ... }
        }
        // 若 404 => 无记录
        return null;
    };

    useEffect(() => {
        if (!employeeId) {
            setLoading(false);
            return;
        }
        Promise.all([fetchDocuments(), fetchApplication()])
            .then(([docs, app]) => {
                setDocuments(docs);
                setApplication(app); // null if no record
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [employeeId]);

    // 2) 上传文件 => employee-service => S3 => digital_document
    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            setError("Please select a file");
            return;
        }
        if (!title) {
            setError("Please enter a title");
            return;
        }
        setError("");
        try {
            // 2a) 上传到 employee-service => S3
            const formData = new FormData();
            formData.append("file", file);

            const uploadRes = await fetch(`http://localhost:8081/employees/upload/${employeeId}`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
                body: formData,
            });
            if (!uploadRes.ok) {
                throw new Error(await uploadRes.text());
            }
            const uploadData = await uploadRes.json();
            const fileUrl = uploadData.fileUrl;

            // 2b) 再插入 digital_document
            const docBody = {
                employeeId,
                title,
                path: fileUrl,
                description: "Uploaded from OnboardingDocumentsPage",
            };
            const docRes = await fetch("http://localhost:8082/documents", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
                body: JSON.stringify(docBody),
            });
            if (!docRes.ok) {
                throw new Error(await docRes.text());
            }

            // 刷新
            const updatedDocs = await fetchDocuments();
            setDocuments(updatedDocs);
            setFile(null);
            setTitle("");
        } catch (err) {
            setError(err.message);
        }
    };

    // 3) 点击“Submit All” => 如果还没有 application => POST => status=PENDING；如果是 DRAFT 或 REJECTED => PUT => status=PENDING
    const handleSubmitAll = async () => {
        try {
            let url = "http://localhost:8082/applications";
            let method = "POST";

            if (application) {
                // 已有记录
                if (application.status === "PENDING" || application.status === "APPROVED") {
                    setError("Application is already PENDING or APPROVED. Can't resubmit.");
                    return;
                } else if (application.status === "REJECTED" || application.status === "DRAFT") {
                    // 更新为 PENDING
                    url = `http://localhost:8082/applications/employee/${employeeId}`;
                    method = "PUT";
                }
            }

            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("jwt")}`,
                },
                body: JSON.stringify({
                    employeeId,
                    status: "PENDING",
                    applicationType: "Onboarding",
                    comment: "",
                }),
            });
            if (!res.ok) {
                throw new Error(await res.text());
            }

            // 提交成功 => 回 /onboarding => 显示 PENDING
            navigate("/onboarding");
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    // 4) 判断只读或可编辑
    // 根据需求：REJECTED => 可编辑；其他情况(DRAFT/PENDING/APPROVED/无记录) => 只读
    let readOnly = true;
    if (application && application.status === "REJECTED") {
        readOnly = false;
    }

    return (
        <div className="min-h-screen bg-gray-100 p-4">
            <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow">
                <h2 className="text-2xl font-bold mb-4 text-center">Onboarding Documents</h2>
                {error && <p className="text-red-600 mb-2">{error}</p>}

                <h3 className="text-xl font-semibold mb-2">Your Documents</h3>
                {documents.length === 0 ? (
                    <p className="text-gray-600">No documents found.</p>
                ) : (
                    <ul className="mb-6">
                        {documents.map((doc) => (
                            <li key={doc.id} className="mb-2 flex items-center justify-between">
                                <div>
                                    <span className="font-medium">{doc.title}</span>{" "}
                                    <span className="text-gray-500 text-sm">
                                        ({doc.description})
                                    </span>
                                </div>
                                <a
                                    href={doc.path}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 underline"
                                >
                                    Download
                                </a>
                            </li>
                        ))}
                    </ul>
                )}

                {/* 如果是可编辑(REJECTED)才显示上传表单 */}
                {!readOnly && (
                    <form onSubmit={handleUpload} className="mb-4">
                        <label className="block mb-2 font-medium">Document Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full p-2 border rounded mb-4"
                            placeholder="e.g. Additional doc"
                        />

                        <label className="block mb-2 font-medium">Select File</label>
                        <input
                            type="file"
                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                            className="w-full p-2 border rounded mb-4"
                        />

                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                            Upload
                        </button>
                    </form>
                )}

                {/* “Submit All” 按钮：只有在 DRAFT 或 REJECTED 状态才出现 */}
                {(!application || application.status === "DRAFT" || application.status === "REJECTED") && (
                    <div className="text-center">
                        <button
                            onClick={handleSubmitAll}
                            className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                        >
                            Submit All (Finish Onboarding)
                        </button>
                    </div>
                )}

                {/* 只读情况下的一些提示 */}
                {application && application.status === "PENDING" && (
                    <div className="text-center mt-4">
                        <p className="text-gray-700">
                            Your application is PENDING. Documents are read-only.
                        </p>
                    </div>
                )}
                {application && application.status === "APPROVED" && (
                    <div className="text-center mt-4">
                        <p className="text-gray-700">
                            Your application is APPROVED. Documents are read-only.
                        </p>
                    </div>
                )}
                {application && application.status === "DRAFT" && (
                    <div className="text-center mt-4">
                        <p className="text-gray-700">
                            Your application is in DRAFT status. Please review your documents and
                            click "Submit All" when ready.
                        </p>
                    </div>
                )}
                {!application && (
                    <div className="text-center mt-4">
                        <p className="text-gray-700">
                            No application record yet. Documents are read-only.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OnboardingDocumentsPage;
