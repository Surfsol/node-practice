import type { TaskProps } from "../types";
import { useEffect, useState } from "react";
import { createNewTask } from "../api";
import ModalResult from "./ModalResult";

interface ModalProps {
  success: boolean;
  message: string
}

const CreateTask = () => {
  const [incomplete, setIncomplete] = useState<boolean>(false);
  const [wrongFormat, setWrongFormat] = useState<boolean>(false);
  const [displayModal, setDisplayModal] = useState<ModalProps | null>()

  useEffect(()=>{
    if(displayModal){
      setTimeout(()=>{
        setDisplayModal(null)
      }, 5000)
    }
  },[displayModal])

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
    const data = {assignee, status, title}
    const dataStr = JSON.stringify(data)
    const result = await createNewTask(dataStr)
    if (result.task){
      const successStr = `Added ${result.task.title}`
      setDisplayModal({success: true, message: successStr})
      form.reset()
    } else if(result.error){
      setDisplayModal({success: false, message: `Error ${result.error}`})
    } else {
      setDisplayModal({success: false, message: result})
    }
  };
  return (
    <>
      <h3>Create Task</h3>
      {incomplete && <p>All fields must be completed</p>}
      {wrongFormat && <p>All fields must be text only</p>}
      {displayModal && <ModalResult {...displayModal} />}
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
