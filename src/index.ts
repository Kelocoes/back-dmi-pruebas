import express, { Express, Request, Response } from 'express';

import { userRouter, movieRouter, authRouter } from './router';

import cors from 'cors';

process.loadEnvFile();
const app: Express = express();

app.use(cors());

const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/users", userRouter.router);
app.use("/api/movies", movieRouter.router);
app.use("/api/auth", authRouter.router);

app.get("/", (req: Request, res: Response) => {
    res.send('Hola Mundo');
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
})