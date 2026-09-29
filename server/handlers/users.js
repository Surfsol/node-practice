import db from "../db.js";

export function users(req, res) {
  const getAllUsers = async () => {
    try {
      const data = await db.query("Select email, username from users");
      const allUsers = data.rows || data;
      res.status(200).json({ ok: true, data: allUsers });
    } catch (err) {
      res.status(500).json({ ok: false, error: "Unable to retrieve users" });
    }
  };
  getAllUsers();
}
