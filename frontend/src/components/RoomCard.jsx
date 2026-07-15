import { Link, useLocation } from 'react-router-dom';
import { FaUsers, FaBed } from 'react-icons/fa';

const RoomCard = ({ room }) => {
  const location = useLocation();
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const stripHtml = (html) => {
    if (!html) {
      return '';
    }

    return html.replace(/<[^>]+>/g, '');
  };

  const shortenText = (text, maxLength = 60) => {
    if (!text) {
      return '';
    }

    const cleanText = text.trim();

    if (cleanText.length <= maxLength) {
      return cleanText;
    }

    return cleanText.substring(0, maxLength).trim() + '...';
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return <span className="room-card-badge">Còn Phòng</span>;
      case 'OCCUPIED':
        return <span className="room-card-badge" style={{ background: 'var(--error)' }}>Đã Đặt</span>;
      case 'MAINTENANCE':
        return <span className="room-card-badge" style={{ background: 'var(--warning)' }}>Bảo Trì</span>;
      default:
        return null;
    }
  };

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) {
      return 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&h=600&fit=crop';
    }
    if (imageUrl.startsWith('/uploads/')) {
      return `http://localhost:8080${imageUrl}`;
    }
    return imageUrl;
  };

  return (
    <div className="room-card">
      <div style={{ overflow: 'hidden', position: 'relative' }}>
        <img
          src={getImageUrl(room.imageUrl)}
          alt={room.roomNumber}
          className="room-card-image"
        />
        {getStatusBadge(room.status)}
      </div>
      <div className="room-card-content">
        <div className="room-card-type">{room.roomTypeName}</div>
        <h3 className="room-card-name">
          {String(room.roomNumber).toLowerCase().includes('phòng')
            ? room.roomNumber
            : `Phòng ${room.roomNumber}`}
        </h3>
        <p>
          {shortenText(
            stripHtml(room.description) || 'Phòng đầy đủ tiện nghi, phù hợp cho kỳ nghỉ của bạn',
            65
          )}
        </p>
        <div className="room-card-features">
          <span><FaUsers /> {room.capacity} người</span>
          <span><FaBed /> 1 giường</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--spacing-md)', flexWrap: 'wrap', gap: '8px' }}>
          <div className="room-card-price" style={{ flex: '1 1 auto', minWidth: '0' }}>
            <strong>{formatPrice(room.price)}</strong>
            <span>/ đêm</span>
          </div>
          <Link
            to={`/rooms/${room.id}${location.search || ''}`}
            className="btn btn-primary"
            style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            Xem Chi Tiết
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RoomCard;
