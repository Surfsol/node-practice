import type { TaskProps } from "../types";
import { useState } from "react";
import { createNewTask } from "../api";

const CreateTask = () => {
  const [incomplete, setIncomplete] = useState<boolean>(false);
  const [wrongFormat, setWrongFormat] = useState<boolean>(false);

  const handleCreate = async(e) => {
    e.preventDefault();
    console.log(e.target);
    const form = e.target;
    const formData = new FormData(form);
    const assignee = formData.get("assignee");
    const status = formData.get("status");
    const title = formData.get("title");
    console.log({assignee, status, title})
    if (!assignee || !status || !title) {
        setIncomplete(true)
      return;
    }
    // if (typeof assignee !== 'string' || typeof status !== 'string' || typeof type !== 'string') {
    //   setIncomplete(true)
    //   return;
    // }
    console.log('make objeeeee')
    const data = {assignee, status, title}
    const dataStr = JSON.stringify(data)
    console.log({data})
    const result = await createNewTask(dataStr)
  };
  return (
    <>
      <h3>Create Task</h3>
      {incomplete && <p>All fields must be completed</p>}
      {wrongFormat && <p>All fields must be text only</p>}
      <form onSubmit={handleCreate}>
        <label>
          Assignee
          <input name='assignee' type='string' />
        </label>
        <label>
          Status
          <input name='status' type='string' />
        </label>
        <label>
          Title
          <input name='title' type='string' />
        </label>
        <button type='submit'>Submit</button>
        <button type='reset'>Reset</button>
      </form>
    </>
  );
};
export default CreateTask;
