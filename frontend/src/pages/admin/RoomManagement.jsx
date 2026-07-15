import { useState, useEffect, useMemo } from 'react';
import AdminLayout from './AdminLayout';
import { roomAPI, adminAPI, uploadAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaImage,
  FaSpinner,
  FaChevronLeft,
  FaChevronRight
} from 'react-icons/fa';

const ROOMS_PER_PAGE = 8;

const RoomManagement = () => {
  const [rooms, setRooms] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    roomNumber: '',
    roomTypeId: '',
    description: '',
    price: '',
    capacity: 2,
    imageUrl: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const filteredRooms = useMemo(() => {
    if (!searchTerm) return rooms;
    const searchLower = searchTerm.toLowerCase();
    return rooms.filter((room) => {
      const numberMatch = room.roomNumber?.toString().toLowerCase().includes(searchLower);
      const typeMatch = room.roomTypeName?.toLowerCase().includes(searchLower);
      return numberMatch || typeMatch;
    });
  }, [rooms, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const totalPages = Math.ceil(filteredRooms.length / ROOMS_PER_PAGE);

  const currentRooms = useMemo(() => {
    const startIndex = (currentPage - 1) * ROOMS_PER_PAGE;
    const endIndex = startIndex + ROOMS_PER_PAGE;

    return filteredRooms.slice(startIndex, endIndex);
  }, [filteredRooms, currentPage]);

  const startRoomNumber =
    filteredRooms.length === 0
      ? 0
      : (currentPage - 1) * ROOMS_PER_PAGE + 1;

  const endRoomNumber = Math.min(
    currentPage * ROOMS_PER_PAGE,
    filteredRooms.length
  );

  const fetchData = async () => {
    try {
      const [roomsRes, typesRes] = await Promise.all([
        roomAPI.getAll(),
        roomAPI.getRoomTypes()
      ]);

      const roomData = Array.isArray(roomsRes.data)
        ? roomsRes.data
        : [];

      const typeData = Array.isArray(typesRes.data)
        ? typesRes.data
        : [];

      setRooms(roomData);
      setRoomTypes(typeData);

      if (roomData.length > 0) {
        const newTotalPages = Math.ceil(roomData.length / ROOMS_PER_PAGE);

        if (currentPage > newTotalPages) {
          setCurrentPage(newTotalPages);
        }
      } else {
        setCurrentPage(1);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Không thể tải danh sách phòng');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) {
      return 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=300&h=200&fit=crop';
    }

    if (imageUrl.startsWith('/uploads/')) {
      return `http://localhost:8080${imageUrl}`;
    }

    return imageUrl;
  };

  const getPageNumbers = () => {
    const pages = [];

    if (totalPages <= 5) {
      for (let page = 1; page <= totalPages; page += 1) {
        pages.push(page);
      }

      return pages;
    }

    if (currentPage <= 3) {
      return [1, 2, 3, 4, 5];
    }

    if (currentPage >= totalPages - 2) {
      return [
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages
      ];
    }

    return [
      currentPage - 2,
      currentPage - 1,
      currentPage,
      currentPage + 1,
      currentPage + 2
    ];
  };

  const handleChangePage = (pageNumber) => {
    if (
      pageNumber < 1 ||
      pageNumber > totalPages ||
      pageNumber === currentPage
    ) {
      return;
    }

    setCurrentPage(pageNumber);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleOpenModal = (room = null) => {
    if (room) {
      setEditingRoom(room);

      setFormData({
        roomNumber: room.roomNumber,
        roomTypeId: room.roomTypeId,
        description: room.description || '',
        price: room.price,
        capacity: room.capacity,
        imageUrl: room.imageUrl || ''
      });

      if (room.imageUrl) {
        setImagePreview(
          room.imageUrl.startsWith('/uploads/')
            ? `http://localhost:8080${room.imageUrl}`
            : room.imageUrl
        );
      } else {
        setImagePreview('');
      }
    } else {
      setEditingRoom(null);

      setFormData({
        roomNumber: '',
        roomTypeId: roomTypes[0]?.id || '',
        description: '',
        price: '',
        capacity: 2,
        imageUrl: ''
      });

      setImagePreview('');
    }

    setImageFile(null);
    setShowModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      const validTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
        'image/webp'
      ];

      if (!validTypes.includes(file.type)) {
        toast.error('Chỉ chấp nhận file ảnh (jpg, jpeg, png, gif, webp)');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        toast.error('Kích thước file không được vượt quá 10MB');
        return;
      }

      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.roomNumber.trim()) {
      toast.warning('Vui lòng nhập số phòng');
      return;
    }
    if (!formData.roomTypeId) {
      toast.warning('Vui lòng chọn loại phòng');
      return;
    }
    if (formData.capacity <= 0) {
      toast.warning('Sức chứa phải lớn hơn 0');
      return;
    }
    if (formData.price <= 0) {
      toast.warning('Giá phòng phải lớn hơn 0');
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

      const submitData = {
        ...formData,
        imageUrl
      };

      if (editingRoom) {
        await adminAPI.updateRoom(editingRoom.id, submitData);
        toast.success('Cập nhật phòng thành công');
      } else {
        await adminAPI.createRoom(submitData);
        toast.success('Thêm phòng thành công');
      }

      setShowModal(false);
      setImageFile(null);
      setImagePreview('');

      await fetchData();
    } catch (error) {
      setUploading(false);

      toast.error(
        error.response?.data?.message ||
        'Thao tác thất bại'
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa phòng này?')) {
      return;
    }

    try {
      await adminAPI.deleteRoom(id);

      toast.success('Xóa phòng thành công');

      const roomCountAfterDelete = rooms.length - 1;
      const totalPagesAfterDelete = Math.ceil(
        roomCountAfterDelete / ROOMS_PER_PAGE
      );

      if (currentPage > totalPagesAfterDelete && totalPagesAfterDelete > 0) {
        setCurrentPage(totalPagesAfterDelete);
      }

      fetchData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Xóa thất bại'
      );
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await adminAPI.updateRoomStatus(id, status);

      toast.success('Cập nhật trạng thái thành công');

      fetchData();
    } catch (error) {
      toast.error('Cập nhật thất bại');
    }
  };

  return (
    <AdminLayout title="Quản Lý Phòng">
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
          {!loading && filteredRooms.length > 0 && (
            <p
              style={{
                margin: 0,
                color: 'var(--gray-500)',
                fontWeight: 600
              }}
            >
              Đang hiển thị {startRoomNumber}–{endRoomNumber} trong tổng số{' '}
              {filteredRooms.length} phòng
            </p>
          )}
        </div>

        <div style={{ display: 'flex', gap: 'var(--spacing-md)', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Tìm theo số phòng, loại phòng..."
            className="form-input"
            style={{ width: '250px' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button
            onClick={() => handleOpenModal()}
            className="btn btn-primary"
          >
            <FaPlus />
            Thêm Phòng
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Hình Ảnh</th>
                  <th>Số Phòng</th>
                  <th>Loại Phòng</th>
                  <th>Sức Chứa</th>
                  <th>Giá</th>
                  <th>Trạng Thái</th>
                  <th>Thao Tác</th>
                </tr>
              </thead>

              <tbody>
                {currentRooms.length > 0 ? (
                  currentRooms.map((room) => (
                    <tr key={room.id}>
                      <td>
                        <img
                          src={getImageUrl(room.imageUrl)}
                          alt={`Phòng ${room.roomNumber}`}
                          style={{
                            width: '90px',
                            height: '60px',
                            objectFit: 'cover',
                            borderRadius: '10px',
                            border: '1px solid var(--gray-200)',
                            boxShadow: 'var(--shadow-sm)'
                          }}
                        />
                      </td>

                      <td>
                        <strong>{room.roomNumber}</strong>
                      </td>

                      <td>{room.roomTypeName}</td>

                      <td>{room.capacity} người</td>

                      <td>{formatPrice(room.price)}</td>

                      <td>
                        <select
                          value={room.status}
                          onChange={(e) =>
                            handleStatusChange(room.id, e.target.value)
                          }
                          className="form-select"
                          style={{
                            width: 'auto',
                            padding: '4px 8px',
                            fontSize: '0.85rem'
                          }}
                        >
                          <option value="AVAILABLE">Còn phòng</option>
                          <option value="OCCUPIED">Đang sử dụng</option>
                          <option value="MAINTENANCE">Bảo trì</option>
                        </select>
                      </td>

                      <td>
                        <div
                          style={{
                            display: 'flex',
                            gap: 'var(--spacing-sm)'
                          }}
                        >
                          <button
                            onClick={() => handleOpenModal(room)}
                            className="btn btn-ghost btn-sm"
                          >
                            <FaEdit />
                          </button>

                          <button
                            onClick={() => handleDelete(room.id)}
                            className="btn btn-danger btn-sm"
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
                      colSpan="7"
                      style={{
                        textAlign: 'center',
                        padding: '30px',
                        color: 'var(--gray-500)'
                      }}
                    >
                      Chưa có phòng nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px',
                marginTop: 'var(--spacing-xl)'
              }}
            >
              <button
                type="button"
                onClick={() => handleChangePage(currentPage - 1)}
                disabled={currentPage === 1}
                style={{
                  ...paginationButtonStyle,
                  opacity: currentPage === 1 ? 0.45 : 1,
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                }}
              >
                <FaChevronLeft />
                Trước
              </button>

              {getPageNumbers().map((pageNumber) => {
                const isCurrentPage = currentPage === pageNumber;

                return (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => handleChangePage(pageNumber)}
                    style={{
                      ...pageNumberStyle,
                      background: isCurrentPage
                        ? 'var(--primary)'
                        : 'var(--white)',
                      color: isCurrentPage
                        ? 'var(--white)'
                        : 'var(--primary)',
                      borderColor: isCurrentPage
                        ? 'var(--primary)'
                        : 'var(--gray-300)'
                    }}
                  >
                    {pageNumber}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handleChangePage(currentPage + 1)}
                disabled={currentPage === totalPages}
                style={{
                  ...paginationButtonStyle,
                  opacity: currentPage === totalPages ? 0.45 : 1,
                  cursor:
                    currentPage === totalPages ? 'not-allowed' : 'pointer'
                }}
              >
                Sau
                <FaChevronRight />
              </button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
              className="modal room-form-modal"
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '950px',
                maxWidth: '95vw',
                maxHeight: '90vh',
                overflowY: 'auto'
              }}
            >
            <div className="modal-header">
              <h3 className="modal-title">
                {editingRoom ? 'Sửa Phòng' : 'Thêm Phòng Mới'}
              </h3>

              <button
                onClick={() => setShowModal(false)}
                className="modal-close"
              >
                <FaTimes />
              </button>
            </div>

<form onSubmit={handleSubmit}>
  <div className="modal-body room-modal-body">
    <div className="room-form-grid">
      <div className="room-form-left">
        <div className="form-group">
          <label className="form-label">Số Phòng *</label>

          <input
            type="text"
            className="form-input"
            value={formData.roomNumber}
            onChange={(e) =>
              setFormData({
                ...formData,
                roomNumber: e.target.value
              })
            }
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Loại Phòng *</label>

          <select
            className="form-select"
            value={formData.roomTypeId}
            onChange={(e) =>
              setFormData({
                ...formData,
                roomTypeId: e.target.value
              })
            }
            required
          >
            {roomTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 'var(--spacing-md)'
          }}
        >
          <div className="form-group">
            <label className="form-label">Giá (VNĐ) *</label>

            <input
              type="number"
              className="form-input"
              value={formData.price}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  price: e.target.value
                })
              }
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Sức Chứa *</label>

            <input
              type="number"
              className="form-input"
              value={formData.capacity}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  capacity: parseInt(e.target.value)
                })
              }
              min="1"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Mô Tả</label>

          <div className="ckeditor-wrapper room-description-editor">
            <CKEditor
              editor={ClassicEditor}
              data={formData.description || ''}
              onChange={(event, editor) => {
                const data = editor.getData();

                setFormData((prev) => ({
                  ...prev,
                  description: data
                }));
              }}
            />
          </div>
        </div>
      </div>

      <div className="room-form-right">
        <div className="form-group">
          <label className="form-label">Hình Ảnh</label>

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
                    maxWidth: '100%',
                    maxHeight: '260px',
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
                  Click để thay đổi ảnh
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
                  Click hoặc kéo thả ảnh vào đây
                </p>

                <p
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: '0.8rem'
                  }}
                >
                  Hỗ trợ: JPG, PNG, GIF, WebP (tối đa 10MB)
                </p>
              </div>
            )}
          </div>
        </div>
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
        editingRoom ? 'Cập Nhật' : 'Thêm Mới'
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

const paginationButtonStyle = {
  minHeight: '42px',
  padding: '0 16px',
  border: '1px solid var(--gray-300)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--white)',
  color: 'var(--primary)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  fontWeight: 600,
  transition: 'all 0.2s ease'
};

const pageNumberStyle = {
  width: '42px',
  height: '42px',
  border: '1px solid var(--gray-300)',
  borderRadius: 'var(--radius-md)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 700,
  cursor: 'pointer',
  transition: 'all 0.2s ease'
};

export default RoomManagement;