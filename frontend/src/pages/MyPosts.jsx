import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { postsAPI } from "../api";
import { useAuth } from "../context/AuthContext";

const MyPosts = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    postsAPI.getMyPosts()
      .then(({ data }) => setPosts(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    await postsAPI.delete(id);
    setPosts((prev) => prev.filter((p) => p._id !== id));
  };

  return (
    <div className="page">
      <div className="my-posts-header">
        <div>
          <h1>My Posts</h1>
          <p>Welcome back, {user?.name}.</p>
        </div>
        <Link to="/posts/new" className="btn-primary">+ Write New Post</Link>
      </div>

      {loading ? (
        <div className="page-loader"><div className="spinner" /></div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <p>You haven't written any posts yet.</p>
          <Link to="/posts/new" className="btn-primary">Write your first post</Link>
        </div>
      ) : (
        <div className="my-posts-list">
          {posts.map((post) => (
            <div key={post._id} className="my-post-row">
              <div className="my-post-info">
                <span className={`pub-badge ${post.isPublished ? "published" : "draft"}`}>
                  {post.isPublished ? "Published" : "Draft"}
                </span>
                <Link to={`/posts/${post._id}`} className="my-post-title">{post.title}</Link>
                <div className="my-post-meta">
                  {new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  &nbsp;·&nbsp;👁 {post.views}
                  &nbsp;·&nbsp;💬 {post.commentCount || 0}
                </div>
              </div>
              <div className="my-post-actions">
                <Link to={`/posts/${post._id}/edit`} className="btn-secondary btn-sm">Edit</Link>
                <button onClick={() => handleDelete(post._id)} className="btn-danger btn-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyPosts;
