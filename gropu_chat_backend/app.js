// Load environment variables from .env file into process.env
require("dotenv").config();

// Built-in Node.js module to create an HTTP server
const http = require("http");

// Express framework for handling routes and middleware
const express = require("express");

// Sequelize DB connection instance (connects to your database)
const db = require("./dbconnection");

// Sequelize model: maps users-to-messages relationship table
const usersTomessages = require("./models/usersTOmessages");

// Sequelize model: maps the archived chat data table
const oldDataArchivedChatTable = require("./models/oldDataArchivedChat");

// Router: handles all /messages API endpoints
const userMessagesRoutes = require("./routers/usermessagesRoutes");

// Router: handles all /users API endpoints (login, register, etc.)
const userRoutes = require("./routers/userRouters");

// Socket.IO initializer function (real-time bidirectional communication)
const socketIo = require("./socketIo/index");

// CORS middleware: allows cross-origin requests (e.g., from frontend on different port)
const cors = require("cors");

// Create the Express application instance
const app = express();

// Apply CORS middleware globally — allows all origins by default
app.use(cors());

// Parse incoming JSON request bodies (req.body will be available)
app.use(express.json());

// Router: handles all /ai API endpoints (AI-related features)
const aiRoutes = require("./routers/aiRoutes");

// Mount AI routes under the /ai prefix (e.g., POST /ai/chat)
app.use("/ai", aiRoutes);

// Mount user routes under the /users prefix (e.g., POST /users/login)
app.use("/users", userRoutes);

// Mount message routes under the /messages prefix (e.g., GET /messages/:id)
app.use("/messages", userMessagesRoutes);

// Wrap Express app in a native HTTP server (required for Socket.IO to attach)
const server = http.createServer(app);

// Attach Socket.IO to the HTTP server (enables WebSocket connections)
socketIo(server);

async function ensureLongText(tableName, columnName) {
  try {
    const [rows] = await db.query(
      `SHOW COLUMNS FROM \`${tableName}\` LIKE :columnName`,
      { replacements: { columnName } }
    );

    if (!rows?.length) return;

    const type = String(rows[0].Type || "").toLowerCase();
    if (type.includes("text")) return;

    await db.query(
      `ALTER TABLE \`${tableName}\` MODIFY COLUMN \`${columnName}\` LONGTEXT`
    );
    console.log(`Updated ${tableName}.${columnName} -> LONGTEXT`);
  } catch (err) {
    // Non-fatal: app can still start; cron might fail until DB is fixed.
    console.log(`Failed ensuring ${tableName}.${columnName} LONGTEXT`, err);
  }
}

// Sync all Sequelize models with the DB, ensure schema, then start.
db.sync()
  .then(async () => {
    await ensureLongText("ArchivedChat", "message");
    await ensureLongText("messages", "message");

    // Start the cron job only after DB is ready/schema ensured.
    require("./cron/ArchivedChat");

    server.listen(3000, () => {
      console.log("server is running");
    });
  })
  .catch((err) => {
    console.log("error in syncing the database", err);
  });