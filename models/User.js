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
      trim: true,
      lowercase: true,
      match: [/.+@.+\..+/, "Must use a valid email address"],
    },
    password: { 
      type: String, 
      required: true, 
      minlength: 5,
      // queries leave the password out, ask for it with .select('+password')
      select: false
    },
  }
);

/*
 removes the password when the document is converted 
 to JSON (res.json)
*/
 userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

const User = model("User", userSchema);

export default User;
