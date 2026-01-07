const express = require("express")
const router = express.Router()
const authController = require("../Controller/authController")
router.post("/create",authController.register)
router.post("/login",authController.login)
router.post("/refresh",authController.refreshToken)


module.exports= router