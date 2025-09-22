import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { Pool } from "pg";

interface payload {
  id: number;
  email: string;
}
interface AuthRequest extends Request {
  user?: payload;
}

type User = {
  id?: number;
  email: string;
  firstName?: string;
  lastName?: string;
  skills?: string[];
  currentPosition?: string;
  isOnboarded: number;
};

const app = express();

const pool = new Pool({
  user: "postgres",
  host: "db",
  database: "mydb",
  password: "postgres",
  port: 5432,
});

pool.connect()
  .then(() => console.log("Connected to PostgreSQL database."))
  .catch(err => console.error("DB connection error:", err));

const SECRET_KEY = "SOMEHASH";

app.use(express.json());
app.use(cors());

function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user as payload;
    next();
  });
}

app.post("/register-user", async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Missing fields" });

  try {
    const exist = await pool.query('SELECT "EMAIL" FROM "USERS" WHERE "EMAIL" = $1', [email]);
    if (exist.rows.length > 0) return res.status(400).json({ error: "User Already Exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO "USERS" ("EMAIL", "PASSWORD", "ISONBOARDED") VALUES ($1, $2, $3)',
      [email, hashedPassword, false]
    );

    res.status(201).json({ message: "User registered" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Missing fields" });

  try {
    const result = await pool.query('SELECT * FROM "USERS" WHERE "EMAIL" = $1', [email]);
    if (result.rows.length === 0) return res.status(400).json({ error: "User Doesnt Exist" });

    const user = result.rows[0];
    const match = await bcrypt.compare(password, user.PASSWORD);
    if (!match) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign({ email: user.EMAIL, id: user.ID }, SECRET_KEY, { expiresIn: "2h" });
    res.status(200).json({ message: "Login successful", token, onboarded: user.ISONBOARDED });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/user-profile", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM "USERS" WHERE "EMAIL" = $1', [req.user?.email]);
    if (result.rows.length === 0) return res.status(404).json({ error: "User not found" });

    const { PASSWORD, ...profile } = result.rows[0];
    res.status(200).json(profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

app.patch("/user-profile", authMiddleware, async (req: AuthRequest, res: Response) => {
  const { change }: { change: Partial<User> } = req.body;

  try {
    const keys: string[] = [];
    const values: any[] = [];
    let idx = 1;

    for (const [key, value] of Object.entries(change)) {
      if (key !== "id" && key !== "email" && key !== "password") {
        keys.push(`"${key.toUpperCase()}" = $${idx++}`);
        values.push(key === "skills" ? value : value);
      }
    }

    if (keys.length === 0) return res.status(400).json({ error: "No valid fields to update" });

    values.push(req.user?.email);
    const query = `UPDATE "USERS" SET ${keys.join(", ")} WHERE "EMAIL" = $${idx}`;
    await pool.query(query, values);

    res.status(200).json({ message: "Updated entries" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(3000, () => {
  console.log("Running on port 3000");
});
