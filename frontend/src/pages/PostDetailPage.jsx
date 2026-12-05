import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FaCalendarAlt, FaUserEdit, FaArrowLeft } from 'react-icons/fa';
import { postAPI } from '../services/api';

const getImageUrl = (imageUrl) => {
  if (!imageUrl) {
    return 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200';
  }

  if (imageUrl.startsWith('/uploads/')) {
    return `http://localhost:8080${imageUrl}`;
  }

  return imageUrl;
};

const PostDetailPage = () => {
  const { slug } = useParams();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPostDetail();
  }, [slug]);

  const fetchPostDetail = async () => {
    try {
      setLoading(true);

      const response = await postAPI.getBySlug(slug);

      setPost(response.data);
    } catch (error) {
      console.error('Lỗi tải chi tiết bài viết:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading">
          <div className="spinner"></div>
          <p>Đang tải bài viết...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state">
            <p>Không tìm thấy bài viết</p>
            <Link to="/news" className="btn btn-primary">
              Quay lại Cẩm Nang Villa
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="post-detail-page">
      <div className="container">
        <Link to="/news" className="back-news-link">
          <FaArrowLeft />
          Quay lại Cẩm Nang Villa
        </Link>

        <article className="post-detail-card">
          <img
            src={getImageUrl(post.thumbnailUrl)}
            alt={post.title}
            className="post-detail-image"
          />

          <div className="post-detail-content">
            <h1>{post.title}</h1>

            <div className="post-detail-meta">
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

            {post.summary && (
              <p className="post-detail-summary">
                {post.summary}
              </p>
            )}

            <div
              className="post-content-html"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </div>
        </article>
      </div>
    </div>
  );
};

export default PostDetailPage;