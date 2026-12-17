
(() => {
    const storageKey = 'sj-financial-dashboard-invoices';
    const form = document.getElementById('invoice-form');
    const list = document.getElementById('invoice-list');
    const search = document.getElementById('invoice-search');
    const emptyState = document.getElementById('empty-state');
    const notice = document.getElementById('form-notice');
    const lineItems = document.getElementById('line-items');
    const addLineItemButton = document.getElementById('add-line-item');
    const invoiceTotal = document.getElementById('invoice-total');
    const zarFormatter = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' });
    const statuses = ['draft', 'sent', 'paid', 'void'];
    const confirmDialog = document.getElementById('confirm-dialog');
    const confirmMessage = document.getElementById('confirm-message');
    let invoices = [];

    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        if (Array.isArray(saved)) {
            invoices = saved.filter(invoice => invoice && statuses.includes(invoice.status)).map(invoice => {
                const items = Array.isArray(invoice.items) ? invoice.items : [{
                    description: invoice.description || 'Invoice item',
                    quantity: 1,
                    unitPrice: Number(invoice.amount) || 0
                }];
                const normalizedItems = items.map(item => ({
                    description: String(item.description || '').trim(),
                    quantity: Number(item.quantity) || 1,
                    unitPrice: Number(item.unitPrice) || 0
                }));
                return {
                    ...invoice,
                    id: String(invoice.id || '').trim(),
                    currency: 'ZAR',
                    items: normalizedItems,
                    description: normalizedItems.map(item => item.description).filter(Boolean).join(', '),
                    amount: normalizedItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0).toFixed(2)
                };
            });
        }
    } catch (_) {
        invoices = [];
    }

    function formatZar(value) {
        return zarFormatter.format(Number(value) || 0);
    }

    function updateInvoiceTotal() {
        const total = [...lineItems.querySelectorAll('[name="amount"]')]
            .reduce((sum, input) => sum + (Number(input.value) || 0), 0);
        invoiceTotal.textContent = formatZar(total);
    }

    let lineItemCount = 0;

    function addLineItem(service = '', description = '', amount = '') {
        lineItemCount += 1;
        const item = document.createElement('div');
        item.className = 'line-item';
        item.innerHTML = `
            <div class="field">
                <label for="service-${lineItemCount}">Service</label>
                <input id="service-${lineItemCount}" name="service" maxlength="100" required placeholder="Service provided">
            </div>
            <div class="field">
                <label for="description-${lineItemCount}">Description</label>
                <input id="description-${lineItemCount}" name="description" maxlength="160" required placeholder="Description of the work">
            </div>
            <div class="field">
                <label for="amount-${lineItemCount}">Amount (ZAR)</label>
                <input id="amount-${lineItemCount}" name="amount" type="number" min="0" step="0.01" required placeholder="0.00">
            </div>
            <button class="remove-line" type="button" aria-label="Remove line item">Remove</button>
        `;
        item.querySelector('[name="service"]').value = service;
        item.querySelector('[name="description"]').value = description;
        item.querySelector('[name="amount"]').value = amount;
        item.querySelector('[name="amount"]').addEventListener('input', updateInvoiceTotal);
        item.querySelector('.remove-line').addEventListener('click', () => {
            item.remove();
            if (!lineItems.children.length) addLineItem();
            updateInvoiceTotal();
        });
        lineItems.appendChild(item);
        updateInvoiceTotal();
        item.querySelector('[name="service"]').focus();
    }

    function save() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(invoices));
            notice.hidden = true;
        } catch (_) {
            notice.textContent = 'Invoice created, but could not be saved in this browser.';
            notice.hidden = false;
        }
    }

    function addCell(row, value, className) {
        const cell = document.createElement('td');
        cell.textContent = value;
        if (className) cell.className = className;
        row.appendChild(cell);
        return cell;
    }

    function deleteInvoice(id) {
        invoices = invoices.filter(invoice => invoice.id !== id);
        save();
        render();
    }

    function askToDelete(invoice) {
        const extra = invoice.status === 'sent' || invoice.status === 'paid'
            ? ' This invoice is marked ' + invoice.status + '. Consider voiding it instead so you keep a record.'
            : '';
        confirmMessage.textContent = 'Delete invoice ' + invoice.id + ' for ' + invoice.customer + '? This cannot be undone.' + extra;
        confirmDialog.returnValue = '';
        confirmDialog.addEventListener('close', () => {
            if (confirmDialog.returnValue === 'delete') deleteInvoice(invoice.id);
            search.focus();
        }, { once: true });
        confirmDialog.showModal();
    }

    function render() {
        const query = search.value.trim().toLowerCase();
        const filtered = invoices.filter(invoice =>
            [invoice.id, invoice.customer, invoice.description, invoice.status, invoice.dueDate,
                ...(Array.isArray(invoice.items) ? invoice.items.map(item => item.description) : [])]
                .some(value => String(value || '').toLowerCase().includes(query))
        );
        list.replaceChildren();
        filtered.forEach(invoice => {
            const row = document.createElement('tr');
            addCell(row, invoice.id, 'invoice-id');
            addCell(row, invoice.customer);
            addCell(row, invoice.description);
            addCell(row, invoice.dueDate);
            addCell(row, formatZar(Number(invoice.amount) || 0));

            const statusCell = document.createElement('td');
            const badge = document.createElement('span');
            badge.className = `status status-${invoice.status}`;
            badge.textContent = invoice.status;
            statusCell.appendChild(badge);
            row.appendChild(statusCell);

            const actionCell = document.createElement('td');
            const select = document.createElement('select');
            select.setAttribute('aria-label', `Change status for ${invoice.id}`);
            statuses.forEach(status => {
                const option = document.createElement('option');
                option.value = status;
                option.textContent = status.charAt(0).toUpperCase() + status.slice(1);
                option.selected = status === invoice.status;
                select.appendChild(option);
            });
            select.addEventListener('change', () => {
                invoice.status = select.value;
                save();
                render();
            });
            actionCell.appendChild(select);
            row.appendChild(actionCell);

            const deleteCell = document.createElement('td');
            const deleteButton = document.createElement('button');
            deleteButton.type = 'button';
            deleteButton.className = 'delete-invoice';
            deleteButton.textContent = 'Delete';
            deleteButton.setAttribute('aria-label', `Delete invoice ${invoice.id}`);
            deleteButton.addEventListener('click', () => askToDelete(invoice));
            deleteCell.appendChild(deleteButton);
            row.appendChild(deleteCell);
            list.appendChild(row);
        });
        emptyState.hidden = filtered.length > 0;
        emptyState.textContent = invoices.length === 0
            ? 'No invoices yet. Create one above to get started.'
            : 'No invoices match your search.';
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const data = new FormData(form);
        const invoiceNumber = String(data.get('invoiceNumber')).trim();
        const isDuplicate = invoices.some(invoice => invoice.id.toLowerCase() === invoiceNumber.toLowerCase());
        if (isDuplicate) {
            notice.textContent = 'An invoice with this number already exists.';
            notice.hidden = false;
            document.getElementById('invoice-number').focus();
            return;
        }
        const items = [...lineItems.querySelectorAll('tr')].map(row => ({
            description: row.querySelector('[name="description"]').value.trim(),
            quantity: Number(row.querySelector('[name="quantity"]').value),
            unitPrice: Number(row.querySelector('[name="unitPrice"]').value)
        })).filter(item => item.description && item.quantity > 0);
        if (!items.length) {
            notice.textContent = 'Add at least one valid line item.';
            notice.hidden = false;
            return;
        }
        const amount = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
        const invoice = {
            id: invoiceNumber,
            customer: String(data.get('customer')).trim(),
            description: items.map(item => item.description).join(', '),
            items,
            currency: 'ZAR',
            amount: amount.toFixed(2),
            dueDate: String(data.get('dueDate')),
            status: 'draft'
        };
        invoices.unshift(invoice);
        save();
        form.reset();
        lineItems.replaceChildren();
        addLineItem();
        render();
    });

    addLineItemButton.addEventListener('click', () => addLineItem());
    search.addEventListener('input', render);
    addLineItem();
    render();
})();