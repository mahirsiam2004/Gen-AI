const express = require('express')
const app = express();
const appRouter = require('./routes/auth.routes')
app.use(express.json())




app.use("/api/auth",appRouter);
module.exports = app