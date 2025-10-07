import { Request, Response } from "express";
import fs from "fs";
import path from "path";

type User = {
    id: number;
    username: string;
    password: string;
    email?: string;
    role?: string;
    name?: string;
    lastname?: string;
};

class AuthController {
    public login(req: Request, res: Response) {
        const { username, password } = req.body ?? {};

        if (!username || !password) {
            return res.status(400).json({ ok: false, message: "username and password are required" });
        }

        const dbPath = path.resolve(__dirname, "..", "..", "db", "users.json");

        let usersRaw: string;
        try {
            usersRaw = fs.readFileSync(dbPath, { encoding: "utf8" });
        } catch (err) {
            return res.status(500).json({ ok: false, message: "failed to read users database" });
        }

        let users: User[];
        try {
            users = JSON.parse(usersRaw) as User[];
        } catch (err) {
            return res.status(500).json({ ok: false, message: "invalid users database format" });
        }

        const user = users.find(u => u.username === username && u.password === password);

        if (!user) {
            return res.status(401).json({ ok: false, message: "invalid credentials" });
        }

        const { password: _p, ...userSafe } = user as any;

        return res.json({ ok: true, user: userSafe });
    }
}

export const authController = new AuthController();