const { Router } = require("express");
const {
  signup,
  signin,
  addCategory,
  getCategory,
} = require("../controller/authController");

const router = Router();

router.route("/signup").post(signup);
router.route("/signin").post(signin);
router.route("/addCategory").post(addCategory);
router.route("/getCategory").get(getCategory);
router.route("/category").get(getCategory).post(addCategory);

module.exports = router;

