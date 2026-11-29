import { Router } from "express";
import User from "../../models/User.js";
import bcrypt from "bcrypt";
import { signToken, authMiddleware } from '../../utils/auth.js';
import passport from 'passport';

const router = Router();


/*
removed all try catch blocks, they all sent err.message
which could reveal information that should not be revealed
if the async route handler throws or an await rejects the error will
be passed to the error-handling middleware in utils/errorHandler.js
utils/errorHandler.js logs the error and decides what the client sees

*/
router.get("/", authMiddleware, async (req, res) => {
    const users = await User.find().select("-password");
    res.json(users);
});

//sends the browser to GitHub
router.get('/auth/github',passport.authenticate('github', { 
  scope: ['user:email'], session: false 
})
);

router.get('/auth/github/callback', (req, res, next) => {
  passport.authenticate('github', { session: false }, (err, user, info) => {
    if (err) {
      return next(err);
    }

    if (!user) {
      return res.status(401).json({ message: info?.message || 'GitHub login failed' });
    }

    const token = signToken(user);

    res.json({ token, user });
  })(req, res, next);
});

router.post("/register", async (req, res) => {
    const { username, email, password } = req.body;
    
    //the only allowed fields, so a client cannot set fields it should not
    const user = await User.create({ username, email, password });

    const token = signToken(user);

    res.status(201).json({token, user});
});

router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // password is left out by default because it has select: false in the schema
    // so I needed to add it back for this query, because bcrypt needs the stored hash
    const user = await User.findOne({ email }).select("+password");

    /*
      a user who signed up with GitHub has no password saved
      which makes user.password undefined and bcrypt.compare() threw a 500 error
      so adding !user.password fixes this and only affects someone who signed 
      up with GitHub and then tries the login with the login route
    */
    if (!user || !user.password) {
      return res.status(401).json({ message: "Incorrect email or password" });
    }

    const isCorrectPassword = await bcrypt.compare(password, user.password);

    if (!isCorrectPassword) {
      return res.status(401).json({ message: "Incorrect email or password" });
    }

    const token = signToken(user);

    res.json({ message: "Login successful", token, user });
});

export default router;
