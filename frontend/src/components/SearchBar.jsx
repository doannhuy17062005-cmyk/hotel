import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FaSearch,
  FaCalendarAlt,
  FaUsers,
  FaDoorOpen,
  FaLock
} from 'react-icons/fa';

const SearchBar = ({ onSearch, roomTypes = [] }) => {
  const [searchParams] = useSearchParams();

  const lockedCheckIn = !!searchParams.get('checkIn');
  const lockedCheckOut = !!searchParams.get('checkOut');
  const lockedGuests = !!searchParams.get('guests');
  const lockedRoomType = !!searchParams.get('roomTypeId');

  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || '');
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || '');
  const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 1);
  const [roomTypeId, setRoomTypeId] = useState(searchParams.get('roomTypeId') || '');

  useEffect(() => {
    setCheckIn(searchParams.get('checkIn') || '');
    setCheckOut(searchParams.get('checkOut') || '');
    setGuests(Number(searchParams.get('guests')) || 1);
    setRoomTypeId(searchParams.get('roomTypeId') || '');
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();

    onSearch({
      checkIn,
      checkOut,
      guests,
      roomTypeId: roomTypeId || undefined
    });
  };

  const today = new Date().toISOString().split('T')[0];

  const hasLockedValue =
    lockedCheckIn ||
    lockedCheckOut ||
    lockedGuests ||
    lockedRoomType;

  return (
    <div className="search-box">
      <h3 className="search-box-title">
        <FaSearch style={{ marginRight: '10px', color: 'var(--secondary)' }} />
        Tìm Phòng Phù Hợp
      </h3>

      {hasLockedValue && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '16px',
            padding: '10px 14px',
            borderRadius: '12px',
            background: '#fff1f7',
            color: 'var(--primary)',
            fontSize: '0.9rem',
            fontWeight: 700
          }}
        >
          <FaLock />
          Thông tin tìm kiếm đã được lấy từ bước trước và không thể chỉnh sửa.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="search-grid">
          {/* Check-in Date */}
          <div className="search-field">
            <label className="search-label">
              <FaCalendarAlt />
              <span>Ngày nhận phòng</span>
            </label>

            <input
              type="date"
              className="search-input"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              min={today}
              disabled={lockedCheckIn}
            />
          </div>

          {/* Check-out Date */}
          <div className="search-field">
            <label className="search-label">
              <FaCalendarAlt />
              <span>Ngày trả phòng</span>
            </label>

            <input
              type="date"
              className="search-input"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              min={checkIn || today}
              disabled={lockedCheckOut}
            />
          </div>

          {/* Number of Guests */}
          <div className="search-field">
            <label className="search-label">
              <FaUsers />
              <span>Số khách</span>
            </label>

            <select
              className="search-input"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              disabled={lockedGuests}
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} người
                </option>
              ))}
            </select>
          </div>

          {/* Room Type */}
          <div className="search-field">
            <label className="search-label">
              <FaDoorOpen />
              <span>Loại phòng</span>
            </label>

            <select
              className="search-input"
              value={roomTypeId}
              onChange={(e) => setRoomTypeId(e.target.value)}
              disabled={lockedRoomType}
            >
              <option value="">Tất cả</option>

              {roomTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>

          {/* Search Button */}
          <div className="search-field search-btn-wrapper">
            <button type="submit" className="search-btn">
              <FaSearch />
              <span>Tìm Phòng</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default SearchBar;