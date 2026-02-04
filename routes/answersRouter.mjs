import { Router } from "express";
import connectionPool from "../utils/db.mjs";

// ใช้ mergeParams: true เพื่อให้เข้าถึง req.params.questionId จาก path ของ parent
const answersRouter = Router({ mergeParams: true });

// POST /questions/:questionId/answers
answersRouter.post("/", async (req, res) => {
  try {
    const questionIdFromClient = req.params.questionId;
    const { content } = req.body;

    if (!content || content.length > 300) {
      return res.status(400).json({
        message: "Invalid request data.",
      });
    }

    const questionResult = await connectionPool.query(
      "SELECT id FROM questions WHERE id = $1",
      [questionIdFromClient],
    );

    if (questionResult.rowCount === 0) {
      return res.status(404).json({
        message: "Question not found.",
      });
    }

    await connectionPool.query(
      "INSERT INTO answers (question_id, content) VALUES ($1, $2)",
      [questionIdFromClient, content],
    );

    return res.status(201).json({
      message: "Answer created successfully.",
    });
  } catch (error) {
    console.error("Answer creation failed:", error);
    return res.status(500).json({
      message: "Unable to create answer.",
    });
  }
});

// GET /questions/:questionId/answers
answersRouter.get("/", async (req, res) => {
  try {
    const questionIdFromClient = req.params.questionId;

    const questionResult = await connectionPool.query(
      "SELECT id FROM questions WHERE id = $1",
      [questionIdFromClient],
    );

    if (questionResult.rowCount === 0) {
      return res.status(404).json({
        message: "Question not found.",
      });
    }

    const result = await connectionPool.query(
      "SELECT * FROM answers WHERE question_id = $1",
      [questionIdFromClient],
    );

    return res.status(200).json({
      data: result.rows,
    });
  } catch (error) {
    console.error("Answer fetch failed:", error);
    return res.status(500).json({
      message: "Unable to fetch answers.",
    });
  }
});

// DELETE /questions/:questionId/answers
answersRouter.delete("/", async (req, res) => {
  try {
    const questionIdFromClient = req.params.questionId;

    const questionResult = await connectionPool.query(
      "SELECT id FROM questions WHERE id = $1",
      [questionIdFromClient],
    );

    if (questionResult.rowCount === 0) {
      return res.status(404).json({
        message: "Question not found.",
      });
    }

    await connectionPool.query(
      "DELETE FROM answers WHERE question_id = $1",
      [questionIdFromClient],
    );

    return res.status(200).json({
      message: "All answers for the question have been deleted successfully.",
    });
  } catch (error) {
    console.error("Answer deletion failed:", error);
    return res.status(500).json({
      message: "Unable to delete answers.",
    });
  }
});

export default answersRouter;