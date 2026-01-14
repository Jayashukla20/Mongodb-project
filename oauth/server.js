import express from "express";
import dotenv from "dotenv";
import passport from "./passportConfig.js";
import session from "express-session";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import cors from "cors";
import mongoose from "mongoose";

dotenv.config();
const app = express();

// Enable CORS for frontend
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true
  })
);

// Cookies
app.use(cookieParser());

// Session (passport needs this)
app.use(
  session({
    secret: "secret",
    resave: false,
    saveUninitialized: true
  })
);

// Passport Init
app.use(passport.initialize());
app.use(passport.session());

// MongoDB Connect
mongoose.connect(process.env.MONGO_URI).then(() => console.log("Mongo Connected"));


// -----------------------------------------
// LOGIN URL → SEND USER TO GOOGLE
// -----------------------------------------
app.get(
  "/auth/google",
  passport.authenticate("google", {
    scope: ["profile", "email"]    // Ask name + email
  })
);


// -----------------------------------------
// GOOGLE SENDS USER BACK HERE
// -----------------------------------------
app.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/login-failed" }),
  (req, res) => {
    // req.user = user from DB
    const user = req.user;

    // Create our JWT
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        name: user.name
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Store JWT in cookie  <-- FIX APPLIED HERE
    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax"   // <-- ADDED THIS LINE
    });

    // Go to frontend
    res.redirect(process.env.CLIENT_URL);
  }
);


// -----------------------------------------
// CHECK LOGIN STATUS
// -----------------------------------------
app.get("/profile", (req, res) => {
  try {
    const token = req.cookies.token;

    if (!token) return res.json({ loggedIn: false });

    const data = jwt.verify(token, process.env.JWT_SECRET);

    res.json({ loggedIn: true, user: data });

  } catch (err) {
    res.json({ loggedIn: false });
  }
});


// -----------------------------------------
// LOGOUT
// -----------------------------------------
app.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged Out" });
});


app.listen(5000, () => console.log("Server running at 5000"));
