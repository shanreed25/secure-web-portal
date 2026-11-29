import { Schema, model } from "mongoose";
import bcrypt from "bcrypt";
import validator from 'validator';

const userSchema = new Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    /*
      match: [/.+@.+\..+/, "Must use a valid email address"],
      only asked for something like "anythin @ anything . anything",
      which means it would accepte somthing like @@@.t and ehl@fj.om but
      these cannot be real addresses
      validator.isEmail() comes from the validator package and makes sure
      that it is a valid email address format
      */
    validate: {
      validator: (value) => validator.isEmail(value),
      message: "Must use a valid email address",
    },
  },
  githubId: {// only set for users who have logged in with GitHub
      type: String,
      unique: true,
      sparse: true,
    },
  password: {//a password is only required when there is no githubId
    type: String,
    required: function () {
        return !this.githubId;
      },
    /*
      the length of the plain text password the user typed, not the length of the hash
      */
    minlength: [8, "Password must be at least 8 characters long"],
    /*
      bcrypt only uses the first 72 bytes of a password and ignores the rest with no warning or error
      setting a limit will prevent a uses from setting a longer password which will be ignored by bycrypt
      */
    maxlength: [72, "Password must be 72 characters or fewer"],
    // queries leave the password out, ask for it with .select('+password')
    select: false,
  },
});

/*
 removes the password when the document is converted 
 to JSON (res.json)
*/
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  this.password = await bcrypt.hash(this.password, 10);
});

const User = model("User", userSchema);

export default User;
