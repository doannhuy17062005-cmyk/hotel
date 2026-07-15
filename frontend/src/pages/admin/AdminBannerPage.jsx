import { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import { adminAPI, uploadAPI } from '../../services/api';
import { toast } from 'react-toastify';
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaImage,
  FaSpinner,
  FaPowerOff
} from 'react-icons/fa';

const AdminBannerPage = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    imageUrl: '',
    buttonText: 'Đặt Phòng Ngay',
    buttonLink: '/rooms',
    active: true,
    displayOrder: 1
  });

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      setLoading(true);

      const response = await adminAPI.getAllBanners();

      setBanners(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Lỗi tải banner:', error);
      toast.error('Không thể tải danh sách banner');
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) {
      return '';
    }

    if (imageUrl.startsWith('/uploads/')) {
      return `http://localhost:8080${imageUrl}`;
    }

    return imageUrl;
  };

  const handleOpenModal = (banner = null) => {
    if (banner) {
      setEditingBanner(banner);

      setFormData({
        title: banner.title || '',
        subtitle: banner.subtitle || '',
        imageUrl: banner.imageUrl || '',
        buttonText: banner.buttonText || 'Đặt Phòng Ngay',
        buttonLink: banner.buttonLink || '/rooms',
        active: banner.active ?? true,
        displayOrder: banner.displayOrder || 1
      });

      setImagePreview(getImageUrl(banner.imageUrl));
    } else {
      setEditingBanner(null);

      setFormData({
        title: '',
        subtitle: '',
        imageUrl: '',
        buttonText: 'Đặt Phòng Ngay',
        buttonLink: '/rooms',
        active: true,
        displayOrder: 1
      });

      setImagePreview('');
    }

    setImageFile(null);
    setShowModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      return;
    }

    const validTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp'
    ];

    if (!validTypes.includes(file.type)) {
      toast.error('Chỉ chấp nhận file ảnh JPG, PNG, GIF hoặc WebP');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Ảnh không được vượt quá 10MB');
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.warning('Vui lòng nhập tiêu đề banner');
      return;
    }

    try {
      let imageUrl = formData.imageUrl;

      if (imageFile) {
        setUploading(true);

        const uploadRes = await uploadAPI.uploadImage(imageFile);

        imageUrl = uploadRes.data.imageUrl;

        setUploading(false);
      }

      if (!imageUrl) {
        toast.warning('Vui lòng chọn ảnh banner');
        return;
      }

      const submitData = {
        ...formData,
        imageUrl,
        displayOrder: Number(formData.displayOrder) || 1
      };

      if (editingBanner) {
        await adminAPI.updateBanner(editingBanner.id, submitData);
        toast.success('Cập nhật banner thành công');
      } else {
        await adminAPI.createBanner(submitData);
        toast.success('Thêm banner thành công');
      }

      setShowModal(false);
      setImageFile(null);
      setImagePreview('');

      fetchBanners();
    } catch (error) {
      setUploading(false);

      console.error('Lỗi lưu banner:', error);

      toast.error(
        error.response?.data?.message ||
        'Thao tác banner thất bại'
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa banner này?')) {
      return;
    }

    try {
      await adminAPI.deleteBanner(id);

      toast.success('Xóa banner thành công');

      fetchBanners();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Xóa banner thất bại'
      );
    }
  };

  const handleToggle = async (id) => {
    try {
      await adminAPI.toggleBanner(id);

      toast.success('Cập nhật trạng thái banner thành công');

      fetchBanners();
    } catch (error) {
      toast.error('Bật / tắt banner thất bại');
    }
  };

  const filteredBanners = banners.filter(banner =>
    banner.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout title="Quản Lý Banner">
      <div
        style={{
          marginBottom: 'var(--spacing-lg)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          flexWrap: 'wrap'
        }}
      >
        <div>
          <h3
            style={{
              margin: 0,
              color: 'var(--primary)'
            }}
          >
            Danh Sách Banner
          </h3>

          <p
            style={{
              margin: '6px 0 0',
              color: 'var(--gray-500)',
              fontWeight: 600
            }}
          >
            Tổng cộng: {filteredBanners.length} banner
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--spacing-md)', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Tìm theo tiêu đề banner..."
            className="form-input"
            style={{ width: '250px' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button
            className="btn btn-primary"
            onClick={() => handleOpenModal()}
          >
            <FaPlus />
            Thêm Banner
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Hình Ảnh</th>
                <th>Tiêu Đề</th>
                <th>Nút Bấm</th>
                <th>Thứ Tự</th>
                <th>Trạng Thái</th>
                <th>Thao Tác</th>
              </tr>
            </thead>

            <tbody>
              {filteredBanners.length > 0 ? (
                filteredBanners.map((banner) => (
                  <tr key={banner.id}>
                    <td>
                      <img
                        src={getImageUrl(banner.imageUrl)}
                        alt={banner.title}
                        style={{
                          width: '140px',
                          height: '75px',
                          objectFit: 'cover',
                          borderRadius: '12px',
                          border: '1px solid #ffd6e8',
                          boxShadow: '0 8px 18px rgba(255, 15, 123, 0.12)'
                        }}
                      />
                    </td>

                    <td>
                      <strong>{banner.title}</strong>

                      <p
                        style={{
                          margin: '6px 0 0',
                          color: 'var(--gray-500)',
                          maxWidth: '420px',
                          lineHeight: 1.5
                        }}
                      >
                        {banner.subtitle || 'Không có mô tả'}
                      </p>
                    </td>

                    <td>
                      <strong>{banner.buttonText || 'Không có'}</strong>

                      <p
                        style={{
                          margin: '6px 0 0',
                          color: 'var(--gray-500)'
                        }}
                      >
                        {banner.buttonLink || '#'}
                      </p>
                    </td>

                    <td>{banner.displayOrder}</td>

                    <td>
                      <span
                        style={{
                          display: 'inline-flex',
                          padding: '7px 12px',
                          borderRadius: '999px',
                          fontWeight: 800,
                          fontSize: '0.82rem',
                          background: banner.active
                            ? '#dcfce7'
                            : '#fee2e2',
                          color: banner.active
                            ? '#15803d'
                            : '#b91c1c'
                        }}
                      >
                        {banner.active ? 'Đang bật' : 'Đang tắt'}
                      </span>
                    </td>

                    <td>
                      <div
                        style={{
                          display: 'flex',
                          gap: 'var(--spacing-sm)',
                          flexWrap: 'wrap'
                        }}
                      >
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleOpenModal(banner)}
                          title="Sửa banner"
                        >
                          <FaEdit />
                        </button>

                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleToggle(banner.id)}
                          title="Bật / tắt banner"
                        >
                          <FaPowerOff />
                        </button>

                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(banner.id)}
                          title="Xóa banner"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    style={{
                      textAlign: 'center',
                      padding: '30px',
                      color: 'var(--gray-500)'
                    }}
                  >
                    Chưa có banner nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 className="modal-title">
                {editingBanner ? 'Sửa Banner' : 'Thêm Banner'}
              </h3>

              <button
                onClick={() => setShowModal(false)}
                className="modal-close"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">
                    Tiêu đề banner *
                  </label>

                  <input
                    type="text"
                    className="form-input"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        title: e.target.value
                      })
                    }
                    placeholder="Ví dụ: Trải Nghiệm Đẳng Cấp 5 Sao"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Mô tả banner
                  </label>

                  <textarea
                    className="form-textarea"
                    rows="3"
                    value={formData.subtitle}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        subtitle: e.target.value
                      })
                    }
                    placeholder="Nhập mô tả ngắn cho banner"
                  ></textarea>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 'var(--spacing-md)'
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">
                      Chữ nút bấm
                    </label>

                    <input
                      type="text"
                      className="form-input"
                      value={formData.buttonText}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          buttonText: e.target.value
                        })
                      }
                      placeholder="Đặt Phòng Ngay"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Link nút bấm
                    </label>

                    <input
                      type="text"
                      className="form-input"
                      value={formData.buttonLink}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          buttonLink: e.target.value
                        })
                      }
                      placeholder="/rooms"
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 'var(--spacing-md)'
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">
                      Thứ tự hiển thị
                    </label>

                    <input
                      type="number"
                      className="form-input"
                      value={formData.displayOrder}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          displayOrder: e.target.value
                        })
                      }
                      min="1"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Trạng thái
                    </label>

                    <select
                      className="form-select"
                      value={formData.active ? 'true' : 'false'}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          active: e.target.value === 'true'
                        })
                      }
                    >
                      <option value="true">Đang bật</option>
                      <option value="false">Đang tắt</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Ảnh banner *
                  </label>

                  <div
                    style={{
                      border: '2px dashed var(--border)',
                      borderRadius: 'var(--radius-md)',
                      padding: 'var(--spacing-md)',
                      textAlign: 'center',
                      backgroundColor: 'var(--bg-secondary)',
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                  >
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                      onChange={handleImageChange}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        opacity: 0,
                        cursor: 'pointer'
                      }}
                    />

                    {imagePreview ? (
                      <div>
                        <img
                          src={imagePreview}
                          alt="Preview"
                          style={{
                            width: '100%',
                            maxHeight: '260px',
                            objectFit: 'cover',
                            borderRadius: 'var(--radius-sm)',
                            marginBottom: 'var(--spacing-sm)'
                          }}
                        />

                        <p
                          style={{
                            color: 'var(--text-secondary)',
                            fontSize: '0.85rem'
                          }}
                        >
                          Click để thay đổi ảnh banner
                        </p>
                      </div>
                    ) : (
                      <div style={{ padding: 'var(--spacing-lg)' }}>
                        <FaImage
                          style={{
                            fontSize: '2rem',
                            color: 'var(--text-secondary)',
                            marginBottom: 'var(--spacing-sm)'
                          }}
                        />

                        <p style={{ color: 'var(--text-secondary)' }}>
                          Click để chọn ảnh banner
                        </p>

                        <p
                          style={{
                            color: 'var(--text-muted)',
                            fontSize: '0.8rem'
                          }}
                        >
                          Hỗ trợ: JPG, PNG, GIF, WebP. Nên dùng ảnh ngang.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-ghost"
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={uploading}
                >
                  {uploading ? (
                    <>
                      <FaSpinner
                        className="spinner"
                        style={{
                          animation: 'spin 1s linear infinite',
                          marginRight: '8px'
                        }}
                      />
                      Đang tải lên...
                    </>
                  ) : (
                    editingBanner ? 'Cập Nhật' : 'Thêm Banner'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminBannerPage;