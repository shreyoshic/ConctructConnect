
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/profiles", require("./routes/profiles"));
app.use("/api/projects", require("./routes/projects"));
app.use("/api/requirements", require("./routes/requirements"));
app.use("/api/requests", require("./routes/requests"));
app.use("/api/notifications", require("./routes/notifications"));

// Home route
app.get("/", (req, res) => {
    res.json({ message: "ConstructConnect API is running" });
});

// Unknown route
app.use((req, res) => {
    res.status(404).json({ message: "API endpoint not found" });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await db.query("SELECT 1");
        console.log("MySQL connection successful");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("MySQL connection failed:", error.message);
        process.exit(1);
    }
}

startServer();
