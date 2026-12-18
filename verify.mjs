// Run once against a disposable database freshly populated from init.sql.
import assert from "node:assert/strict";

const base = process.argv[2];
if (!base) throw Error("Pass the test server URL (this modifies bookings)");
async function check(path, expected, body) {
  const method = body ? "POST" : "GET";
  const response = await fetch(base + "/api/bookings" + path, {
    method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });
  const data = await response.json();
  const b = data.booking;
  const result = data.error ?? data.bookings?.map(row => row.id) ??
    (b ? { id: b.id, status: b.status, fee: data.fee, history: data.history?.map(h => h.fee),
      penalty: b.cancelFee, refund: b.refundAmount } : data);
  console.log(method, path || "/", body ? JSON.stringify(body) : "", "=>", response.status, JSON.stringify(result));
  assert.equal(response.status, expected);
  if (expected >= 400) assert.ok(data.error);
  return data;
}

console.log("4.1");
const list = await check("", 200);
assert.equal(list.bookings[0].id, 18);
await check("?category=YOGA", 200);
await check("?category=YOGA&status=BOOKED", 200);
await check("?category=RUN", 400);
for (const [id, status] of [[1,200],[1,409],[2,409],[99999,404]]) {
  await check("/" + id + "/check-in", status, {});
}

console.log("4.2");
async function move(id, date, time, status, fee) {
  const data = await check("/" + id + "/reschedule", status, {newDate: date, newStartTime: time});
  assert.equal(data.fee, fee);
}
await move(5,"2026-12-23","10:00",409);
await move(5,"2026-12-23","10:30",200,22000);
await move(8,"2026-12-25","07:00",200,19000);
await move(8,"2026-12-25","12:00",200,37000);
await move(8,"2026-12-25","17:00",409);
assert.equal((await check("/8",200)).history.length,2);
await move(7,"2026-12-26","18:00",200,53000);
await move(19,"2026-12-29","16:30",200,50000);
await move(19,"2026-12-29","17:00",200,75000);
await move(2,"2026-12-32","09:00",400);
await move(2,"2026-12-25","09:15",400);
await move(3,"2026-12-25","09:00",409);
await move(99999,"2026-12-25","09:00",404);

console.log("4.3");
for (const [id, cancelledBy, status, refund] of [
  [4,"MEMBER",200,154000],[3,"MEMBER",200,150000],[8,"MEMBER",200,185000],
  [9,"GYM",200,195000],[2,"OTHER",400],[1,"GYM",409],[99999,"GYM",404],
  [14,"MEMBER",200,125000],[14,"MEMBER",409]
]) {
  const data = await check("/" + id + "/cancel",status,{cancelledBy});
  assert.equal(data.booking?.refundAmount,refund);
}
await check("/3/check-in",409,{});
await move(4,"2026-12-25","09:00",409);
await check("/report?month=2026-11",200);
await check("/report?month=2026-12",200);
await check("/report?month=2026-13",400);
await check("/report",400);
const booking = {trainerId: 4, memberName:"Test", sessionDate:"2026-12-23", startTime:"09:00"};
await check("",201,booking);
await check("",409,booking);
