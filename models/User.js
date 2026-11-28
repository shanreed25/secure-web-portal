import { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    username: { 
      type: String, 
      required: true, 
      unique: true, 
      trim: true 
    },
    email: {
      type: String,
      required: true,
      unique: true,
      match: [/.+@.+\..+/, "Must use a valid email address"],
    },
    password: { 
      type: String, 
      required: true, 
      minlength: 5 
    },
  }
);

const User = model("User", userSchema);

export default User;
