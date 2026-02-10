import { Router } from "express";
import connectionPool from "../utils/db.mjs";

const questionsRouter = Router();

// POST /questions
questionsRouter.post("/", async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        message: "Invalid request data.",
      });
    }

    await connectionPool.query(
      "INSERT INTO questions (title, description, category) VALUES ($1, $2, $3)",
      [title, description, category],
    );

    return res.status(201).json({
      message: "Question created successfully.",
    });
  } catch (error) {
    console.error("Question creation failed:", error);
    return res.status(500).json({
      message: "Unable to create question.",
    });
  }
});

// GET /questions
questionsRouter.get("/", async (req, res) => {
  try {
    const result = await connectionPool.query("SELECT * FROM questions");

    return res.status(200).json({
      data: result.rows,
    });
  } catch (error) {
    console.error("Questions fetch failed:", error);
    return res.status(500).json({
      message: "Unable to fetch questions.",
    });
  }
});

// GET /questions/search
questionsRouter.get("/search", async (req, res) => {
  try {
    const keywords = req.query.keywords;
    const category = req.query.category;

    let query = "SELECT * FROM questions";
    let values = [];

    if (keywords && category) {
      query += " WHERE title ILIKE $1 AND category ILIKE $2";
      values = [`%${keywords}%`, `%${category}%`];
    } else if (keywords) {
      query += " WHERE title ILIKE $1";
      values = [`%${keywords}%`];
    } else if (category) {
      query += " WHERE category ILIKE $1";
      values = [`%${category}%`];
    } else {
      return res.status(400).json({
        message: "Invalid search parameters.",
      });
    }

    const result = await connectionPool.query(query, values);

    return res.status(200).json({
      data: result.rows,
    });
  } catch (error) {
    console.error("Question fetch failed:", error);
    return res.status(500).json({
      message: "Unable to fetch a question.",
    });
  }
});

// GET /questions/:questionId
questionsRouter.get("/:questionId", async (req, res) => {
  try {
    const questionIdFromClient = req.params.questionId;

    const result = await connectionPool.query(
      "SELECT * FROM questions WHERE id = $1",
      [questionIdFromClient],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Question not found.",
      });
    }

    return res.status(200).json({
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Question fetch failed:", error);
    return res.status(500).json({
      message: "Unable to fetch questions.",
    });
  }
});

// PUT /questions/:questionId
questionsRouter.put("/:questionId", async (req, res) => {
  try {
    const questionIdFromClient = req.params.questionId;
    const { title, description, category } = req.body;

    if (!title && !description) {
      return res.status(400).json({
        message: "Invalid request data.",
      });
    }

    const result = await connectionPool.query(
      "UPDATE questions SET title = $1, description = $2, category = $3 WHERE id = $4",
      [title, description, category, questionIdFromClient],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Question not found.",
      });
    }

    return res.status(200).json({
      message: "Question updated successfully.",
    });
  } catch (error) {
    console.error("Question update failed:", error);
    return res.status(500).json({
      message: "Unable to update question.",
    });
  }
});

// DELETE /questions/:questionId
questionsRouter.delete("/:questionId", async (req, res) => {
  try {
    const questionIdFromClient = req.params.questionId;

   // Delete all answers related to this question before deleting the question
    await connectionPool.query("DELETE FROM answers WHERE question_id = $1", [
      questionIdFromClient,
    ]);
    
    const result = await connectionPool.query(
      "DELETE FROM questions WHERE id = $1",
      [questionIdFromClient],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Question not found.",
      });
    }

    return res.status(200).json({
      message:
        "Question post and all answers for the question have been deleted successfully.",
    });
  } catch (error) {
    console.error("Question deletion failed:", error);
    return res.status(500).json({
      message: "Unable to delete question.",
    });
  }
});

export default questionsRouter;
