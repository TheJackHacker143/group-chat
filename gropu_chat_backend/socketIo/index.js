// Import the Server class from socket.io to create a WebSocket server
const { Server } = require("socket.io");

// Middleware that verifies JWT/token before allowing socket connection
const socketAuth = require("../middleware/socketAuth");

// Handler for group/room chat events (join room, send message, etc.)
const chatHandler = require("./handlers/chat");

// Handler for one-to-one private chat events
const personalChatHandler = require("./handlers/personalChat");

// In-memory Set to track currently connected (online) user IDs
const onlineUsers = new Set();

// Export a function that takes the HTTP server and sets up Socket.IO on it
module.exports = (server) => {
    console.log("Initializing Socket.IO...");

    // Create a new Socket.IO server instance attached to the HTTP server
    // CORS set to "*" so any frontend origin can connect
    const io = new Server(server, {
        cors: {
            origin: "*"
        }
    });

    console.log("Socket.IO initialized successfully.");

    // Apply auth middleware — runs before every new socket connection is accepted
    socketAuth(io);

    console.log("Socket authentication middleware applied.");

    // Listen for every new client connection
    io.on("connection", (socket) => {

        // When a user connects, add their ID to the online users Set
        // socket.user is set by socketAuth middleware after token verification
        onlineUsers.add(socket.user.id);

        // When a user disconnects (tab close, network drop, etc.), remove from Set
        socket.on("disconnect", () => {
            onlineUsers.delete(socket.user.id);
        });

        // Attach the shared onlineUsers Set to socket so all handlers can access it
        socket.onlineUsers = onlineUsers;

        // Register group chat event listeners for this socket
        chatHandler(socket, io);

        // Register personal/private chat event listeners for this socket
        personalChatHandler(socket, io);

    });

    console.log("Socket.IO connection handler set up.");
};