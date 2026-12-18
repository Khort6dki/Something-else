const pages = [
    { name: 'Company Registration', icon: '▤', action: 'New registration' },
    { name: 'Ultimate Beneficial Ownership (UBO)', icon: '◎', action: 'New UBO filing' },
    { name: 'Compliance checklist', icon: '✓', action: 'New checklist' },
    { name: 'Public Officer Update', icon: '♙', action: 'New update' },
    { name: 'Company Deregistration', icon: '⊖', action: 'New deregistration' },
    { name: 'Company Reinstatement', icon: '↻', action: 'New reinstatement' },
    { name: 'Director Changes', icon: '♧', action: 'New director change' },
    { name: 'SARS Appointments', icon: '▦', action: 'New appointment' }
];
const companyColumns = ['Company name', 'Registration number', 'Status', 'Actions'];
const sarsColumns = ['Date lodged', 'Representative name', 'SARS case number', 'Company', 'Meeting type', 'Date of appointment', 'Time', 'Place', 'Outcome'];
const nav = document.getElementById('navigation');
const head = document.getElementById('table-head');
const body = document.getElementById('table-body');
let activePage = 0;

pages.forEach((page, index) => {
    const button = document.createElement('button');
    button.className = 'nav-item' + (index === 0 ? ' active' : '');
    button.type = 'button';
    button.innerHTML = '<span class="nav-icon" aria-hidden="true">' + page.icon + '</span><span>' + page.name + '</span>';
    button.addEventListener('click', () => showPage(index));
    nav.appendChild(button);
});

function showPage(index) {
    activePage = index;
    const page = pages[index];
    const isSars = index === pages.length - 1;
    document.getElementById('page-title').textContent = page.name;
    document.getElementById('page-subtitle').textContent = isSars
        ? 'Manage and track SARS appointment requests.'
        : 'Manage and track your company secretarial requests.';
    document.getElementById('add-label').textContent = page.action;
    document.getElementById('search-input').value = '';
    document.querySelectorAll('.nav-item').forEach((item, i) => {
        item.classList.toggle('active', i === index);
        if (i === index) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
    });
    const columns = isSars ? sarsColumns : companyColumns;
    head.replaceChildren(...columns.map(label => {
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = label;
        return th;
    }));
    body.innerHTML = '<tr><td class="empty-cell" colspan="' + columns.length + '"><div class="empty-icon" aria-hidden="true">▤</div><div class="empty-title">No records yet</div><div class="empty-copy">Your ' + page.name.toLowerCase() + ' records will appear here.</div></td></tr>';
    document.getElementById('record-count').textContent = '0 records';
    document.getElementById('pagination-label').textContent = 'Showing 0 of 0 records';
}

document.getElementById('search-input').addEventListener('input', event => {
    const query = event.target.value.trim();
    const pageName = pages[activePage].name.toLowerCase();
    body.querySelector('.empty-copy').textContent = query
        ? 'No ' + pageName + ' records match “' + query + '”.'
        : 'Your ' + pageName + ' records will appear here.';
});
document.getElementById('add-button').addEventListener('click', () => {
    // Entry forms can be connected here when the application workflow is available.
});
