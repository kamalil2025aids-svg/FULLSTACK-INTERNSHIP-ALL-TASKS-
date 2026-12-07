import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Upload } from 'lucide-react';
import Navbar from '../components/Navbar';
import {
  deleteTask,
  getTaskById,
  updateTask,
  updateTaskStatus,
} from '../services/taskService';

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

function formatDisplayDate(dateString) {
  if (!dateString) return 'Not set';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Not set';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function toInputDateValue(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

function TaskDetails({ user, onLogout }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Edit mode states
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState('To Do');
  const [editPriority, setEditPriority] = useState('Medium');
  const [editDueDate, setEditDueDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Load task details from MongoDB
  useEffect(() => {
    const fetchTask = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getTaskById(id);
        setTask(data);
        setEditTitle(data.title);
        setEditDescription(data.description || '');
        setEditStatus(data.status);
        setEditPriority(data.priority);
        setEditDueDate(toInputDateValue(data.dueDate));
      } catch (err) {
        if (err.response?.status === 401) {
          onLogout();
          return;
        }
        setError(err.response?.data?.message || 'Failed to load task');
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [id, onLogout]);

  // Save edited fields via PUT /api/tasks/:id
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setError('');

    if (editTitle.trim().length < 3 || editTitle.trim().length > 120) {
      setError('Title must be 3-120 characters');
      return;
    }

    setSaving(true);
    try {
      const updated = await updateTask(id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        status: editStatus,
        priority: editPriority,
        dueDate: editDueDate || null,
      });
      setTask(updated);
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task');
    } finally {
      setSaving(false);
    }
  };

  // Quick-update status via PATCH /api/tasks/:id/status
  const handleQuickStatusChange = async (newStatus) => {
    try {
      const updated = await updateTaskStatus(id, newStatus);
      setTask(updated);
      setEditStatus(updated.status);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  // Delete task via DELETE /api/tasks/:id
  const handleDelete = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    );
    if (!confirmed) return;

    try {
      await deleteTask(id);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task');
    }
  };

  // Basic PNG / JPG attachment UI (stores file name & size in MongoDB)
  const handleFileSelect = async (e) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/png', 'image/jpeg'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('Only PNG or JPG images are supported');
      return;
    }

    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setUploadError('File size must be 5 MB or smaller');
      return;
    }

    const formattedSize = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
    const nextAttachments = [
      ...(task.attachments || []),
      { name: file.name, size: formattedSize },
    ];

    try {
      const updated = await updateTask(id, { attachments: nextAttachments });
      setTask(updated);
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Failed to add attachment');
    }

    e.target.value = '';
  };

  const handleRemoveAttachment = async (indexToRemove) => {
    const nextAttachments = (task.attachments || []).filter(
      (_, index) => index !== indexToRemove
    );
    try {
      const updated = await updateTask(id, { attachments: nextAttachments });
      setTask(updated);
    } catch (err) {
      setUploadError('Failed to remove attachment');
    }
  };

  return (
    <div className="dashboard-shell">
      <Navbar user={user} onLogout={onLogout} showSearch={false} />

      <div className="details-container">
        <button
          type="button"
          className="btn-secondary"
          style={{ marginBottom: '18px' }}
          onClick={() => navigate('/dashboard')}
        >
          <ArrowLeft size={15} />
          Back to Tasks
        </button>

        {loading && <p>Loading task details...</p>}

        {!loading && error && !task && <p className="error-text">{error}</p>}

        {!loading && task && (
          <div className="details-grid">
            {/* Left Column: Task Info / Edit Form / Attachments */}
            <div className="details-card">
              {!isEditing ? (
                <>
                  <div className="details-header">
                    <h1 className="details-title">{task.title}</h1>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setIsEditing(true)}
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={handleDelete}
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="badge-row">
                    <span
                      className={`badge ${
                        STATUS_CLASS_MAP[task.status] || 'badge-todo'
                      }`}
                    >
                      {task.status}
                    </span>
                    <span
                      className={`badge ${
                        PRIORITY_CLASS_MAP[task.priority] || 'badge-medium'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>

                  <div className="details-description-box">
                    {task.description || 'No description provided.'}
                  </div>

                  {/* Attachments UI */}
                  <div>
                    <h2
                      style={{
                        fontSize: '15px',
                        fontWeight: 700,
                        marginBottom: '10px',
                      }}
                    >
                      Attachments
                    </h2>

                    {(task.attachments || []).map((file, index) => (
                      <div key={`${file.name}-${index}`} className="attachment-item">
                        <span>
                          <strong>{file.name}</strong>{' '}
                          <span style={{ color: '#64748b' }}>{file.size}</span>
                        </span>
                        <button
                          type="button"
                          className="attachment-remove"
                          onClick={() => handleRemoveAttachment(index)}
                          aria-label={`Remove ${file.name}`}
                        >
                          x
                        </button>
                      </div>
                    ))}

                    <label className="dropzone">
                      <Upload
                        size={16}
                        style={{ display: 'inline', marginRight: '6px' }}
                      />
                      Click to upload PNG / JPG here (max 5 MB)
                      <input
                        type="file"
                        accept="image/png,image/jpeg"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                      />
                    </label>
                    {uploadError && <p className="error-text">{uploadError}</p>}
                  </div>
                </>
              ) : (
                <form onSubmit={handleSaveEdit}>
                  <h2 className="form-card-title">Edit Task</h2>

                  <div className="form-group">
                    <label className="form-label" htmlFor="edit-title">
                      Title
                    </label>
                    <input
                      id="edit-title"
                      type="text"
                      className="form-input"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="edit-desc">
                      Description
                    </label>
                    <textarea
                      id="edit-desc"
                      rows={4}
                      className="form-textarea"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                    />
                  </div>

                  <div className="form-row-3">
                    <div className="form-group">
                      <label className="form-label" htmlFor="edit-status">
                        Status
                      </label>
                      <select
                        id="edit-status"
                        className="form-select"
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                      >
                        <option value="To Do">To Do</option>
                        <option value="Doing">Doing</option>
                        <option value="Done">Done</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="edit-priority">
                        Priority
                      </label>
                      <select
                        id="edit-priority"
                        className="form-select"
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value)}
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="edit-due">
                        Due date
                      </label>
                      <input
                        id="edit-due"
                        type="date"
                        className="form-input"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                      />
                    </div>
                  </div>

                  {error && <p className="error-text">{error}</p>}

                  <div className="form-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-primary"
                      disabled={saving}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Right Column: Quick Status Update & Task Metadata */}
            <div className="details-card">
              <h2
                style={{
                  fontSize: '16px',
                  fontWeight: 700,
                  marginBottom: '14px',
                }}
              >
                Task Overview
              </h2>

              <div className="form-group">
                <label className="form-label" htmlFor="quick-status">
                  Quick Status Update
                </label>
                <select
                  id="quick-status"
                  className="form-select"
                  value={task.status}
                  onChange={(e) => handleQuickStatusChange(e.target.value)}
                >
                  <option value="To Do">To Do</option>
                  <option value="Doing">Doing</option>
                  <option value="Done">Done</option>
                </select>
              </div>

              <div
                style={{
                  fontSize: '14px',
                  color: '#334155',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginTop: '14px',
                }}
              >
                <div>
                  <strong>Priority:</strong> {task.priority}
                </div>
                <div>
                  <strong>Due Date:</strong> {formatDisplayDate(task.dueDate)}
                </div>
                <div>
                  <strong>Created:</strong> {formatDisplayDate(task.createdAt)}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TaskDetails;
