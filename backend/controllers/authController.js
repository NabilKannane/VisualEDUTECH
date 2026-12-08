require("dotenv").config();
const jwt = require("jsonwebtoken");

const User = require("../models/userModel");

async function token(req, res) {
  const refreshToken = req.body.token;
  if (refreshToken == null) return res.sendStatus(401);

  let payload;
  try {
    payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch (err) {
    return res.sendStatus(403);
  }

  try {
    // Le token doit encore être enregistré (pas déconnecté)
    const user = await User.findOne({
      username: payload.username,
      refreshTokens: refreshToken,
    });
    if (!user) return res.sendStatus(403);

    const accessToken = generateAccessToken({
      username: user.username,
      password: user.password,
    });
    res.json({ accessToken: accessToken });
  } catch (error) {
    console.error("Erreur lors du rafraîchissement du token:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
}

async function login(req, res) {
  try {
    // Authentification User
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ message: " User not found !" });
    }
    if (user.password != password) {
      return res.status(401).json({ message: "Invalide creadentials !" });
    }

    const accessToken = generateAccessToken({ username: user.username, password: user.password });
    const refreshToken = jwt.sign({ username: user.username, password: user.password }, process.env.REFRESH_TOKEN_SECRET);

    await User.updateOne({ _id: user._id }, { $push: { refreshTokens: refreshToken } });

    res.status(200).json({ accessToken: accessToken, refreshToken: refreshToken });
  } catch (error) {
    console.error("Erreur lors de la connexion:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
}

async function logout(req, res) {
  try {
    await User.updateOne(
      { refreshTokens: req.body.token },
      { $pull: { refreshTokens: req.body.token } }
    );
    res.sendStatus(204);
  } catch (error) {
    console.error("Erreur lors de la déconnexion:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
}

function generateAccessToken(user) {
  return jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "30m" });
}

async function register(req, res) {
  try {
    // Créer une instance de l'utilisateur avec les données fournies
    const newUser = new User({
      username: req.body.username,
      password: req.body.password,
      email: req.body.email,
    });

    // Enregistrer l'utilisateur dans la base de données
    const savedUser = await newUser.save();
    console.log("Utilisateur enregistré avec succès:", savedUser.username);

    return res.status(201).json({
      message: "Utilisateur créé avec succès",
      user: { id: savedUser._id, username: savedUser.username, email: savedUser.email },
    });
  } catch (error) {
    // 11000 = violation d'index unique (username déjà pris)
    if (error.code === 11000) {
      return res.status(409).json({ message: "Ce nom d'utilisateur existe déjà" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("Erreur lors de la création de l'utilisateur:", error);
    return res.status(500).json({ message: "Erreur serveur" });
  }
}

module.exports = { login, logout, token, register };
