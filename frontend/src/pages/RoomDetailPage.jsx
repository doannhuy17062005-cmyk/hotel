import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { roomAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FaUsers, FaBed, FaWifi, FaTv, FaSnowflake, FaCoffee, FaCheck, FaArrowLeft, FaStar } from 'react-icons/fa';

const RoomDetailPage = () => {
  const location = useLocation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [room, setRoom] = useState(null);
  const [relatedRooms, setRelatedRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const searchParams = new URLSearchParams(location.search);
  const checkIn = searchParams.get('checkIn');
  const checkOut = searchParams.get('checkOut');
  const guests = searchParams.get('guests');

  const calculateNights = (start, end) => {
    if (!start || !end) return 1;
    const diffTime = Math.abs(new Date(end) - new Date(start));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    return diffDays > 0 ? diffDays : 1;
  };
  const nights = calculateNights(checkIn, checkOut);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const roomRes = await roomAPI.getById(id);
      const currentRoom = roomRes.data;
      setRoom(currentRoom);

      const allRoomsRes = await roomAPI.getAll();
      const allRooms = Array.isArray(allRoomsRes.data) ? allRoomsRes.data : [];
      
      const related = allRooms.filter(r => 
        r.roomTypeId === currentRoom.roomTypeId && 
        r.id.toString() !== id.toString() &&
        r.status === 'AVAILABLE'
      ).slice(0, 3);
      
      setRelatedRooms(related);
    } catch (error) {
      console.error('Error fetching room:', error);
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
    if (!imageUrl) return 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&h=600&fit=crop';
    if (imageUrl.startsWith('/uploads/')) return `http://localhost:8080${imageUrl}`;
    return imageUrl;
  };

  const handleBooking = () => {
    const currentSearch = location.search || '';
    if (!user) {
      navigate(`/login${currentSearch}`);
      return;
    }
    navigate(`/booking/${room.id}${currentSearch}`);
  };

  const amenities = [
    { icon: <FaWifi />, name: 'WiFi Miễn Phí' },
    { icon: <FaTv />, name: 'Smart TV' },
    { icon: <FaSnowflake />, name: 'Điều Hòa' },
    { icon: <FaCoffee />, name: 'Minibar' },
  ];

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="skeleton-container" style={{ padding: '2rem 0' }}>
             <div className="skeleton" style={{ width: '200px', height: '20px', marginBottom: '10px' }}></div>
             <div className="skeleton" style={{ width: '40%', height: '40px', marginBottom: '20px' }}></div>
             <div className="skeleton" style={{ width: '100%', height: '450px', borderRadius: '20px', marginBottom: '30px' }}></div>
             <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '2rem' }}>
                <div>
                   <div className="skeleton" style={{ width: '100%', height: '20px', marginBottom: '10px' }}></div>
                   <div className="skeleton" style={{ width: '100%', height: '20px', marginBottom: '10px' }}></div>
                   <div className="skeleton" style={{ width: '80%', height: '20px', marginBottom: '10px' }}></div>
                </div>
                <div>
                   <div className="skeleton" style={{ width: '100%', height: '400px', borderRadius: '24px' }}></div>
                </div>
             </div>
          </div>
        </div>
        <style>{`
          .skeleton {
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200% 100%;
            animation: skeletonLoading 1.5s infinite;
          }
          @keyframes skeletonLoading {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
        `}</style>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state">
            <h3>Không tìm thấy phòng</h3>
            <button onClick={() => navigate('/rooms')} className="btn btn-primary">
              Quay lại danh sách phòng
            </button>
          </div>
        </div>
      </div>
    );
  }

  const galleryImages = [
    getImageUrl(room.imageUrl),
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&h=400&fit=crop'
  ];

  const totalPrice = room.price * nights;

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Chưa chọn';
    return new Date(dateStr).toLocaleDateString('vi-VN');
  };

  return (
    <div className="page room-detail-page">
      <style>{`
        .breadcrumb { display: flex; alignItems: center; gap: 8px; color: var(--gray-500); font-size: 0.9rem; margin-bottom: 15px; }
        .breadcrumb span { cursor: pointer; transition: color 0.2s; }
        .breadcrumb span:hover { color: var(--primary); }
        .back-btn { display: inline-flex; align-items: center; gap: 8px; color: var(--gray-600); background: none; border: none; font-size: 1rem; font-weight: 500; cursor: pointer; padding: 8px 0; margin-bottom: 15px; transition: color 0.2s; }
        .back-btn:hover { color: var(--primary); }
        .gallery-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 12px; border-radius: 20px; overflow: hidden; margin-bottom: 30px; height: 450px; }
        .gallery-main { width: 100%; height: 100%; object-fit: cover; }
        .gallery-thumbnails { display: grid; grid-template-rows: repeat(3, 1fr); gap: 12px; height: 100%; }
        .gallery-thumb { width: 100%; height: 100%; object-fit: cover; border-radius: 8px; }
        .badges { display: flex; gap: 10px; margin-bottom: 15px; }
        .badge-available { background: #dcfce7; color: #16a34a; padding: 4px 12px; border-radius: 20px; font-weight: 600; font-size: 0.85rem; }
        .badge-recommended { background: #fef3c7; color: #d97706; padding: 4px 12px; border-radius: 20px; font-weight: 600; font-size: 0.85rem; }
        .rating { display: flex; align-items: center; gap: 5px; color: #f59e0b; margin-bottom: 15px; font-weight: bold; }
        .premium-booking-card { background: white; border-radius: 24px; padding: 30px; box-shadow: 0 20px 40px rgba(0,0,0,0.08); border: 1px solid rgba(0,0,0,0.05); position: sticky; top: 100px; }
        .price-header { display: flex; align-items: baseline; gap: 8px; margin-bottom: 25px; border-bottom: 1px solid var(--gray-200); padding-bottom: 20px; }
        .price-amount { font-size: 2.2rem; font-weight: 800; color: var(--primary); line-height: 1; }
        .price-night { color: var(--gray-500); font-weight: 500; }
        .selected-info { background: #f8fafc; border-radius: 12px; padding: 15px; margin-bottom: 20px; border: 1px solid #e2e8f0; }
        .info-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 0.95rem; }
        .info-label { color: var(--gray-500); }
        .info-value { font-weight: 600; color: var(--gray-800); }
        .price-breakdown { margin: 20px 0; }
        .price-row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 1rem; color: var(--gray-600); }
        .price-total { display: flex; justify-content: space-between; margin-top: 15px; padding-top: 15px; border-top: 1px dashed var(--gray-300); font-size: 1.2rem; font-weight: 700; color: var(--primary-dark); }
        .related-room-card { border: 1px solid var(--gray-200); border-radius: 15px; overflow: hidden; transition: transform 0.2s, box-shadow 0.2s; cursor: pointer; display: flex; flex-direction: column;}
        .related-room-card:hover { transform: translateY(-5px); box-shadow: var(--shadow-md); }
        .related-img { width: 100%; height: 180px; object-fit: cover; }
        .related-content { padding: 15px; flex-grow: 1; display: flex; flex-direction: column; justify-content: space-between; }
        .related-title { font-size: 1.1rem; margin-bottom: 8px; font-weight: 700; color: var(--gray-800); }
        .related-price { color: var(--primary); font-weight: 600; }
        @media (max-width: 992px) {
          .detail-layout { grid-template-columns: 1fr !important; }
          .gallery-grid { grid-template-columns: 1fr; height: auto; }
          .gallery-thumbnails { display: none; }
        }
      `}</style>

      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <FaArrowLeft /> Quay lại
        </button>

        <div className="breadcrumb">
          <span onClick={() => navigate('/')}>Trang chủ</span>
          <span>&gt;</span>
          <span onClick={() => navigate('/rooms')}>Danh sách phòng</span>
          <span>&gt;</span>
          <span style={{ color: 'var(--gray-800)', fontWeight: 600 }}>Chi tiết phòng</span>
        </div>

        <div className="gallery-grid">
          <img src={galleryImages[0]} alt={room.roomNumber} className="gallery-main" />
          <div className="gallery-thumbnails">
            {galleryImages.slice(1).map((img, idx) => (
              <img key={idx} src={img} alt={`Thumbnail ${idx}`} className="gallery-thumb" />
            ))}
          </div>
        </div>

        <div className="detail-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 'var(--spacing-3xl)' }}>
          <div>
            <div className="badges">
              {room.status === 'AVAILABLE' && <span className="badge-available">Còn phòng</span>}
              <span className="badge-recommended">Đề xuất</span>
            </div>

            <h1 style={{ marginBottom: '10px' }}>Phòng {room.roomNumber} - {room.roomTypeName}</h1>
            
            <div className="rating">
              <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
              <span style={{ color: 'var(--gray-600)', marginLeft: '5px', fontWeight: 'normal' }}>4.9/5 (128 đánh giá)</span>
            </div>

            <div style={{ marginBottom: 'var(--spacing-xl)', marginTop: '20px' }}>
              <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Mô Tả</h3>
              {room.description ? (
                <div className="room-description-html" dangerouslySetInnerHTML={{ __html: room.description }} />
              ) : (
                <p style={{ color: 'var(--gray-600)', lineHeight: 1.8 }}>
                  Phòng sang trọng với đầy đủ tiện nghi hiện đại, view đẹp và không gian thoáng đãng. Phù hợp cho cả công tác và nghỉ dưỡng.
                </p>
              )}
            </div>

            <div style={{ marginBottom: 'var(--spacing-xl)' }}>
              <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Tiện Nghi</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--spacing-md)' }}>
                {amenities.map((item, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                    <span style={{ color: 'var(--secondary)' }}>{item.icon}</span>
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 'var(--spacing-2xl)' }}>
              <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Chính Sách</h3>
              <ul style={{ color: 'var(--gray-600)', paddingLeft: 'var(--spacing-lg)' }}>
                <li style={{ marginBottom: 'var(--spacing-sm)' }}>Nhận phòng từ 14:00</li>
                <li style={{ marginBottom: 'var(--spacing-sm)' }}>Trả phòng trước 12:00</li>
                <li style={{ marginBottom: 'var(--spacing-sm)' }}>Không hút thuốc trong phòng</li>
                <li>Miễn phí hủy đặt phòng trước 24 giờ</li>
              </ul>
            </div>
            
            {/* Related Rooms */}
            {relatedRooms.length > 0 && (
              <div style={{ borderTop: '1px solid var(--gray-200)', paddingTop: '30px', marginTop: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Các phòng còn trống liên quan</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                  {relatedRooms.map(rel => (
                    <div key={rel.id} className="related-room-card" onClick={() => navigate(`/rooms/${rel.id}${location.search}`)}>
                      <img src={getImageUrl(rel.imageUrl)} alt={`Phòng ${rel.roomNumber}`} className="related-img" />
                      <div className="related-content">
                        <div className="related-title">Phòng {rel.roomNumber}</div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--gray-500)', marginBottom: '10px' }}>{rel.roomTypeName} • {rel.capacity} khách</div>
                        <div className="related-price">{formatPrice(rel.price)}/đêm</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
          </div>

          <div>
            <div className="premium-booking-card">
              <div className="price-header">
                <span className="price-amount">{formatPrice(room.price)}</span>
                <span className="price-night">/ đêm</span>
              </div>

              {(checkIn || checkOut || guests) && (
                <div className="selected-info">
                  <div style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 'bold', marginBottom: '10px', textTransform: 'uppercase' }}>Thông tin đã chọn</div>
                  <div className="info-row">
                    <span className="info-label">Nhận phòng</span>
                    <span className="info-value">{formatDate(checkIn)}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Trả phòng</span>
                    <span className="info-value">{formatDate(checkOut)}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Số khách</span>
                    <span className="info-value">{guests || room.capacity} người</span>
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '25px' }}>
                <h4 style={{ marginBottom: '12px', fontSize: '1.05rem' }}>Dịch vụ bao gồm:</h4>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {['Bữa sáng miễn phí', 'WiFi tốc độ cao', 'Dịch vụ phòng 24/7', 'Gym & Spa'].map((item, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                      <FaCheck style={{ color: 'var(--success)', fontSize: '0.9rem' }} />
                      <span style={{ fontSize: '0.95rem', color: 'var(--gray-700)' }}>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {(checkIn && checkOut) && (
                <div className="price-breakdown">
                  <div className="price-row">
                    <span>{formatPrice(room.price)} x {nights} đêm</span>
                    <span>{formatPrice(room.price * nights)}</span>
                  </div>
                  <div className="price-row">
                    <span>Phí dịch vụ</span>
                    <span style={{ color: 'var(--success)' }}>Miễn phí</span>
                  </div>
                  <div className="price-total">
                    <span>Tổng tiền</span>
                    <span>{formatPrice(totalPrice)}</span>
                  </div>
                </div>
              )}

              {room.status === 'AVAILABLE' ? (
                <button
                  onClick={handleBooking}
                  className="btn btn-secondary btn-lg"
                  style={{ width: '100%', height: '54px', fontSize: '1.1rem', borderRadius: '12px' }}
                >
                  Đặt Phòng Ngay
                </button>
              ) : (
                <button className="btn btn-lg" style={{ width: '100%', background: 'var(--gray-300)', color: 'var(--gray-600)', cursor: 'not-allowed', borderRadius: '12px' }} disabled>
                  Phòng Không Khả Dụng
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomDetailPage;
