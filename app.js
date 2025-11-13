/*
Fully functional app.js for Attendance App.
Features:
- Uses localForage (IndexedDB) for employees and attendance storage.
- Enforces single registration per employee ID.
- Biometric abstraction that uses Capacitor community biometrics plugin when available.
- CSV export (downloads to device).
- PWA-friendly and ready to be wrapped with Capacitor to build APK.
*/

(async function(){
  // init storage
  localforage.config({name:'AttendanceApp', storeName: 'attendance_store'});
  const employeesKey = 'employees_v1';
  const attendanceKey = 'attendance_v1';

  // DOM
  const empId = document.getElementById('empId');
  const empName = document.getElementById('empName');
  const btnRegister = document.getElementById('btnRegister');
  const regMsg = document.getElementById('regMsg');

  const selId = document.getElementById('selId');
  const btnIn = document.getElementById('btnIn');
  const btnOut = document.getElementById('btnOut');
  const markMsg = document.getElementById('markMsg');

  const btnRefresh = document.getElementById('btnRefresh');
  const btnExportCsv = document.getElementById('btnExportCsv');
  const btnClearAll = document.getElementById('btnClearAll');
  const logTableBody = document.querySelector('#logTable tbody');

  // helpers
  const nowISO = ()=> new Date().toISOString();
  const loadEmployees = async()=> (await localforage.getItem(employeesKey)) || {};
  const saveEmployees = async(obj)=> localforage.setItem(employeesKey, obj);
  const loadAttendance = async()=> (await localforage.getItem(attendanceKey)) || [];
  const saveAttendance = async(arr)=> localforage.setItem(attendanceKey, arr);

  function show(el,msg,timeout=3000){ el.textContent = msg; if(timeout) setTimeout(()=>{ if(el.textContent===msg) el.textContent = '' }, timeout)}

  btnRegister.addEventListener('click', async ()=>{
    const id = empId.value.trim(); const name = empName.value.trim();
    if(!id||!name){ show(regMsg,'Enter ID & name'); return }
    const emps = await loadEmployees();
    if(emps[id]){ show(regMsg,'Employee ID already registered'); return }
    emps[id] = {employeeId:id,name,registeredAt:Date.now()};
    await saveEmployees(emps);
    empId.value=''; empName.value='';
    show(regMsg,'Registered');
    renderLog();
  });

  async function ensureRegistered(id){ const emps = await loadEmployees(); return !!emps[id] }

  // Biometric abstraction: use Capacitor plugin if available; otherwise use WebAuthn if implemented or fallback confirm.
  async function requireBiometric(){
    // Capacitor path (native)
    try{
      if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Biometrics){
        // Some plugin versions expose 'verify' or 'isAvailable' APIs.
        const plugin = window.Capacitor.Plugins.Biometrics;
        if(plugin && plugin.verify){
          const res = await plugin.verify({reason:'Authenticate to mark attendance'});
          if(res && (res.verified === true || res.success === true)) return true;
          return false;
        }
      }
    }catch(e){
      console.warn('Native biometric failed', e);
    }

    // WebAuthn could be added here for stronger web auth. For now fallback:
    return confirm('Confirm identity to mark attendance (web confirmation — for stronger security wrap as native app).');
  }

  async function mark(id,type){
    if(!id){ show(markMsg,'Enter ID'); return }
    const ok = await ensureRegistered(id);
    if(!ok){ show(markMsg,'ID not registered'); return }
    const pass = await requireBiometric();
    if(!pass){ show(markMsg,'Authentication failed'); return }
    const att = await loadAttendance();
    att.unshift({employeeId:id,type,timestamp:Date.now()});
    await saveAttendance(att);
    show(markMsg,`${type} recorded for ${id}`);
    renderLog();
  }

  btnIn.addEventListener('click', ()=> mark(selId.value.trim(),'IN'));
  btnOut.addEventListener('click', ()=> mark(selId.value.trim(),'OUT'));

  btnRefresh.addEventListener('click', renderLog);

  btnClearAll.addEventListener('click', async ()=>{
    if(!confirm('Clear all employees & attendance? This cannot be undone.')) return;
    await saveEmployees({}); await saveAttendance([]);
    renderLog(); show(regMsg,'Cleared');
  });

  btnExportCsv.addEventListener('click', async ()=>{
    const att = await loadAttendance();
    const emps = await loadEmployees();
    let csv = 'employeeId,name,type,timestamp\n';
    for(const e of att){
      const name = (emps[e.employeeId] && emps[e.employeeId].name) || '';
      csv += `${e.employeeId},"${name}",${e.type},${new Date(e.timestamp).toISOString()}\n`;
    }
    const blob = new Blob([csv],{type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download = `attendance_${(new Date()).toISOString().replace(/[:.]/g,'')}.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    show(regMsg,'CSV exported (check Downloads)');
  });

  async function renderLog(){
    const att = await loadAttendance();
    const emps = await loadEmployees();
    logTableBody.innerHTML = '';
    for(const e of att.slice(0,500)){
      const tr = document.createElement('tr');
      const name = (emps[e.employeeId] && emps[e.employeeId].name) || '';
      tr.innerHTML = `<td>${e.employeeId}</td><td>${name}</td><td>${e.type}</td><td>${new Date(e.timestamp).toLocaleString()}</td>`;
      logTableBody.appendChild(tr);
    }
  }

  // initial render
  renderLog();

  // Expose a simple debug API for capacitor bridge if needed
  window.AttendanceApp = {
    exportCsv: async ()=> { document.getElementById('btnExportCsv').click(); },
    listEmployees: async ()=> await loadEmployees(),
    listAttendance: async ()=> await loadAttendance()
  };

})();
