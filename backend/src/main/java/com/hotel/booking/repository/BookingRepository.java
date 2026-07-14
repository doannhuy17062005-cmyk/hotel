package com.hotel.booking.repository;

import com.hotel.booking.entity.Booking;
import com.hotel.booking.entity.Room;
import com.hotel.booking.entity.User;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUser(User user);

    List<Booking> findByUserOrderByCreatedAtDesc(User user);

    List<Booking> findByStatus(Booking.BookingStatus status);

    List<Booking> findAllByOrderByCreatedAtDesc();

    @Query("""
           SELECT b
           FROM Booking b
           WHERE b.room.id = :roomId
           AND b.status <> :cancelledStatus
           AND b.checkInDate < :checkOut
           AND b.checkOutDate > :checkIn
           """)
    List<Booking> findConflictingBookings(
            @Param("roomId") Long roomId,
            @Param("cancelledStatus") Booking.BookingStatus cancelledStatus,
            @Param("checkIn") LocalDate checkIn,
            @Param("checkOut") LocalDate checkOut
    );

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.status = :status")
    long countByStatus(
            @Param("status") Booking.BookingStatus status
    );

    @Query("""
           SELECT COUNT(b)
           FROM Booking b
           WHERE b.createdAt >= :startDate
           AND b.createdAt <= :endDate
           """)
    long countBookingsBetweenDates(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    @Query("""
           SELECT SUM(b.totalPrice)
           FROM Booking b
           WHERE b.status = :completedStatus
           AND b.createdAt >= :startDate
           AND b.createdAt <= :endDate
           """)
    Double getTotalRevenueBetweenDates(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("completedStatus") Booking.BookingStatus completedStatus
    );

    @Query("""
           SELECT b.room
           FROM Booking b
           WHERE b.status <> :cancelledStatus
           GROUP BY b.room
           ORDER BY COUNT(b.id) DESC
           """)
    List<Room> findTopBookedRooms(
            @Param("cancelledStatus") Booking.BookingStatus cancelledStatus,
            Pageable pageable
    );
}