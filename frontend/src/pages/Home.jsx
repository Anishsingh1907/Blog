import { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { postsAPI } from "../api";

const PostCard = ({ post }) => (
  <div className="post-card">
    <div className="post-card-meta">
      <span className="post-author">{post.author?.name}</span>
      <span className="post-dot">·</span>
      <span className="post-date">{new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
    </div>
    <Link to={`/posts/${post._id}`} className="post-card-title">{post.title}</Link>
    <p className="post-card-excerpt">{post.excerpt}</p>
    <div className="post-card-footer">
      <div className="post-tags">
        {post.tags?.slice(0, 3).map((t) => (
          <span key={t} className="tag">{t}</span>
        ))}
      </div>
      <div className="post-stats">
        <span>👁 {post.views}</span>
        <span>💬 {post.commentCount || 0}</span>
      </div>
    </div>
  </div>
);

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");

  const page = parseInt(searchParams.get("page") || "1");

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9, sort };
      if (search.trim()) params.search = search.trim();
      const { data } = await postsAPI.getAll(params);
      setPosts(data.data);
      setPagination(data.pagination);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [page, search, sort]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({ search, sort, page: 1 });
  };

  const goToPage = (p) => setSearchParams({ search, sort, page: p });

  return (
    <div className="page">
      <div className="hero">
        <h1>Stories worth reading.</h1>
        <p>Discover, write, and share ideas on BlogSpace.</p>
      </div>

      <div className="search-bar-wrap">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search posts…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="btn-search">Search</button>
        </form>
        <select className="sort-select" value={sort} onChange={(e) => { setSort(e.target.value); setSearchParams({ search, sort: e.target.value, page: 1 }); }}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="popular">Most Viewed</option>
        </select>
      </div>

      {loading ? (
        <div className="page-loader"><div className="spinner" /></div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <p>No posts found. {search && <button className="link-btn" onClick={() => { setSearch(""); setSearchParams({}); }}>Clear search</button>}</p>
        </div>
      ) : (
        <>
          <div className="posts-grid">
            {posts.map((post) => <PostCard key={post._id} post={post} />)}
          </div>
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button disabled={!pagination.hasPrevPage} onClick={() => goToPage(page - 1)} className="page-btn">← Prev</button>
              <span className="page-info">Page {pagination.page} of {pagination.totalPages}</span>
              <button disabled={!pagination.hasNextPage} onClick={() => goToPage(page + 1)} className="page-btn">Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
