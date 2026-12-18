
const searchInput = document.getElementById('company-search');
const monthFilter = document.getElementById('month-filter');
const companyRows = document.getElementById('company-rows');
const emptyState = document.getElementById('empty-state');

function filterCompanies() {
    const query = searchInput.value.trim().toLowerCase();
    const month = monthFilter.value.toLowerCase();
    let visibleCount = 0;

    companyRows.querySelectorAll('tr').forEach((row) => {
        const rowMonth = (row.dataset.month || row.cells[3]?.textContent || '').trim().toLowerCase();
        const visible = row.textContent.toLowerCase().includes(query) && (!month || rowMonth === month);
        row.hidden = !visible;
        if (visible) visibleCount++;
    });

    emptyState.hidden = visibleCount > 0;
    emptyState.textContent = companyRows.rows.length && !visibleCount
        ? 'No companies match your filters.'
        : 'No companies to display.';
}

searchInput.addEventListener('input', filterCompanies);
monthFilter.addEventListener('change', filterCompanies);
filterCompanies();

