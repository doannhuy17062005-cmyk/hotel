import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { roomAPI } from '../services/api';
import RoomCard from './RoomCard';

const LatestRoomsSection = () => {
  const [latestRooms, setLatestRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    fetchLatestRooms();
  }, []);

  const fetchLatestRooms = async () => {
    try {
      setLoading(true);

      const response = await roomAPI.getAll();

      const rooms = Array.isArray(response.data)
        ? response.data
        : [];

      /*
       * Lấy 3 phòng mới nhất:
       * - Chỉ lấy phòng còn trống
       * - Sắp xếp id giảm dần, id lớn hơn là phòng thêm sau
       * - Lấy 3 phòng đầu tiên
       */
      const newestRooms = rooms
        .filter((room) => room.status === 'AVAILABLE')
        .sort((a, b) => b.id - a.id)
        .slice(0, 3);

      setLatestRooms(newestRooms);
    } catch (error) {
      console.error('Lỗi tải phòng mới nhất:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className="page latest-rooms-section"
      style={{
        background: '#f8f1f5',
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
          <h2>Phòng Mới Nhất</h2>

          <p
            style={{
              color: 'var(--gray-500)',
              marginTop: 'var(--spacing-sm)'
            }}
          >
            Những phòng vừa được cập nhật mới nhất trên hệ thống
          </p>
        </div>

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p>Đang tải phòng mới nhất...</p>
          </div>
        ) : latestRooms.length > 0 ? (
          <div className="room-grid">
            {latestRooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>Chưa có phòng mới nhất để hiển thị</p>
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
            className="btn btn-outline btn-lg"
          >
            Xem Tất Cả Phòng
          </button>
        </div>
      </div>
    </section>
  );
};

export default LatestRoomsSection;