import { useState } from "react";
import { listTasks } from "../api";
import Task from "./Task";

interface TaskProps {
    assignee: string,
    id: number,
    status: string,
    title: string
}
const ListTasks = () => {
    const [tasks, setTasks] = useState<TaskProps[] | null>()
    const [showTasks, setShowTasks] = useState<boolean>(false)

  async function handleTasks() {
    const results = await listTasks();
    setTasks(results)
    setShowTasks(true)
    console.log({ results });
  }

  return (
    <div>
       <h3>List Task</h3>
        {tasks && showTasks ? <button onClick={handleTasks}> Close </button> : <button onClick={handleTasks}> List Tasks </button>}
        {tasks && showTasks && tasks.map((item)=> (
        <div key={`task-${item.id}`}> <Task item={item}/></div>
        ))}
    </div>
  );
};
export default ListTasks;
