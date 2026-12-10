/* ============================================================
   Data layer — mock datasets + localStorage persistence
   Exposes window.SMSData with CRUD helpers used by every page.
   Swap the seed() function for real API calls later.
   ============================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'sms:data:v1';
  var SESSION_KEY = 'sms:session:v1';

  /* ---------- Seed (mock data) ---------- */
  function seed() {
    var teachers = [
      { id: 'T-001', name: 'Aisha Rahman',   subject: 'Mathematics', email: 'aisha.rahman@school.edu',   phone: '+1 202 555 0101', status: 'Active',   joined: '2019-08-12' },
      { id: 'T-002', name: 'Daniel Okafor',  subject: 'Physics',     email: 'daniel.okafor@school.edu',  phone: '+1 202 555 0102', status: 'Active',   joined: '2020-01-06' },
      { id: 'T-003', name: 'Mei Lin Chen',   subject: 'English',     email: 'meilin.chen@school.edu',    phone: '+1 202 555 0103', status: 'Active',   joined: '2018-09-03' },
      { id: 'T-004', name: 'Carlos Mendes',  subject: 'History',     email: 'carlos.mendes@school.edu',  phone: '+1 202 555 0104', status: 'On leave', joined: '2021-03-15' },
      { id: 'T-005', name: 'Priya Nair',     subject: 'Biology',     email: 'priya.nair@school.edu',     phone: '+1 202 555 0105', status: 'Active',   joined: '2017-11-20' },
      { id: 'T-006', name: 'Jonas Weber',    subject: 'Computer Science', email: 'jonas.weber@school.edu', phone: '+1 202 555 0106', status: 'Active', joined: '2022-08-01' }
    ];

    var classes = [
      { id: 'C-01', name: 'Grade 6 - A', room: 'R-101', capacity: 32, teacherId: 'T-001', schedule: 'Mon/Wed/Fri 08:00' },
      { id: 'C-02', name: 'Grade 6 - B', room: 'R-102', capacity: 30, teacherId: 'T-003', schedule: 'Tue/Thu 08:00' },
      { id: 'C-03', name: 'Grade 7 - A', room: 'R-201', capacity: 34, teacherId: 'T-002', schedule: 'Mon/Wed 09:30' },
      { id: 'C-04', name: 'Grade 7 - B', room: 'R-202', capacity: 28, teacherId: 'T-005', schedule: 'Tue/Thu 09:30' },
      { id: 'C-05', name: 'Grade 8 - A', room: 'R-301', capacity: 30, teacherId: 'T-006', schedule: 'Mon/Fri 11:00' },
      { id: 'C-06', name: 'Grade 8 - B', room: 'R-302', capacity: 26, teacherId: 'T-004', schedule: 'Wed/Fri 11:00' }
    ];

    var subjects = [
      { id: 'S-01', name: 'Mathematics',      classId: 'C-01', teacherId: 'T-001', credits: 4 },
      { id: 'S-02', name: 'English',          classId: 'C-01', teacherId: 'T-003', credits: 4 },
      { id: 'S-03', name: 'Physics',          classId: 'C-03', teacherId: 'T-002', credits: 3 },
      { id: 'S-04', name: 'Biology',          classId: 'C-04', teacherId: 'T-005', credits: 3 },
      { id: 'S-05', name: 'Computer Science', classId: 'C-05', teacherId: 'T-006', credits: 4 },
      { id: 'S-06', name: 'History',          classId: 'C-06', teacherId: 'T-004', credits: 2 }
    ];

    var firstNames = ['Liam','Olivia','Noah','Emma','Ava','Ethan','Sophia','Mason','Isabella','Lucas','Mia','Amir','Zara','Hana','Kofi','Nina','Diego','Sara','Yusuf','Lena','Ravi','Chloe','Adam','Fatima'];
    var lastNames  = ['Smith','Johnson','Patel','Garcia','Kim','Nguyen','Brown','Ali','Martinez','Silva','Okafor','Haddad','Rossi','Novak','Ibrahim','Chen'];
    var statuses   = ['Active','Active','Active','Inactive','Suspended'];
    var students = [];
    for (var i = 0; i < 24; i++) {
      var cls = classes[i % classes.length];
      students.push({
        id: 'STU-' + String(1001 + i),
        name: firstNames[i % firstNames.length] + ' ' + lastNames[i % lastNames.length],
        email: 'student' + (1001 + i) + '@school.edu',
        classId: cls.id,
        guardian: lastNames[(i + 3) % lastNames.length] + ' Family',
        phone: '+1 202 555 ' + String(2000 + i),
        status: statuses[i % statuses.length],
        enrolled: '2023-09-0' + ((i % 9) + 1)
      });
    }

    var exams = [
      { id: 'E-01', name: 'Midterm — Mathematics', subjectId: 'S-01', classId: 'C-01', date: '2024-11-12', maxMarks: 100 },
      { id: 'E-02', name: 'Midterm — English',     subjectId: 'S-02', classId: 'C-01', date: '2024-11-14', maxMarks: 100 },
      { id: 'E-03', name: 'Unit Test — Physics',   subjectId: 'S-03', classId: 'C-03', date: '2024-11-18', maxMarks: 50  },
      { id: 'E-04', name: 'Final — Biology',       subjectId: 'S-04', classId: 'C-04', date: '2024-12-02', maxMarks: 100 },
      { id: 'E-05', name: 'Project — Computer Science', subjectId: 'S-05', classId: 'C-05', date: '2024-12-06', maxMarks: 50 }
    ];

    var results = [
      { id: 'R-01', examId: 'E-01', studentId: 'STU-1001', marks: 82 },
      { id: 'R-02', examId: 'E-01', studentId: 'STU-1007', marks: 74 },
      { id: 'R-03', examId: 'E-02', studentId: 'STU-1001', marks: 91 },
      { id: 'R-04', examId: 'E-03', studentId: 'STU-1003', marks: 38 }
    ];

    var fees = students.slice(0, 18).map(function (s, idx) {
      var amount = 1200;
      var paid = [1200, 900, 0, 600, 1200][idx % 5];
      var due = '2024-12-' + String((idx % 20) + 1).padStart(2, '0');
      var status = paid >= amount ? 'Paid' : (paid > 0 ? 'Partial' : 'Overdue');
      return { id: 'F-' + String(2001 + idx), studentId: s.id, amount: amount, paid: paid, dueDate: due, status: status };
    });

    var announcements = [
      { id: 'A-01', title: 'Parent–Teacher meeting', body: 'The termly parent–teacher meeting takes place on 22 November in the main hall.', date: '2024-11-22', audience: 'Parents', pinned: true },
      { id: 'A-02', title: 'Sports day', body: 'Annual sports day on 5 December. Students should bring sports kit and water bottles.', date: '2024-12-05', audience: 'All', pinned: false },
      { id: 'A-03', title: 'Winter break', body: 'School closes for winter break from 20 December and reopens on 6 January.', date: '2024-12-20', audience: 'All', pinned: false },
      { id: 'A-04', title: 'Science fair entries', body: 'Submit science fair project proposals to the science department by 28 November.', date: '2024-11-28', audience: 'Students', pinned: false }
    ];

    var attendance = [];
    var today = new Date();
    for (var d = 0; d < 5; d++) {
      var day = new Date(today.getTime() - d * 86400000);
      var iso = day.toISOString().slice(0, 10);
      students.forEach(function (s, k) {
        var r = (k + d) % 10;
        attendance.push({
          id: 'AT-' + iso + '-' + s.id,
          date: iso,
          classId: s.classId,
          studentId: s.id,
          status: r === 0 ? 'absent' : (r === 3 ? 'late' : 'present')
        });
      });
    }

    var timetable = [
      { id: 'TT-01', day: 'Monday',    period: 1, classId: 'C-01', subjectId: 'S-01' },
      { id: 'TT-02', day: 'Monday',    period: 2, classId: 'C-01', subjectId: 'S-02' },
      { id: 'TT-03', day: 'Tuesday',   period: 1, classId: 'C-03', subjectId: 'S-03' },
      { id: 'TT-04', day: 'Wednesday', period: 1, classId: 'C-04', subjectId: 'S-04' },
      { id: 'TT-05', day: 'Thursday',  period: 3, classId: 'C-05', subjectId: 'S-05' },
      { id: 'TT-06', day: 'Friday',    period: 2, classId: 'C-06', subjectId: 'S-06' }
    ];

    return {
      students: students,
      teachers: teachers,
      classes: classes,
      subjects: subjects,
      exams: exams,
      results: results,
      fees: fees,
      announcements: announcements,
      attendance: attendance,
      timetable: timetable,
      settings: {
        schoolName: 'Northbridge Academy',
        academicYear: '2024 / 2025',
        term: 'Term 1',
        theme: 'light',
        notifyEmail: true,
        notifySms: false,
        notifyWeekly: true
      },
      user: {
        name: 'Alex Morgan',
        role: 'Administrator',
        email: 'admin@school.edu',
        phone: '+1 202 555 0199',
        department: 'Administration'
      }
    };
  }

  /* ---------- Load / save ---------- */
  var state = null;

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) { state = JSON.parse(raw); }
    } catch (e) { state = null; }
    if (!state || typeof state !== 'object') {
      state = seed();
      save();
    }
    return state;
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (e) { /* storage full or disabled — ignore */ }
  }

  /* ---------- Generic CRUD ---------- */
  function all(collection) { return (state[collection] || []).slice(); }

  function get(collection, id) {
    return (state[collection] || []).filter(function (r) { return r.id === id; })[0] || null;
  }

  function add(collection, record) {
    if (!record.id) { record.id = nextId(collection); }
    state[collection].unshift(record);
    save();
    return record;
  }

  function update(collection, id, patch) {
    var list = state[collection] || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        Object.keys(patch).forEach(function (k) { list[i][k] = patch[k]; });
        save();
        return list[i];
      }
    }
    return null;
  }

  function remove(collection, id) {
    var list = state[collection] || [];
    var before = list.length;
    state[collection] = list.filter(function (r) { return r.id !== id; });
    save();
    return state[collection].length < before;
  }

  function nextId(collection) {
    var prefix = { students: 'STU-', teachers: 'T-', classes: 'C-', subjects: 'S-', exams: 'E-', results: 'R-', fees: 'F-', announcements: 'A-', attendance: 'AT-', timetable: 'TT-' }[collection] || 'ID-';
    var max = 1000;
    (state[collection] || []).forEach(function (r) {
      var n = parseInt(String(r.id).replace(/\D/g, ''), 10);
      if (!isNaN(n) && n > max) { max = n; }
    });
    return prefix + (max + 1);
  }

  /* ---------- Specialised writers ---------- */
  function saveAttendance(date, classId, entries) {
    state.attendance = (state.attendance || []).filter(function (a) {
      return !(a.date === date && a.classId === classId);
    });
    entries.forEach(function (e) {
      state.attendance.push({
        id: 'AT-' + date + '-' + e.studentId,
        date: date, classId: classId, studentId: e.studentId, status: e.status
      });
    });
    save();
  }

  function attendanceFor(date, classId) {
    return (state.attendance || []).filter(function (a) {
      return a.date === date && (!classId || a.classId === classId);
    });
  }

  function saveResult(examId, studentId, marks) {
    var existing = (state.results || []).filter(function (r) {
      return r.examId === examId && r.studentId === studentId;
    })[0];
    if (existing) {
      existing.marks = marks;
    } else {
      state.results.push({ id: nextId('results'), examId: examId, studentId: studentId, marks: marks });
    }
    save();
  }

  function saveSettings(patch) {
    Object.keys(patch).forEach(function (k) { state.settings[k] = patch[k]; });
    save();
  }

  function saveUser(patch) {
    Object.keys(patch).forEach(function (k) { state.user[k] = patch[k]; });
    save();
  }

  /* ---------- Lookups ---------- */
  function className(id) { var c = get('classes', id); return c ? c.name : '—'; }
  function teacherName(id) { var t = get('teachers', id); return t ? t.name : '—'; }
  function studentName(id) { var s = get('students', id); return s ? s.name : '—'; }
  function subjectName(id) { var s = get('subjects', id); return s ? s.name : '—'; }

  function gradeFor(pct) {
    if (pct >= 90) return 'A+';
    if (pct >= 80) return 'A';
    if (pct >= 70) return 'B';
    if (pct >= 60) return 'C';
    if (pct >= 50) return 'D';
    return 'F';
  }

  function attendanceRate() {
    var list = state.attendance || [];
    if (!list.length) { return 0; }
    var present = list.filter(function (a) { return a.status === 'present'; }).length;
    var late = list.filter(function (a) { return a.status === 'late'; }).length;
    return Math.round(((present + late * 0.5) / list.length) * 100);
  }

  /* ---------- Reset ---------- */
  function reset() {
    state = seed();
    save();
    return state;
  }

  /* ---------- Session ---------- */
  function isSignedIn() {
    try { return !!localStorage.getItem(SESSION_KEY); }
    catch (e) { return false; }
  }
  function signIn(email, remember) {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify({ email: email, at: Date.now(), remember: !!remember })); }
    catch (e) {}
  }
  function signOut() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  /* ---------- Theme ---------- */
  function toggle(theme) {
    state.settings.theme = theme;
    save();
    return theme;
  }

  /* ---------- Public API ---------- */
  load();

  window.SMSData = {
    all: all,
    get: get,
    add: add,
    update: update,
    remove: remove,
    settings: function () { return state.settings; },
    user: function () { return state.user; },
    saveSettings: saveSettings,
    saveUser: saveUser,
    saveAttendance: saveAttendance,
    attendanceFor: attendanceFor,
    saveResult: saveResult,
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
    toggle: toggle
  };
})();