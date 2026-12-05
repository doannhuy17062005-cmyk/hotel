import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaUserEdit, FaChevronRight } from 'react-icons/fa';
import { postAPI } from '../services/api';

const getImageUrl = (imageUrl) => {
  if (!imageUrl) {
    return 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800';
  }

  if (imageUrl.startsWith('/uploads/')) {
    return `http://localhost:8080${imageUrl}`;
  }

  return imageUrl;
};

const shortenText = (text, maxLength = 110) => {
  if (!text) {
    return '';
  }

  if (text.length <= maxLength) {
    return text;
  }

  return text.substring(0, maxLength) + '...';
};

const NewsPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const POSTS_PER_PAGE = 6;

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);

      const response = await postAPI.getAll();

      setPosts(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Lỗi tải bài viết:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE);

  const indexOfLastPost = currentPage * POSTS_PER_PAGE;
  const indexOfFirstPost = indexOfLastPost - POSTS_PER_PAGE;

  const currentPosts = posts.slice(indexOfFirstPost, indexOfLastPost);

  const featuredPosts = posts.slice(0, 5);

  const categories = [
    'Kinh nghiệm đặt phòng',
    'Cẩm nang nghỉ dưỡng',
    'Villa & Resort',
    'Ưu đãi khách sạn',
    'Du lịch gia đình'
  ];

  return (
    <div className="news-page">
      <div className="container">
        <div className="news-header">
          <span>Cẩm Nang Villa</span>
          <h1>Cẩm Nang Villa & Khách Sạn</h1>
          <p>
            Khám phá kinh nghiệm đặt phòng, nghỉ dưỡng và lựa chọn villa phù hợp cho chuyến đi của bạn.
          </p>
        </div>

        <div className="news-layout">
          <aside className="news-sidebar">
            <div className="news-sidebar-box">
              <h3>Danh Mục Cẩm Nang</h3>

              <ul className="news-category-list">
                {categories.map((category, index) => (
                  <li key={index}>
                    <span>{category}</span>
                    <FaChevronRight />
                  </li>
                ))}
              </ul>
            </div>

            <div className="news-sidebar-box">
              <h3>Bài Viết Nổi Bật</h3>

              <div className="featured-post-list">
                {featuredPosts.map((post) => (
                  <Link
                    to={`/news/${post.slug}`}
                    key={post.id}
                    className="featured-post-item"
                  >
                    <img
                      src={getImageUrl(post.thumbnailUrl)}
                      alt={post.title}
                    />

                    <div>
                      <h4>{shortenText(post.title, 45)}</h4>
                      <p>
                        {post.createdAt
                          ? new Date(post.createdAt).toLocaleDateString('vi-VN')
                          : 'Đang cập nhật'}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>

          <main className="news-main">
            <div className="news-main-title">
              <h2>Bài Viết Mới Nhất</h2>
            </div>

            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
                <p>Đang tải bài viết...</p>
              </div>
            ) : currentPosts.length > 0 ? (
              <>
                <div className="news-grid">
                  {currentPosts.map((post) => (
                    <article key={post.id} className="news-card">
                      <Link to={`/news/${post.slug}`} className="news-card-image">
                        <img
                          src={getImageUrl(post.thumbnailUrl)}
                          alt={post.title}
                        />
                      </Link>

                      <div className="news-card-body">
                        <h3>
                          <Link to={`/news/${post.slug}`}>
                            {shortenText(post.title, 70)}
                          </Link>
                        </h3>

                        <div className="news-meta">
                          <span>
                            <FaUserEdit />
                            Nhuyi Hotel
                          </span>

                          <span>
                            <FaCalendarAlt />
                            {post.createdAt
                              ? new Date(post.createdAt).toLocaleDateString('vi-VN')
                              : 'Đang cập nhật'}
                          </span>
                        </div>

                        <p>{shortenText(post.summary, 120)}</p>

                        <Link to={`/news/${post.slug}`} className="read-more-link">
                          Xem thêm
                          <span>→</span>
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>

                    {totalPages > 1 && (
                    <div className="news-pagination">
                        <button
                        type="button"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((prev) => prev - 1)}
                        >
                        Trước
                        </button>

                        {Array.from({ length: totalPages }, (_, index) => (
                        <button
                            key={index + 1}
                            type="button"
                            className={currentPage === index + 1 ? 'active' : ''}
                            onClick={() => setCurrentPage(index + 1)}
                        >
                            {index + 1}
                        </button>
                        ))}

                        <button
                        type="button"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage((prev) => prev + 1)}
                        >
                        Sau
                        </button>
                    </div>
                    )}
              </>
            ) : (
              <div className="empty-state">
                <p>Chưa có bài viết nào</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default NewsPage;