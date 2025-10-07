import { Request, Response } from "express";
import fs from "fs";
import path from "path";

type User = {
    id: number;
    username: string;
    password: string;
    email?: string | undefined;
    role?: string | undefined;
    name?: string | undefined;
    lastname?: string | undefined;
};

const dbPath = path.resolve(__dirname, "..", "..", "db", "users.json");

function readUsers(): User[] {
    const raw = fs.readFileSync(dbPath, { encoding: "utf8" });
    return JSON.parse(raw) as User[];
}

function writeUsers(users: User[]) {
    fs.writeFileSync(dbPath, JSON.stringify(users, null, 4), { encoding: "utf8" });
}

class UserController {
    // GET /
    public getAll(req: Request, res: Response) {
        try {
            const users = readUsers();
            // return without passwords
            const safe = users.map(({ password, ...u }) => u);
            return res.json({ ok: true, users: safe });
        } catch (err) {
            return res.status(500).json({ ok: false, message: "failed to read users database" });
        }
    }

    // GET /:id
    public getOne(req: Request, res: Response) {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) return res.status(400).json({ ok: false, message: "invalid id" });

        try {
            const users = readUsers();
            const user = users.find(u => u.id === id);
            if (!user) return res.status(404).json({ ok: false, message: "user not found" });

            const { password, ...safe } = user as any;
            return res.json({ ok: true, user: safe });
        } catch (err) {
            return res.status(500).json({ ok: false, message: "failed to read users database" });
        }
    }

    // POST /
    public create(req: Request, res: Response) {
        const body = req.body as Partial<User> | undefined;
        const username = body?.username;
        const password = body?.password;

        if (!username || !password) {
            return res.status(400).json({ ok: false, message: "username and password are required" });
        }

        try {
            const users = readUsers();

            // simple uniqueness check for username
            if (users.some(u => u.username === username)) {
                return res.status(409).json({ ok: false, message: "username already exists" });
            }

            const nextId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
            const newUser: User = {
                id: nextId,
                username,
                password,
                email: body?.email as string | undefined,
                role: body?.role as string | undefined,
                name: body?.name as string | undefined,
                lastname: body?.lastname as string | undefined,
            };

            users.push(newUser);
            writeUsers(users);

            const { password: _p, ...safe } = newUser as any;
            return res.status(201).json({ ok: true, user: safe });
        } catch (err) {
            return res.status(500).json({ ok: false, message: "failed to write users database" });
        }
    }

    // PUT /:id
    public update(req: Request, res: Response) {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) return res.status(400).json({ ok: false, message: "invalid id" });

        const body = req.body as Partial<User> | undefined;
        if (!body || Object.keys(body).length === 0) return res.status(400).json({ ok: false, message: "empty body" });

        try {
            const users = readUsers();
            const idx = users.findIndex(u => u.id === id);
            if (idx === -1) return res.status(404).json({ ok: false, message: "user not found" });

            // prevent id change
            const existing = users[idx];
            if (!existing) return res.status(404).json({ ok: false, message: "user not found" });

            const updated: User = {
                ...existing,
                ...(body as Partial<User>),
                id: existing.id,
            };

            users[idx] = updated;
            writeUsers(users);

            const { password, ...safe } = updated as any;
            return res.json({ ok: true, user: safe });
        } catch (err) {
            return res.status(500).json({ ok: false, message: "failed to update users database" });
        }
    }

    // DELETE /:id
    public delete(req: Request, res: Response) {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) return res.status(400).json({ ok: false, message: "invalid id" });

        try {
            const users = readUsers();
            const idx = users.findIndex(u => u.id === id);
            if (idx === -1) return res.status(404).json({ ok: false, message: "user not found" });

            users.splice(idx, 1);
            writeUsers(users);

            return res.json({ ok: true, message: "user deleted" });
        } catch (err) {
            return res.status(500).json({ ok: false, message: "failed to update users database" });
        }
    }
}

export const userController = new UserController();