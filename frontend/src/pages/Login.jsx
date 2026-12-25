import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import api from "../services/api";

import {
    FaHospital,
    FaEnvelope,
    FaLock,
    FaEye,
    FaEyeSlash
} from "react-icons/fa";

function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] =
        useState(false);

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Handle Login

    const handleLogin = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            const response = await api.post(
                "/auth/login",
                {
                    email,
                    password
                }
            );

            // Store Token

            localStorage.setItem(
                "token",
                response.data.token
            );

            // Store User Details

            localStorage.setItem(
                "user",
                JSON.stringify(response.data.user)
            );

            // Redirect to Dashboard

            navigate("/", { replace: true });

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Login failed. Please try again."
            );

        } finally {

            setLoading(false);

        }

    };

    // Already Logged In

    if (localStorage.getItem("token")) {

        return <Navigate to="/" replace />;

    }

    return (

        <div className="login-page">

            <div className="container">

                <div className="row justify-content-center">

                    <div className="col-lg-10">

                        <div className="card border-0 shadow-lg overflow-hidden">

                            <div className="row g-0">

                                {/* Left Section */}

                                <div className="col-md-5 login-banner d-flex flex-column justify-content-center align-items-center text-center p-5">

                                    <FaHospital
                                        size={65}
                                        className="mb-4"
                                    />

                                    <h2 className="fw-bold">
                                        Hospital Billing System
                                    </h2>

                                    <p className="mt-3">
                                        Manage your hospital efficiently
                                    </p>

                                    <p className="small">
                                        Secure. Simple. Organized.
                                    </p>

                                </div>

                                {/* Right Section */}

                                <div className="col-md-7 bg-white p-4 p-lg-5">

                                    <h2 className="fw-bold text-primary">
                                        Welcome Back!
                                    </h2>

                                    <p className="text-secondary mb-4">
                                        Login to your admin account
                                    </p>

                                    {/* Error Message */}

                                    {error && (

                                        <div className="alert alert-danger">

                                            {error}

                                        </div>

                                    )}

                                    {/* Login Form */}

                                    <form onSubmit={handleLogin}>

                                        {/* Email */}

                                        <div className="mb-3">

                                            <label className="form-label">
                                                Email Address
                                            </label>

                                            <div className="input-group">

                                                <span className="input-group-text">

                                                    <FaEnvelope />

                                                </span>

                                                <input
                                                    type="email"
                                                    className="form-control"
                                                    placeholder="Enter your email"
                                                    value={email}
                                                    onChange={(e) =>
                                                        setEmail(e.target.value)
                                                    }
                                                    autoComplete="username"
                                                    required
                                                />

                                            </div>

                                        </div>

                                        {/* Password */}

                                        <div className="mb-4">

                                            <label className="form-label">
                                                Password
                                            </label>

                                            <div className="input-group">

                                                <span className="input-group-text">

                                                    <FaLock />

                                                </span>

                                                <input
                                                    type={
                                                        showPassword
                                                            ? "text"
                                                            : "password"
                                                    }
                                                    className="form-control"
                                                    placeholder="Enter your password"
                                                    value={password}
                                                    onChange={(e) =>
                                                        setPassword(e.target.value)
                                                    }
                                                    autoComplete="current-password"
                                                    required
                                                />

                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary"
                                                    onClick={() =>
                                                        setShowPassword(!showPassword)
                                                    }
                                                    aria-label={
                                                        showPassword
                                                            ? "Hide password"
                                                            : "Show password"
                                                    }
                                                >

                                                    {showPassword
                                                        ? <FaEyeSlash />
                                                        : <FaEye />}

                                                </button>

                                            </div>

                                        </div>

                                        {/* Login Button */}

                                        <button
                                            type="submit"
                                            className="btn btn-primary w-100 py-2"
                                            disabled={loading}
                                        >

                                            {loading
                                                ? "Logging in..."
                                                : "Login"}

                                        </button>

                                    </form>

                                    <p className="text-center text-secondary small mt-4 mb-0">

                                        Authorized hospital administrators only

                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

}

export default Login;