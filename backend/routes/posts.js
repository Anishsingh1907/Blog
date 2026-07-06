const express = require("express");
const router = express.Router();
const { getPosts, getPost, createPost, updatePost, deletePost, getMyPosts } = require("../controllers/postController");
const { getComments, createComment, deleteComment } = require("../controllers/commentController");
const { protect, optionalAuth } = require("../middleware/authMiddleware");
const { validate, postSchema, postUpdateSchema, commentSchema } = require("../middleware/validate");

// Post CRUD
router.get("/", getPosts);                                               // public
router.get("/my-posts", protect, getMyPosts);                           // auth required
router.get("/:id", optionalAuth, getPost);                              // public (author can see unpublished)
router.post("/", protect, validate(postSchema), createPost);            // auth required
router.put("/:id", protect, validate(postUpdateSchema), updatePost);    // owner only
router.delete("/:id", protect, deletePost);                             // owner only

// Comments (nested under posts)
router.get("/:postId/comments", getComments);                           // public
router.post("/:postId/comments", protect, validate(commentSchema), createComment); // auth required
router.delete("/:postId/comments/:id", protect, deleteComment);         // owner only

module.exports = router;
