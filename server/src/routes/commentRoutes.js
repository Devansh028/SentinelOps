const express = require("express");
const { addComment, getComments, updateComment, deleteComment } = require("../controllers/commentController");
const { validateId, validateComment } = require("../validators/incidentValidator");

// mergeParams: true allows capturing the parent router's path variables (e.g. :id for incident)
const router = express.Router({ mergeParams: true });

// POST /api/v1/incidents/:id/comments - Add a comment
router.post("/", validateId, validateComment, addComment);

// GET /api/v1/incidents/:id/comments - Retrieve all comments
router.get("/", validateId, getComments);

// PUT /api/v1/incidents/:id/comments/:commentId - Update a comment
router.put("/:commentId", validateId, validateComment, updateComment);

// DELETE /api/v1/incidents/:id/comments/:commentId - Delete a comment
router.delete("/:commentId", validateId, deleteComment);

module.exports = router;
