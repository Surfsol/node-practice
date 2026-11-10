import { useState } from "react";

const HealthButton = () => {
  const [health, setHealth] = useState<string | null>();

  const handleHealth = async () => {
    try {
      const res = await fetch(`/api/health`);
      if (res) {
        setHealth(res.statusText)
      }
    } catch (err) {
      console.log({ err });
    }
  };

  return (
    <div>
      {health ? <>{health}</> : <></>}
      <button onClick={handleHealth}>Check Health</button>
    </div>
  );
};
export default HealthButton;
