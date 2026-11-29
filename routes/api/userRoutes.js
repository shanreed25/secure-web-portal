import { Router } from "express";
import User from "../../models/User.js";
import bcrypt from "bcrypt";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/register", async (req, res) => {
  try {
    const user = await User.create(req.body);

    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) {
      //11000 is MongoDB's duplicate key error
      return res
        .status(400)
        .json({ message: "Username or email already in use" });
    }
    res.status(400).json({ message: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // password is left out by default because it has select: false in the schema
    // so I needed to add it back for this query, because bcrypt needs the stored hash
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(400).json({ message: "Incorrect email or password" });
    }

    const isCorrectPassword = await bcrypt.compare(password, user.password);

    if (!isCorrectPassword) {
      return res.status(400).json({ message: "Incorrect email or password" });
    }

    res.json({ message: "Login successful", user: user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
