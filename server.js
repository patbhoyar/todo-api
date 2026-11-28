import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import todosRouter from "./routes/todos.js";

const app = express();

app.use(express.json());
app.use("/todos", todosRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found." });
});

app.use((error, _req, res, _next) => {
  if (error.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ error: "Request body must contain valid JSON." });
  }

  console.error(error);
  res.status(500).json({ error: "Internal server error." });
});

// if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`TODO API listening on port ${port}`);
});
// }

export default app;
