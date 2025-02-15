import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("jwt");
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split(".")[1]));
                setUser({ username: payload["cognito:username"] });
            } catch (error) {
                console.error("Invalid JWT Token", error);
                setUser(null);
            }
        }
    }, []);

    const login = (token) => {
        localStorage.setItem("jwt", token);
        const payload = JSON.parse(atob(token.split(".")[1]));
        setUser({ username: payload["cognito:username"] });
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

export const useAuth = () => useContext(AuthContext);