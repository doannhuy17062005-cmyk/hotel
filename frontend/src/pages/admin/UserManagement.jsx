import { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaUserShield,
  FaUser,
  FaLock,
  FaUnlock
} from 'react-icons/fa';

const UserManagement = () => {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    address: '',
    role: 'USER'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const response = await adminAPI.getAllUsers();

      setUsers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Lỗi tải người dùng:', error);
      toast.error('Không thể tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingUser(null);

    setFormData({
      email: '',
      password: '',
      fullName: '',
      phone: '',
      address: '',
      role: 'USER'
    });

    setShowModal(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);

    setFormData({
      email: user.email || '',
      password: '',
      fullName: user.fullName || '',
      phone: user.phone || '',
      address: user.address || '',
      role: user.role || 'USER'
    });

    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);

    setFormData({
      email: '',
      password: '',
      fullName: '',
      phone: '',
      address: '',
      role: 'USER'
    });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.fullName.trim()) {
      toast.warning('Vui lòng nhập họ tên');
      return;
    }

    if (!formData.email.trim()) {
      toast.warning('Vui lòng nhập email');
      return;
    }

    if (!editingUser && !formData.password.trim()) {
      toast.warning('Vui lòng nhập mật khẩu');
      return;
    }

    const submitData = {
      ...formData
    };

    try {
      if (editingUser) {
        await adminAPI.updateUser(editingUser.id, submitData);
        toast.success('Cập nhật người dùng thành công');
      } else {
        await adminAPI.createUser(submitData);
        toast.success('Thêm người dùng thành công');
      }

      closeModal();
      fetchUsers();
    } catch (error) {
      console.error('Lỗi lưu người dùng:', error);
      toast.error(error.response?.data?.message || 'Không thể lưu người dùng');
    }
  };

  const handleToggleLock = async (selectedUser) => {
    if (selectedUser.role === 'ADMIN') {
      toast.warning('Không được khóa tài khoản Admin');
      return;
    }

    if (currentUser?.email === selectedUser.email) {
      toast.warning('Không được khóa tài khoản đang đăng nhập');
      return;
    }

    const action = selectedUser.locked ? 'mở khóa' : 'khóa';
    const confirmAction = window.confirm(
      `Bạn có chắc muốn ${action} người dùng "${selectedUser.email}" không?`
    );

    if (!confirmAction) return;

    try {
      await adminAPI.toggleLockUser(selectedUser.id);
      toast.success(`${action.charAt(0).toUpperCase() + action.slice(1)} người dùng thành công`);
      fetchUsers();
    } catch (error) {
      console.error(`Lỗi ${action} người dùng:`, error);
      toast.error(
        error.response?.data?.message || `Không thể ${action} người dùng`
      );
    }
  };

  const handleDelete = async (selectedUser) => {
    if (selectedUser.role === 'ADMIN') {
      toast.warning('Không được xóa tài khoản Admin');
      return;
    }

    if (currentUser?.email === selectedUser.email) {
      toast.warning('Không được xóa tài khoản đang đăng nhập');
      return;
    }

    const confirmDelete = window.confirm(
      `Bạn có chắc muốn xóa người dùng "${selectedUser.email}" không?`
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await adminAPI.deleteUser(selectedUser.id);
      toast.success('Xóa người dùng thành công');
      fetchUsers();
    } catch (error) {
      console.error('Lỗi xóa người dùng:', error);
      toast.error(
        error.response?.data?.message ||
          'Không thể xóa người dùng này vì đã có dữ liệu liên quan'
      );
    }
  };

  const filteredUsers = users.filter((user) => {
    const searchLower = searchTerm.toLowerCase();
    const nameMatch = user.fullName?.toLowerCase().includes(searchLower) || false;
    const emailMatch = user.email?.toLowerCase().includes(searchLower) || false;
    const phoneMatch = user.phone?.toLowerCase().includes(searchLower) || false;
    return nameMatch || emailMatch || phoneMatch;
  });

  return (
    <AdminLayout>
      <div className="admin-page">
        <div className="admin-page-header">
          <div>
            <h1>Quản Lý Người Dùng</h1>
            <p>
              Thêm, sửa, xóa và phân quyền tài khoản người dùng trong hệ thống
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: 'var(--spacing-md)', alignItems: 'center' }}>
            <input 
              type="text" 
              placeholder="Tìm theo tên, email, số điện thoại..." 
              className="form-input"
              style={{ width: '300px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={openCreateModal}
            >
              <FaPlus />
              Thêm Người Dùng
            </button>
          </div>
        </div>

        <div className="admin-table-card">
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Đang tải người dùng...</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Người Dùng</th>
                  <th>Email</th>
                  <th>Số Điện Thoại</th>
                  <th>Địa Chỉ</th>
                  <th>Vai Trò</th>
                  <th>Ngày Tạo</th>
                  <th>Thao Tác</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => {
                    const isAdmin = user.role === 'ADMIN';
                    const isCurrentUser = currentUser?.email === user.email;
                    const disableDelete = isAdmin || isCurrentUser;

                    return (
                      <tr key={user.id}>
                        <td>
                          <strong>{user.fullName || 'Chưa cập nhật'}</strong>
                        </td>

                        <td>{user.email}</td>

                        <td>{user.phone || 'Chưa cập nhật'}</td>

                        <td>{user.address || 'Chưa cập nhật'}</td>

                        <td>
                          <span
                            className={
                              isAdmin
                                ? 'status-badge admin-role'
                                : 'status-badge user-role'
                            }
                          >
                            {isAdmin ? (
                              <>
                                <FaUserShield />
                                Admin
                              </>
                            ) : (
                              <>
                                <FaUser />
                                Khách hàng {user.locked ? '(Đã khóa)' : ''}
                              </>
                            )}
                          </span>
                        </td>

                        <td>
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString(
                                'vi-VN'
                              )
                            : 'Đang cập nhật'}
                        </td>

                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="action-btn edit"
                              onClick={() => openEditModal(user)}
                              title="Sửa người dùng"
                            >
                              <FaEdit />
                            </button>

                            {!isAdmin && (
                              <>
                                <button
                                  type="button"
                                  className={`action-btn ${user.locked ? 'success' : 'warning'}`}
                                  onClick={() => handleToggleLock(user)}
                                  title={
                                    isCurrentUser
                                      ? 'Không được khóa tài khoản đang đăng nhập'
                                      : user.locked ? 'Mở khóa người dùng' : 'Khóa người dùng'
                                  }
                                  disabled={isCurrentUser}
                                >
                                  {user.locked ? <FaUnlock /> : <FaLock />}
                                </button>
                                <button
                                  type="button"
                                  className="action-btn delete"
                                  onClick={() => handleDelete(user)}
                                  title={
                                    isCurrentUser
                                      ? 'Không được xóa tài khoản đang đăng nhập'
                                      : 'Xóa người dùng'
                                  }
                                  disabled={isCurrentUser}
                                >
                                  <FaTrash />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan="7"
                      style={{
                        textAlign: 'center',
                        padding: '30px'
                      }}
                    >
                      Chưa có người dùng nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {showModal && (
          <div
            className="modal-overlay"
            onClick={closeModal}
          >
            <div
              className="modal user-form-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="modal-header">
                <h3 className="modal-title">
                  {editingUser ? 'Sửa Người Dùng' : 'Thêm Người Dùng'}
                </h3>

                <button
                  type="button"
                  className="modal-close"
                  onClick={closeModal}
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="form-group">
                    <label className="form-label">Họ Tên *</label>

                    <input
                      type="text"
                      name="fullName"
                      className="form-input"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Nhập họ tên người dùng"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email *</label>

                    <input
                      type="email"
                      name="email"
                      className="form-input"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Nhập email"
                      required
                    />
                  </div>

                  {!editingUser ? (
                    <div className="form-group">
                      <label className="form-label">Mật Khẩu *</label>

                      <input
                        type="password"
                        name="password"
                        className="form-input"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Nhập mật khẩu"
                        required
                      />
                    </div>
                  ) : (
                    <div className="form-group">
                      <label className="form-label">Mật Khẩu Mới</label>

                      <input
                        type="password"
                        name="password"
                        className="form-input"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Bỏ trống nếu không đổi mật khẩu"
                      />

                      <small style={{ color: 'var(--gray-500)' }}>
                        Nếu không muốn đổi mật khẩu, hãy để trống ô này.
                      </small>
                    </div>
                  )}

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 'var(--spacing-md)'
                    }}
                  >
                    <div className="form-group">
                      <label className="form-label">Số Điện Thoại</label>

                      <input
                        type="text"
                        name="phone"
                        className="form-input"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Nhập số điện thoại"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Vai Trò</label>

                      <select
                        name="role"
                        className="form-select"
                        value={formData.role}
                        onChange={handleChange}
                      >
                        <option value="USER">Khách hàng</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Địa Chỉ</label>

                    <textarea
                      name="address"
                      className="form-input"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Nhập địa chỉ"
                      rows="3"
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={closeModal}
                  >
                    Hủy
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                  >
                    {editingUser ? 'Cập Nhật' : 'Thêm Mới'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default UserManagement;