
const staff = [
    { name: 'Aisha Khan', initials: 'AK', department: 'Accounting', tasks: 4, workload: 72, status: 'Busy' },
    { name: 'Daniel Lee', initials: 'DL', department: 'Finance', tasks: 2, workload: 48, status: 'Available' },
    { name: 'Maya Patel', initials: 'MP', department: 'Compliance', tasks: 5, workload: 92, status: 'Overloaded' },
    { name: 'Samuel Green', initials: 'SG', department: 'Operations', tasks: 3, workload: 61, status: 'Busy' },
    { name: 'Emma Wilson', initials: 'EW', department: 'Accounting', tasks: 2, workload: 45, status: 'Available' },
    { name: 'Omar Hassan', initials: 'OH', department: 'Finance', tasks: 4, workload: 78, status: 'Busy' },
    { name: 'Chloe Martin', initials: 'CM', department: 'Operations', tasks: 2, workload: 40, status: 'Available' },
    { name: 'Noah Brown', initials: 'NB', department: 'Compliance', tasks: 2, workload: 55, status: 'Busy' }
];

const table = document.getElementById('staffTable');
const search = document.getElementById('search');
const department = document.getElementById('department');

function statusClass(status) {
    return status.toLowerCase().replace(' ', '-');
}

function render() {
    const query = search.value.trim().toLowerCase();
    const selectedDepartment = department.value;
    const rows = staff.filter(person =>
    (!query || person.name.toLowerCase().includes(query)) &&
    (!selectedDepartment || person.department === selectedDepartment)
    );

    table.innerHTML = rows.map(person => `
    <tr>
        <td><div class="person"><span class="avatar">${person.initials}</span><strong>${person.name}</strong></div></td>
        <td>${person.department}</td>
        <td>${person.tasks}</td>
        <td><div class="progress" title="${person.workload}%"><div style="width:${person.workload}%"></div></div></td>
        <td><span class="status ${statusClass(person.status)}">${person.status}</span></td>
    </tr>
    `).join('');
}

search.addEventListener('input', render);
department.addEventListener('change', render);

const modal = document.getElementById('modal');
const staffSelect = document.getElementById('staffSelect');
staffSelect.innerHTML = staff.map((person, index) => `<option value="${index}">${person.name}</option>`).join('');

document.getElementById('assignBtn').addEventListener('click', () => modal.classList.add('open'));
document.getElementById('cancelBtn').addEventListener('click', () => modal.classList.remove('open'));
modal.addEventListener('click', event => {
    if (event.target === modal) modal.classList.remove('open');
});

document.getElementById('taskForm').addEventListener('submit', event => {
    event.preventDefault();
    const person = staff[Number(staffSelect.value)];
    person.tasks += 1;
    person.workload = Math.min(100, person.workload + 8);
    person.status = person.workload >= 90 ? 'Overloaded' : person.workload >= 65 ? 'Busy' : 'Available';
    document.getElementById('activeTasks').textContent = staff.reduce((sum, item) => sum + item.tasks, 0);
    document.getElementById('availableStaff').textContent = staff.filter(item => item.status === 'Available').length;
    modal.classList.remove('open');
    event.target.reset();
    render();
});

render();

