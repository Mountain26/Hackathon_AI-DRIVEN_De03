package com.fitslot.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.fitslot.exception.ApiException;
import com.fitslot.model.Booking;
import com.fitslot.model.BookingStatus;
import com.fitslot.model.Trainer;
import com.fitslot.repository.BookingRepository;
import com.fitslot.repository.RescheduleLogRepository;
import com.fitslot.repository.TrainerRepository;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.http.HttpStatus;

class BookingServiceTest {
  private final BookingRepository bookings = mock(BookingRepository.class);
  private final RescheduleLogRepository logs = mock(RescheduleLogRepository.class);
  private final LocalDate today = LocalDate.of(2028, 2, 27);
  private final BookingService service = new BookingService(
      bookings, mock(TrainerRepository.class), logs, today.toString());
  private final Booking booking = new Booking();

  @BeforeEach
  void setUp() {
    Trainer trainer = new Trainer();
    trainer.setId(80L);
    trainer.setSessionMinutes(90);
    trainer.setSessionPrice(400_000);
    booking.setId(91L);
    booking.setTrainer(trainer);
    booking.setSessionDate(today.plusDays(2));
    booking.setStartTime(LocalTime.NOON);
    booking.setPrice(265_000);
    booking.setStatus(BookingStatus.BOOKED);
    booking.setRescheduleFee(12_000);
    when(bookings.findById(91L)).thenReturn(Optional.of(booking));
    when(bookings.save(booking)).thenReturn(booking);
  }

  @ParameterizedTest
  @CsvSource({
      "06:00, 27000", "11:30, 27000", "12:00, 53000",
      "16:30, 53000", "17:00, 80000", "20:30, 80000"
  })
  void lastAllowedDayUsesOriginalPrice(String time, int fee) {
    var result = service.rescheduleBooking(91L, "2028-03-07", time);
    assertEquals(fee, result.get("fee"));
    assertEquals(12_000 + fee, booking.getRescheduleFee());
    assertEquals(1, booking.getRescheduleCount());
    assertEquals(265_000, booking.getPrice());
    verify(logs).save(argThat(log -> log.getOldDate().equals(today.plusDays(2))
        && log.getNewDate().equals(today.plusDays(9))
        && log.getCreatedAt().equals(today) && log.getFee() == fee));
  }

  @ParameterizedTest
  @CsvSource({
      "2028-02-27, 10:00", "2028-02-29, 12:00", "2028-02-30, 10:00",
      "2028-03-08, 10:00", "2028-03-01, 05:30", "2028-03-01, 21:00",
      "2028-03-01, 06:15", "2028-03-01, 6:00"
  })
  void invalidMoveLeavesBookingUntouched(String date, String time) {
    ApiException error = assertThrows(ApiException.class,
        () -> service.rescheduleBooking(91L, date, time));
    assertEquals(HttpStatus.BAD_REQUEST, error.getStatus());
    assertEquals(today.plusDays(2), booking.getSessionDate());
    assertEquals(12_000, booking.getRescheduleFee());
    verifyNoInteractions(logs);
  }

  @ParameterizedTest
  @CsvSource({
      "-1, MEMBER, 133000, 132000", "0, MEMBER, 133000, 132000",
      "1, MEMBER, 80000, 185000", "2, MEMBER, 80000, 185000",
      "3, MEMBER, 0, 265000", "0, GYM, 0, 277000"
  })
  void cancellationUsesConfiguredDay(int days, String side, int fee, int refund) {
    booking.setSessionDate(today.plusDays(days));
    Booking cancelled = service.cancel(91L, side);
    assertEquals(BookingStatus.CANCELLED, cancelled.getStatus());
    assertEquals(side, cancelled.getCancelledBy().name());
    assertEquals(today, cancelled.getCancelledDate());
    assertEquals(fee, cancelled.getCancelFee());
    assertEquals(refund, cancelled.getRefundAmount());
  }

  @Test
  void fractionBelowHalfThousandRoundsDown() {
    booking.setPrice(264_999);
    assertEquals(79_000, service.cancel(91L, "MEMBER").getCancelFee());
  }
}
