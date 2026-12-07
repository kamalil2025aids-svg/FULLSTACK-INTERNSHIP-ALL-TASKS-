import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import TaskCard from '../components/TaskCard';
import ActivityFeed from '../components/ActivityFeed';
import { getTasks } from '../services/taskService';

const STATUS_FILTERS = ['All', 'To Do', 'Doing', 'Done'];

function Dashboard({ user, onLogout }) {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState('Tasks');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load tasks from MongoDB when Dashboard mounts
  useEffect(() => {
    const fetchAllTasks = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getTasks();
        setTasks(data);
      } catch (err) {
        if (err.response?.status === 401) {
          onLogout();
          return;
        }
        setError(err.response?.data?.message || 'Failed to load tasks');
      } finally {
        setLoading(false);
      }
    };

    fetchAllTasks();
  }, [onLogout]);

  // Filter tasks by selected status pill and search query
  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      statusFilter === 'All' || task.status === statusFilter;
    const matchesSearch = task.title
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Compute real summary stats from MongoDB tasks for Analytics tab
  const totalCount = tasks.length;
  const todoCount = tasks.filter((t) => t.status === 'To Do').length;
  const doingCount = tasks.filter((t) => t.status === 'Doing').length;
  const doneCount = tasks.filter((t) => t.status === 'Done').length;
  const highPriorityCount = tasks.filter((t) => t.priority === 'High').length;

  return (
    <div className="dashboard-shell">
      <Navbar
        user={user}
        onLogout={onLogout}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        showSearch={activeTab === 'Tasks'}
      />

      <div className="dashboard-body">
        <Sidebar activeTab={activeTab} onSelectTab={setActiveTab} />

        <main className="main-content">
          {activeTab === 'Tasks' && (
            <>
              <div className="tasks-header">
                <h1 className="tasks-heading">Tasks</h1>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => navigate('/tasks/new')}
                >
                  <Plus size={16} />
                  New Task
                </button>
              </div>

              <div className="filter-bar">
                {STATUS_FILTERS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`filter-pill ${
                      statusFilter === status ? 'active' : ''
                    }`}
                    onClick={() => setStatusFilter(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>

              {loading && <p>Loading tasks...</p>}

              {!loading && error && <p className="error-text">{error}</p>}

              {!loading && !error && filteredTasks.length === 0 && (
                <div className="empty-state">
                  <p>No tasks found matching your current filter.</p>
                </div>
              )}

              {!loading && !error && filteredTasks.length > 0 && (
                <div className="task-grid">
                  {filteredTasks.map((task) => (
                    <TaskCard key={task._id} task={task} />
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'Analytics' && (
            <div>
              <h1 className="tasks-heading">Analytics</h1>
              <div className="info-grid">
                <div className="stat-card">
                  <div className="stat-value">{totalCount}</div>
                  <div className="stat-label">Total Tasks</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{todoCount}</div>
                  <div className="stat-label">To Do</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{doingCount}</div>
                  <div className="stat-label">Doing</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{doneCount}</div>
                  <div className="stat-label">Done</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{highPriorityCount}</div>
                  <div className="stat-label">High Priority</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Settings' && (
            <div>
              <h1 className="tasks-heading">Settings</h1>
              <div className="details-card" style={{ marginTop: '16px' }}>
                <p style={{ marginBottom: '8px' }}>
                  <strong>Name:</strong> {user?.name}
                </p>
                <p>
                  <strong>Email:</strong> {user?.email}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'Admin' && (
            <div>
              <h1 className="tasks-heading">Admin</h1>
              <div className="details-card" style={{ marginTop: '16px' }}>
                <p style={{ marginBottom: '8px' }}>
                  <strong>Workspace:</strong> PulseWorks AI
                </p>
                <p style={{ marginBottom: '8px' }}>
                  <strong>Signed-in Owner:</strong> {user?.email}
                </p>
                <p>
                  <strong>Total Stored Tasks:</strong> {totalCount}
                </p>
              </div>
            </div>
          )}
        </main>

        <ActivityFeed tasks={tasks} userName={user?.name} />
      </div>
    </div>
  );
}

export default Dashboard;
