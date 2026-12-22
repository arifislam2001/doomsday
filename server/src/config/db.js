const mongoose = require("mongoose");
const env = require("./env");

const connectDB = async () => {
  if (!env.mongoUri) {
    throw new Error("MONGO_URI is not defined in environment variables.");
  }

  const connent = await mongoose.connect(env.mongoUri);
  console.log(`MongoDB connected: ${connent.connection.host}`);
  return connent ;
};

module.exports = connectDB;
