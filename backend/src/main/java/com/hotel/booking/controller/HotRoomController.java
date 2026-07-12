package com.hotel.booking.controller;

import com.hotel.booking.dto.RoomDTO;
import com.hotel.booking.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
public class HotRoomController {

    private final BookingService bookingService;

    @GetMapping("/hot")
    public ResponseEntity<List<RoomDTO>> getTopBookedRooms() {
        return ResponseEntity.ok(
                bookingService.getTopBookedRooms()
        );
    }
}