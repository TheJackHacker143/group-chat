const Messages = require("../../models/messagetable");
const axios = require("axios");

module.exports = (socket, io) => {

    /* ================= JOIN ROOM ================= */

    socket.on("join-room", async (roomName) => {

        console.log("User", socket.user.name, "joined room:", roomName);

        const currentRooms = Array.from(socket.rooms);

        currentRooms.forEach((room) => {
            if (room !== socket.id) {
                socket.leave(room);
            }
        });

        socket.join(roomName);

        try {

            const oldMessages = await Messages.findAll({
                where: { roomName },
                order: [["createdAt", "ASC"]]
            });

            socket.emit("old-messages", oldMessages);

        } catch (err) {

            console.log("Error loading old messages:", err);

        }

    });


    /* ================= NEW MESSAGE ================= */

    socket.on("new-message", async ({ data, roomName }) => {

        console.log(
            "User",
            socket.user.name,
            "said:",
            data.message,
            "in room:",
            roomName
        );

        try {

            /* ===== SAVE USER MESSAGE ===== */

            await Messages.create({
                message: data.message,
                roomName: roomName,
                UserId: socket.user.id,
                time: data.time
            });

            /* ===== SEND MESSAGE TO ROOM ===== */

            io.to(roomName).emit("new-message", {
                username: socket.user.name,
                message: data.message,
                userid: socket.user.id,
                time: data.time
            });

        } catch (err) {

            console.log("DB save error:", err);

        }


        /* ================= AI AUTO REPLY ================= */

        try {

            const socketsInRoom = await io.in(roomName).fetchSockets();

            console.log("Users currently in room:", socketsInRoom.length);

            /*
            agar sirf 1 user hai room me
            matlab dusra user offline hai
            */

            if (socketsInRoom.length === 1) {

                console.log("Other user offline -> AI reply triggered");

                /* ===== FIND OFFLINE USER ===== */

                const users = roomName.split("-");
                const offlineUserId = users.find(
                    (id) => id != socket.user.email
                );

                const aiRes = await axios.post(
                    "http://localhost:3000/ai/replies",
                    { message: data.message }
                );

                const aiReplies = aiRes.data.replies;

                if (aiReplies && aiReplies.length > 0) {

                    const aiMessage = aiReplies[2] || aiReplies[0];

                    const aiTime = new Date().toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                    });

                    /* ===== SAVE AI MESSAGE ===== */

                    await Messages.create({
                        message: aiMessage,
                        roomName: roomName,
                        UserId: data.idofuser,
                        time: aiTime
                    });

                    /* ===== SEND AI MESSAGE ===== */

                    io.to(roomName).emit("new-message", {
                        username: "AI Bot",
                        message: aiMessage,
                        userid: "ai-bot",
                        time: aiTime,
                        aiOwnerId: offlineUserId
                    });

                }

            }

        } catch (err) {

            console.log("AI reply error:", err);

        }

    });

};