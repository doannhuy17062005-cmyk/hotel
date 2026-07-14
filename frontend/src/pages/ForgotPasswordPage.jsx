import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaEnvelope, FaArrowLeft } from 'react-icons/fa';
import { authAPI } from '../services/api';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.warning('Vui lòng nhập email.');
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.forgotPassword({
        email: email.trim()
      });

      toast.success(
        response.data?.message ||
        'Hệ thống đã gửi hướng dẫn đặt lại mật khẩu.'
      );

      setSent(true);
    } catch (error) {
      console.error('Lỗi quên mật khẩu:', error);

      toast.error(
        error.response?.data?.message ||
        'Không thể gửi email đặt lại mật khẩu.'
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
            Quên Mật Khẩu
          </h1>

          <p className="auth-subtitle">
            Nhập email để nhận link đặt lại mật khẩu
          </p>
        </div>

        {!sent ? (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                <FaEnvelope style={{ marginRight: '8px' }} />
                Email
              </label>

              <input
                type="email"
                className="form-input"
                placeholder="Nhập email đã đăng ký"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                ? 'Đang gửi...'
                : 'Gửi Link Đặt Lại Mật Khẩu'}
            </button>
          </form>
        ) : (
          <div
            style={{
              textAlign: 'center',
              color: 'var(--gray-700)',
              lineHeight: 1.7
            }}
          >
            <p>
              Nếu email tồn tại trong hệ thống, chúng tôi đã gửi
              link đặt lại mật khẩu đến:
            </p>

            <p
              style={{
                fontWeight: 700,
                marginTop: '10px',
                color: 'var(--primary)'
              }}
            >
              {email}
            </p>

            <p
              style={{
                marginTop: '12px',
                fontSize: '0.92rem',
                color: 'var(--gray-500)'
              }}
            >
              Vui lòng kiểm tra Hộp thư đến hoặc Spam.
              Link chỉ có hiệu lực trong 15 phút.
            </p>
          </div>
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

export default ForgotPasswordPage;