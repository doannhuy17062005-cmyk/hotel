import { useState } from 'react';
import {
  Link,
  useNavigate,
  useSearchParams
} from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaLock, FaArrowLeft } from 'react-icons/fa';
import { authAPI } from '../services/api';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] =
    useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error('Link đặt lại mật khẩu không hợp lệ.');
      return;
    }

    if (newPassword.length < 6) {
      toast.warning('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.warning('Mật khẩu xác nhận không khớp.');
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.resetPassword({
        token,
        newPassword
      });

      toast.success(
        response.data?.message ||
        'Đặt lại mật khẩu thành công.'
      );

      setTimeout(() => {
        navigate('/login');
      }, 1200);
    } catch (error) {
      console.error('Lỗi đặt lại mật khẩu:', error);

      toast.error(
        error.response?.data?.message ||
        'Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            Luxury<span>Hotel</span>
          </div>

          <h1 className="auth-title">
            Đặt Lại Mật Khẩu
          </h1>

          <p className="auth-subtitle">
            Nhập mật khẩu mới cho tài khoản của bạn
          </p>
        </div>

        {!token ? (
          <div
            style={{
              textAlign: 'center',
              color: 'var(--error)'
            }}
          >
            Link đặt lại mật khẩu không hợp lệ.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                <FaLock style={{ marginRight: '8px' }} />
                Mật khẩu mới
              </label>

              <input
                type="password"
                className="form-input"
                placeholder="Nhập mật khẩu mới"
                value={newPassword}
                onChange={(e) =>
                  setNewPassword(e.target.value)
                }
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <FaLock style={{ marginRight: '8px' }} />
                Xác nhận mật khẩu mới
              </label>

              <input
                type="password"
                className="form-input"
                placeholder="Nhập lại mật khẩu mới"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading
                ? 'Đang cập nhật...'
                : 'Đặt Lại Mật Khẩu'}
            </button>
          </form>
        )}

        <div className="auth-footer">
          <p>
            <Link to="/login">
              <FaArrowLeft style={{ marginRight: '6px' }} />
              Quay lại đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;