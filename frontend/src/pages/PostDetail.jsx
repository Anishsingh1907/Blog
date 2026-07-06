import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { postsAPI, commentsAPI } from "../api";
import { useAuth } from "../context/AuthContext";

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postRes, commentsRes] = await Promise.all([
          postsAPI.getOne(id),
          commentsAPI.getAll(id),
        ]);
        setPost(postRes.data.data);
        setComments(commentsRes.data.data);
      } catch (e) {
        setError("Post not found.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    await postsAPI.delete(id);
    navigate("/");
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await commentsAPI.create(id, { content: newComment });
      setComments((prev) => [...prev, data.data]);
      setNewComment("");
    } catch (e) {
      alert("Failed to post comment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    await commentsAPI.delete(id, commentId);
    setComments((prev) => prev.filter((c) => c._id !== commentId));
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (error) return <div className="page"><div className="empty-state"><p>{error}</p><Link to="/" className="btn-primary">Go Home</Link></div></div>;

  const isOwner = user && post.author && String(post.author._id) === String(user._id);

  return (
    <div className="page post-detail-page">
      <div className="post-detail-header">
        <div className="post-tags" style={{ marginBottom: "1rem" }}>
          {post.tags?.map((t) => <span key={t} className="tag">{t}</span>)}
        </div>
        <h1 className="post-detail-title">{post.title}</h1>
        <div className="post-detail-meta">
          <div className="meta-author">
            <div className="author-avatar">{post.author?.name?.[0]?.toUpperCase()}</div>
            <div>
              <span className="author-name">{post.author?.name}</span>
              <span className="meta-date">{new Date(post.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</span>
            </div>
          </div>
          <div className="meta-stats">
            <span>👁 {post.views} views</span>
            <span>💬 {comments.length} comments</span>
          </div>
        </div>

        {isOwner && (
          <div className="owner-actions">
            <Link to={`/posts/${id}/edit`} className="btn-secondary">Edit</Link>
            <button onClick={handleDelete} className="btn-danger">Delete</button>
          </div>
        )}
      </div>

      <article className="post-body">
        {post.content.split("\n").map((para, i) =>
          para.trim() ? <p key={i}>{para}</p> : <br key={i} />
        )}
      </article>

      {/* Comments */}
      <section className="comments-section">
        <h2 className="comments-title">Comments ({comments.length})</h2>

        {user ? (
          <form onSubmit={handleComment} className="comment-form">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment…"
              rows={3}
              required
            />
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Posting…" : "Post Comment"}
            </button>
          </form>
        ) : (
          <p className="login-prompt">
            <Link to="/login">Sign in</Link> to leave a comment.
          </p>
        )}

        <div className="comments-list">
          {comments.length === 0 ? (
            <p className="no-comments">No comments yet. Be the first!</p>
          ) : (
            comments.map((c) => (
              <div key={c._id} className="comment-card">
                <div className="comment-header">
                  <div className="comment-author-avatar">{c.author?.name?.[0]?.toUpperCase()}</div>
                  <div>
                    <span className="comment-author-name">{c.author?.name}</span>
                    <span className="comment-date">
                      {new Date(c.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>
                  {user && String(c.author?._id) === String(user._id) && (
                    <button className="comment-delete" onClick={() => handleDeleteComment(c._id)}>✕</button>
                  )}
                </div>
                <p className="comment-content">{c.content}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default PostDetail;
