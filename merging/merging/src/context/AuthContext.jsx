import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const savedUser = localStorage.getItem('app-user');
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (e) {
                console.error("Failed to parse user", e);
                localStorage.removeItem('app-user');
            }
        }
        setLoading(false);
    }, []);

    // 🔐 LOGIN (REAL API)
    const login = async (email, password, captcha) => {
        const res = await fetch("http://localhost:8081/auth/login", {
            method: "POST",
            credentials: "include", // 🔥 MUST for captcha session
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password, captcha })
        });

        if (!res.ok) {
            let errorMessage = "Login failed";
            try {
                const errorData = await res.json();
                errorMessage = errorData.message || errorData.error || errorMessage;
            } catch (e) {
                // If not JSON, try text
                const textError = await res.text();
                errorMessage = textError || errorMessage;
            }
            throw new Error(errorMessage);
        }

        const data = await res.json();
        // data = { token, role }

        // 🔑 Save JWT
        if (data.token) {
            localStorage.setItem("jwt-token", data.token);
        }

        // 👤 Fetch User Info
        let userInfo = {};
        try {
            const infoRes = await fetch("http://localhost:8081/auth/user-info", {
                headers: {
                    "Authorization": `Bearer ${data.token}`
                }
            });
            if (infoRes.ok) {
                userInfo = await infoRes.json();
            }
        } catch (err) {
            console.error("Failed to fetch user info", err);
        }

        // 👤 Build user object
        const loggedInUser = {
            email,
            role: data.role,
            name: userInfo.name || email, // Fallback to email if name missing
            designation: userInfo.designation
        };

        setUser(loggedInUser);
        localStorage.setItem("app-user", JSON.stringify(loggedInUser));

        return data;
    };

    // 📝 REGISTER (REAL API)
    const register = async (name, email, password, designation, captcha) => {
        const res = await fetch("http://localhost:8081/auth/register", {
            method: "POST",
            credentials: "include", // 🔥 MUST for captcha session
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                password,
                designation,
                captcha
            })
        });

        if (!res.ok) {
            let errorMessage = "Registration failed";
            try {
                const errorData = await res.json();
                errorMessage = errorData.message || errorData.error || errorMessage;
            } catch (e) {
                const textError = await res.text();
                errorMessage = textError || errorMessage;
            }
            throw new Error(errorMessage);
        }

        // ⚠️ Backend returns plain string, NOT JSON
        return await res.text();
    };

    // 🚪 LOGOUT
    const logout = () => {
        setUser(null);
        localStorage.removeItem('app-user');
        localStorage.removeItem('jwt-token');
    };

    // 🔄 UPDATE USER (for profile changes)
    const updateUser = (updatedFields) => {
        const updatedUser = { ...user, ...updatedFields };
        setUser(updatedUser);
        localStorage.setItem('app-user', JSON.stringify(updatedUser));
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                updateUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
