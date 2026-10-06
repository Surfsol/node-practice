import type{ UserProps } from "../types/users";

interface RegisteredUserProps{
    user : UserProps
}
const RegisteredUser= ({user}: RegisteredUserProps) => {
return (
    <div>
        <h2>{user.username}</h2>
        <p>{user.email}</p>   
    </div>
)
}
export default RegisteredUser;