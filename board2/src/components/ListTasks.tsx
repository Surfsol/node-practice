import { useState } from "react";
import { listTasks } from "../api";

const ListTasks = () => {
    const [tasks, setTasks] = useState<Array | null>()
    const [showTasks, setShowTasks] = useState<boolean>(false)

  async function handleTasks() {
    const results = await listTasks();
    setTasks(results)
    setShowTasks(true)
    console.log({ results });
  }

  return (
    <div>
        {tasks && showTasks ? <button onClick={handleTasks}> Close </button> : <button onClick={handleTasks}> List Tasks </button>}
      
    </div>
  );
};
export default ListTasks;
