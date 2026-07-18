const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
dotenv.config();


connectDB();




const app = express();
app.use(cors());

app.get("/",(req, res) => {
res.send("ShowNow backend is working properly");
});

app.use('api/auth', require('./routes/authRoutes.js'));
const PORT = process.env.PORT || 5000;
app.listen(PORT,() => {
  console.log(`Server is running on port ${PORT}`);
});
