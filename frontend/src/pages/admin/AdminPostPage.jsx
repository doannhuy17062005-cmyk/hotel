import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';

import AdminLayout from './AdminLayout';
import { adminPostAPI } from '../../services/api';

const getImageUrl = (imageUrl) => {
  if (!imageUrl) return '';

  if (imageUrl.startsWith('/uploads/')) {
    return `http://localhost:8080${imageUrl}`;
  }

  return imageUrl;
};

const AdminPostPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  const POSTS_PER_PAGE = 5;

  const navigate = useNavigate();

  const shortenText = (text, maxLength = 35) => {
    if (!text) {
      return 'Chưa có nội dung';
    }

    const cleanText = text.trim();

    if (cleanText.length <= maxLength) {
      return cleanText;
    }

    return cleanText.substring(0, maxLength).trim() + '...';
  };

  const filteredPosts = posts.filter(post => {
    const searchLower = searchTerm.toLowerCase();
    const titleMatch = post.title?.toLowerCase().includes(searchLower) || false;
    const descMatch = post.summary?.toLowerCase().includes(searchLower) || false;
    return titleMatch || descMatch;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const totalPages = Math.ceil(filteredPosts.length / POSTS_PER_PAGE);

  const indexOfLastPost = currentPage * POSTS_PER_PAGE;
  const indexOfFirstPost = indexOfLastPost - POSTS_PER_PAGE;

  const currentPosts = filteredPosts.slice(indexOfFirstPost, indexOfLastPost);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);

      const response = await adminPostAPI.getAll();

      setPosts(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Lỗi tải bài viết:', error);
      toast.error('Không thể tải danh sách bài viết');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (post) => {
    const confirmDelete = window.confirm(
      `Bạn có chắc muốn xóa bài viết "${post.title}" không?`
    );

    if (!confirmDelete) return;

    try {
      await adminPostAPI.delete(post.id);
      toast.success('Xóa bài viết thành công');
      fetchPosts();
    } catch (error) {
      console.error('Lỗi xóa bài viết:', error);
      toast.error('Không thể xóa bài viết');
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page">
        <div className="admin-page-header">
          <div>
            <h1>Quản Lý Bài Viết</h1>
            <p>Quản lý các bài viết hiển thị tại trang Cẩm Nang Villa</p>
          </div>

          <div style={{ display: 'flex', gap: 'var(--spacing-md)', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Tìm theo tiêu đề, mô tả..."
              className="form-input"
              style={{ width: '250px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/admin/posts/create')}
            >
              <FaPlus />
              Thêm Bài Viết
            </button>
          </div>
        </div>

        <div className="admin-table-card">
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Đang tải bài viết...</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Ảnh</th>
                  <th>Tiêu Đề</th>
                  <th>Mô Tả</th>
                  <th>Trạng Thái</th>
                  <th>Ngày Tạo</th>
                  <th>Thao Tác</th>
                </tr>
              </thead>

              <tbody>
                {currentPosts.length > 0 ? (
                  currentPosts.map((post) => (
                    <tr key={post.id}>
                      <td>
                        {post.thumbnailUrl ? (
                          <img
                            src={getImageUrl(post.thumbnailUrl)}
                            alt={post.title}
                            className="post-table-image"
                          />
                        ) : (
                          <span>Chưa có ảnh</span>
                        )}
                      </td>

                      <td>
                      <strong title={post.title}>
                        {shortenText(post.title, 28)}
                      </strong>
                        <br />
                      <small title={post.slug}>
                        {shortenText(post.slug, 26)}
                      </small>
                      </td>
                      <td title={post.summary}>
                        {shortenText(post.summary, 45)}
                      </td>

                      <td>
                        <span
                          className={
                            post.active
                              ? 'status-badge available'
                              : 'status-badge maintenance'
                          }
                        >
                          {post.active ? 'Đang hiển thị' : 'Đang ẩn'}
                        </span>
                      </td>

                      <td>
                        {post.createdAt
                          ? new Date(post.createdAt).toLocaleDateString('vi-VN')
                          : 'Đang cập nhật'}
                      </td>

                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="action-btn edit"
                            onClick={() => navigate(`/admin/posts/edit/${post.id}`)}
                            title="Sửa bài viết"
                          >
                            <FaEdit />
                          </button>

                          <button
                            type="button"
                            className="action-btn delete"
                            onClick={() => handleDelete(post)}
                            title="Xóa bài viết"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center' }}>
                      Chưa có bài viết nào
                    </td>
                  </tr>
                )}
              </tbody>
                        </table>
          )}
        </div>

        {totalPages > 1 && (
          <div className="admin-pagination">
            <button
              type="button"
              className="pagination-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              Trước
            </button>

            {Array.from({ length: totalPages }, (_, index) => (
              <button
                key={index + 1}
                type="button"
                className={`pagination-btn ${currentPage === index + 1 ? 'active' : ''}`}
                onClick={() => setCurrentPage(index + 1)}
              >
                {index + 1}
              </button>
            ))}

            <button
              type="button"
              className="pagination-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              Sau
            </button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminPostPage;