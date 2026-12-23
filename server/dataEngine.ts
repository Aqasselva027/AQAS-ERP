import { Institute, Equipment, TaskItem, QaPendingItem, DashboardStats } from '../src/types';

const SPREADSHEET_ID = '1AY5kmPFfniz2CEQo3qcTodA3oMaY40k3I9T3YxUe32g';

// In-memory stores
export const institutesStore = new Map<string, Institute>();
export const equipmentStore = new Map<string, Equipment>();
export const tasksStore = new Map<string, TaskItem>();
export const qaPendingStore = new Map<string, QaPendingItem>();

export let isDataLoaded = false;
export let lastSyncTime: string | null = null;
export let syncError: string | null = null;

function parseGvizDate(val: any): string {
  if (!val) return '';
  if (typeof val === 'string') {
    const match = val.match(/Date\((\d+),(\d+),(\d+)\)/);
    if (match) {
      const year = match[1];
      const month = String(Number(match[2]) + 1).padStart(2, '0');
      const day = String(match[3]).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
    return val;
  }
  return String(val);
}

function normalizeStr(val: any): string {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

async function fetchSheetJson(sheetName: string): Promise<any> {
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?sheet=${encodeURIComponent(sheetName)}&tqx=out:json`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    const text = await res.text();
    const jsonStr = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
    return JSON.parse(jsonStr);
  } catch (err: any) {
    clearTimeout(timeout);
    throw err;
  }
}

export async function loadSheetData(): Promise<{ success: boolean; stats: any }> {
  try {
    console.log('[DataEngine] Initiating live sync from Google Spreadsheet...');
    
    // 1. Fetch INSTITUTE_MASTER
    const instData = await fetchSheetJson('INSTITUTE_MASTER');
    const instCols = instData.table.cols.map((c: any) => c ? c.label : '');
    const colIdx = (name: string) => instCols.indexOf(name);

    institutesStore.clear();

    instData.table.rows.forEach((r: any, idx: number) => {
      const c = r.c;
      const getVal = (name: string) => {
        const i = colIdx(name);
        return i >= 0 && c[i] ? c[i].v : null;
      };

      const aqasId = normalizeStr(getVal('AQAS_ID')) || `INST-${idx + 1}`;
      const hospitalName = normalizeStr(getVal('HOSPITAL_NAME')) || 'Unnamed Center';
      const region = normalizeStr(getVal('REG')) || 'TN';
      const district = normalizeStr(getVal('DISTRICT')) || '';
      const cityTown = normalizeStr(getVal('CITY/TOWN')) || district;

      const inst: Institute = {
        id: aqasId,
        aqasId,
        hospitalName,
        region,
        code: getVal('CODE') || '',
        address1: normalizeStr(getVal('ADDRESS1')),
        address2: normalizeStr(getVal('ADDRESS2')),
        cityTown,
        district,
        pincode: getVal('PINCODE') || '',
        username: normalizeStr(getVal('USERNAME')),
        password: normalizeStr(getVal('PASSWORD')),
        hospitalContactNo: normalizeStr(getVal('HOSPITAL_CONTACT_NO')),
        drContact: normalizeStr(getVal('DR_CONTACT')),
        technicianContact: normalizeStr(getVal('TECHNICIAN_CONTACT')),
        customerEmailId: normalizeStr(getVal('CUSTOMER_EMAIL_ID')),
        instEmailId: normalizeStr(getVal('INST_EMAIL_ID')),
        eloraEmailId: normalizeStr(getVal('E_LORA_EMAILID')),
        eloraContactNo: getVal('E_LORA_CONTACT_NO') || '',
        rsoUserName: normalizeStr(getVal('RSO_User_Name')),
        rsoPassword: normalizeStr(getVal('RSO_Password')),
        rsoRegNo: normalizeStr(getVal('RSO_REG_NO')),
        rsoApprovalDate: parseGvizDate(getVal('RSO_Approval_Date')),
        institutePmsNo: getVal('Institute_PMS_No') || '',
        dateOfSafetyStatus: normalizeStr(getVal('Date_of_Safety_Status')),
        nabhStatus: normalizeStr(getVal('NABH_STATUS')),
        serviceStatus: normalizeStr(getVal('SERVICE_STATUS')),
        equipmentCount: 0,
      };

      institutesStore.set(aqasId, inst);
    });

    console.log(`[DataEngine] Loaded ${institutesStore.size} institutes.`);

    // 2. Fetch EQUIPMENT_MASTER
    const eqData = await fetchSheetJson('EQUIPMENT_MASTER');
    const eqCols = eqData.table.cols.map((c: any) => c ? c.label : '');
    const eqIdx = (name: string) => eqCols.indexOf(name);

    equipmentStore.clear();

    eqData.table.rows.forEach((r: any, idx: number) => {
      const c = r.c;
      const getVal = (name: string) => {
        const i = eqIdx(name);
        return i >= 0 && c[i] ? c[i].v : null;
      };

      const eqId = normalizeStr(getVal('Equipment_ID')) || `EQ-${String(idx + 1).padStart(5, '0')}`;
      const aqasId = normalizeStr(getVal('AQAS_ID'));
      const hospitalName = normalizeStr(getVal('HOSPITAL_NAME')) || 'Hospital Diagnostic Center';
      const eqType = normalizeStr(getVal('Equipment_Type')) || 'DIAGNOSTIC X-RAY';
      const eqMake = normalizeStr(getVal('Equipment_Make')) || 'GENERIC';
      const eqModel = normalizeStr(getVal('Equipment_Model')) || 'STANDARD';
      const eqStatus = normalizeStr(getVal('Equipment_Status')) || 'LICENCED';

      const eq: Equipment = {
        id: eqId,
        equipmentId: eqId,
        aqasId,
        hospitalName,
        region: normalizeStr(getVal('REG')) || 'TN',
        code: getVal('CODE') || '',
        equipmentType: eqType.toUpperCase(),
        equipmentMake: eqMake.toUpperCase(),
        equipmentModel: eqModel,
        equipmentStatus: eqStatus.toUpperCase(),
        equipmentLicenseDate: parseGvizDate(getVal('Equipment_License_date')),
        qa2026: normalizeStr(getVal('Equp_QA_-2026')),
        qa2025: normalizeStr(getVal('Equp_QA_-2025')),
        qa2024: normalizeStr(getVal('Equp_QA_-2024')),
        qa2023OrBefore: normalizeStr(getVal('Equp_QA_-2023_or_Before')),
      };

      equipmentStore.set(eqId, eq);

      // Increment institute equipmentCount
      if (aqasId && institutesStore.has(aqasId)) {
        const inst = institutesStore.get(aqasId)!;
        inst.equipmentCount = (inst.equipmentCount || 0) + 1;
      }
    });

    console.log(`[DataEngine] Loaded ${equipmentStore.size} equipment units.`);

    // 3. Fetch Tasks
    const taskData = await fetchSheetJson('Tasks');
    const taskCols = taskData.table.cols.map((c: any) => c ? c.label : '');
    const tIdx = (name: string) => taskCols.indexOf(name);

    tasksStore.clear();

    taskData.table.rows.forEach((r: any, idx: number) => {
      const c = r.c;
      const getVal = (name: string) => {
        const i = tIdx(name);
        return i >= 0 && c[i] ? c[i].v : null;
      };

      const taskCode = normalizeStr(getVal('TASK CODE')) || `TSK-${String(idx + 1).padStart(5, '0')}`;
      let rawStatus = normalizeStr(getVal('TASK STATUS')).toUpperCase();
      let status: 'PENDING' | 'SCHEDULED' | 'IN PROGRESS' | 'WORK DONE' | 'CANCELLED' = 'PENDING';
      if (rawStatus.includes('DONE') || rawStatus.includes('COMPLET')) status = 'WORK DONE';
      else if (rawStatus.includes('PROGRESS')) status = 'IN PROGRESS';
      else if (rawStatus.includes('SCHED')) status = 'SCHEDULED';
      else if (rawStatus.includes('CANCEL')) status = 'CANCELLED';

      let rawPay = normalizeStr(getVal('PAYMENT STATUS')).toUpperCase();
      let payStatus: 'PAID' | 'PENDING' | 'ADVANCE' | 'NOT REQUIRED' = 'PENDING';
      if (rawPay.includes('PAID')) payStatus = 'PAID';
      else if (rawPay.includes('ADVANCE')) payStatus = 'ADVANCE';
      else if (rawPay.includes('NOT') || rawPay.includes('N/A')) payStatus = 'NOT REQUIRED';

      const task: TaskItem = {
        id: taskCode,
        taskCode,
        date: parseGvizDate(getVal('DATE')),
        enquiries: normalizeStr(getVal('ENQUERIES')),
        taskStatus: status,
        instituteRegCodeDistrict: normalizeStr(getVal('OUR INSTITUTE-REG-CODE-DISTRICT')),
        city: normalizeStr(getVal('CITY')),
        district: normalizeStr(getVal('DISTRICT')),
        contactPerson: normalizeStr(getVal('CONTACT PERSON')),
        contactNo: getVal('CONTACT NO') || '',
        enqueryBy: normalizeStr(getVal('ENQUERY BY')),
        taskReceived: normalizeStr(getVal('TASK RECEIVED')),
        departmentStatus: normalizeStr(getVal('DEPARTMENT STATUS')),
        taskAssignee: normalizeStr(getVal('TASK ASSIGNEE')),
        department: normalizeStr(getVal('DEPARTMENT')),
        paymentStatus: payStatus,
        paymentMode: normalizeStr(getVal('PAYMENT MODE')),
        paidDate: parseGvizDate(getVal('PAID DATE')),
        reportDispatch: normalizeStr(getVal('REPORT DISPATCH')),
        enquiriesBriefly: normalizeStr(getVal('ENQUERIES BRIEFLY')),
        equipmentDetails: normalizeStr(getVal('EQUIPMENT DETAILS')),
        qaReq: normalizeStr(getVal('QA REQ')),
        qaDone: normalizeStr(getVal('QA DONE')),
        qaDate: parseGvizDate(getVal('QA DATE')),
        invoiceNo: normalizeStr(getVal('INVOICE NO')),
        invoiceAmount: typeof getVal('INVOICE AMOUNT') === 'number' ? getVal('INVOICE AMOUNT') : undefined,
        paidAmount: typeof getVal('PAID AMOUNT') === 'number' ? getVal('PAID AMOUNT') : undefined,
      };

      tasksStore.set(taskCode, task);
    });

    console.log(`[DataEngine] Loaded ${tasksStore.size} tasks.`);

    // 4. Fetch QA PENDING CENTRE
    const qaData = await fetchSheetJson('QA PENDING CENTRE');
    const qaCols = qaData.table.cols.map((c: any) => c ? c.label : '');
    const qIdx = (name: string) => qaCols.indexOf(name);

    qaPendingStore.clear();

    qaData.table.rows.forEach((r: any, idx: number) => {
      const c = r.c;
      const getVal = (name: string) => {
        const i = qIdx(name);
        return i >= 0 && c[i] ? c[i].v : null;
      };

      const hospitalName = normalizeStr(getVal('HOSPITAL NAME')) || 'Diagnostic Hospital';
      const id = `QA-PEND-${idx + 1}`;

      const item: QaPendingItem = {
        id,
        serNo: getVal('ser.no') || (idx + 1),
        hospitalName,
        city: normalizeStr(getVal('CITY')),
        indexNo: getVal('INDEX NO') || undefined,
        reg: normalizeStr(getVal('REG')) || 'TN',
        noOfEquip: Number(getVal('NO OF EQUIP')) || 1,
        cjr: getVal('CJR') || undefined,
        reportNo: getVal('REPORT NO') || undefined,
        equipmentDetails: normalizeStr(getVal('EQUIPMENT DETAILS')),
        qaDate: parseGvizDate(getVal('QA DATE')),
        todayDate: parseGvizDate(getVal('TODAY DATE')),
        pendingDays: Number(getVal('PENDING DAYS')) || 0,
        paymentStatus: normalizeStr(getVal('PAYMENT STATUS')),
        reportSendingStatus: normalizeStr(getVal('REPORT SENDING STATUS')),
        dispatchDate: parseGvizDate(getVal('DISPATCH DATE')),
      };

      qaPendingStore.set(id, item);
    });

    console.log(`[DataEngine] Loaded ${qaPendingStore.size} QA pending centers.`);

    isDataLoaded = true;
    lastSyncTime = new Date().toISOString();
    syncError = null;

    return {
      success: true,
      stats: {
        institutes: institutesStore.size,
        equipment: equipmentStore.size,
        tasks: tasksStore.size,
        qaPending: qaPendingStore.size,
        lastSync: lastSyncTime
      }
    };
  } catch (error: any) {
    console.error('[DataEngine] Failed to load data from Google Sheets:', error);
    syncError = error.message;
    
    // Ensure we have fallback dummy data if completely empty
    if (institutesStore.size === 0) {
      seedFallbackData();
    }
    return {
      success: false,
      stats: {
        error: error.message,
        institutes: institutesStore.size,
        equipment: equipmentStore.size,
        tasks: tasksStore.size,
      }
    };
  }
}

function seedFallbackData() {
  console.log('[DataEngine] Seeding initial operational fallback data...');
  const sampleInstitutes: Institute[] = [
    {
      id: 'OURLADYOFPILLARHOSPITAL-TVL-1',
      aqasId: 'OURLADYOFPILLARHOSPITAL-TVL-1',
      hospitalName: 'OUR LADY OF PILLAR HOSPITAL',
      region: 'TVL',
      code: 1,
      address1: 'ANJUKUTTUVILAI',
      cityTown: 'ANJUKUTTUVILAI',
      district: 'KANYAKUMARI',
      pincode: 629702,
      username: 'SR99240',
      password: 'AQASaqas1$',
      hospitalContactNo: '04652-246519, 9791226938',
      drContact: 'MANAGER-JESSY -7598974257',
      technicianContact: 'SIS -DERLIN',
      instEmailId: 'pillarkkhospital@gmail.com',
      dateOfSafetyStatus: '18/01/2020',
      equipmentCount: 2
    },
    {
      id: 'APEXSCANS-MDU-12',
      aqasId: 'APEXSCANS-MDU-12',
      hospitalName: 'APEX DIAGNOSTIC & SCANS',
      region: 'MDU',
      code: 12,
      address1: 'K.K. NAGAR MAIN ROAD',
      cityTown: 'MADURAI',
      district: 'MADURAI',
      pincode: 625020,
      username: 'APEXMDU88',
      password: 'ApexScan2026$',
      hospitalContactNo: '0452-2589001',
      drContact: 'DR. SENTHIL - 9842144550',
      technicianContact: 'MURUGAN - 9443211090',
      instEmailId: 'apexscansmadurai@gmail.com',
      equipmentCount: 3
    }
  ];

  sampleInstitutes.forEach(i => institutesStore.set(i.id, i));
  isDataLoaded = true;
}

// Data query & mutation helpers
export function getInstitutesFiltered(opts: {
  search?: string;
  region?: string;
  district?: string;
  page?: number;
  limit?: number;
  viewSecrets?: boolean;
}) {
  let list = Array.from(institutesStore.values());

  if (opts.region) {
    list = list.filter(i => i.region.toUpperCase() === opts.region!.toUpperCase());
  }
  if (opts.district) {
    list = list.filter(i => (i.district || '').toLowerCase().includes(opts.district!.toLowerCase()));
  }
  if (opts.search) {
    const q = opts.search.toLowerCase().trim();
    list = list.filter(i => 
      i.hospitalName.toLowerCase().includes(q) ||
      i.aqasId.toLowerCase().includes(q) ||
      (i.cityTown || '').toLowerCase().includes(q) ||
      (i.district || '').toLowerCase().includes(q)
    );
  }

  const total = list.length;
  const page = Math.max(1, opts.page || 1);
  const limit = Math.min(100, Math.max(1, opts.limit || 25));
  const totalPages = Math.ceil(total / limit) || 1;
  const start = (page - 1) * limit;
  const paginated = list.slice(start, start + limit);

  // Redact secrets if not permitted
  const sanitized = paginated.map(inst => {
    if (opts.viewSecrets) return inst;
    return {
      ...inst,
      password: inst.password ? '••••••••' : '',
      rsoPassword: inst.rsoPassword ? '••••••••' : '',
    };
  });

  // Extract unique regions and districts for filters
  const regions = Array.from(new Set(Array.from(institutesStore.values()).map(i => i.region))).filter(Boolean).sort();
  const districts = Array.from(new Set(Array.from(institutesStore.values()).map(i => i.district))).filter(Boolean).sort();

  return {
    institutes: sanitized,
    total,
    page,
    limit,
    totalPages,
    regions,
    districts,
  };
}

export function getInstituteDetails(id: string, viewSecrets = false) {
  const inst = institutesStore.get(id);
  if (!inst) return null;

  const equipment = Array.from(equipmentStore.values()).filter(e => e.aqasId === inst.aqasId);
  const tasks = Array.from(tasksStore.values()).filter(t => 
    t.instituteRegCodeDistrict.toLowerCase().includes(inst.hospitalName.toLowerCase().slice(0, 8)) ||
    t.instituteRegCodeDistrict.toLowerCase().includes(inst.aqasId.toLowerCase())
  );

  const safeInst = viewSecrets ? inst : {
    ...inst,
    password: inst.password ? '••••••••' : '',
    rsoPassword: inst.rsoPassword ? '••••••••' : '',
  };

  return {
    institute: safeInst,
    equipment,
    tasks,
  };
}

export function getEquipmentFiltered(opts: {
  search?: string;
  type?: string;
  make?: string;
  status?: string;
  aqasId?: string;
  page?: number;
  limit?: number;
}) {
  let list = Array.from(equipmentStore.values());

  if (opts.aqasId) {
    list = list.filter(e => e.aqasId === opts.aqasId);
  }
  if (opts.type) {
    list = list.filter(e => e.equipmentType.toUpperCase().includes(opts.type!.toUpperCase()));
  }
  if (opts.make) {
    list = list.filter(e => e.equipmentMake.toUpperCase().includes(opts.make!.toUpperCase()));
  }
  if (opts.status) {
    list = list.filter(e => e.equipmentStatus.toUpperCase() === opts.status!.toUpperCase());
  }
  if (opts.search) {
    const q = opts.search.toLowerCase().trim();
    list = list.filter(e =>
      e.equipmentId.toLowerCase().includes(q) ||
      e.hospitalName.toLowerCase().includes(q) ||
      e.equipmentMake.toLowerCase().includes(q) ||
      e.equipmentModel.toLowerCase().includes(q) ||
      e.equipmentType.toLowerCase().includes(q)
    );
  }

  const total = list.length;
  const page = Math.max(1, opts.page || 1);
  const limit = Math.min(100, Math.max(1, opts.limit || 25));
  const totalPages = Math.ceil(total / limit) || 1;
  const start = (page - 1) * limit;
  const paginated = list.slice(start, start + limit);

  const types = Array.from(new Set(Array.from(equipmentStore.values()).map(e => e.equipmentType))).filter(Boolean).sort();
  const makes = Array.from(new Set(Array.from(equipmentStore.values()).map(e => e.equipmentMake))).filter(Boolean).sort();

  return {
    equipment: paginated,
    total,
    page,
    limit,
    totalPages,
    types,
    makes,
  };
}

export function getTasksFiltered(opts: {
  search?: string;
  assignee?: string;
  department?: string;
  status?: string;
  paymentStatus?: string;
  page?: number;
  limit?: number;
}) {
  let list = Array.from(tasksStore.values());

  if (opts.assignee) {
    const a = opts.assignee.toLowerCase().trim();
    list = list.filter(t => t.taskAssignee.toLowerCase().includes(a));
  }
  if (opts.department) {
    list = list.filter(t => t.department.toLowerCase().includes(opts.department!.toLowerCase()));
  }
  if (opts.status) {
    list = list.filter(t => t.taskStatus === opts.status);
  }
  if (opts.paymentStatus) {
    list = list.filter(t => t.paymentStatus === opts.paymentStatus);
  }
  if (opts.search) {
    const q = opts.search.toLowerCase().trim();
    list = list.filter(t =>
      t.taskCode.toLowerCase().includes(q) ||
      t.instituteRegCodeDistrict.toLowerCase().includes(q) ||
      t.enquiries.toLowerCase().includes(q) ||
      t.city.toLowerCase().includes(q) ||
      t.district.toLowerCase().includes(q) ||
      t.taskAssignee.toLowerCase().includes(q)
    );
  }

  const total = list.length;
  const page = Math.max(1, opts.page || 1);
  const limit = Math.min(100, Math.max(1, opts.limit || 25));
  const totalPages = Math.ceil(total / limit) || 1;
  const start = (page - 1) * limit;
  const paginated = list.slice(start, start + limit);

  const assignees = Array.from(new Set(Array.from(tasksStore.values()).map(t => t.taskAssignee))).filter(Boolean).sort();
  const departments = Array.from(new Set(Array.from(tasksStore.values()).map(t => t.department))).filter(Boolean).sort();

  return {
    tasks: paginated,
    total,
    page,
    limit,
    totalPages,
    assignees,
    departments,
  };
}

export function calculateDashboardStats(): DashboardStats {
  const allTasks = Array.from(tasksStore.values());
  const allEq = Array.from(equipmentStore.values());

  // Equipment by type counts
  const typeMap: Record<string, number> = {};
  allEq.forEach(e => {
    let t = e.equipmentType.trim().toUpperCase() || 'OTHER';
    if (t.includes('FIXED')) t = 'FIXED X-RAY';
    else if (t.includes('C-ARM')) t = 'C-ARM';
    else if (t.includes('CT')) t = 'CT SCANNER';
    else if (t.includes('MOBILE')) t = 'MOBILE X-RAY';
    else if (t.includes('MAMMO')) t = 'MAMMOGRAPHY';
    else if (t.includes('DENTAL') || t.includes('OPG') || t.includes('CBCT')) t = 'DENTAL / OPG';
    else if (t.includes('CATH')) t = 'CATH LAB';
    typeMap[t] = (typeMap[t] || 0) + 1;
  });

  const equipmentByType = Object.entries(typeMap)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);

  // Equipment by make counts
  const makeMap: Record<string, number> = {};
  allEq.forEach(e => {
    const m = e.equipmentMake.trim().toUpperCase() || 'GENERIC';
    makeMap[m] = (makeMap[m] || 0) + 1;
  });

  const equipmentByMake = Object.entries(makeMap)
    .map(([make, count]) => ({ make, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Regional breakdown
  const regMap: Record<string, number> = {};
  Array.from(institutesStore.values()).forEach(i => {
    const r = (i.region || 'TN').trim().toUpperCase();
    regMap[r] = (regMap[r] || 0) + 1;
  });

  const regionalDistribution = Object.entries(regMap)
    .map(([region, count]) => ({ region, count }))
    .sort((a, b) => b.count - a.count);

  // Workload by assignee
  const assigneeMap: Record<string, { total: number; done: number; pending: number }> = {};
  allTasks.forEach(t => {
    const a = t.taskAssignee.trim().toUpperCase() || 'UNASSIGNED';
    if (!assigneeMap[a]) assigneeMap[a] = { total: 0, done: 0, pending: 0 };
    assigneeMap[a].total++;
    if (t.taskStatus === 'WORK DONE') assigneeMap[a].done++;
    else assigneeMap[a].pending++;
  });

  const tasksByAssignee = Object.entries(assigneeMap)
    .map(([assignee, stats]) => ({ assignee, ...stats }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);

  return {
    totalInstitutes: institutesStore.size,
    totalEquipment: equipmentStore.size,
    totalTasks: tasksStore.size,
    qaPendingCenters: qaPendingStore.size,
    completedTasks: allTasks.filter(t => t.taskStatus === 'WORK DONE').length,
    inProgressTasks: allTasks.filter(t => t.taskStatus === 'IN PROGRESS').length,
    scheduledTasks: allTasks.filter(t => t.taskStatus === 'SCHEDULED' || t.taskStatus === 'PENDING').length,
    equipmentByType,
    equipmentByMake,
    tasksByAssignee,
    regionalDistribution,
    recentTasks: allTasks.slice(0, 10),
  };
}
