import api from "./api";

/**
 * Converts student form fields and optional image File into FormData
 * matching the trainer's backend fields: name, email, age, role, image.
 */
const buildStudentFormData = (studentData) => {
  const formData = new FormData();

  formData.append("name", studentData.name.trim());
  formData.append("email", studentData.email.trim());
  formData.append("age", String(studentData.age));
  formData.append("role", studentData.role || "student");

  if (studentData.image instanceof File) {
    // Field name "image" matches upload.single("image") in backend/routes/userRoutes.js
    formData.append("image", studentData.image);
  }

  return formData;
};

/**
 * Fetch all users/students from GET /api/users
 */
export const getAllStudents = async () => {
  const response = await api.get("/users");
  return response.data;
};

/**
 * Fetch a single student by MongoDB _id from GET /api/users/:id
 */
export const getStudentById = async (id) => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};

/**
 * Create a new student via POST /api/users (multipart/form-data)
 */
export const createStudent = async (studentData) => {
  const formData = buildStudentFormData(studentData);
  const response = await api.post("/users", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

/**
 * Update an existing student via PUT /api/users/:id (multipart/form-data)
 */
export const updateStudent = async (id, studentData) => {
  const formData = buildStudentFormData(studentData);
  const response = await api.put(`/users/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

/**
 * Delete a student via DELETE /api/users/:id
 * Sends { role: "admin" } in request body to satisfy backend checkRole middleware.
 */
export const deleteStudent = async (id, role = "admin") => {
  const response = await api.delete(`/users/${id}`, {
    data: { role },
  });
  return response.data;
};
