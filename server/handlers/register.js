import bcrypt from "bcrypt";
import db from "../db.js";

const validateUser = (user_name, email, password, city = undefined, state = undefined) => {
  const errors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  }

  if (user_name.length < 3 || user_name.length > 20) {
    errors.user_name = "User name must be between 3 and 20 characters long.";
  }

  if (city !== undefined) {
    if (city.length < 3 || city.length > 20) {
      errors.city = "City must be between 3 and 20 characters long.";
    }
  }

  if (state !== undefined) {
    if (state.length < 2 || state.length > 20) {
      errors.state = "State must be between 2 and 20 characters long.";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors: errors,
  };
};

export function register(req, res) {
  const registerUser = async () => {
    try {
      let { user_name, email, password, city, state } = req.body;
      console.log({user_name, email, password})

      if (!user_name || !email || !password) {
        return res.status(400).json({
          ok: false,
          message: "User name, email and password are required",
        });
      }

      const validated = validateUser(
        (user_name = user_name.trim()),
        (email = email.trim()),
        (password = password.trim()),
        (city = city?.trim()),
        (state = state?.trim())
      );
      if (!validated.isValid) {
        return res.status(400).json({ ok: false, errors: validated.errors });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const query = `INSERT INTO users (username, password, email, city, state) VALUES ($1, $2, $3, $4, $5)`;
      const values = [user_name, hashedPassword, email, city ?? null, state ?? null];
      console.log({query, values})
      const result = await db.query(query, values);

      if (result.rowCount === 0) {
        return res
          .status(500)
          .json({ ok: false, message: "Failed to register user" });
      }
      return res
        .status(201)
        .json({ ok: true, message: "User registered successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ ok: false, message: "Registration unsuccessful, try again." });
    }
  };
  registerUser();
}
