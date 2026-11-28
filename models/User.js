import { Schema, model } from "mongoose";
import bcrypt from 'bcrypt';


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
      minlength: 5,//the length of the plain text password the user typed, not the length of the hash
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

userSchema.pre('save', async function () {
   if (!this.isModified('password')) {
    return;
  }
    this.password = await bcrypt.hash(this.password, 10);
});

const User = model("User", userSchema);

export default User;
