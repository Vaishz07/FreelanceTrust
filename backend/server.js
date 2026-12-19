
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");

const projectRoutes = require("./routes/projectRoutes");

const agreementRoutes = require("./routes/agreementRoutes");

const milestoneRoutes = require("./routes/milestoneRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/milestones", milestoneRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to FreelanceTrust Backend API"
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

app.use("/api/projects", projectRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);

app.use("/api/agreements", agreementRoutes);


const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 5000;

  
const agreementRoutes = require("./routes/agreementRoutes");

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
