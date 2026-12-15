/**
 * CampusCare University — Vanilla JavaScript Interactions
 * Handles mobile sidebar drawer, form validation, table filtering, and modals.
 */

document.addEventListener('DOMContentLoaded', () => {
  /* -------------------------------------------------------------------------
     1. Mobile Sidebar Drawer
     ------------------------------------------------------------------------- */
  const sidebar = document.getElementById('dashboardSidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const openBtn = document.getElementById('mobileMenuBtn');
  const closeBtn = document.getElementById('sidebarCloseBtn');

  const toggleSidebar = (open) => {
    if (!sidebar || !overlay) return;
    sidebar.classList.toggle('is-open', open);
    overlay.classList.toggle('is-open', open);
  };

  if (openBtn) openBtn.addEventListener('click', () => toggleSidebar(true));
  if (closeBtn) closeBtn.addEventListener('click', () => toggleSidebar(false));
  if (overlay) overlay.addEventListener('click', () => toggleSidebar(false));

  /* -------------------------------------------------------------------------
     2. Dismissible Flash Alerts
     ------------------------------------------------------------------------- */
  document.querySelectorAll('.alert-close').forEach((btn) => {
    btn.addEventListener('click', () => {
      const alertBox = btn.closest('.alert');
      if (alertBox) {
        alertBox.remove();
      }
    });
  });

  /* -------------------------------------------------------------------------
     3. Client-Side Form Validation
     ------------------------------------------------------------------------- */
  document.querySelectorAll('form[data-validate="true"]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      let isValid = true;

      form.querySelectorAll('.form-group').forEach((group) => {
        group.classList.remove('has-error');
      });

      const requiredFields = form.querySelectorAll('[required]');
      requiredFields.forEach((field) => {
        const group = field.closest('.form-group');
        const value = field.value.trim();

        if (!value) {
          isValid = false;
          if (group) group.classList.add('has-error');
          return;
        }

        if (field.type === 'email') {
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailPattern.test(value)) {
            isValid = false;
            if (group) group.classList.add('has-error');
          }
        }

        if (field.name === 'password' && field.dataset.minLength) {
          const minLen = parseInt(field.dataset.minLength, 10);
          if (value.length < minLen) {
            isValid = false;
            if (group) group.classList.add('has-error');
          }
        }
      });

      const passwordField = form.querySelector('input[name="password"]');
      const confirmField = form.querySelector('input[name="confirm_password"]');
      if (passwordField && confirmField) {
        if (passwordField.value !== confirmField.value) {
          isValid = false;
          const group = confirmField.closest('.form-group');
          if (group) group.classList.add('has-error');
        }
      }

      if (!isValid) {
        event.preventDefault();
      }
    });
  });

  /* -------------------------------------------------------------------------
     4. Live Table Search & Status Filtering
     ------------------------------------------------------------------------- */
  const searchInput = document.getElementById('tableSearch');
  const statusSelect = document.getElementById('statusFilter');
  const filterTable = document.getElementById('complaintsTable');

  const applyTableFilters = () => {
    if (!filterTable) return;
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    const status = statusSelect ? statusSelect.value : 'all';
    const rows = filterTable.querySelectorAll('tbody tr[data-status]');

    let visibleCount = 0;
    rows.forEach((row) => {
      const rowStatus = row.getAttribute('data-status') || '';
      const rowText = row.textContent.toLowerCase();
      const matchesQuery = query === '' || rowText.includes(query);
      const matchesStatus = status === 'all' || rowStatus === status;
      const show = matchesQuery && matchesStatus;

      row.style.display = show ? '' : 'none';
      if (show) visibleCount += 1;
    });

    const noResultsRow = document.getElementById('noFilterResults');
    if (noResultsRow) {
      noResultsRow.style.display = visibleCount === 0 ? '' : 'none';
    }
  };

  if (searchInput) searchInput.addEventListener('input', applyTableFilters);
  if (statusSelect) statusSelect.addEventListener('change', applyTableFilters);

  /* -------------------------------------------------------------------------
     5. Complaint Details Modal (Student Portal)
     ------------------------------------------------------------------------- */
  const modal = document.getElementById('complaintModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  const closeModal = () => {
    if (modal) modal.classList.remove('is-open');
  };

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeModal();
    });
  }

  document.querySelectorAll('.view-details-btn').forEach((button) => {
    button.addEventListener('click', () => {
      if (!modal) return;
      document.getElementById('modalComplaintId').textContent = button.dataset.id || '';
      document.getElementById('modalCategory').textContent = button.dataset.category || '';
      document.getElementById('modalDate').textContent = button.dataset.date || '';
      document.getElementById('modalSubject').textContent = button.dataset.subject || '';
      document.getElementById('modalDescription').textContent = button.dataset.description || '';

      const statusBadge = document.getElementById('modalStatus');
      const status = button.dataset.status || 'Pending';
      statusBadge.textContent = status;
      statusBadge.className = 'badge ' + (
        status === 'Resolved'
          ? 'badge-resolved'
          : status === 'In Progress'
            ? 'badge-progress'
            : 'badge-pending'
      );

      modal.classList.add('is-open');
    });
  });
});
