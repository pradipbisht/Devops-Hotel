import mongoose from "mongoose";
import createLogger from "../logger.js";

const logger = createLogger("dbConfig");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error("Error connecting to MongoDB", { error });
    process.exit(1);
  }
};

export default connectDB;
