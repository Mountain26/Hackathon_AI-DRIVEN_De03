import { useEffect, useState } from "react";
import { bookingRequest, createBooking, fetchBookings, fetchHealth, fetchTrainers } from "./api/bookingsApi";

const INITIAL_FORM = {
  trainerId: "",
  memberName: "",
  sessionDate: "",
  startTime: "09:00",
};

const STATUS_LABELS = {
  BOOKED: "Đã đặt",
  CHECKED_IN: "Đã đến tập",
  CANCELLED: "Đã huỷ",
};

const CATEGORY_LABELS = {
  YOGA: "Yoga",
  BOXING: "Boxing",
  FITNESS: "Thể hình",
};

const money = (value) => `${Number(value || 0).toLocaleString("vi-VN")} VND`;

export default function App() {
  const [today, setToday] = useState("...");
  const [trainers, setTrainers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [filters, setFilters] = useState({ status: "", category: "" });
  const [banner, setBanner] = useState(null);

  const [detail, setDetail] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [month, setMonth] = useState("");
  const [report, setReport] = useState(null);

  async function openBooking(id) {
    setError("");
    try {
      setDetail(await bookingRequest(id));
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function apply(action, payload = {}) {
    const id = detail.booking.id;
    setBusy(true);
    setError("");
    try {
      const result = await bookingRequest(id + "/" + action, payload);
      setDetail(null);
      setReport(null);
      const b = result.booking;
      const message = action === "reschedule" ? "Đã đổi lịch · Phí " + money(result.fee)
        : action === "cancel" ? "Phạt " + money(b.cancelFee) + " · Hoàn " + money(b.refundAmount)
        : "Đã check-in";
      setBanner({ type: "ok", text: "#" + id + " · " + message });
      await refreshList();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function showReport(event) {
    event.preventDefault();
    try {
      setReport(await bookingRequest("report?month=" + month));
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function refreshList(nextFilters = filters) {
    try {
      const [healthData, bookingsData] = await Promise.all([fetchHealth(), fetchBookings(nextFilters)]);
      setToday(healthData.today);
      setMonth(current => current || healthData.today.slice(0, 7));
      setBookings(bookingsData.bookings);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  useEffect(() => {
    refreshList();
    fetchTrainers()
      .then((data) => setTrainers(data.trainers))
      .catch((err) => setBanner({ type: "err", text: err.message }));
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    try {
      const data = await createBooking({ ...form, trainerId: Number(form.trainerId) });
      setBanner({ type: "ok", text: `Đã đặt buổi #${data.booking.id}` });
      setForm(INITIAL_FORM);
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  function changeFilter(field, value) {
    const next = { ...filters, [field]: value };
    setFilters(next);
    refreshList(next);
  }

  return (
    <div>
      <h1>FitSlot</h1>
      <div className="meta">Quản lý đặt buổi tập với huấn luyện viên · Ngày hệ thống: {today}</div>

      {banner && <div className={`banner ${banner.type}`}>{banner.text}</div>}

      <div className="card">
        <h3>Đặt buổi tập</h3>
        <form className="form-grid" onSubmit={handleCreate}>
          <select value={form.trainerId} onChange={(e) => setForm({ ...form, trainerId: e.target.value })}>
            <option value="">Chọn huấn luyện viên</option>
            {trainers.map((trainer) => (
              <option key={trainer.id} value={trainer.id}>
                {trainer.name} - {CATEGORY_LABELS[trainer.category]} ({money(trainer.sessionPrice)}, {trainer.sessionMinutes} phút)
              </option>
            ))}
          </select>
          <input
            placeholder="Tên học viên"
            value={form.memberName}
            onChange={(e) => setForm({ ...form, memberName: e.target.value })}
          />
          <span />
          <label>
            Ngày tập <input type="date" value={form.sessionDate} onChange={(e) => setForm({ ...form, sessionDate: e.target.value })} />
          </label>
          <label>
            Giờ bắt đầu <input type="time" step="1800" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
          </label>
          <button type="submit">Đặt buổi</button>
        </form>
      </div>

      <div className="card">
        <form className="filter-row" onSubmit={showReport}>
          <input type="month" required aria-label="Tháng báo cáo" value={month}
            onChange={e => { setMonth(e.target.value); setReport(null); }} />
          <button>Xem báo cáo tháng</button>
        </form>
        {report && <table>
          <thead><tr><th>Loại lớp</th><th>Đã tập</th><th>Đã huỷ</th><th>Doanh thu</th></tr></thead>
          <tbody>{report.map(row => <tr key={row.category}>
            <td>{CATEGORY_LABELS[row.category]}</td><td>{row.checkedIn}</td>
            <td>{row.cancelled}</td><td>{money(row.revenue)}</td>
          </tr>)}</tbody>
        </table>}
      </div>

      {detail && <BookingDialog {...detail} today={today} busy={busy} error={error}
        apply={apply} close={() => setDetail(null)} />}

      <div className="card">
        <div className="filter-row">
          <select aria-label="Loại lớp" value={filters.category} onChange={e => changeFilter("category", e.target.value)}>
            <option value="">Tất cả loại lớp</option>
            {Object.entries(CATEGORY_LABELS).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select>
          <select value={filters.status} onChange={(e) => changeFilter("status", e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Huấn luyện viên</th><th>Loại</th><th>Học viên</th><th>Ngày</th><th>Giờ</th><th>Giá buổi</th><th>Trạng thái</th><th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>{booking.id}</td>
                <td>{booking.trainer?.name}</td>
                <td>{CATEGORY_LABELS[booking.trainer?.category]}</td>
                <td>{booking.memberName}</td>
                <td>{booking.sessionDate}</td>
                <td>{booking.startTime} - {booking.endTime}</td>
                <td>{money(booking.price)}</td>
                <td>{STATUS_LABELS[booking.status] || booking.status}</td>
                <td><button onClick={() => openBooking(booking.id)}>Chi tiết</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BookingDialog({ booking: b, history, today, busy, error, apply, close }) {
  const missed = b.sessionDate < today;
  function reschedule(event) {
    event.preventDefault();
    apply("reschedule", Object.fromEntries(new FormData(event.currentTarget)));
  }

  function cancel(cancelledBy) {
    const reason = cancelledBy === "GYM" ? "phòng tập huỷ" : missed ? "học viên vắng" : "học viên huỷ";
    if (window.confirm("Xác nhận " + reason + " buổi #" + b.id + "?")) apply("cancel", { cancelledBy });
  }

  return (
    <dialog ref={node => { if (node && !node.open) node.showModal(); }}
      onCancel={event => { event.preventDefault(); if (!busy) close(); }}>
      <h3>Buổi #{b.id} · {b.memberName}</h3>
      <p>{b.trainer.name} · {b.sessionDate} · {b.startTime} – {b.endTime}</p>
      <p>{STATUS_LABELS[b.status]} · {money(b.price)}</p>
      <h4>Lịch sử đổi lịch · {b.rescheduleCount}/2 lần · {money(b.rescheduleFee)}</h4>
      {!history.length && <p>Chưa có bản ghi chi tiết.</p>}
      {history.map(log => <p key={log.id}>
        Ngày {log.createdAt} · {money(log.fee)}<br />
        {log.oldDate} {log.oldStartTime} → {log.newDate} {log.newStartTime}
      </p>)}
      {b.status === "CANCELLED" && <p>{b.cancelledBy} · {b.cancelledDate} · Phạt {money(b.cancelFee)} · Hoàn {money(b.refundAmount)}</p>}
      {error && <p className="banner err" role="alert">{error}</p>}
      <fieldset disabled={busy}>
        {b.status === "BOOKED" && <>
          {today === b.sessionDate && <button onClick={() => apply("check-in")}>Check-in</button>}
          {b.sessionDate > today && b.rescheduleCount < 2 &&
            <form className="filter-row" onSubmit={reschedule}>
              <input aria-label="Ngày mới" type="date" name="newDate" required defaultValue={b.sessionDate} />
              <input aria-label="Giờ mới" type="time" name="newStartTime" required step="1800" defaultValue={b.startTime} />
              <button>Đổi lịch</button>
            </form>}
          {b.sessionDate > today && b.rescheduleCount < 2 && <p>Phí đổi theo giờ mới · Trước 12h 10%, từ 12h 20%, từ 17h 30%.</p>}
          <button className="danger" onClick={() => cancel("MEMBER")}>{missed ? "Ghi nhận vắng (50%)" : "Học viên huỷ"}</button>
          <button className="danger" onClick={() => cancel("GYM")}>Phòng tập huỷ</button>
        </>}
        <button className="secondary" onClick={close}>Đóng</button>
      </fieldset>
    </dialog>
  );
}
