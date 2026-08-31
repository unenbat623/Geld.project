const { Router } = require("express");

const {
  addTransaction,
  deleteTransaction,
  updateTransaction,
  getTransaction,
  getTotalIncomeExpense,
  getCategoryBreakdown,
} = require("../controller/transactionController");

const router = Router();

router.route("/").get(getTransaction).post(addTransaction);
router.route("/user/:user_id").get(getTransaction);
router.route("/total").get(getTotalIncomeExpense).post(getTotalIncomeExpense);
router.route("/total/:user_id").get(getTotalIncomeExpense);
router.route("/breakdown/:user_id").get(getCategoryBreakdown);
router.route("/:id").delete(deleteTransaction).put(updateTransaction);

module.exports = router;

