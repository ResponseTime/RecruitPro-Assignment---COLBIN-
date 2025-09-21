import express, { NextFunction, Request, Response } from "express";
import cors from "cors"
import jwt, { JwtPayload } from "jsonwebtoken";

interface AuthRequest extends Request {
  user?: string | JwtPayload;
}

const app = express()
const SECRET_KEY = "SOMEHASH" //would be in a .env ideally

app.use(express.json())
app.use(cors())

function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user as JwtPayload;
    next();
  });
}


app.post("/register-user", (req: Request, res: Response) => {

})

app.post("/login", (req: Request, res: Response) => {

})

app.get("/user-profile", authMiddleware, (req: AuthRequest, res: Response) => {

})
app.listen(3000, () => {
  console.log("Running on port 3000")
})