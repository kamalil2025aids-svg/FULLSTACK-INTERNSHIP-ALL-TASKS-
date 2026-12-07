import { useNavigate } from 'react-router-dom';
import { LogOut, Search } from 'lucide-react';

function Navbar({
  user,
  onLogout,
  searchQuery = '',
  onSearchChange,
  showSearch = true,
}) {
  const navigate = useNavigate();

  // Get first letter of user's name for the avatar circle
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <>
      <div className="system-banner">PulseWorks AI</div>
      <header className="navbar">
        <div
          className="navbar-brand"
          onClick={() => navigate('/dashboard')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/dashboard')}
        >
          PulseWorks
        </div>

        {showSearch && (
          <div className="navbar-search-wrap">
            <Search size={16} className="navbar-search-icon" />
            <input
              type="text"
              className="navbar-search-input"
              placeholder="Search tasks by title..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        )}

        <div className="navbar-right">
          <div className="user-pill">
            <div className="user-avatar" title={user?.email || ''}>
              {userInitial}
            </div>
            <span>{user?.name || 'User'}</span>
          </div>

          <button
            type="button"
            className="btn-secondary"
            onClick={onLogout}
            title="Log out"
          >
            <LogOut size={15} />
            Log out
          </button>
        </div>
      </header>
    </>
  );
}

export default Navbar;
