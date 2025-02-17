import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    const parseToken = (token) => {
        try {
            const payload = JSON.parse(atob(token.split(".")[1]));
            const now = Date.now() / 1000;

            // If there is an exp and it has already expired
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

    // useEffect(() => {
    //     const token = localStorage.getItem("jwt");
    //     if (token) {
    //         setUser(parseToken(token));
    //     }
    //     const checkAuth = () => {
    //         const token = localStorage.getItem("jwt");
    //         setUser(token ? parseToken(token) : null);
    //     };
    //     window.addEventListener("storage", checkAuth);
    //     return () => window.removeEventListener("storage", checkAuth);
    // }, []);

    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem("jwt");
            if (token) {
                const parsed = parseToken(token);
                if (parsed) {
                    setUser(parsed);
                } else {
                    // Token 过期，执行登出
                    console.warn("Token expired, logging out...");
                    localStorage.removeItem("jwt");
                    setUser(null);
                }
            }
        };

        checkAuth();

        //Set a scheduled check every 10 minutes (600000 milliseconds)
        const interval = setInterval(checkAuth, 600000);

        // Clean the timer
        return () => clearInterval(interval);
    }, []);


    const login = (token) => {
        localStorage.setItem("jwt", token);
        const parsed = parseToken(token);
        setUser(parsed);
        console.log("Logged in user:", parsed);
    };

    const logout = () => {
        localStorage.removeItem("jwt");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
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
