import type { UserProps } from "../types/users";

export default function Register() {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const formProps = Object.fromEntries(formData);

    const confirm_password = formProps.confirm_password

    const user: UserProps = {
      user_name: formProps.user_name as string,
      email: formProps.email as string,
      password: formProps.password as string,
      city: formProps.city ? (formProps.city as string) : undefined,
      state: formProps.state ? (formProps.state as string) : undefined,
    };
    if (user.password !== confirm_password) {
      alert("Passwords do not match");
      return;
    }
    if (typeof user.user_name !== "string" || user.user_name.length > 20) {
      alert("Username must be a string and less than 20 characters");
      return;
    }
    if (typeof user.email !== "string" || user.email.length > 50) {
      alert("Email must be a string and less than 50 characters");
      return;
    }
    if (typeof user.password !== "string" || user.password.length < 8) {
      alert("Password must be at least 8 characters long.");
      return;
    }
    if (
      (user.city !== undefined && typeof user.city !== "string") ||
      (user.city?.length ?? 0) > 20
    ) {
      alert("City must be a string and less than 50 characters");
      return;
    }
    if (
      (user.state !== undefined && typeof user.state !== "string") ||
      (user.state?.length ?? 0) > 20
    ) {
      alert("State must be a string and less than 50 characters");
      return;
    }
    console.log(user);
    const response = await fetch("http://localhost:3000/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
    });
    const responseBody = await response.json().catch(() => null);
    console.log({response})
    if (response.ok) {
      alert("User registered successfully");
    } else {
      const errors = responseBody?.errors;
      const detail = errors
        ? Object.values(errors).join("\n")
        : responseBody?.message;
      alert(detail || "User registration failed");
      console.error(response.statusText);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name='user_name' type='text' placeholder='Username' />
      <input name='email' type='email' placeholder='Email' />
      <input name='password' type='password' placeholder='Password' />
      <input
        name='confirm_password'
        type='password'
        placeholder='Confirm Password'
      />
      <input name='city' type='text' placeholder='City' />
      <input name='state' type='text' placeholder='State' />
      <button type='submit'>Register</button>
    </form>
  );
}
