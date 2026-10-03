import { useState, useEffect } from "react";
import RegisteredUser from "./RegisteredUser";
import type { UserProps } from "../types/users";

const RegisteredUsers = () => {
  const [users, setUsers] = useState<UserProps[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    const getUsers = async () => {
      try {
        const response = await fetch("http://localhost:3000/registered", {
          signal,
        });
        const result = await response.json();
        if (response.ok) {
          setUsers(result.data);
        }
      } catch (err) {
        console.log(err);
      }
    };
    getUsers();
    return () => controller.abort();
  }, []);

  return (
    <div>
      <h3>Registered Users</h3>
      {users.map((user: UserProps) => (
        <li key={user.username}>
          <RegisteredUser user={user} />
        </li>
      ))}
    </div>
  );
};

export default RegisteredUsers;
