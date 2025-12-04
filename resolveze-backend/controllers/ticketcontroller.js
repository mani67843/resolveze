const pool = require("../config/db");
const crypto = require("crypto");

exports.createTicket = async (req, res) => {
  try {
    const { issue_description, category_id, subcategory_id, employee_id } = req.body;

    const ticketId = "TCKT-" + crypto.randomBytes(3).toString("hex").toUpperCase();

    const result = await pool.query(
      `INSERT INTO tickets (ticket_id, issue_description, category_id, subcategory_id, employee_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [ticketId, issue_description, category_id, subcategory_id, employee_id]
    );

    res.json({
      message: "Ticket Created Successfully",
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
