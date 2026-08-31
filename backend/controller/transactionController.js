const { sql } = require("../config/pgDb");

const getTransaction = async (req, res) => {
  const user_id = req.params.user_id || req.query.user_id;
  const { type, category_id, search, limit, offset } = req.query;

  if (!user_id) {
    return res.status(400).json({ message: "user_id is required" });
  }

  try {
    let transactions = await sql`
      SELECT 
        tr.id,
        tr.user_id,
        tr.category_id,
        tr.name,
        tr.amount,
        tr.transaction_type,
        tr.description,
        tr.created_at,
        tr.updated_at,
        ct.name AS category_name,
        ct.category_color,
        ct.iconname,
        ct.category_img
      FROM transaction tr
      LEFT JOIN category ct ON tr.category_id = ct.id
      WHERE tr.user_id = ${user_id}
      ORDER BY tr.created_at DESC
    `;

    // Apply in-memory filters if needed
    if (type && type !== "ALL" && type !== "All") {
      transactions = transactions.filter((t) => t.transaction_type === type);
    }

    if (category_id && category_id !== "all") {
      transactions = transactions.filter((t) => t.category_id === category_id);
    }

    if (search && search.trim() !== "") {
      const s = search.toLowerCase();
      transactions = transactions.filter(
        (t) =>
          (t.name && t.name.toLowerCase().includes(s)) ||
          (t.description && t.description.toLowerCase().includes(s)) ||
          (t.category_name && t.category_name.toLowerCase().includes(s))
      );
    }

    res.status(200).json({ message: "success", transactions, count: transactions.length });
  } catch (error) {
    console.error("Get transaction error:", error);
    res.status(500).json({ message: "Failed to fetch transactions: " + error.message });
  }
};

const getTotalIncomeExpense = async (req, res) => {
  const user_id = req.params.user_id || req.query.user_id || req.body.user_id;

  if (!user_id) {
    return res.status(400).json({ message: "user_id is required" });
  }

  try {
    const data = await sql`
      SELECT 
        transaction_type, 
        COALESCE(SUM(amount), 0) AS total 
      FROM transaction 
      WHERE user_id = ${user_id}
      GROUP BY transaction_type
    `;

    let totalIncome = 0;
    let totalExpense = 0;

    data.forEach((row) => {
      if (row.transaction_type === "INC") {
        totalIncome = parseFloat(row.total) || 0;
      } else if (row.transaction_type === "EXP") {
        totalExpense = parseFloat(row.total) || 0;
      }
    });

    const user = await sql`SELECT balance, currency_type FROM users WHERE id = ${user_id}`;
    const initialBalance = user.length > 0 ? parseFloat(user[0].balance) || 0 : 0;
    const currency = user.length > 0 ? user[0].currency_type || "MNT" : "MNT";
    const netBalance = initialBalance + totalIncome - totalExpense;

    res.status(200).json({
      message: "success",
      totalIncome,
      totalExpense,
      netBalance,
      initialBalance,
      currency,
    });
  } catch (error) {
    console.error("Get total error:", error);
    res.status(500).json({ message: "Failed to calculate totals: " + error.message });
  }
};

const getCategoryBreakdown = async (req, res) => {
  const user_id = req.params.user_id || req.query.user_id;

  if (!user_id) {
    return res.status(400).json({ message: "user_id is required" });
  }

  try {
    const data = await sql`
      SELECT 
        COALESCE(ct.name, 'Other') AS category_name,
        COALESCE(ct.category_color, '#64748B') AS color,
        COALESCE(SUM(tr.amount), 0) AS total
      FROM transaction tr
      LEFT JOIN category ct ON tr.category_id = ct.id
      WHERE tr.user_id = ${user_id} AND tr.transaction_type = 'EXP'
      GROUP BY ct.name, ct.category_color
      ORDER BY total DESC
    `;

    const totalExpense = data.reduce((acc, row) => acc + parseFloat(row.total), 0);
    const breakdown = data.map((row) => ({
      name: row.category_name,
      color: row.color,
      total: parseFloat(row.total),
      percentage: totalExpense > 0 ? ((parseFloat(row.total) / totalExpense) * 100).toFixed(1) : "0",
    }));

    res.status(200).json({ message: "success", breakdown, totalExpense });
  } catch (error) {
    console.error("Breakdown error:", error);
    res.status(500).json({ message: "Failed to get breakdown: " + error.message });
  }
};

const addTransaction = async (req, res) => {
  try {
    const {
      user_id,
      category_id,
      name,
      amount,
      description,
      transaction_type,
      created_at,
      updated_at,
    } = req.body;

    if (!user_id || !name || !amount) {
      return res.status(400).json({ message: "user_id, name, and amount are required" });
    }

    const txDate = created_at || updated_at || new Date().toISOString();

    const data = await sql`
      INSERT INTO transaction(
        user_id,
        category_id,
        name,
        amount,
        transaction_type,
        description,
        created_at,
        updated_at
      ) VALUES (
        ${user_id},
        ${category_id || null},
        ${name},
        ${parseFloat(amount)},
        ${transaction_type || "EXP"},
        ${description || ""},
        ${txDate},
        ${txDate}
      )
      RETURNING *
    `;

    res.status(201).json({ message: "success", transaction: data[0] });
  } catch (error) {
    console.error("Add transaction error:", error);
    res.status(500).json({ message: "Failed to add transaction: " + error.message });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    await sql`DELETE FROM transaction WHERE id=${id}`;
    res.status(200).json({ message: "Transaction deleted successfully" });
  } catch (error) {
    console.error("Delete transaction error:", error);
    res.status(500).json({ message: "Failed to delete transaction: " + error.message });
  }
};

const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name = null,
      description = null,
      amount = null,
      transaction_type = null,
      category_id = null,
      created_at = null,
    } = req.body;

    const parsedAmount =
      amount !== null && amount !== undefined && amount !== ""
        ? parseFloat(amount)
        : null;

    const data = await sql`
      UPDATE transaction 
      SET 
        name = COALESCE(${name}, name),
        description = COALESCE(${description}, description),
        amount = COALESCE(${parsedAmount}, amount),
        transaction_type = COALESCE(${transaction_type}, transaction_type),
        category_id = COALESCE(${category_id}, category_id),
        created_at = COALESCE(${created_at}, created_at),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING *
    `;

    if (data.length === 0) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    res.status(200).json({ message: "Transaction updated successfully", transaction: data[0] });
  } catch (error) {
    console.error("Update transaction error:", error);
    res.status(500).json({ message: "Failed to update transaction: " + error.message });
  }
};


module.exports = {
  addTransaction,
  updateTransaction,
  deleteTransaction,
  getTransaction,
  getTotalIncomeExpense,
  getCategoryBreakdown,
};

