import express from "express";
import cors from "cors";
import morgan from "morgan";
import { errorMiddleware } from "./src/middleware/error.middleware.js";

const app = express();


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(morgan("dev"));

import SnippetRouter from "./src/routes/snippet.route.js"

app.use('/v1/api',SnippetRouter)


app.get("/", (req, res) => {
  res.status(200).json({
    message: "Pastebin API running",
  });
});

app.use(errorMiddleware)
export default app;