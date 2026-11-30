/* ==========================================================================
   KLAPROOS INTERIEUR — Admin Reviews CMS Controller
   Server-enforced session auth + CSRF + full review CRUD & moderation
   ========================================================================== */
(function () {
  'use strict';

  let csrfToken = '';
  let currentReviews = [];
  let currentStatusFilter = '';
  let currentPage = 1;
  let totalPages = 1;
  let activeViewReviewId = null;
  let pendingConfirmHandler = null;

  const authShell = document.getElementById('admAuthShell');
  const appShell = document.getElementById('admApp');
  const setupForm = document.getElementById('admSetupForm');
  const loginForm = document.getElementById('admLoginForm');
  const setupError = document.getElementById('setupError');
  const loginError = document.getElementById('loginError');
  const adminBadge = document.getElementById('admAdminBadge');

  const kpiTotal = document.getElementById('kpiTotal');
  const kpiPublished = document.getElementById('kpiPublished');
  const kpiPending = document.getElementById('kpiPending');
  const kpiRejected = document.getElementById('kpiRejected');
  const kpiAvg = document.getElementById('kpiAvg');
  const kpiFiveStar = document.getElementById('kpiFiveStar');
  const demoNotice = document.getElementById('admDemoNotice');
  const recentList = document.getElementById('admRecentList');

  const filterQuery = document.getElementById('filterQuery');
  const filterRating = document.getElementById('filterRating');
  const filterLanguage = document.getElementById('filterLanguage');
  const filterDemo = document.getElementById('filterDemo');
  const filterDateFrom = document.getElementById('filterDateFrom');
  const filterDateTo = document.getElementById('filterDateTo');
  const filterSort = document.getElementById('filterSort');
  const statusTabs = Array.from(document.querySelectorAll('.adm-tab'));

  const tableBody = document.getElementById('admTableBody');
  const paginationInfo = document.getElementById('admPaginationInfo');
  const prevPageBtn = document.getElementById('admPrevPage');
  const nextPageBtn = document.getElementById('admNextPage');

  const toastSuccess = document.getElementById('admToastSuccess');
  const toastError = document.getElementById('admToastError');

  // Modals
  const viewModal = document.getElementById('admViewModal');
  const viewModalBody = document.getElementById('admViewModalBody');
  const viewToEditBtn = document.getElementById('admViewToEditBtn');

  const editModal = document.getElementById('admEditModal');
  const editForm = document.getElementById('admEditForm');
  const editReviewId = document.getElementById('editReviewId');
  const editCustomerName = document.getElementById('editCustomerName');
  const editCustomerCity = document.getElementById('editCustomerCity');
  const editRating = document.getElementById('editRating');
  const editLanguage = document.getElementById('editLanguage');
  const editStatus = document.getElementById('editStatus');
  const editReviewText = document.getElementById('editReviewText');
  const editIsFeatured = document.getElementById('editIsFeatured');
  const editIsVerified = document.getElementById('editIsVerified');
  const editFormError = document.getElementById('editFormError');
  const editSaveBtn = document.getElementById('editSaveBtn');

  const confirmModal = document.getElementById('admConfirmModal');
  const confirmTitle = document.getElementById('confirmTitle');
  const confirmMessage = document.getElementById('confirmMessage');
  const confirmProceedBtn = document.getElementById('confirmProceedBtn');

  function showToast(type, message) {
    toastSuccess.hidden = true;
    toastError.hidden = true;
    const el = type === 'error' ? toastError : toastSuccess;
    el.textContent = message;
    el.hidden = false;
    setTimeout(() => {
      el.hidden = true;
    }, 4500);
  }

  function formatDate(iso) {
    if (!iso) return '—';
    try {
      return new Intl.DateTimeFormat('en-GB', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  }

  function renderStarsText(rating) {
    const r = Math.max(0, Math.min(5, Number(rating) || 0));
    return '★'.repeat(r) + '☆'.repeat(5 - r);
  }

  async function apiFetch(url, options = {}) {
    const opts = {
      credentials: 'same-origin',
      ...options,
      headers: {
        ...(options.headers || {})
      }
    };
    const method = (opts.method || 'GET').toUpperCase();
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && csrfToken) {
      opts.headers['X-CSRF-Token'] = csrfToken;
    }
    const resp = await fetch(url, opts);
    const data = await resp.json().catch(() => ({}));
    if (resp.status === 401 && !url.includes('/api/admin/auth/')) {
      showAuthView(false);
    }
    return { ok: resp.ok, status: resp.status, data };
  }

  function showAuthView(needsInitialSetup) {
    appShell.hidden = true;
    authShell.hidden = false;
    setupError.hidden = true;
    loginError.hidden = true;
    if (needsInitialSetup) {
      setupForm.hidden = false;
      loginForm.hidden = true;
    } else {
      setupForm.hidden = true;
      loginForm.hidden = false;
    }
  }

  function showDashboardView(admin) {
    authShell.hidden = true;
    appShell.hidden = false;
    if (adminBadge && admin) {
      adminBadge.textContent = `${admin.username} · ${admin.role}`;
    }
    loadDashboard();
  }

  async function checkAuthStatus() {
    const res = await apiFetch('/api/admin/auth/status');
    if (res.ok && res.data.authenticated) {
      csrfToken = res.data.csrfToken || '';
      showDashboardView(res.data.admin);
    } else {
      csrfToken = '';
      showAuthView(Boolean(res.data.needsInitialSetup));
    }
  }

  // Initial Setup Handler
  if (setupForm) {
    setupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      setupError.hidden = true;
      const pw = document.getElementById('setupPassword').value;
      const pw2 = document.getElementById('setupPasswordConfirm').value;
      if (pw.length < 10) {
        setupError.textContent = 'Password must be at least 10 characters.';
        setupError.hidden = false;
        return;
      }
      if (pw !== pw2) {
        setupError.textContent = 'Passwords do not match.';
        setupError.hidden = false;
        return;
      }

      const res = await apiFetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw })
      });
      if (!res.ok || !res.data.success) {
        setupError.textContent = res.data.error || 'Could not initialize administrator password.';
        setupError.hidden = false;
        return;
      }
      csrfToken = res.data.csrfToken || '';
      setupForm.reset();
      showDashboardView(res.data.admin);
    });
  }

  // Login Handler
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      loginError.hidden = true;
      const username = document.getElementById('loginUsername').value.trim();
      const password = document.getElementById('loginPassword').value;

      const res = await apiFetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (!res.ok || !res.data.success) {
        if (res.data.needsInitialSetup) {
          showAuthView(true);
          return;
        }
        loginError.textContent = res.data.error || 'Invalid credentials.';
        loginError.hidden = false;
        return;
      }

      csrfToken = res.data.csrfToken || '';
      loginForm.reset();
      showDashboardView(res.data.admin);
    });
  }

  // Logout
  document.getElementById('admLogoutBtn').addEventListener('click', async () => {
    await apiFetch('/api/admin/auth/logout', { method: 'POST' });
    csrfToken = '';
    showAuthView(false);
  });

  document.getElementById('admRefreshBtn').addEventListener('click', loadDashboard);

  async function loadDashboard() {
    await Promise.all([loadStats(), loadReviews()]);
  }

  async function loadStats() {
    const res = await apiFetch('/api/admin/reviews/stats');
    if (!res.ok || !res.data.success) return;
    const s = res.data.stats;
    kpiTotal.textContent = String(s.total);
    kpiPublished.textContent = String(s.published);
    kpiPending.textContent = String(s.pending);
    kpiRejected.textContent = String(s.rejected);
    kpiAvg.textContent = s.published > 0 ? Number(s.averageRating).toFixed(1) : '0.0';
    kpiFiveStar.textContent = String(s.fiveStarTotal);

    demoNotice.textContent = s.demoCount > 0
      ? `${s.demoCount} initial demo record(s) present — editable or removable anytime`
      : 'No demo records remaining';

    recentList.textContent = '';
    const recent = res.data.recentSubmissions || [];
    if (recent.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'adm-panel__sub';
      empty.textContent = 'No review submissions yet.';
      recentList.appendChild(empty);
      return;
    }

    recent.forEach((rev) => {
      const item = document.createElement('div');
      item.className = 'adm-recent-item';
      item.addEventListener('click', () => openViewModal(rev.id));

      const top = document.createElement('div');
      top.className = 'adm-recent-item__top';
      const name = document.createElement('span');
      name.textContent = rev.customerName;
      const status = document.createElement('span');
      status.className = `adm-status-text adm-status-text--${rev.status}`;
      status.textContent = rev.status;
      top.append(name, status);

      const meta = document.createElement('div');
      meta.className = 'adm-recent-item__meta';
      meta.textContent = `${renderStarsText(rev.rating)} · ${rev.language.toUpperCase()} · ${formatDate(rev.createdAt)}`;

      item.append(top, meta);
      recentList.appendChild(item);
    });
  }

  async function loadReviews() {
    const params = new URLSearchParams({
      q: filterQuery.value.trim(),
      rating: filterRating.value,
      language: filterLanguage.value,
      status: currentStatusFilter,
      isDemo: filterDemo.value,
      dateFrom: filterDateFrom.value,
      dateTo: filterDateTo.value,
      sort: filterSort.value,
      page: String(currentPage),
      limit: '12'
    });

    const res = await apiFetch(`/api/admin/reviews?${params.toString()}`);
    if (!res.ok || !res.data.success) return;

    currentReviews = res.data.reviews || [];
    const pg = res.data.pagination || { page: 1, total: 0, totalPages: 1 };
    currentPage = pg.page;
    totalPages = pg.totalPages;

    renderTable(currentReviews);
    paginationInfo.textContent = `Page ${pg.page} of ${pg.totalPages} (${pg.total} total)`;
    prevPageBtn.disabled = currentPage <= 1;
    nextPageBtn.disabled = currentPage >= totalPages;
  }

  function renderTable(list) {
    tableBody.textContent = '';
    if (!list.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 8;
      td.className = 'adm-table-empty';
      td.textContent = 'No reviews match the current filters.';
      tr.appendChild(td);
      tableBody.appendChild(tr);
      return;
    }

    list.forEach((rev) => {
      const tr = document.createElement('tr');

      // Customer
      const tdCust = document.createElement('td');
      const custName = document.createElement('div');
      custName.className = 'adm-customer-name';
      custName.textContent = rev.customerName;
      tdCust.appendChild(custName);
      if (rev.customerCity) {
        const custCity = document.createElement('div');
        custCity.className = 'adm-customer-city';
        custCity.textContent = rev.customerCity;
        tdCust.appendChild(custCity);
      }
      if (rev.isDemo) {
        const demoTag = document.createElement('div');
        demoTag.className = 'adm-demo-note';
        demoTag.textContent = 'INITIAL DEMO';
        tdCust.appendChild(demoTag);
      }

      // Rating
      const tdRating = document.createElement('td');
      tdRating.className = 'adm-stars-inline';
      tdRating.textContent = `${renderStarsText(rev.rating)} (${rev.rating})`;

      // Review text preview
      const tdText = document.createElement('td');
      const preview = document.createElement('div');
      preview.className = 'adm-preview-text';
      preview.textContent = rev.reviewText;
      tdText.appendChild(preview);

      // Lang
      const tdLang = document.createElement('td');
      tdLang.textContent = rev.language.toUpperCase();

      // Status
      const tdStatus = document.createElement('td');
      const st = document.createElement('span');
      st.className = `adm-status-text adm-status-text--${rev.status}`;
      st.textContent = rev.status;
      tdStatus.appendChild(st);

      // Featured
      const tdFeat = document.createElement('td');
      const featBtn = document.createElement('button');
      featBtn.type = 'button';
      featBtn.className = rev.isFeatured ? 'adm-act-btn adm-act-btn--feature is-on' : 'adm-act-btn adm-act-btn--feature';
      featBtn.textContent = rev.isFeatured ? 'Featured' : 'Standard';
      featBtn.addEventListener('click', () => toggleFeature(rev));
      tdFeat.appendChild(featBtn);

      // Date
      const tdDate = document.createElement('td');
      tdDate.textContent = formatDate(rev.createdAt);

      // Actions
      const tdAct = document.createElement('td');
      const actWrap = document.createElement('div');
      actWrap.className = 'adm-actions-cell';

      const btnView = document.createElement('button');
      btnView.type = 'button';
      btnView.className = 'adm-act-btn';
      btnView.textContent = 'View';
      btnView.addEventListener('click', () => openViewModal(rev.id));
      actWrap.appendChild(btnView);

      if (rev.status !== 'APPROVED') {
        const btnApp = document.createElement('button');
        btnApp.type = 'button';
        btnApp.className = 'adm-act-btn adm-act-btn--approve';
        btnApp.textContent = 'Approve';
        btnApp.addEventListener('click', () => runStatusAction(rev.id, 'approve'));
        actWrap.appendChild(btnApp);
      }

      if (rev.status !== 'REJECTED') {
        const btnRej = document.createElement('button');
        btnRej.type = 'button';
        btnRej.className = 'adm-act-btn adm-act-btn--reject';
        btnRej.textContent = 'Reject';
        btnRej.addEventListener('click', () => runStatusAction(rev.id, 'reject'));
        actWrap.appendChild(btnRej);
      }

      if (rev.status === 'APPROVED') {
        const btnHide = document.createElement('button');
        btnHide.type = 'button';
        btnHide.className = 'adm-act-btn';
        btnHide.textContent = 'Hide';
        btnHide.addEventListener('click', () => runStatusAction(rev.id, 'hide'));
        actWrap.appendChild(btnHide);
      }

      const btnEdit = document.createElement('button');
      btnEdit.type = 'button';
      btnEdit.className = 'adm-act-btn';
      btnEdit.textContent = 'Edit';
      btnEdit.addEventListener('click', () => openEditModal(rev.id));
      actWrap.appendChild(btnEdit);

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.className = 'adm-act-btn adm-act-btn--reject';
      btnDel.textContent = 'Delete';
      btnDel.addEventListener('click', () => confirmDeleteReview(rev));
      actWrap.appendChild(btnDel);

      tdAct.appendChild(actWrap);
      tr.append(tdCust, tdRating, tdText, tdLang, tdStatus, tdFeat, tdDate, tdAct);
      tableBody.appendChild(tr);
    });
  }

  async function runStatusAction(id, action) {
    const res = await apiFetch(`/api/admin/reviews/${encodeURIComponent(id)}/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    if (!res.ok || !res.data.success) {
      showToast('error', res.data.error || 'Action failed.');
      return;
    }
    showToast('success', `Review status updated to ${res.data.review.status}.`);
    loadDashboard();
  }

  async function toggleFeature(rev) {
    const res = await apiFetch(`/api/admin/reviews/${encodeURIComponent(rev.id)}/feature`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isFeatured: !rev.isFeatured })
    });
    if (!res.ok || !res.data.success) {
      showToast('error', res.data.error || 'Could not update featured state.');
      return;
    }
    showToast('success', res.data.review.isFeatured ? 'Review marked as featured.' : 'Review unfeatured.');
    loadDashboard();
  }

  // View Modal
  async function openViewModal(id) {
    const res = await apiFetch(`/api/admin/reviews/${encodeURIComponent(id)}`);
    if (!res.ok || !res.data.success) {
      showToast('error', 'Failed to load review details.');
      return;
    }
    const rev = res.data.review;
    activeViewReviewId = rev.id;
    viewModalBody.textContent = '';

    const grid = document.createElement('div');
    grid.className = 'adm-detail-grid';

    const addLine = (label, val) => {
      const row = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = `${label}: `;
      const span = document.createElement('span');
      span.textContent = val;
      row.append(strong, span);
      grid.appendChild(row);
    };

    addLine('Customer', rev.customerCity ? `${rev.customerName} (${rev.customerCity})` : rev.customerName);
    addLine('Rating', `${renderStarsText(rev.rating)} (${rev.rating}/5)`);
    addLine('Language', rev.language.toUpperCase());
    addLine('Status', rev.status);
    addLine('Featured', rev.isFeatured ? 'Yes' : 'No');
    addLine('Verified', rev.isVerified ? 'Yes' : 'No');
    addLine('Origin', rev.isDemo ? 'Initial Demo Content' : 'Customer Submission');
    addLine('Submitted', formatDate(rev.createdAt));

    const quote = document.createElement('div');
    quote.className = 'adm-detail-quote';
    quote.textContent = rev.reviewText;
    grid.appendChild(quote);

    viewModalBody.appendChild(grid);
    viewModal.hidden = false;
  }

  viewToEditBtn.addEventListener('click', () => {
    viewModal.hidden = true;
    if (activeViewReviewId) openEditModal(activeViewReviewId);
  });

  // Edit Modal
  async function openEditModal(id) {
    editFormError.hidden = true;

    const res = await apiFetch(`/api/admin/reviews/${encodeURIComponent(id)}`);
    if (!res.ok || !res.data.success) {
      showToast('error', 'Failed to load review for editing.');
      return;
    }
    const rev = res.data.review;
    editReviewId.value = rev.id;
    editCustomerName.value = rev.customerName;
    editCustomerCity.value = rev.customerCity || '';
    editRating.value = String(rev.rating);
    editLanguage.value = rev.language;
    editStatus.value = rev.status;
    editReviewText.value = rev.reviewText;
    editIsFeatured.checked = Boolean(rev.isFeatured);
    editIsVerified.checked = Boolean(rev.isVerified);

    editModal.hidden = false;
  }

  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    editFormError.hidden = true;

    const id = editReviewId.value;
    const payload = {
      customerName: editCustomerName.value.trim(),
      customerCity: editCustomerCity.value.trim(),
      rating: Number(editRating.value),
      language: editLanguage.value,
      status: editStatus.value,
      reviewText: editReviewText.value.trim(),
      isFeatured: editIsFeatured.checked,
      isVerified: editIsVerified.checked
    };

    editSaveBtn.disabled = true;
    const res = await apiFetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    editSaveBtn.disabled = false;

    if (!res.ok || !res.data.success) {
      editFormError.textContent = res.data.error || 'Could not save changes.';
      editFormError.hidden = false;
      return;
    }

    editModal.hidden = true;
    showToast('success', 'Review updated successfully.');
    loadDashboard();
  });

  // Delete Confirmation
  function openConfirmDialog(title, message, onConfirm) {
    confirmTitle.textContent = title;
    confirmMessage.textContent = message;
    pendingConfirmHandler = onConfirm;
    confirmModal.hidden = false;
  }

  confirmProceedBtn.addEventListener('click', async () => {
    confirmModal.hidden = true;
    if (typeof pendingConfirmHandler === 'function') {
      const fn = pendingConfirmHandler;
      pendingConfirmHandler = null;
      await fn();
    }
  });

  function confirmDeleteReview(rev) {
    openConfirmDialog(
      'Delete Review',
      `Permanently delete the review by "${rev.customerName}"? This action cannot be undone.`,
      async () => {
        const res = await apiFetch(`/api/admin/reviews/${encodeURIComponent(rev.id)}`, {
          method: 'DELETE'
        });
        if (!res.ok || !res.data.success) {
          showToast('error', res.data.error || 'Failed to delete review.');
          return;
        }
        showToast('success', 'Review deleted.');
        loadDashboard();
      }
    );
  }

  // Modal close wiring
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-close-modal');
      const modal = document.getElementById(targetId);
      if (modal) modal.hidden = true;
    });
  });

  // Filters & Pagination Listeners
  statusTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      statusTabs.forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      currentStatusFilter = tab.getAttribute('data-status') || '';
      currentPage = 1;
      loadReviews();
    });
  });

  let searchDebounce = null;
  filterQuery.addEventListener('input', () => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      currentPage = 1;
      loadReviews();
    }, 250);
  });

  [filterRating, filterLanguage, filterDemo, filterDateFrom, filterDateTo, filterSort].forEach((el) => {
    el.addEventListener('change', () => {
      currentPage = 1;
      loadReviews();
    });
  });

  prevPageBtn.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage -= 1;
      loadReviews();
    }
  });

  nextPageBtn.addEventListener('click', () => {
    if (currentPage < totalPages) {
      currentPage += 1;
      loadReviews();
    }
  });

  // Boot
  checkAuthStatus();
})();
