import { useState } from "react";

const HealthButton = () => {
  const [health, setHealth] = useState<string | null>();
  console.log({health})

  const handleHealth = async () => {
    try {
      const res = await fetch(`/api/health`);
      console.log({res})
      if (res) {
        setHealth(res.statusText);
        setTimeout(() => {
          setHealth(null);
        }, 5000);
      }
    } catch (err) {
      console.log({err})
      setHealth("Request Failed");
      setTimeout(() => {
        setHealth(null);
      }, 2500);
    }
  };

  return (
    <div>
      <button onClick={handleHealth}>
        {health ? <>{health}</> : <>Check Health</>}
      </button>
    </div>
  );
};
export default HealthButton;
