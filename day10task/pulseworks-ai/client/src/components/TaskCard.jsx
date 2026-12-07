import { useNavigate } from 'react-router-dom';

// Map status and priority values to CSS badge classes
const STATUS_CLASS_MAP = {
  'To Do': 'badge-todo',
  Doing: 'badge-doing',
  Done: 'badge-done',
};

const PRIORITY_CLASS_MAP = {
  Low: 'badge-low',
  Medium: 'badge-medium',
  High: 'badge-high',
};

// Format date cleanly as "05-Dec"
function formatDueDate(dateString) {
  if (!dateString) return 'No due date';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'No due date';

  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = date.toLocaleString('en-US', {
    month: 'short',
    timeZone: 'UTC',
  });
  return `Due ${day}-${month}`;
}

function TaskCard({ task }) {
  const navigate = useNavigate();

  const statusClass = STATUS_CLASS_MAP[task.status] || 'badge-todo';
  const priorityClass = PRIORITY_CLASS_MAP[task.priority] || 'badge-medium';

  return (
    <div
      className="task-card"
      onClick={() => navigate(`/tasks/${task._id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/tasks/${task._id}`)}
    >
      <div className="task-card-title">{task.title}</div>

      <div className="badge-row">
        <span className={`badge ${statusClass}`}>{task.status}</span>
        <span className={`badge ${priorityClass}`}>{task.priority}</span>
      </div>

      <div className="task-card-due">{formatDueDate(task.dueDate)}</div>
    </div>
  );
}

export default TaskCard;
