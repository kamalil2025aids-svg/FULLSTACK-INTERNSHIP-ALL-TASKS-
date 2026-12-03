import { useContext } from 'react';
import UserContext from './UserContext.jsx';

function Profile() {
    const { username, age } = useContext(UserContext);
    return (
        <>
            <h1>Welcome, {username}!</h1>
            <h1>Age: {age}</h1>
        </>
    );
}
export default Profile;