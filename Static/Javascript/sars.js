const months=['March','April','May','June','July','August','September','October','November','December','January','February'];
const setups={
    monthly:{first:'Business name',months:true,notes:true},
    vatA:{first:'Business name',months:['March','May','July','September','November','January']},
    vatB:{first:'Business name',months:['April','June','August','October','December','February']},
    'annual-business':{first:'Business name',year:true,notes:true},
    'annual-person':{first:'Individual name',year:true,notes:true},
    'monthly-business':{first:'Business name',months:true}
};
function makeTable(type){
    const config=setups[type], periodMonths=config.months===true?months:config.months||[];
    const headers=[config.first,...(config.year?['Year of assessment']:[]),...periodMonths,...(config.notes?['Notes']:[])];
    const monthAttr=label=>periodMonths.includes(label)?` data-month="${label}"`:'';
    const th=headers.map(label=>`<th scope="col"${monthAttr(label)}>${label}</th>`).join('');
    const cells=headers.map(label=>{
        if(label===config.first)return `<td><input class="business" aria-label="${label}" placeholder="Enter ${label.toLowerCase()}"></td>`;
        if(label==='Year of assessment')return '<td><input class="year" aria-label="Year of assessment" placeholder="e.g. 2025"></td>';
        if(label==='Notes')return '<td><input class="notes" aria-label="Notes" placeholder="Add notes"></td>';
        return `<td data-month="${label}"><select aria-label="${label} status"><option>Not started</option><option>In progress</option><option>Complete</option></select></td>`;
    }).join('');
    return `<table><thead><tr>${th}</tr></thead><tbody><tr>${cells}</tr></tbody></table>`;
}
function setMonthVisible(wrap,month,show){
    wrap.querySelectorAll(`[data-month="${month}"]`).forEach(cell=>cell.classList.toggle('is-hidden',!show));
}
function addMonthPicker(wrap){
    const picker=document.createElement('div');
    picker.className='month-picker';
    picker.setAttribute('role','group');
    picker.setAttribute('aria-label','Choose which months to show');
    picker.innerHTML='<span class="month-picker-label">Months shown:</span>'
        +months.map(month=>`<button type="button" class="month-chip" data-toggle-month="${month}" aria-label="${month}" aria-pressed="true">${month.slice(0,3)}</button>`).join('')
        +'<button type="button" class="month-action" data-month-all="show">Show all</button>'
        +'<button type="button" class="month-action" data-month-all="hide">Hide all</button>';
    picker.addEventListener('click',event=>{
        const chip=event.target.closest('.month-chip');
        if(chip){
            const show=chip.getAttribute('aria-pressed')!=='true';
            chip.setAttribute('aria-pressed',String(show));
            setMonthVisible(wrap,chip.dataset.toggleMonth,show);
            return;
        }
        const action=event.target.closest('.month-action');
        if(action){
            const show=action.dataset.monthAll==='show';
            picker.querySelectorAll('.month-chip').forEach(item=>{
                item.setAttribute('aria-pressed',String(show));
                setMonthVisible(wrap,item.dataset.toggleMonth,show);
            });
        }
    });
    wrap.before(picker);
}
document.querySelectorAll('[data-table]').forEach(el=>{
    el.innerHTML=makeTable(el.dataset.table);
    if(setups[el.dataset.table].months===true)addMonthPicker(el);
});
document.querySelectorAll('.nav button').forEach(button=>button.addEventListener('click',()=>{
    document.querySelectorAll('.nav button').forEach(item=>{item.classList.toggle('active',item===button);if(item===button)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current')});
    document.querySelectorAll('.panel').forEach(panel=>panel.classList.toggle('active',panel.id===button.dataset.page));
}));