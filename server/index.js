import express from 'express';
import {health, orders, users, logs, register, registered} from './handlers/index.js';
import cors from 'cors';
const port = 3000; 
const app = express();
app.use(express.json());
app.use(cors());
console.log('in backend ')
app.get("/health", health);
app.post("/orders", orders);
app.post("/users", users);
app.get("/logs", logs);
app.get("/registered", registered)
app.post("/register", register);
app.use((req, res) => {
    res.status(404).json({ok: false, error: "End Point Not Found"});
});

app.listen(port, ()=>{
        console.log(`Server is running on port ${port}`);
})
export default app;