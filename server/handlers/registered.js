import db from "../db.js";

export function registered(req, res) {
  const all_registered = async () => {
    try {
      const data = await db.query("SELECT username, email, city, state FROM users");
      console.log({data}, data.rows);
      return res.status(200).json({ok:true, data: data.rows || data});
    } catch (err) {
        return res.status(500).json({ok:false, message: 'Sever database error, try again.'})
    }
  };
  return all_registered();
}
