const User = require("../Models/userSchema");
const jwt = require("jsonwebtoken");
const { hashPassword, comparePassword } = require("../HelperFunctions/hash");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../HelperFunctions/token");

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existUser = await User.findOne({ email });
    if (existUser) {
      res.status(401).json({
        status: false,
        message: "User already exist",
      });
    }

    const hashed = await hashPassword(password);
    const user = await User.create({ name, email, password: hashed });

    res.status(201).json({
      status: true,
      message: "User registered successfullly",
      data: user,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
         
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found " });

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid Credentials" });

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save();

    res.json({ accessToken, refreshToken });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
}

  exports.refreshToken = async (req, res) => {
    try{
    const { refreshToken } = req.body;

    if (!refreshToken)
      return res.status(401).json({ status:false, message: "Refresh Token Required " });

    const user = await User.findOne({ refreshToken });
    if (!user)
      return res.status(403).json({ status:false,message: "Invalid refresh Token " });

    jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET,
      (err, decoded) => {
        if (err) return res.status(403).json({status:false, message: "Token Expired " });

        const newAccessToken = generateAccessToken(decoded.userId);
        res.json({ accessToken: newAccessToken });
      })
     } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
