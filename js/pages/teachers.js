/* ==========================================================================
   teachers.js — Teacher list, search, add / edit / delete (teachers.html)
   ========================================================================== */
(function () {
  'use strict';

  let state = { page: 1, perPage: 8, query: '' };
  let editingId = null;

  function filtered() {
    const q = state.query.trim().toLowerCase();
    return DB.all('teachers').filter(function (t) {
      return !q ||
        String(t.name).toLowerCase().includes(q) ||
        String(t.email).toLowerCase().includes(q) ||
        String(t.subject).toLowerCase().includes(q);
    });
  }

  function render() {
    const tbody = document.getElementById('teachers-body');
    if (!tbody) return;
    const rows = filtered();
    const start = (state.page - 1) * state.perPage;
    const pageRows = rows.slice(start, start + state.perPage);

    if (!pageRows.length) {
      tbody.innerHTML = emptyRow(6, 'No teachers found.');
    } else {
      tbody.innerHTML = pageRows.map(function (t) {
        return '<tr>' +
          '<td><div class="cell-user"><span class="avatar">' + escapeHtml(initials(t.name)) + '</span>' +
            '<div><strong>' + escapeHtml(t.name) + '</strong><br><span class="muted">' + escapeHtml(t.email) + '</span></div></div></td>' +
          '<td>' + escapeHtml(t.subject || '—') + '</td>' +
          '<td>' + escapeHtml(t.qualification || '—') + '</td>' +
          '<td>' + escapeHtml(t.phone || '—') + '</td>' +
          '<td><span class="badge badge--' + (t.status === 'active' ? 'success' : 'muted') + '">' + escapeHtml(t.status) + '</span></td>' +
          '<td class="cell-actions">' +
            '<button class="btn btn--ghost btn--sm" data-edit="' + t.id + '">Edit</button>' +
            '<button class="btn btn--danger btn--sm" data-delete="' + t.id + '">Delete</button>' +
          '</td>' +
        '</tr>';
      }).join('');
    }

    renderPagination(document.getElementById('teachers-pagination'), rows.length, state.page, state.perPage, function (p) {
      state.page = p;
      render();
    });
  }

  function openForm(teacher) {
    editingId = teacher ? teacher.id : null;
    const title = document.getElementById('teacher-modal-title');
    if (title) title.textContent = teacher ? 'Edit teacher' : 'Add teacher';
    const form = document.getElementById('teacher-form');
    if (!form) return;
    form.reset();
    if (teacher) {
      form.name.value = teacher.name || '';
      form.email.value = teacher.email || '';
      form.phone.value = teacher.phone || '';
      form.subject.value = teacher.subject || '';
      form.qualification.value = teacher.qualification || '';
      form.joinDate.value = teacher.joinDate || '';
      form.status.value = teacher.status || 'active';
    }
    openModal('teacher-modal');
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
      subject: form.subject.value.trim(),
      qualification: form.qualification.value.trim(),
      joinDate: form.joinDate.value,
      status: form.status.value
    };

    if (editingId) {
      DB.update('teachers', editingId, payload);
      toast('Teacher updated');
    } else {
      DB.add('teachers', payload);
      toast('Teacher added');
    }
    closeModal('teacher-modal');
    render();
  }

  function handleTableClick(event) {
    const editBtn = event.target.closest('[data-edit]');
    const delBtn = event.target.closest('[data-delete]');
    if (editBtn) {
      const teacher = DB.all('teachers').find(function (t) { return String(t.id) === editBtn.dataset.edit; });
      if (teacher) openForm(teacher);
    }
    if (delBtn) {
      const id = delBtn.dataset.delete;
      confirmDialog('Delete teacher?', 'This action cannot be undone.', function () {
        DB.remove('teachers', id);
        toast('Teacher deleted');
        render();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    render();

    const addBtn = document.getElementById('add-teacher');
    if (addBtn) addBtn.addEventListener('click', function () { openForm(null); });

    const form = document.getElementById('teacher-form');
    if (form) form.addEventListener('submit', submitForm);

    const body = document.getElementById('teachers-body');
    if (body) body.addEventListener('click', handleTableClick);

    const search = document.getElementById('search-teachers');
    if (search) {
      search.addEventListener('input', function () {
        state.query = search.value;
        state.page = 1;
        render();
      });
    }
  });
})();