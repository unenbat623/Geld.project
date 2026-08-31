const { Router } = require("express");
const { getUser, updateUser } = require("../controller/userController");

const router = Router();

router.route("/:userId").get(getUser).put(updateUser);

module.exports = router;