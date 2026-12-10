/* ==========================================================================
   data.js — localStorage "database" for the School Management System.
   Every page loads this first, then js/app.js, then its own page script.
   All data is namespaced under one key so reset() can wipe it safely.
   ========================================================================== */
(function (global) {
  "use strict";

  var KEY = "sms.db.v1";
  var SESSION_KEY = "sms.session.v1";

  /* ---------- Seed data (used on first run and by reset()) ---------- */
  function seed() {
    return {
      settings: {
        schoolName: "Greenfield Public School",
        academicYear: "2025-2026",
        currency: "USD",
        theme: "light",
        passMark: 40,
        attendanceTarget: 85
      },
      user: {
        name: "Admin User",
        email: "admin@school.test",
        role: "Administrator"
      },
      teachers: [
        { id: 1, name: "Alice Morgan", email: "alice@school.test", phone: "555-0101", subject: "Mathematics", joined: "2021-06-14", status: "active" },
        { id: 2, name: "Brian Okafor", email: "brian@school.test", phone: "555-0102", subject: "Physics", joined: "2020-09-01", status: "active" },
        { id: 3, name: "Chloe Nguyen", email: "chloe@school.test", phone: "555-0103", subject: "English", joined: "2022-01-10", status: "active" },
        { id: 4, name: "David Silva", email: "david@school.test", phone: "555-0104", subject: "Computer Science", joined: "2019-04-22", status: "active" },
        { id: 5, name: "Eva Kowalski", email: "eva@school.test", phone: "555-0105", subject: "Biology", joined: "2023-08-30", status: "inactive" }
      ],
      classes: [
        { id: 1, name: "Grade 6 - A", room: "R101", teacherId: 1, capacity: 30, students: 0 },
        { id: 2, name: "Grade 7 - A", room: "R102", teacherId: 2, capacity: 28, students: 0 },
        { id: 3, name: "Grade 8 - A", room: "R103", teacherId: 3, capacity: 32, students: 0 },
        { id: 4, name: "Grade 9 - A", room: "R104", teacherId: 4, capacity: 26, students: 0 },
        { id: 5, name: "Grade 10 - A", room: "R105", teacherId: 5, capacity: 24, students: 0 }
      ],
      students: [
        { id: 1, name: "Aarav Sharma", email: "aarav@student.test", phone: "555-1001", classId: 1, guardian: "Ravi Sharma", gender: "male", dob: "2013-03-11", status: "active", fee: 1200, paid: 1200 },
        { id: 2, name: "Bella Rossi", email: "bella@student.test", phone: "555-1002", classId: 1, guardian: "Marco Rossi", gender: "female", dob: "2013-07-02", status: "active", fee: 1200, paid: 600 },
        { id: 3, name: "Carlos Mendez", email: "carlos@student.test", phone: "555-1003", classId: 2, guardian: "Ana Mendez", gender: "male", dob: "2012-01-25", status: "active", fee: 1300, paid: 0 },
        { id: 4, name: "Diana Prince", email: "diana@student.test", phone: "555-1004", classId: 2, guardian: "Helen Prince", gender: "female", dob: "2012-05-19", status: "active", fee: 1300, paid: 1300 },
        { id: 5, name: "Ethan Cole", email: "ethan@student.test", phone: "555-1005", classId: 3, guardian: "Mark Cole", gender: "male", dob: "2011-11-08", status: "active", fee: 1400, paid: 700 },
        { id: 6, name: "Fatima Khan", email: "fatima@student.test", phone: "555-1006", classId: 3, guardian: "Imran Khan", gender: "female", dob: "2011-09-30", status: "active", fee: 1400, paid: 1400 },
        { id: 7, name: "George Hall", email: "george@student.test", phone: "555-1007", classId: 4, guardian: "Peter Hall", gender: "male", dob: "2010-02-14", status: "active", fee: 1500, paid: 500 },
        { id: 8, name: "Hana Suzuki", email: "hana@student.test", phone: "555-1008", classId: 4, guardian: "Ken Suzuki", gender: "female", dob: "2010-06-06", status: "inactive", fee: 1500, paid: 1500 },
        { id: 9, name: "Ivan Petrov", email: "ivan@student.test", phone: "555-1009", classId: 5, guardian: "Nikolai Petrov", gender: "male", dob: "2009-12-01", status: "active", fee: 1600, paid: 800 },
        { id: 10, name: "Julia Novak", email: "julia@student.test", phone: "555-1010", classId: 5, guardian: "Petra Novak", gender: "female", dob: "2009-04-17", status: "active", fee: 1600, paid: 1600 }
      ],
      attendance: [],
      exams: [
        { id: 1, title: "Midterm Mathematics", classId: 1, subject: "Mathematics", date: "2025-10-12", maxMarks: 100 },
        { id: 2, title: "Unit Test Physics", classId: 2, subject: "Physics", date: "2025-10-18", maxMarks: 50 },
        { id: 3, title: "Term English", classId: 3, subject: "English", date: "2025-11-02", maxMarks: 100 },
        { id: 4, title: "Practical Computer Science", classId: 4, subject: "Computer Science", date: "2025-11-09", maxMarks: 50 }
      ],
      results: [],
      timetable: [
        { id: 1, classId: 1, day: "Monday", period: 1, subject: "Mathematics", teacherId: 1 },
        { id: 2, classId: 1, day: "Monday", period: 2, subject: "English", teacherId: 3 },
        { id: 3, classId: 2, day: "Tuesday", period: 1, subject: "Physics", teacherId: 2 },
        { id: 4, classId: 3, day: "Wednesday", period: 1, subject: "English", teacherId: 3 },
        { id: 5, classId: 4, day: "Thursday", period: 2, subject: "Computer Science", teacherId: 4 },
        { id: 6, classId: 5, day: "Friday", period: 3, subject: "Biology", teacherId: 5 }
      ],
      fees: [
        { id: 1, studentId: 1, amount: 1200, paid: 1200, method: "card", date: "2025-09-05", status: "paid" },
        { id: 2, studentId: 2, amount: 1200, paid: 600, method: "cash", date: "2025-09-12", status: "partial" },
        { id: 3, studentId: 3, amount: 1300, paid: 0, method: "bank", date: "2025-09-20", status: "pending" },
        { id: 4, studentId: 5, amount: 1400, paid: 700, method: "card", date: "2025-10-01", status: "partial" },
        { id: 5, studentId: 7, amount: 1500, paid: 500, method: "cash", date: "2025-10-04", status: "partial" }
      ],
      announcements: [
        { id: 1, title: "Parent-Teacher Meeting", body: "The parent-teacher meeting for all grades is scheduled for 25 November at 10:00 AM in the main hall.", audience: "all", date: "2025-11-18", pinned: true },
        { id: 2, title: "Science Fair Registration", body: "Students interested in the annual science fair should register with their class teacher before 30 November.", audience: "students", date: "2025-11-15", pinned: false },
        { id: 3, title: "Staff Training Day", body: "All teaching staff are required to attend the digital classroom training on 2 December.", audience: "teachers", date: "2025-11-12", pinned: false }
      ]
    };
  }

  /* ---------- Low level storage ---------- */
  var db = null;

  function load() {
    try {
      var raw = global.localStorage.getItem(KEY);
      if (raw) {
        db = JSON.parse(raw);
        // Guard against older/partial payloads.
        var base = seed();
        for (var k in base) {
          if (!Object.prototype.hasOwnProperty.call(db, k)) db[k] = base[k];
        }
        return db;
      }
    } catch (e) {
      console.warn("data.js: could not read storage, using seed data.", e);
    }
    db = seed();
    save();
    return db;
  }

  function save() {
    try {
      global.localStorage.setItem(KEY, JSON.stringify(db));
    } catch (e) {
      console.warn("data.js: could not write storage.", e);
    }
  }

  /* ---------- Generic collection helpers ---------- */
  function all(collection) {
    if (!db) load();
    return db[collection] || [];
  }

  function add(collection, item) {
    if (!db) load();
    var list = db[collection] || (db[collection] = []);
    item.id = nextId(list);
    list.push(item);
    save();
    return item;
  }

  function update(collection, id, patch) {
    if (!db) load();
    var list = db[collection] || [];
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(id)) {
        for (var k in patch) {
          if (Object.prototype.hasOwnProperty.call(patch, k)) list[i][k] = patch[k];
        }
        save();
        return list[i];
      }
    }
    return null;
  }

  function remove(collection, id) {
    if (!db) load();
    var list = db[collection] || [];
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(id)) {
        list.splice(i, 1);
        save();
        return true;
      }
    }
    return false;
  }

  function nextId(list) {
    var max = 0;
    for (var i = 0; i < list.length; i++) {
      var n = Number(list[i].id) || 0;
      if (n > max) max = n;
    }
    return max + 1;
  }

  /* ---------- Attendance ---------- */
  // attendance rows: { id, studentId, classId, date, status }
  function saveAttendance(rows) {
    if (!db) load();
    db.attendance = rows;
    save();
  }

  function attendanceFor(date, classId) {
    return all("attendance").filter(function (r) {
      if (date && r.date !== date) return false;
      if (classId && String(r.classId) !== String(classId)) return false;
      return true;
    });
  }

  /* ---------- Results ---------- */
  // results rows: { id, examId, studentId, marks }
  function saveResult(examId, studentId, marks) {
    if (!db) load();
    var list = db.results || (db.results = []);
    var found = null;
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].examId) === String(examId) && String(list[i].studentId) === String(studentId)) {
        found = list[i];
        break;
      }
    }
    if (found) {
      found.marks = Number(marks) || 0;
    } else {
      list.push({ id: nextId(list), examId: Number(examId), studentId: Number(studentId), marks: Number(marks) || 0 });
    }
    save();
    return true;
  }

  /* ---------- Settings & user ---------- */
  function saveSettings(patch) {
    if (!db) load();
    for (var k in patch) {
      if (Object.prototype.hasOwnProperty.call(patch, k)) db.settings[k] = patch[k];
    }
    save();
    return db.settings;
  }

  function saveUser(patch) {
    if (!db) load();
    for (var k in patch) {
      if (Object.prototype.hasOwnProperty.call(patch, k)) db.user[k] = patch[k];
    }
    save();
    return db.user;
  }

  /* ---------- Lookups ---------- */
  function className(id) {
    var c = all("classes").filter(function (x) { return String(x.id) === String(id); })[0];
    return c ? c.name : "—";
  }

  function teacherName(id) {
    var t = all("teachers").filter(function (x) { return String(x.id) === String(id); })[0];
    return t ? t.name : "—";
  }

  function studentName(id) {
    var s = all("students").filter(function (x) { return String(x.id) === String(id); })[0];
    return s ? s.name : "—";
  }

  function subjectName(id) {
    var c = all("classes").filter(function (x) { return String(x.id) === String(id); })[0];
    return c ? c.subject || "—" : "—";
  }

  function gradeFor(percent) {
    if (percent >= 90) return "A+";
    if (percent >= 80) return "A";
    if (percent >= 70) return "B";
    if (percent >= 60) return "C";
    if (percent >= 50) return "D";
    if (percent >= 40) return "E";
    return "F";
  }

  function attendanceRate(studentId) {
    var rows = all("attendance").filter(function (r) { return String(r.studentId) === String(studentId); });
    if (!rows.length) return null;
    var present = rows.filter(function (r) { return r.status === "present" || r.status === "late"; }).length;
    return Math.round((present / rows.length) * 100);
  }

  /* ---------- Reset & session ---------- */
  function reset() {
    db = seed();
    save();
    return db;
  }

  function isSignedIn() {
    try {
      return global.localStorage.getItem(SESSION_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function signIn(email, name) {
    try {
      global.localStorage.setItem(SESSION_KEY, "1");
      if (email) saveUser({ email: email, name: name || db.user.name });
    } catch (e) { /* ignore */ }
    return true;
  }

  function signOut() {
    try {
      global.localStorage.removeItem(SESSION_KEY);
    } catch (e) { /* ignore */ }
  }

  /* ---------- Theme ---------- */
  function toggle() {
    var next = settings().theme === "dark" ? "light" : "dark";
    saveSettings({ theme: next });
    return next;
  }

  function settings() {
    if (!db) load();
    return db.settings;
  }

  function user() {
    if (!db) load();
    return db.user;
  }

  /* ---------- Public API ---------- */
  var API = {
    seed: seed,
    load: load,
    save: save,
    all: all,
    add: add,
    update: update,
    remove: remove,
    nextId: nextId,
    saveAttendance: saveAttendance,
    attendanceFor: attendanceFor,
    saveResult: saveResult,
    saveSettings: saveSettings,
    saveUser: saveUser,
    className: className,
    teacherName: teacherName,
    studentName: studentName,
    subjectName: subjectName,
    gradeFor: gradeFor,
    attendanceRate: attendanceRate,
    reset: reset,
    isSignedIn: isSignedIn,
    signIn: signIn,
    signOut: signOut,
    toggle: toggle,
    settings: settings,
    user: user
  };

  global.DB = API;
})(window);
</｜DSML｜ parameter>