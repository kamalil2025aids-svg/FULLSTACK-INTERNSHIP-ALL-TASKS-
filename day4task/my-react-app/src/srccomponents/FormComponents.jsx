import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const studentSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Enter a valid email"),
  age: z.string().min(1, "Age is required").refine(
    (val) => !isNaN(Number(val)),
    "Age must be a number"
  ),
  password: z.string().min(8, "Password must be minimum 8 characters"),
});

function FormComponent() {

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(studentSchema),
  });

  const onSubmit = (data) => {
    console.log("Student Details:", data);
    alert("Registration Successful!");
  };

  return (
    <div>
      <h2>Student Registration Form</h2>

      <form onSubmit={handleSubmit(onSubmit)}>

        <label>Name:</label>
        <input type="text" {...register("name")} />
        <p>{errors.name?.message}</p>

        <label>Email:</label>
        <input type="email" {...register("email")} />
        <p>{errors.email?.message}</p>

        <label>Age:</label>
        <input type="number" {...register("age")} />
        <p>{errors.age?.message}</p>

        <label>Password:</label>
        <input type="password" {...register("password")} />
        <p>{errors.password?.message}</p>

        <button type="submit">Register</button>

      </form>
    </div>
  );
}

export default FormComponent;