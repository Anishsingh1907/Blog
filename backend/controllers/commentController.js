const Comment = require("../models/Comment");
const Post = require("../models/Post");

// ── GET /api/posts/:postId/comments ───────────────────────
const getComments = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });

    const comments = await Comment.find({ post: req.params.postId })
      .populate("author", "name email")
      .sort({ createdAt: 1 });

    res.status(200).json({ success: true, data: comments });
  } catch (error) { next(error); }
};

// ── POST /api/posts/:postId/comments ──────────────────────
const createComment = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });

    const comment = await Comment.create({
      content: req.body.content,
      author: req.user._id,
      post: req.params.postId,
      parentComment: req.body.parentComment || null,
    });
    await comment.populate("author", "name email");

    res.status(201).json({ success: true, data: comment });
  } catch (error) { next(error); }
};

// ── DELETE /api/posts/:postId/comments/:id ─────────────────
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: "Comment not found." });
    if (String(comment.author) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "You can only delete your own comments." });
    }

    await Comment.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Comment deleted." });
  } catch (error) { next(error); }
};

module.exports = { getComments, createComment, deleteComment };
