const express = require('express');
require('dotenv').config();
const connectDB = require('./Config/db');
const router = require("./Routes/authRoutes")

connectDB();

const app = express();
app.use(express.json())
app.use("/api",router)
const port = process.env.PORT ;

app.listen(port , () => {
  console.log(`server is running at http://localhost:${port}`);
  
})