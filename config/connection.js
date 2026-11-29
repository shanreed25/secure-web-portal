import mongoose from "mongoose";
import dns from "node:dns";

dns.setServers(["1.1.1.1", "8.8.8.8"]);

/*
stops a request from adding MongoDB commands in queries
to use an operator such as $gt it must be marked as trusted 
with mongoose.trusted() which tells sanitizeFilter that the
 operator is used on purpose, so it will leave it alone
 const users = await User.find({ price: mongoose.trusted({ $gt: 200 }) });
 mongoose.trusted() switches the protection off for that one object 
 so never pass request data should not be passed into it
*/
mongoose.set('sanitizeFilter', true);

mongoose.connect(process.env.MONGO_URI).catch((err) => {
  console.error("MongoDB connection error:", err.message);
});

export default mongoose.connection;
