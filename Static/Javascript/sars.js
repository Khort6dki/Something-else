
const months=['March','April','May','June','July','August','September','October','November','December','January','February'];
const setups={
    monthly:{first:'Business name',months:true,notes:true},
    emp501:{first:'Business name',year:true,months:true,notes:true},
    vatA:{first:'Business name',months:['March','May','July','September','November','January']},
    vatB:{first:'Business name',months:['April','June','August','October','December','February']},
    'annual-business':{first:'Business name',year:true,notes:true},
    'annual-person':{first:'Individual name',year:true,notes:true},
    'monthly-business':{first:'Business name',months:true}
};
function makeTable(type){
    const config=setups[type], periodMonths=config.months===true?months:config.months||[];
    const headers=[config.first,...(config.year?['Year of assessment']:[]),...periodMonths,...(config.notes?['Notes']:[])];
    const th=headers.map(label=>`<th scope="col">${label}</th>`).join('');
    const cells=headers.map(label=>{
        if(label===config.first)return `<td><input class="business" aria-label="${label}" placeholder="Enter ${label.toLowerCase()}"></td>`;
        if(label==='Year of assessment')return '<td><input class="year" aria-label="Year of assessment" placeholder="e.g. 2025"></td>';
        if(label==='Notes')return '<td><input class="notes" aria-label="Notes" placeholder="Add notes"></td>';
        return `<td><select aria-label="${label} status"><option>Not started</option><option>In progress</option><option>Complete</option></select></td>`;
    }).join('');
    return `<table><thead><tr>${th}</tr></thead><tbody><tr>${cells}</tr></tbody></table>`;
}
document.querySelectorAll('[data-table]').forEach(el=>{el.innerHTML=makeTable(el.dataset.table)});
document.querySelectorAll('.nav button').forEach(button=>button.addEventListener('click',()=>{
    document.querySelectorAll('.nav button').forEach(item=>{item.classList.toggle('active',item===button);if(item===button)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current')});
    document.querySelectorAll('.panel').forEach(panel=>panel.classList.toggle('active',panel.id===button.dataset.page));
}));

