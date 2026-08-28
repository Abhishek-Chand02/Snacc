import React, { useContext, useState, useEffect } from 'react'
import './LoginPopup.css'
import { assets } from '../../assets/assets'
import { StoreContext } from '../../Context/StoreContext'
import axios from "axios"

const LoginPopup = ({ setShowLogin }) => {
    const { url, setToken } = useContext(StoreContext);

    const [currState, setCurrState] = useState("Login");
    const [data, setData] = useState({
        name: "",
        email: "",
        password: ""
    });
    const [errorMessage, setErrorMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Close on Escape key press
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setShowLogin(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [setShowLogin]);

    const onChangeHandler = (event) => {
        const { name, value } = event.target;
        setData(prev => ({ ...prev, [name]: value }));
        if (errorMessage) setErrorMessage("");
    };

    const handleStateSwitch = (newState) => {
        setCurrState(newState);
        setErrorMessage("");
    };

    const OnLogin = async (event) => {
        event.preventDefault();
        setErrorMessage("");
        setIsLoading(true);

        const endpoint = currState === "Login" ? "/api/user/login" : "/api/user/register";
        const targetUrl = url + endpoint;

        try {
            const payload = currState === "Login"
                ? { email: data.email, password: data.password }
                : data;

            const response = await axios.post(targetUrl, payload);

            if (response.data.success) {
                setToken(response.data.token);
                localStorage.setItem("token", response.data.token);
                setShowLogin(false);
            } else {
                setErrorMessage(response.data.message || "Authentication failed. Please try again.");
            }
        } catch (error) {
            console.error("Auth error:", error);
            if (error.response?.data?.message) {
                setErrorMessage(error.response.data.message);
            } else if (error.request) {
                setErrorMessage("Cannot connect to server. Please ensure the backend is running on port 4000.");
            } else {
                setErrorMessage("An unexpected error occurred. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className='login-popup' onClick={(e) => {
            if (e.target === e.currentTarget) setShowLogin(false);
        }}>
            <form onSubmit={OnLogin} className='login-popup-container'>
                <div className='login-popup-title'>
                    <h2>{currState === "Login" ? "Sign In" : "Sign Up"}</h2>
                    <img 
                        onClick={() => setShowLogin(false)} 
                        src={assets.cross_icon} 
                        alt='Close' 
                        title='Close'
                    />
                </div>

                {errorMessage && (
                    <div className='login-popup-error'>
                        ⚠️ {errorMessage}
                    </div>
                )}

                <div className="login-popup-inputs">
                    {currState === "Sign Up" && (
                        <input 
                            name='name' 
                            onChange={onChangeHandler}  
                            value={data.name} 
                            type='text' 
                            placeholder='Your Name' 
                            required
                        />
                    )}     
                    <input 
                        name='email' 
                        onChange={onChangeHandler} 
                        value={data.email} 
                        type='email' 
                        placeholder='Your Email' 
                        required
                    />
                    <div className="login-popup-password-wrapper">
                        <input 
                            name='password' 
                            onChange={onChangeHandler} 
                            value={data.password} 
                            type={showPassword ? 'text' : 'password'} 
                            placeholder='Password' 
                            minLength={currState === "Sign Up" ? 8 : undefined}
                            required
                        />
                        <button 
                            type="button" 
                            className="login-popup-password-toggle"
                            onClick={() => setShowPassword(prev => !prev)}
                        >
                            {showPassword ? "Hide" : "Show"}
                        </button>
                    </div>
                    {currState === "Sign Up" && (
                        <p className="login-popup-helper">Password must be at least 8 characters.</p>
                    )}
                </div>

                <button type='submit' disabled={isLoading}>
                    {isLoading 
                        ? (currState === "Login" ? "Signing In..." : "Creating Account...") 
                        : (currState === "Login" ? "Sign In" : "Create Account")
                    }
                </button>

                {currState === "Sign Up" && (
                    <div className="login-popup-condition">
                        <input type='checkbox' id="terms" required />
                        <label htmlFor="terms">By continuing, I agree to the terms of use & privacy policy.</label>
                    </div>
                )}

                {currState === "Login" ? (
                    <p>Don't have an account? <span onClick={() => handleStateSwitch("Sign Up")}>Create account</span></p>
                ) : (
                    <p>Already have an account? <span onClick={() => handleStateSwitch("Login")}>Sign in here</span></p>
                )}
            </form>
        </div>
    );
};

export default LoginPopup;