import "dotenv/config";
import express from "express";
import db from "./config/connection.js";
import routes from "./routes/index.js";
import errorHandler from "./utils/errorHandler.js";
import passport from 'passport';
import './config/passport.js';

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(passport.initialize());

app.get('/', (req, res) => {
  res.send('Secure Web Portal');
});

app.use(routes);

app.use(errorHandler);

db.once("open", () => {
  console.log("Connected to MongoDB");
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
});
