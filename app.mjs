import express from "express";
import questionsRouter from "./routes/questionsRouter.mjs";
import answersRouter from "./routes/answersRouter.mjs";

const app = express();
const port = 4000;

app.use(express.json());

app.get("/test", (req, res) => {
  return res.json("Server API is working 🚀");
});

app.use("/questions", questionsRouter);
app.use("/questions/:questionId/answers", answersRouter);

app.listen(port, () => {
  console.log(`Server is running at ${port}`);
});
