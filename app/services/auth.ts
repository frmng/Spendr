export interface RegisterFormData {
    name: string
    email: string
    password: string
}

export interface LoginFormData {
    email: string
    password: string
}

const AUTH_API_URL = "https://localhost:7192/api/Users"

export { AUTH_API_URL };

export const registerUser = async (data: RegisterFormData) => {
    const response = await fetch(`${AUTH_API_URL}api/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        throw new Error("Failed to register user");
    }

    return response.json();
}

export const loginUser = async (data: LoginFormData) => {
    const response = await fetch(`${AUTH_API_URL}api/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        throw new Error("Failed to login user");
    }

    return response.json();;
}

export const getUserIdFromToken = (): string | null => {
    const token = localStorage.getItem("token");
    if (!token) return null;

    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return payload.sub; // 'sub' is the user ID based on your JWT
    } catch (err) {
        console.error("Invalid token", err);
        return null;
    }
};
