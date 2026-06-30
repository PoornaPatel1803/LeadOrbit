import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { Team, User } from "../models/index.js";
import { publicUser, signAccessToken, signRefreshToken } from "../utils/tokens.js";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["owner", "manager", "freelancer", "caller", "viewer"]).optional(),
  subscriptionPlan: z.enum(["basic", "go", "pro", "max"]).optional()
});

export async function register(req, res) {
  const payload = registerSchema.parse(req.body);
  const existing = await User.findOne({ where: { email: payload.email } });
  if (existing) return res.status(409).json({ message: "Email already registered" });
  const team = await Team.create({ name: `${payload.name}'s team` });
  const user = await User.create({
    ...payload,
    teamId: team.id,
    passwordHash: await bcrypt.hash(payload.password, 12)
  });
  res.status(201).json({ user: publicUser(user), accessToken: signAccessToken(user), refreshToken: signRefreshToken(user) });
}

export async function login(req, res) {
  const { email, password } = z.object({ email: z.string().email(), password: z.string() }).parse(req.body);
  const user = await User.findOne({ where: { email } });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  res.json({ user: publicUser(user), accessToken: signAccessToken(user), refreshToken: signRefreshToken(user) });
}

export async function refresh(req, res) {
  const { refreshToken } = z.object({ refreshToken: z.string() }).parse(req.body);
  const payload = jwt.verify(refreshToken, env.jwt.refreshSecret);
  const user = await User.findByPk(payload.sub);
  if (!user) return res.status(401).json({ message: "Invalid session" });
  res.json({ user: publicUser(user), accessToken: signAccessToken(user), refreshToken: signRefreshToken(user) });
}

export async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}
