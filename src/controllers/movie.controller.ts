import { Request, Response } from "express";
import fs from "fs";
import path from "path";

type Comment = {
    id: number;
    username: string;
    comment: string;
    createdAt: string;
};

type Movie = {
    id: number;
    title?: string | undefined;
    director?: string | undefined;
    year?: number | undefined;
    genre?: string | undefined;
    comments?: Comment[] | undefined;
};

const dbPath = path.resolve(__dirname, "..", "..", "db", "movies.json");

function readMovies(): Movie[] {
    const raw = fs.readFileSync(dbPath, { encoding: "utf8" });
    return JSON.parse(raw) as Movie[];
}

function writeMovies(movies: Movie[]) {
    fs.writeFileSync(dbPath, JSON.stringify(movies, null, 4), { encoding: "utf8" });
}

class MovieController {
    public getAll(req: Request, res: Response) {
        try {
            const movies = readMovies();
            return res.json({ ok: true, movies });
        } catch (err) {
            return res.status(500).json({ ok: false, message: "failed to read movies database" });
        }
    }

    public getOne(req: Request, res: Response) {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) return res.status(400).json({ ok: false, message: "invalid id" });

        try {
            const movies = readMovies();
            const movie = movies.find(m => m.id === id);
            if (!movie) return res.status(404).json({ ok: false, message: "movie not found" });
            return res.json({ ok: true, movie });
        } catch (err) {
            return res.status(500).json({ ok: false, message: "failed to read movies database" });
        }
    }

    public create(req: Request, res: Response) {
        const body = req.body as Partial<Movie> | undefined;
        const title = body?.title;
        if (!title) return res.status(400).json({ ok: false, message: "title is required" });

        try {
            const movies = readMovies();
            const nextId = movies.length > 0 ? Math.max(...movies.map(m => m.id)) + 1 : 1;
            const newMovie: Movie = {
                id: nextId,
                title,
                director: body?.director as string | undefined,
                year: body?.year as number | undefined,
                genre: body?.genre as string | undefined,
                comments: body?.comments as Comment[] | undefined || [],
            };

            movies.push(newMovie);
            writeMovies(movies);

            return res.status(201).json({ ok: true, movie: newMovie });
        } catch (err) {
            return res.status(500).json({ ok: false, message: "failed to write movies database" });
        }
    }

    public update(req: Request, res: Response) {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) return res.status(400).json({ ok: false, message: "invalid id" });

        const body = req.body as Partial<Movie> | undefined;
        if (!body || Object.keys(body).length === 0) return res.status(400).json({ ok: false, message: "empty body" });

        try {
            const movies = readMovies();
            const idx = movies.findIndex(m => m.id === id);
            if (idx === -1) return res.status(404).json({ ok: false, message: "movie not found" });

            const existing = movies[idx];
            if (!existing) return res.status(404).json({ ok: false, message: "movie not found" });

            const updated: Movie = {
                ...existing,
                ...body,
                id: existing.id,
            };

            movies[idx] = updated;
            writeMovies(movies);

            return res.json({ ok: true, movie: updated });
        } catch (err) {
            return res.status(500).json({ ok: false, message: "failed to update movies database" });
        }
    }

    public delete(req: Request, res: Response) {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) return res.status(400).json({ ok: false, message: "invalid id" });

        try {
            const movies = readMovies();
            const idx = movies.findIndex(m => m.id === id);
            if (idx === -1) return res.status(404).json({ ok: false, message: "movie not found" });

            movies.splice(idx, 1);
            writeMovies(movies);

            return res.json({ ok: true, message: "movie deleted" });
        } catch (err) {
            return res.status(500).json({ ok: false, message: "failed to update movies database" });
        }
    }

    public addComment(req: Request, res: Response) {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) return res.status(400).json({ ok: false, message: "invalid id" });

        const body = req.body as Partial<Comment> | undefined;
        const username = body?.username;
        const commentText = body?.comment;
        if (!username || !commentText) return res.status(400).json({ ok: false, message: "username and comment are required" });

        try {
            const movies = readMovies();
            const movie = movies.find(m => m.id === id);
            if (!movie) return res.status(404).json({ ok: false, message: "movie not found" });

            const comments = movie.comments ?? [];
            const nextCommentId = comments.length > 0 ? Math.max(...comments.map(c => c.id)) + 1 : 1;
            const newComment: Comment = {
                id: nextCommentId,
                username,
                comment: commentText,
                createdAt: new Date().toISOString(),
            };

            movie.comments = [...comments, newComment];
            writeMovies(movies);

            return res.status(201).json({ ok: true, comment: newComment });
        } catch (err) {
            return res.status(500).json({ ok: false, message: "failed to update movies database" });
        }
    }
}

export const movieController = new MovieController();
