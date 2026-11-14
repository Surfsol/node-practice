import type { TaskProps } from "../types";

interface TkProps {
  item: TaskProps;
}

const Task = ({ item }: TkProps) => {
  return (
    <div>
      {item.id}: {item.status}, {item.assignee}, {item.title}
    </div>
  );
};

export default Task;
