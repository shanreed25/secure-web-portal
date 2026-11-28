import { Router } from "express";
import User  from "../../models/User.js";

const router = Router();

router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.post('/register', async (req, res) => {
  try {
    const user = await User.create(req.body);

    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) {//11000 is MongoDB's duplicate key error
      return res.status(400).json({ message: 'Username or email already in use' });
    }
    res.status(400).json({ message: err.message });
  }
});

export default router;