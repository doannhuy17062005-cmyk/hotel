import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { roomAPI } from '../services/api';

const getRoomTypeImage = (roomTypeName) => {
    const name = roomTypeName?.toLowerCase() || '';

    if (name.includes('standard')) {
        return 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=500&h=500&fit=crop';
    }

    if (name.includes('superior')) {
        return 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=500&h=500&fit=crop';
    }

    if (name.includes('deluxe')) {
        return 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=500&h=500&fit=crop';
    }

    if (name.includes('suite')) {
        return 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=500&h=500&fit=crop';
    }

    if (name.includes('living')) {
        return 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=500&h=500&fit=crop';
    }

    if (name.includes('villa')) {
        return 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=500&h=500&fit=crop';
    }

    return 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&h=500&fit=crop';
};

const RoomTypeCircleSection = () => {
    const [roomTypes, setRoomTypes] = useState([]);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    useEffect(() => {
        fetchRoomTypes();
    }, []);

    const fetchRoomTypes = async () => {
        try {
            setLoading(true);

            const response = await roomAPI.getRoomTypes();

            const data = Array.isArray(response.data)
                ? response.data
                : [];

            setRoomTypes(data);
        } catch (error) {
            console.error('Lỗi tải loại phòng:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectRoomType = (roomType) => {
        navigate(`/rooms?roomTypeId=${roomType.id}`);
    };

    return (
        <section
            className="room-type-circle-section"
            style={{
                background: '#fff7fb',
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
                    <span
                        style={{
                            display: 'inline-block',
                            padding: '10px 22px',
                            borderRadius: '999px',
                            background: '#ffe3ef',
                            color: 'var(--primary)',
                            fontWeight: 800,
                            marginBottom: 'var(--spacing-md)'
                        }}
                    >
                        Danh Mục Phòng
                    </span>

                    <h2
                        style={{
                            color: 'var(--primary-dark)'
                        }}
                    >
                        Khám Phá Loại Phòng Phù Hợp
                    </h2>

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
                        Lựa chọn nhanh loại phòng yêu thích để tìm được không gian nghỉ dưỡng phù hợp với nhu cầu của bạn
                    </p>
                </div>

                {loading ? (
                    <div className="loading">
                        <div className="spinner"></div>
                        <p>Đang tải danh mục phòng...</p>
                    </div>
                ) : (

                    <div className="room-type-slider-wrapper">
                        <button
                            type="button"
                            className="room-type-arrow left"
                            onClick={() => {
                                document
                                    .querySelector('.room-type-circle-list')
                                    ?.scrollBy({ left: -320, behavior: 'smooth' });
                            }}
                        >
                            ‹
                        </button>

                        <div className="room-type-circle-list">
                            {roomTypes.map((roomType) => (
                                <button
                                    key={roomType.id}
                                    type="button"
                                    className="room-type-circle-item"
                                    onClick={() => handleSelectRoomType(roomType)}
                                >
                                    <div className="room-type-circle-image">
                                        <img
                                            src={getRoomTypeImage(roomType.name)}
                                            alt={roomType.name}
                                        />
                                    </div>

                                    <h4>{roomType.name}</h4>

                                    <p>Xem phòng</p>
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            className="room-type-arrow right"
                            onClick={() => {
                                document
                                    .querySelector('.room-type-circle-list')
                                    ?.scrollBy({ left: 320, behavior: 'smooth' });
                            }}
                        >
                            ›
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
};

export default RoomTypeCircleSection;