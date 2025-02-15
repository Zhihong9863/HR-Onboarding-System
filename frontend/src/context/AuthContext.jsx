// AuthContext.js
import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    useEffect(() => {

        const checkAuth = () => {
            const token = localStorage.getItem("jwt");
            if (token) {
                try {
                    const payload = JSON.parse(atob(token.split(".")[1]));
                    setUser({ username: payload["cognito:username"] });
                } catch (error) {
                    console.error("Invalid JWT Token", error);
                    setUser(null);
                }
            } else {
                setUser(null);
            }
        };

        checkAuth();

        window.addEventListener("storage", checkAuth);

        return () => {
            window.removeEventListener("storage", checkAuth);
        };
    }, []);


    const login = (token) => {
        localStorage.setItem("jwt", token);
        try {
            const payload = JSON.parse(atob(token.split(".")[1]));
            setUser({ username: payload["cognito:username"] });
        } catch (error) {
            console.error("Invalid JWT Token", error);
            setUser(null);
        }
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