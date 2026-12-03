import { useNavigate } from "react-router-dom";

function Login() {
    const navigate = useNavigate();

    return (
        <div>
            <h1>Student Login</h1>
            <button onClick={() => navigate("/attendance")}>Login</button>
            <button onClick={() => navigate("/admin-login")}>Admin Login</button>
        </div>
    );
}

export default Login;