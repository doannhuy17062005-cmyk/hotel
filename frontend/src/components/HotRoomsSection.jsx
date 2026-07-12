import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaFire } from 'react-icons/fa';
import { roomAPI } from '../services/api';
import RoomCard from './RoomCard';

const HotRoomsSection = () => {
  const [hotRooms, setHotRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    fetchHotRooms();
  }, []);

  const fetchHotRooms = async () => {
    try {
      setLoading(true);

      const response = await roomAPI.getHotRooms();

      const rooms = Array.isArray(response.data)
        ? response.data
        : [];

      setHotRooms(rooms.slice(0, 3));
    } catch (error) {
      console.error('Lỗi tải phòng hot:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className="page hot-rooms-section"
      style={{
        background: '#fbf5f8',
        padding: 'var(--spacing-3xl) 0'
      }}
    >
      <div className="container">
        <div
          style={{
            textAlign: 'center',
            marginBottom: 'var(--spacing-2xl)'
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 20px',
              borderRadius: '999px',
              background: '#ffe3ef',
              color: 'var(--primary)',
              fontWeight: 800,
              marginBottom: 'var(--spacing-md)'
            }}
          >
            <FaFire />
            Phòng Hot
          </div>

          <h2>Phòng Villa Premium Được Yêu Thích</h2>

          <p
            style={{
              color: 'var(--gray-500)',
              marginTop: 'var(--spacing-sm)',
              maxWidth: '650px',
              marginLeft: 'auto',
              marginRight: 'auto',
              lineHeight: 1.7
            }}
          >
            Những phòng được khách hàng lựa chọn và đặt nhiều nhất tại Nhuyi Hotel
          </p>
        </div>

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p>Đang tải phòng hot...</p>
          </div>
        ) : hotRooms.length > 0 ? (
          <div className="room-grid hot-room-grid">
            {hotRooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>Chưa có dữ liệu phòng được đặt nhiều nhất</p>
          </div>
        )}

        <div
          style={{
            textAlign: 'center',
            marginTop: 'var(--spacing-2xl)'
          }}
        >
          <button
            onClick={() => navigate('/rooms')}
            className="btn btn-primary btn-lg"
          >
            Khám Phá Thêm Phòng
          </button>
        </div>
      </div>
    </section>
  );
};

export default HotRoomsSection;