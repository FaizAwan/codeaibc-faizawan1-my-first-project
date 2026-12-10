/* ==========================================================================
   Data layer — mock datasets + localStorage persistence
   Exposes window.SMSData with CRUD helpers used by every page.
   Replace the mock arrays with real API calls later; keep the same shape.
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "sms.data.v1";
  var SESSION_KEY = "sms.session.v1";
  var THEME_KEY = "sms.theme.v1";

  /* ------------------------------------------------------------------ */
  /* Seed data                                                          */
  /* ------------------------------------------------------------------ */
  function seed() {
    var classes = [
      { id: "C-01", name: "Grade 9 — A", teacherId: "T-01", room: "R-101", capacity: 32, schedule: "Mon–Fri · 08:00–13:00" },
      { id: "C-02", name: "Grade 9 — B", teacherId: "T-02", room: "R-102", capacity: 32, schedule: "Mon–Fri · 08:00–13:00" },
      { id: "C-03", name: "Grade 10 — A", teacherId: "T-03", room: "R-201", capacity: 30, schedule: "Mon–Fri · 09:00–14:00" },
      { id: "C-04", name: "Grade 10 — B", teacherId: "T-04", room: "R-202", capacity: 30, schedule: "Mon–Fri · 09:00–14:00" },
      { id: "C-05", name: "Grade 11 — Science", teacherId: "T-05", room: "Lab-1", capacity: 28, schedule: "Mon–Fri · 10:00–15:00" },
      { id: "C-06", name: "Grade 12 — Commerce", teacherId: "T-06", room: "R-301", capacity: 28, schedule: "Mon–Fri · 10:00–15:00" }
    ];

    var subjects = [
      { id: "S-01", name: "Mathematics", code: "MTH", classId: "C-01", teacherId: "T-01", periods: 6 },
      { id: "S-02", name: "English Language", code: "ENG", classId: "C-01", teacherId: "T-02", periods: 5 },
      { id: "S-03", name: "Physics", code: "PHY", classId: "C-05", teacherId: "T-05", periods: 4 },
      { id: "S-04", name: "Chemistry", code: "CHM", classId: "C-05", teacherId: "T-03", periods: 4 },
      { id: "S-05", name: "Biology", code: "BIO", classId: "C-03", teacherId: "T-04", periods: 4 },
      { id: "S-06", name: "History", code: "HIS", classId: "C-06", teacherId: "T-06", periods: 3 },
      { id: "S-07", name: "Computer Science", code: "CSC", classId: "C-05", teacherId: "T-05", periods: 5 },
      { id: "S-08", name: "Economics", code: "ECO", classId: "C-06", teacherId: "T-06", periods: 4 }
    ];

    var teachers = [
      { id: "T-01", name: "Ayesha Khan", subject: "Mathematics", email: "ayesha.khan@school.edu", phone: "+92 300 111 2233", status: "Active", joined: "2019-08-12" },
      { id: "T-02", name: "Daniel Okafor", subject: "English Language", email: "daniel.okafor@school.edu", phone: "+92 301 222 3344", status: "Active", joined: "2020-01-20" },
      { id: "T-03", name: "Priya Raman", subject: "Chemistry", email: "priya.raman@school.edu", phone: "+92 302 333 4455", status: "Active", joined: "2018-09-03" },
      { id: "T-04", name: "Marco Bianchi", subject: "Biology", email: "marco.bianchi@school.edu", phone: "+92 303 444 5566", status: "On leave", joined: "2021-03-15" },
      { id: "T-05", name: "Sara Ahmed", subject: "Computer Science", email: "sara.ahmed@school.edu", phone: "+92 304 555 6677", status: "Active", joined: "2017-07-01" },
      { id: "T-06", name: "James Whitfield", subject: "Economics", email: "james.whitfield@school.edu", phone: "+92 305 666 7788", status: "Inactive", joined: "2016-11-11" }
    ];

    var firstNames = ["Ali", "Hina", "Omar", "Zara", "Bilal", "Noor", "Hassan", "Fatima", "Usman", "Aisha", "Rehan", "Maryam", "Tariq", "Sana", "Imran", "Layla", "Kashif", "Amna", "Faisal", "Rida", "Junaid", "Iqra", "Salman", "Nadia", "Adnan", "Sadia", "Waqar", "Rabia", "Naveed", "Huma"];
    var lastNames = ["Raza", "Malik", "Sheikh", "Iqbal", "Chaudhry", "Baig", "Qureshi", "Ansari", "Farooq", "Siddiqui"];
    var statuses = ["Active", "Active", "Active", "Active", "Inactive", "Graduated"];
    var classIds = classes.map(function (c) { return c.id; });

    var students = [];
    for (var i = 0; i < 48; i++) {
      var fn = firstNames[i % firstNames.length];
      var ln = lastNames[i % lastNames.length];
      students.push({
        id: "STU-" + String(1001 + i),
        name: fn + " " + ln,
        classId: classIds[i % classIds.length],
        guardian: lastNames[(i + 3) % lastNames.length] + " family",
        email: fn.toLowerCase() + "." + ln.toLowerCase() + "@student.edu",
        phone: "+92 3" + (10 + (i % 80)) + " " + (1000000 + i * 137),
        status: statuses[i % statuses.length],
        enrolled: "202" + (2 + (i % 3)) + "-0" + (1 + (i % 9)) + "-1" + (i % 9)
      });
    }

    var attendance = {};
    var today = new Date();
    for (var d = 0; d < 14; d++) {
      var day = new Date(today.getTime() - d * 86400000);
      var key = day.toISOString().slice(0, 10);
      attendance[key] = {};
      students.forEach(function (s, idx) {
        var r = (idx + d) % 10;
        attendance[key][s.id] = r === 0 ? "absent" : r === 1 ? "late" : "present";
      });
    }

    var exams = [
      { id: "E-01", name: "Mid-Term Mathematics", subjectId: "S-01", classId: "C-01", date: "2025-03-10", total: 100 },
      { id: "E-02", name: "Mid-Term English", subjectId: "S-02", classId: "C-01", date: "2025-03-12", total: 100 },
      { id: "E-03", name: "Physics Unit Test", subjectId: "S-03", classId: "C-05", date: "2025-03-15", total: 50 },
      { id: "E-04", name: "Chemistry Practical", subjectId: "S-04", classId: "C-05", date: "2025-03-18", total: 50 }
    ];

    var results = {};
    exams.forEach(function (ex) {
      results[ex.id] = {};
      students.filter(function (s) { return s.classId === ex.classId; }).forEach(function (s, idx) {
        results[ex.id][s.id] = Math.min(ex.total, 45 + ((idx * 7) % (ex.total - 40)));
      });
    });

    var fees = students.slice(0, 32).map(function (s, idx) {
      var amount = 25000 + (idx % 4) * 5000;
      var paid = idx % 5 === 0 ? 0 : idx % 3 === 0 ? Math.round(amount / 2) : amount;
      var status = paid === 0 ? "Overdue" : paid < amount ? "Partial" : "Paid";
      return {
        id: "F-" + String(2001 + idx),
        studentId: s.id,
        term: "Term 2 · 2025",
        amount: amount,
        paid: paid,
        dueDate: "2025-03-31",
        status: status
      };
    });

    var announcements = [
      { id: "A-01", title: "Parent–Teacher Meeting", body: "The termly parent–teacher meeting will be held in the main hall. Please confirm attendance with your class teacher.", date: "2025-03-22", audience: "All", pinned: true },
      { id: "A-02", title: "Science Fair Registration", body: "Registration for the annual science fair is now open for Grades 9–12. Submit project proposals to the science department.", date: "2025-03-28", audience: "Students", pinned: false },
      { id: "A-03", title: "Staff Development Day", body: "All teaching staff are required to attend the curriculum planning workshop. Classes will end at 12:00.", date: "2025-04-04", audience: "Teachers", pinned: false },
      { id: "A-04", title: "Term 2 Fee Deadline", body: "Term 2 fees are due by 31 March. Payments can be made at the accounts office or via bank transfer.", date: "2025-03-31", audience: "Parents", pinned: true }
    ];

    var user = {
      name: "Ayesha Khan",
      role: "Administrator",
      email: "admin@school.edu",
      phone: "+92 300 111 2233",
      department: "Administration",
      joined: "2019-08-12"
    };

    var settings = {
      schoolName: "Northfield International School",
      address: "12 Campus Road, Lahore",
      email: "office@northfield.edu",
      phone: "+92 42 111 222 333",
      academicYear: "2024–2025",
      term: "Term 2",
      theme: "light",
      notifyEmail: true,
      notifySms: false,
      notifyAttendance: true
    };

    return {
      students: students,
      teachers: teachers,
      classes: classes,
      subjects: subjects,
      attendance: attendance,
      exams: exams,
      results: results,
      fees: fees,
      announcements: announcements,
      user: user,
      settings: settings
    };
  }

  /* ------------------------------------------------------------------ */
  /* Persistence                                                        */
  /* ------------------------------------------------------------------ */
  var state = load();

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore corrupt storage */ }
    var fresh = seed();
    save(fresh);
    return fresh;
  }

  function save(next) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next || state)); }
    catch (e) { /* storage full or blocked — keep in memory */ }
  }

  /* ------------------------------------------------------------------ */
  /* Public API                                                         */
  /* ------------------------------------------------------------------ */
  var api = {
    /* Read */
    all: function (collection) { return (state[collection] || []).slice(); },
    get: function (collection, id) {
      return (state[collection] || []).filter(function (r) { return r.id === id; })[0] || null;
    },
    settings: function () { return state.settings; },
    user: function () { return state.user; },
    attendanceFor: function (date, classId) {
      var day = state.attendance[date] || {};
      var list = state.students.filter(function (s) { return !classId || s.classId === classId; });
      return list.map(function (s) {
        return { student: s, status: day[s.id] || "present" };
      });
    },

    /* Write */
    add: function (collection, record) {
      if (!state[collection]) state[collection] = [];
      state[collection].unshift(record);
      save();
      return record;
    },
    update: function (collection, id, patch) {
      var list = state[collection] || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          list[i] = Object.assign({}, list[i], patch);
          save();
          return list[i];
        }
      }
      return null;
    },
    remove: function (collection, id) {
      var list = state[collection] || [];
      state[collection] = list.filter(function (r) { return r.id !== id; });
      save();
      return true;
    },
    saveAttendance: function (date, classId, entries) {
      if (!state.attendance[date]) state.attendance[date] = {};
      entries.forEach(function (e) { state.attendance[date][e.studentId] = e.status; });
      save();
    },
    saveSettings: function (patch) {
      state.settings = Object.assign({}, state.settings, patch);
      save();
      return state.settings;
    },
    saveUser: function (patch) {
      state.user = Object.assign({}, state.user, patch);
      save();
      return state.user;
    },
    saveResult: function (examId, studentId, marks) {
      if (!state.results[examId]) state.results[examId] = {};
      state.results[examId][studentId] = Number(marks) || 0;
      save();
    },

    /* Helpers */
    nextId: function (prefix, collection) {
      var list = state[collection] || [];
      var max = 0;
      list.forEach(function (r) {
        var n = parseInt(String(r.id).replace(/\D/g, ""), 10);
        if (!isNaN(n) && n > max) max = n;
      });
      return prefix + "-" + String(max + 1).padStart(3, "0");
    },
    className: function (id) {
      var c = api.get("classes", id);
      return c ? c.name : "—";
    },
    teacherName: function (id) {
      var t = api.get("teachers", id);
      return t ? t.name : "Unassigned";
    },
    studentName: function (id) {
      var s = api.get("students", id);
      return s ? s.name : "Unknown";
    },
    subjectName: function (id) {
      var s = api.get("subjects", id);
      return s ? s.name : "—";
    },
    gradeFor: function (pct) {
      if (pct >= 90) return "A+";
      if (pct >= 80) return "A";
      if (pct >= 70) return "B";
      if (pct >= 60) return "C";
      if (pct >= 50) return "D";
      return "F";
    },
    attendanceRate: function (date) {
      var day = state.attendance[date] || {};
      var ids = Object.keys(day);
      if (!ids.length) return 0;
      var present = ids.filter(function (id) { return day[id] === "present" || day[id] === "late"; }).length;
      return Math.round((present / ids.length) * 100);
    },
    reset: function () {
      state = seed();
      save();
      return state;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Session (demo auth)                                                */
  /* ------------------------------------------------------------------ */
  api.session = {
    get: function () {
      try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }
      catch (e) { return null; }
    },
    set: function (user, remember) {
      var payload = JSON.stringify({ email: user.email, name: user.name, at: Date.now() });
      if (remember) localStorage.setItem(SESSION_KEY, payload);
      else sessionStorage.setItem(SESSION_KEY, payload);
    },
    clear: function () {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    },
    isSignedIn: function () {
      try {
        return !!(localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY));
      } catch (e) { return false; }
    }
  };

  /* ------------------------------------------------------------------ */
  /* Theme                                                              */
  /* ------------------------------------------------------------------ */
  api.theme = {
    get: function () {
      try { return localStorage.getItem(THEME_KEY) || (state.settings && state.settings.theme) || "light"; }
      catch (e) { return "light"; }
    },
    set: function (value) {
      try { localStorage.setItem(THEME_KEY, value); } catch (e) { /* ignore */ }
      document.documentElement.setAttribute("data-theme", value);
      if (state.settings) { state.settings.theme = value; save(); }
    },
    toggle: function () {
      var next = api.theme.get() === "dark" ? "light" : "dark";
      api.theme.set(next);
      return next;
    }
  };

  window.SMSData = api;
})();