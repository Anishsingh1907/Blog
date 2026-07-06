const Post = require("../models/Post");
const Comment = require("../models/Comment");

// ── GET /api/posts  (list + search + pagination) ───────────
const getPosts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 9,
      search = "",
      tag = "",
      author = "",
      sort = "newest",
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    // Build query
    const query = { isPublished: true };

    if (search.trim()) {
      query.$text = { $search: search.trim() };
    }
    if (tag.trim()) {
      query.tags = tag.toLowerCase().trim();
    }
    if (author.trim()) {
      query.author = author.trim();
    }

    // Sort options
    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      popular: { views: -1 },
    };
    const sortOrder = sortMap[sort] || sortMap.newest;

    const [posts, total] = await Promise.all([
      Post.find(query)
        .sort(sortOrder)
        .skip(skip)
        .limit(limitNum)
        .populate("author", "name email")
        .populate("commentCount")
        .select("-content"), // exclude full content in listing
      Post.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: posts,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
        hasNextPage: pageNum < Math.ceil(total / limitNum),
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error) { next(error); }
};

// ── GET /api/posts/:id ─────────────────────────────────────
const getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("author", "name email bio")
      .populate("commentCount");

    if (!post) return res.status(404).json({ success: false, message: "Post not found." });
    if (!post.isPublished && String(post.author._id) !== String(req.user?._id)) {
      return res.status(403).json({ success: false, message: "This post is not published." });
    }

    // Increment views
    post.views += 1;
    await post.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, data: post });
  } catch (error) { next(error); }
};

// ── POST /api/posts ────────────────────────────────────────
const createPost = async (req, res, next) => {
  try {
    const post = await Post.create({ ...req.body, author: req.user._id });
    await post.populate("author", "name email");
    res.status(201).json({ success: true, data: post });
  } catch (error) { next(error); }
};

// ── PUT /api/posts/:id ─────────────────────────────────────
const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });
    if (String(post.author) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "You can only edit your own posts." });
    }

    Object.assign(post, req.body);
    await post.save();
    await post.populate("author", "name email");

    res.status(200).json({ success: true, data: post });
  } catch (error) { next(error); }
};

// ── DELETE /api/posts/:id ──────────────────────────────────
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });
    if (String(post.author) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "You can only delete your own posts." });
    }

    await Promise.all([
      Post.findByIdAndDelete(req.params.id),
      Comment.deleteMany({ post: req.params.id }), // cascade delete comments
    ]);

    res.status(200).json({ success: true, message: "Post deleted successfully." });
  } catch (error) { next(error); }
};

// ── GET /api/posts/my-posts ────────────────────────────────
const getMyPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.user._id })
      .sort({ createdAt: -1 })
      .populate("commentCount")
      .select("-content");

    res.status(200).json({ success: true, data: posts });
  } catch (error) { next(error); }
};

module.exports = { getPosts, getPost, createPost, updatePost, deletePost, getMyPosts };
