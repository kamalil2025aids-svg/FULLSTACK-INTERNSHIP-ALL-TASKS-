import { useEffect, useRef, useState } from "react";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (matches backend Multer limit)

function StudentForm({
  editingUser,
  onSubmit,
  onCancelEdit,
  isSubmitting,
  serverError,
  successMessage,
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [role, setRole] = useState("student");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [validationError, setValidationError] = useState("");
  const fileInputRef = useRef(null);

  // Fill fields when editing an existing user, or reset when switching back to add mode
  useEffect(() => {
    if (editingUser) {
      setName(editingUser.name || "");
      setEmail(editingUser.email || "");
      setAge(editingUser.age !== undefined ? String(editingUser.age) : "");
      setRole(editingUser.role || "student");
      setPreviewUrl(editingUser.imageUrl || "");
      setSelectedFile(null);
      setValidationError("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } else {
      setName("");
      setEmail("");
      setAge("");
      setRole("student");
      setPreviewUrl("");
      setSelectedFile(null);
      setValidationError("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [editingUser]);

  // Create and clean up local preview URL when user selects a file
  useEffect(() => {
    if (!selectedFile) return undefined;
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl(editingUser?.imageUrl || "");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setValidationError("Only image files are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setValidationError("");
    setSelectedFile(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setValidationError("");

    if (!name.trim()) {
      setValidationError("Full Name is required.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setValidationError("Please enter a valid email address.");
      return;
    }
    const parsedAge = Number(age);
    if (!age.toString().trim() || !Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setValidationError("Please enter a valid whole-number age (1–120).");
      return;
    }

    const succeeded = await onSubmit({
      name: name.trim(),
      email: email.trim(),
      age: parsedAge,
      role,
      image: selectedFile,
    });

    // Clear form after successfully creating a new user
    if (succeeded && !editingUser) {
      setName("");
      setEmail("");
      setAge("");
      setRole("student");
      setSelectedFile(null);
      setPreviewUrl("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <section className="form-section">
      <h2 className="section-heading">
        {editingUser ? "Edit User" : "Add New User"}
      </h2>

      {(validationError || serverError) && (
        <div className="message message-error" role="alert">
          {validationError || serverError}
        </div>
      )}

      {successMessage && (
        <div className="message message-success" role="status">
          {successMessage}
        </div>
      )}

      <form className="simple-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name" className="field-label">
            Full Name
          </label>
          <input
            id="name"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="field-input"
            disabled={isSubmitting}
          />
        </div>

        <div className="field">
          <label htmlFor="email" className="field-label">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field-input"
            disabled={isSubmitting}
          />
        </div>

        <div className="field">
          <label htmlFor="age" className="field-label">
            Age
          </label>
          <input
            id="age"
            type="number"
            min="1"
            max="120"
            placeholder="Enter age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="field-input"
            disabled={isSubmitting}
          />
        </div>

        <div className="field">
          <label htmlFor="role" className="field-label">
            Role
          </label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="field-input"
            disabled={isSubmitting}
          >
            <option value="student">student</option>
            <option value="admin">admin</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="image" className="field-label">
            Profile Image (Optional)
          </label>
          <div className="file-row">
            <input
              ref={fileInputRef}
              id="image"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="field-input file-input"
              disabled={isSubmitting}
            />
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Preview"
                className="preview-thumb"
              />
            )}
          </div>
        </div>

        <div className="submit-row">
          <button
            type="submit"
            className="btn-submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? editingUser
                ? "Updating..."
                : "Creating..."
              : editingUser
              ? "Update User"
              : "Create User"}
          </button>

          {editingUser && (
            <button
              type="button"
              className="btn-cancel"
              onClick={onCancelEdit}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

export default StudentForm;
