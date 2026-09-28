import express from 'express';
import {health, orders, users} from './handlers/index.js';
const port = 3000; 
const app = express();
app.use(express.json());

app.get("/health", health);
app.post("/orders", orders);
app.post("/users", users);

app.use((req, res) => {
    res.status(404).json({ok: false, error: "Not Found"});
});

server.listen(port, ()=>{
        console.log(`Server is running on port ${port}`);
})