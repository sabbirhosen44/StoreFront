import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { AuthState, User } from "@/types/auth";
import { LoginFormValues, RegisterFormValues } from "@/schemas/auth";
import { API_BASE_URL } from "@/lib/constants";
import { normalizeUser } from "@/lib/api";
import Cookies from "js-cookie";

const initialState: AuthState = {
    user: null,
    accessToken: Cookies.get("access_token") || null,
    isLoading: false,
    error: null,
};

// Async Thunk: Handles Login & Fetching User Profile Context
export const loginUser = createAsyncThunk(
    "auth/loginUser",
    async (credentials: LoginFormValues, { rejectWithValue }) => {
        try {
            // DummyJSON authenticates with username + password, so resolve username from email first
            let username = credentials.email;
            if (credentials.email.includes("@")) {
                const lookupRes = await fetch(
                    `${API_BASE_URL}/users/filter?key=email&value=${encodeURIComponent(credentials.email)}`
                );
                if (lookupRes.ok) {
                    const lookupData = await lookupRes.json();
                    const matchedUser = lookupData?.users?.[0];
                    if (matchedUser?.username) {
                        username = matchedUser.username;
                    }
                }
            }

            const res = await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username,
                    password: credentials.password,
                    expiresInMins: 60 * 24 * 7,
                }),
            });

            if (!res.ok) throw new Error("Invalid email or password");
            const tokens = await res.json();
            const accessToken = tokens.accessToken || tokens.access_token;

            const profileRes = await fetch(`${API_BASE_URL}/auth/me`, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });

            if (!profileRes.ok) throw new Error("Failed to load user profile");
            const rawUser = await profileRes.json();
            const user: User = normalizeUser(rawUser);

            Cookies.set("access_token", accessToken, { expires: 7, secure: true });
            Cookies.set("user_role", user.role, { expires: 7, secure: true });

            return { user, accessToken };
        } catch (err: any) {
            return rejectWithValue(err.message || "An authentication error occurred");
        }
    }
);

// Async Thunk: Handles User Registration (using user creation endpoint)
export const registerUser = createAsyncThunk(
    "auth/registerUser",
    async (userData: RegisterFormValues, { rejectWithValue }) => {
        try {
            const [firstName, ...rest] = userData.name.trim().split(/\s+/);
            const lastName = rest.join(" ") || firstName;

            const res = await fetch(`${API_BASE_URL}/users/add`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    firstName,
                    lastName,
                    email: userData.email,
                    password: userData.password,
                    image: userData.avatar,
                    role: "customer",
                }),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || "Failed to create user account");
            }

            const rawUser = await res.json();
            const newUser: User = normalizeUser(rawUser);
            return newUser;
        } catch (err: any) {
            return rejectWithValue(err.message || "Registration sequence failed");
        }
    }
);

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        logout: (state) => {
            state.user = null;
            state.accessToken = null;
            state.error = null;
            Cookies.remove("access_token");
            Cookies.remove("user_role");
        },
        setProfile: (state, action: PayloadAction<User>) => {
            state.user = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            // Login Life Cycle
            .addCase(loginUser.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload.user;
                state.accessToken = action.payload.accessToken;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            })
            // Register Life Cycle
            .addCase(registerUser.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state) => {
                state.isLoading = false;
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });
    },
});

export const { logout, setProfile } = authSlice.actions;
export default authSlice.reducer;