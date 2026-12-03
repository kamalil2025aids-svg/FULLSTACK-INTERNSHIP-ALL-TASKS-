import { Link } from "react-router-dom";

function AdminLogin() {
    return (
        <div>
            <h1>Admin Login</h1>
            <Link to="/login">Back to user login</Link>
        </div>
    );
}

export default AdminLogin;
