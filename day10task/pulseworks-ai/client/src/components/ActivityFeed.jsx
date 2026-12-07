function formatCreatedTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function ActivityFeed({ tasks, userName }) {
  // Show the 5 most recently created tasks from MongoDB
  const recentTasks = tasks.slice(0, 5);
  const initial = userName ? userName.charAt(0).toUpperCase() : 'U';

  return (
    <aside className="activity-panel">
      <h2 className="activity-heading">Activity feed</h2>

      {recentTasks.length === 0 ? (
        <p style={{ fontSize: '13px', color: '#64748b' }}>
          No recent activity yet. Create a task to see updates here.
        </p>
      ) : (
        <div className="activity-list">
          {recentTasks.map((task) => (
            <div key={task._id} className="activity-item">
              <div className="activity-dot">{initial}</div>
              <div>
                <div className="activity-text">
                  <strong>{task.title}</strong> is marked as{' '}
                  <strong>{task.status}</strong>
                </div>
                <div className="activity-time">
                  {task.priority} priority • {formatCreatedTime(task.createdAt)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}

export default ActivityFeed;
