import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaArrowLeft, FaUpload } from 'react-icons/fa';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

import AdminLayout from './AdminLayout';
import { adminPostAPI, uploadAPI } from '../../services/api';

const getImageUrl = (imageUrl) => {
  if (!imageUrl) return '';

  if (imageUrl.startsWith('/uploads/')) {
    return `http://localhost:8080${imageUrl}`;
  }

  return imageUrl;
};

const AdminPostForm = ({ mode }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEdit = mode === 'edit';

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    content: '',
    thumbnailUrl: '',
    active: true
  });

  useEffect(() => {
    if (isEdit) {
      fetchPostForEdit();
    }
  }, [id]);

  const fetchPostForEdit = async () => {
    try {
      setLoading(true);

      const response = await adminPostAPI.getAll();
      const data = Array.isArray(response.data) ? response.data : [];

      setPosts(data);

      const post = data.find((item) => String(item.id) === String(id));

      if (!post) {
        toast.error('Không tìm thấy bài viết');
        navigate('/admin/posts');
        return;
      }

      setFormData({
        title: post.title || '',
        summary: post.summary || '',
        content: post.content || '',
        thumbnailUrl: post.thumbnailUrl || '',
        active: post.active ?? true
      });
    } catch (error) {
      console.error('Lỗi tải bài viết:', error);
      toast.error('Không thể tải bài viết');
      navigate('/admin/posts');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleUploadThumbnail = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      setUploadingImage(true);

      const response = await uploadAPI.uploadImage(file);

      const imageUrl =
        response.data?.imageUrl ||
        response.data?.url ||
        response.data?.path ||
        response.data;

      if (!imageUrl) {
        toast.error('Upload ảnh thất bại');
        return;
      }

      setFormData((prev) => ({
        ...prev,
        thumbnailUrl: imageUrl
      }));

      toast.success('Upload ảnh đại diện thành công');
    } catch (error) {
      console.error('Lỗi upload ảnh:', error);
      toast.error('Không thể upload ảnh');
    } finally {
      setUploadingImage(false);
      event.target.value = '';
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      toast.warning('Vui lòng nhập tiêu đề bài viết');
      return;
    }

    if (!formData.content.trim()) {
      toast.warning('Vui lòng nhập nội dung bài viết');
      return;
    }

    try {
      setLoading(true);

      if (isEdit) {
        await adminPostAPI.update(id, formData);
        toast.success('Cập nhật bài viết thành công');
      } else {
        await adminPostAPI.create(formData);
        toast.success('Thêm bài viết thành công');
      }

      navigate('/admin/posts');
    } catch (error) {
      console.error('Lỗi lưu bài viết:', error);
      toast.error(error.response?.data?.message || 'Không thể lưu bài viết');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page">
        <div className="admin-page-header">
          <div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/admin/posts')}
              style={{ marginBottom: '16px' }}
            >
              <FaArrowLeft />
              Quay Lại
            </button>

            <h1>{isEdit ? 'Cập Nhật Bài Viết' : 'Thêm Bài Viết Mới'}</h1>
            <p>
              {isEdit
                ? 'Chỉnh sửa thông tin và nội dung chi tiết bài viết.'
                : 'Tạo bài viết mới cho trang Cẩm Nang Villa.'}
            </p>
          </div>
        </div>

        <div className="post-editor-layout">
          <form className="post-editor-main" onSubmit={handleSubmit}>
            <div className="admin-form-card post-form-card">
              <div className="form-group">
                <label>Tiêu đề bài viết</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Ví dụ: Kinh nghiệm chọn phòng villa cho kỳ nghỉ gia đình"
                />
              </div>

              <div className="form-group">
                <label>Mô tả ngắn</label>
                <textarea
                  name="summary"
                  value={formData.summary}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Nhập mô tả ngắn cho bài viết"
                />
              </div>

              <div className="form-group">
                <label>Nội dung chi tiết bài viết</label>

                <div className="ckeditor-wrapper">
                  <CKEditor
                    editor={ClassicEditor}
                    data={formData.content}
                    onChange={(event, editor) => {
                      const data = editor.getData();

                      setFormData((prev) => ({
                        ...prev,
                        content: data
                      }));
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="post-form-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => navigate('/admin/posts')}
              >
                Hủy
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {isEdit ? 'Cập Nhật Bài Viết' : 'Thêm Bài Viết'}
              </button>
            </div>
          </form>

          <aside className="post-editor-side">
            <div className="admin-form-card post-side-card">
              <h3>Ảnh Đại Diện</h3>

              <label className="btn btn-outline upload-label-btn">
                <FaUpload />
                {uploadingImage ? 'Đang upload...' : 'Chọn ảnh'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadThumbnail}
                  hidden
                />
              </label>

              {formData.thumbnailUrl ? (
                <div className="post-thumbnail-preview large">
                  <img
                    src={getImageUrl(formData.thumbnailUrl)}
                    alt="Ảnh đại diện bài viết"
                  />
                </div>
              ) : (
                <div className="post-thumbnail-empty large">
                  Chưa có ảnh
                </div>
              )}
            </div>

            <div className="admin-form-card post-side-card">
              <h3>Trạng Thái</h3>

              <label className="post-active-check">
                <input
                  type="checkbox"
                  name="active"
                  checked={formData.active}
                  onChange={handleChange}
                />
                Hiển thị bài viết
              </label>
            </div>
          </aside>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminPostForm;