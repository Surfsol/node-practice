import { createServer } from "./server.js";

const port = Number(process.env.PORT) || 3002;
const server = createServer();

server.listen(port, () => {
  console.log(`Task board listening on ${port}`);
});
