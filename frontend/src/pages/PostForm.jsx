import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { postsAPI } from "../api";

const PostForm = () => {
  const { id } = useParams(); // present when editing
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    title: "",
    content: "",
    excerpt: "",
    tags: "",
    isPublished: true,
  });
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  // Load existing post if editing
  useEffect(() => {
    if (!isEdit) return;
    postsAPI.getOne(id)
      .then(({ data }) => {
        const p = data.data;
        setForm({
          title: p.title,
          content: p.content,
          excerpt: p.excerpt || "",
          tags: p.tags?.join(", ") || "",
          isPublished: p.isPublished,
        });
      })
      .catch(() => navigate("/"))
      .finally(() => setFetching(false));
  }, [id, isEdit, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setLoading(true);
    try {
      const payload = {
        ...form,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      };
      if (isEdit) {
        await postsAPI.update(id, payload);
        navigate(`/posts/${id}`);
      } else {
        const { data } = await postsAPI.create(payload);
        navigate(`/posts/${data.data._id}`);
      }
    } catch (err) {
      const d = err.response?.data;
      setErrors(d?.errors || [d?.message || "Something went wrong."]);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="page form-page">
      <div className="form-header">
        <h1>{isEdit ? "Edit Post" : "Write a New Post"}</h1>
        <p>{isEdit ? "Update your post below." : "Share your ideas with the world."}</p>
      </div>

      {errors.length > 0 && (
        <div className="error-box">
          {errors.map((e, i) => <p key={i}>{e}</p>)}
        </div>
      )}

      <form onSubmit={handleSubmit} className="post-form">
        <div className="field">
          <label>Title *</label>
          <input name="title" type="text" value={form.title} onChange={handleChange} placeholder="Your post title" required />
        </div>
        <div className="field">
          <label>Content *</label>
          <textarea name="content" value={form.content} onChange={handleChange} placeholder="Write your post content here…" rows={16} required />
        </div>
        <div className="field">
          <label>Excerpt <span className="optional">(auto-generated if empty)</span></label>
          <textarea name="excerpt" value={form.excerpt} onChange={handleChange} placeholder="Short summary of your post…" rows={3} />
        </div>
        <div className="field">
          <label>Tags <span className="optional">(comma-separated)</span></label>
          <input name="tags" type="text" value={form.tags} onChange={handleChange} placeholder="e.g. javascript, react, nodejs" />
        </div>
        <div className="field field-checkbox">
          <label>
            <input name="isPublished" type="checkbox" checked={form.isPublished} onChange={handleChange} />
            Publish immediately
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? (isEdit ? "Saving…" : "Publishing…") : isEdit ? "Save Changes" : "Publish Post"}
          </button>
          <button type="button" className="btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default PostForm;
