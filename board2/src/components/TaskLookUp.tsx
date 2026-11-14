import { useState } from "react";
import type { TaskProps } from "../types";
import Task from "./Task";

const TaskLookUp = () => {
  const [found, setFound] = useState<TaskProps | null>();

  const handleLookUp = async(e) => {
    e.preventDefault();
       // Read the form data
    const form = e.target;
    const formData = new FormData(form);
    console.log({form, formData})
    const id = formData.get("id")
    const res = await fetch(`/api/tasks/${id}`)
    if(!res.ok){
        return 
    }
    const body = await res.json()
    if(body.task){
        setFound(body.task)
    }

    console.log({body})
  };

  return (
    <>
     <h3>Lookup Task</h3>
    <form method='POST' onSubmit={handleLookUp}>
      <label>
        Find Task
        <input name='id' type='number' />
      </label>
      <button type='submit'>Find Task</button>
      <button type='reset'>Reset</button>
    </form>
    {found && <Task item={found}/>}
    </>
  );
};
export default TaskLookUp;
