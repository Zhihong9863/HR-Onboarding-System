import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

const parseToken = (token) => {
    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        const now = Date.now() / 1000;
        if (payload.exp && payload.exp < now) {
            console.warn("Token is expired");
            return null;
        }
        const groups = payload["cognito:groups"] || [];
        const isHR = groups.includes("HR");
        return {
            username: payload["cognito:username"],
            role: isHR ? "HR" : "employee",
            employeeId: payload.sub,
            email: payload.email,
        };
    } catch (error) {
        console.error("Invalid JWT Token", error);
        return null;
    }
};

export const AuthProvider = ({ children }) => {
    const tokenFromStorage = localStorage.getItem("jwt");
    const initialUser = tokenFromStorage ? parseToken(tokenFromStorage) : null;

    const [user, setUser] = useState(initialUser);
    const [loading, setLoading] = useState(!initialUser);

    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem("jwt");
            console.log("Found token:", token);
            if (token) {
                const parsed = parseToken(token);
                if (parsed) {
                    setUser(parsed);
                } else {
                    console.warn("Token expired or invalid, logging out...");
                    localStorage.removeItem("jwt");
                    setUser(null);
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        };

        checkAuth();

        const interval = setInterval(checkAuth, 600000);
        return () => clearInterval(interval);
    }, []);

    const login = (token) => {
        localStorage.setItem("jwt", token);
        const parsed = parseToken(token);
        setUser(parsed);
        setLoading(false);
        console.log("Logged in user:", parsed);
    };

    const logout = () => {
        localStorage.removeItem("jwt");
        setUser(null);
        window.location.href = "/login";
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
