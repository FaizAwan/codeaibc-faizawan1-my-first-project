/* ==========================================================================
   students.js — Student list, search, add / edit / delete (students.html)
   ========================================================================== */
(function () {
  'use strict';

  let state = { page: 1, perPage: 8, query: '', classId: '' };
  let editingId = null;

  function filtered() {
    const q = state.query.trim().toLowerCase();
    return DB.all('students').filter(function (s) {
      const matchQ = !q ||
        String(s.name).toLowerCase().includes(q) ||
        String(s.email).toLowerCase().includes(q) ||
        String(s.roll).toLowerCase().includes(q);
      const matchC = !state.classId || String(s.classId) === String(state.classId);
      return matchQ && matchC;
    });
  }

  function renderClassFilter() {
    const select = document.getElementById('filter-class');
    if (!select) return;
    const current = select.value;
    select.innerHTML = '<option value="">All classes</option>' +
      DB.all('classes').map(function (c) {
        return '<option value="' + c.id + '">' + escapeHtml(c.name + ' - ' + c.section) + '</option>';
      }).join('');
    select.value = current;
  }

  function renderClassOptions(selected) {
    const select = document.getElementById('student-class');
    if (!select) return;
    select.innerHTML = '<option value="">Select class</option>' +
      DB.all('classes').map(function (c) {
        return '<option value="' + c.id + '"' + (String(c.id) === String(selected) ? ' selected' : '') + '>' +
          escapeHtml(c.name + ' - ' + c.section) + '</option>';
      }).join('');
  }

  function render() {
    const tbody = document.getElementById('students-body');
    if (!tbody) return;
    const rows = filtered();
    const start = (state.page - 1) * state.perPage;
    const pageRows = rows.slice(start, start + state.perPage);

    if (!pageRows.length) {
      tbody.innerHTML = emptyRow(6, 'No students found.');
    } else {
      tbody.innerHTML = pageRows.map(function (s) {
        return '<tr>' +
          '<td><div class="cell-user"><span class="avatar">' + escapeHtml(initials(s.name)) + '</span>' +
            '<div><strong>' + escapeHtml(s.name) + '</strong><br><span class="muted">' + escapeHtml(s.email) + '</span></div></div></td>' +
          '<td>' + escapeHtml(s.roll || '—') + '</td>' +
          '<td>' + escapeHtml(DB.className(s.classId)) + '</td>' +
          '<td>' + escapeHtml(s.phone || '—') + '</td>' +
          '<td><span class="badge badge--' + (s.status === 'active' ? 'success' : 'muted') + '">' + escapeHtml(s.status) + '</span></td>' +
          '<td class="cell-actions">' +
            '<button class="btn btn--ghost btn--sm" data-edit="' + s.id + '">Edit</button>' +
            '<button class="btn btn--danger btn--sm" data-delete="' + s.id + '">Delete</button>' +
          '</td>' +
        '</tr>';
      }).join('');
    }

    renderPagination(document.getElementById('students-pagination'), rows.length, state.page, state.perPage, function (p) {
      state.page = p;
      render();
    });
  }

  function openForm(student) {
    editingId = student ? student.id : null;
    const title = document.getElementById('student-modal-title');
    if (title) title.textContent = student ? 'Edit student' : 'Add student';
    const form = document.getElementById('student-form');
    if (!form) return;
    form.reset();
    renderClassOptions(student ? student.classId : '');
    if (student) {
      form.name.value = student.name || '';
      form.email.value = student.email || '';
      form.phone.value = student.phone || '';
      form.roll.value = student.roll || '';
      form.gender.value = student.gender || 'Male';
      form.dob.value = student.dob || '';
      form.guardian.value = student.guardian || '';
      form.address.value = student.address || '';
      form.status.value = student.status || 'active';
    }
    openModal('student-modal');
  }

  function submitForm(event) {
    event.preventDefault();
    const form = event.target;
    const ok = validateForm(form, {
      name: [required('Name is required')],
      email: [required('Email is required'), email()],
      phone: [phone()]
    });
    if (!ok) return;

    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      classId: Number(form.classId.value) || null,
      roll: form.roll.value.trim(),
      gender: form.gender.value,
      dob: form.dob.value,
      guardian: form.guardian.value.trim(),
      address: form.address.value.trim(),
      status: form.status.value
    };

    if (editingId) {
      DB.update('students', editingId, payload);
      toast('Student updated');
    } else {
      DB.add('students', payload);
      toast('Student added');
    }
    closeModal('student-modal');
    render();
  }

  function handleTableClick(event) {
    const editBtn = event.target.closest('[data-edit]');
    const delBtn = event.target.closest('[data-delete]');
    if (editBtn) {
      const student = DB.all('students').find(function (s) { return String(s.id) === editBtn.dataset.edit; });
      if (student) openForm(student);
    }
    if (delBtn) {
      const id = delBtn.dataset.delete;
      confirmDialog('Delete student?', 'This action cannot be undone.', function () {
        DB.remove('students', id);
        toast('Student deleted');
        render();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderClassFilter();
    render();

    const addBtn = document.getElementById('add-student');
    if (addBtn) addBtn.addEventListener('click', function () { openForm(null); });

    const form = document.getElementById('student-form');
    if (form) form.addEventListener('submit', submitForm);

    const body = document.getElementById('students-body');
    if (body) body.addEventListener('click', handleTableClick);

    const search = document.getElementById('search-students');
    if (search) {
      search.addEventListener('input', function () {
        state.query = search.value;
        state.page = 1;
        render();
      });
    }

    const filter = document.getElementById('filter-class');
    if (filter) {
      filter.addEventListener('change', function () {
        state.classId = filter.value;
        state.page = 1;
        render();
      });
    }
  });
})();