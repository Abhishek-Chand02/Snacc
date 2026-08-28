import mongoose from "mongoose";

export const connectDB = async () => {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI || mongoURI.includes("<db_password>") || mongoURI.includes("<password>")) {
        console.error("\n❌ MongoDB Configuration Error:");
        console.error("Please replace <db_password> in backend/.env with your actual MongoDB Atlas user password.");
        console.error("Example: mongodb+srv://abhishektr1822_db_user:<your_password>@cluster0.wi4ubnk.mongodb.net/food-del?retryWrites=true&w=majority\n");
        return;
    }

    try {
        await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log("DB Connected");
    } catch (err) {
        console.error("DB Connection Error: ", err.message);
        if (err.message.includes("bad auth") || err.message.includes("Authentication failed")) {
            console.error("👉 Please verify your MongoDB Atlas password for user abhishektr1822_db_user in backend/.env.");
        } else if (err.message.includes("querySrv") || err.message.includes("ENOTFOUND") || err.message.includes("ETIMEDOUT") || err.message.includes("ECONNREFUSED")) {
            console.error("👉 Network/connection issue. Ensure your IP address is whitelisted in MongoDB Atlas (Network Access -> 0.0.0.0/0).");
        }
    }
};
