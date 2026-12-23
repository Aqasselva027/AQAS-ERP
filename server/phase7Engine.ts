import {
  RadiationIncident,
  FieldServiceReport,
  FieldToolkitItem,
  DrsInspectionAudit
} from '../src/types';

// In-Memory Stores
export const incidentsStore = new Map<string, RadiationIncident>();
export const fsrReportsStore = new Map<string, FieldServiceReport>();
export const toolkitStore = new Map<string, FieldToolkitItem>();
export const drsAuditsStore = new Map<string, DrsInspectionAudit>();

export function initPhase7Stores() {
  if (incidentsStore.size > 0) return;

  console.log('[Phase7Engine] Initializing Phase 7 enterprise data stores...');

  // 1. Seed Incidents & Overexposure Investigation Bureau (AERB Form MED-4)
  const initialIncidents: RadiationIncident[] = [
    {
      id: 'INC-2026-001',
      incidentNo: 'AQAS/INC/2026/001',
      hospitalName: 'Meenakshi Mission Hospital & Research Centre',
      city: 'Madurai',
      equipmentType: 'Cath Lab (Interventional Fluoroscopy)',
      incidentDate: '2026-02-18',
      reportedDate: '2026-02-20',
      incidentType: 'EXCESSIVE_TLD_EXPOSURE',
      severity: 'CRITICAL_REPORTABLE',
      status: 'INVESTIGATING' as any,
      workerOrPatientName: 'K. Senthil Nathan (Radiographer)',
      tldBadgeNo: 'TLD-MMH-CATH-04',
      measuredDoseMsv: 18.4,
      description: 'Q4-2025 TLD report received from Avanttec/BARC flagged 18.40 mSv on chest badge, breaching quarterly investigation trigger (> 10 mSv).',
      formMed4Submitted: true,
      aerbReferenceNo: 'AERB/RSD/MED/INC/2026/TN-481',
      rcaDetails: {
        manFactor: 'Radiographer positioned close to patient table during complex 3-hour coronary angioplasty without ceiling-suspended lead glass barrier.',
        machineFactor: 'C-Arm cine acquisition run at 30 fps rather than low-dose 15 fps pulsed fluoroscopy.',
        methodFactor: 'Staff omitted routine rotation between CT and Cath lab suites during peak clinical load.',
        environmentFactor: 'High procedure volume (14 stenting procedures in single week).',
        rootCauseSummary: 'Operator proximity to primary scatter zone without articulated ceiling shielding during extended cine-runs.'
      },
      capaActions: [
        {
          id: 'CAPA-1',
          action: 'Immediate temporary redeployment to non-radiation reporting reception for 60 days.',
          responsiblePerson: 'Dr. G. Sundar (Hospital RSO)',
          dueDate: '2026-03-01',
          status: 'COMPLETED'
        },
        {
          id: 'CAPA-2',
          action: 'Cath lab cine pulse rate reconfigured to 15 fps default; ceiling shield counter-balance serviced.',
          responsiblePerson: 'Agilan V (AQAS Service Engineer)',
          dueDate: '2026-03-10',
          status: 'COMPLETED'
        },
        {
          id: 'CAPA-3',
          action: 'Mandatory BARC Radiation Safety refresher workshop conducted for all cath lab technologists.',
          responsiblePerson: 'Dr. R. Vel (MD AQAS)',
          dueDate: '2026-03-25',
          status: 'PENDING'
        }
      ],
      medicalSurveillanceStatus: 'CBC_NORMAL'
    },
    {
      id: 'INC-2026-002',
      incidentNo: 'AQAS/INC/2026/002',
      hospitalName: 'Apollo Speciality Hospitals',
      city: 'Madurai',
      equipmentType: 'Fixed Radiography (500 mA)',
      incidentDate: '2026-03-02',
      reportedDate: '2026-03-03',
      incidentType: 'BADGE_LEFT_IN_ROOM',
      severity: 'MINOR',
      status: 'CLOSED_VERIFIED',
      workerOrPatientName: 'M. Kavitha (Senior Tech)',
      tldBadgeNo: 'TLD-APO-XR-09',
      measuredDoseMsv: 12.1,
      description: 'TLD badge inadvertently left on mobile chest stand cassette tray during continuous phantom testing and skull radiography series.',
      formMed4Submitted: true,
      aerbReferenceNo: 'AERB/RSD/TN/2026/CL-109',
      rcaDetails: {
        manFactor: 'Tech detached badge when donning apron, placed on chest stand tray and forgot to retrieve.',
        machineFactor: 'No machine failure.',
        methodFactor: 'End-of-shift TLD rack deposit protocol not strictly signed off in logbook.',
        environmentFactor: 'End of shift rush before emergency night trauma arrival.',
        rootCauseSummary: 'Spurious badge exposure confirmed via control badge differential and technologist log verification.'
      },
      capaActions: [
        {
          id: 'CAPA-1',
          action: 'Formal affidavit submitted to BARC PMS division requesting dose deduction from permanent occupational lifetime record.',
          responsiblePerson: 'Hospital RSO',
          dueDate: '2026-03-05',
          status: 'COMPLETED'
        },
        {
          id: 'CAPA-2',
          action: 'Installed magnetic TLD dock right outside room door with buzzer alarm if room key taken without badge check.',
          responsiblePerson: 'Bio-Med Head',
          dueDate: '2026-03-08',
          status: 'COMPLETED'
        }
      ],
      medicalSurveillanceStatus: 'NOT_REQUIRED'
    },
    {
      id: 'INC-2026-003',
      incidentNo: 'AQAS/INC/2026/003',
      hospitalName: 'KG Hospital & Post Graduate Medical Institute',
      city: 'Coimbatore',
      equipmentType: '128-Slice Multi-Detector CT Scanner',
      incidentDate: '2026-03-06',
      reportedDate: '2026-03-07',
      incidentType: 'TUBE_RUNAWAY_EXPOSURE',
      severity: 'MODERATE',
      status: 'SUBMITTED_TO_AERB',
      workerOrPatientName: 'Patient Scan Series (No Worker Harm)',
      tldBadgeNo: 'N/A',
      measuredDoseMsv: 0,
      description: 'Gantry exposure switch experienced micro-switch relay sticking; X-ray exposure continued for 420 ms past pre-set acquisition duration before emergency shutoff.',
      formMed4Submitted: true,
      aerbReferenceNo: 'AERB/RSD/TN/2026/HW-944',
      rcaDetails: {
        manFactor: 'Operator promptly slammed console Red Emergency Stop.',
        machineFactor: 'High-voltage tank exposure relay contact bounce and capacitor discharge latch anomaly.',
        methodFactor: 'OEM annual maintenance overdue by 45 days.',
        environmentFactor: 'Gantry room temperature elevated to 26°C due to chiller compressor short.',
        rootCauseSummary: 'Stuck solid-state relay in HV generator console due to prolonged thermal drift.'
      },
      capaActions: [
        {
          id: 'CAPA-1',
          action: 'OEM service engineer replaced High Voltage controller board and generator relay bank.',
          responsiblePerson: 'OEM Certified Specialist',
          dueDate: '2026-03-09',
          status: 'COMPLETED'
        },
        {
          id: 'CAPA-2',
          action: 'Full comprehensive AERB Periodic QA re-testing conducted by AQAS before clinical resumption.',
          responsiblePerson: 'Sudhakar S (AQAS Senior QA)',
          dueDate: '2026-03-12',
          status: 'COMPLETED'
        }
      ],
      medicalSurveillanceStatus: 'NOT_REQUIRED'
    }
  ];

  initialIncidents.forEach((inc) => incidentsStore.set(inc.id, inc));

  // 2. Seed Digital Field Service Reports (FSR) with e-Signatures
  const initialFsrs: FieldServiceReport[] = [
    {
      id: 'FSR-2026-081',
      fsrNo: 'AQAS/FSR/2026/081',
      hospitalName: 'Apollo Speciality Hospitals',
      city: 'Madurai',
      department: 'Radio-Diagnosis & CT Wing',
      equipmentModel: 'GE Optima CT660 128 Slice',
      serialNo: 'GE-CT-660-8491',
      engineerName: 'Sudhakar S',
      serviceDate: '2026-03-08',
      startTime: '09:30 AM',
      endTime: '02:45 PM',
      callType: 'PREVENTIVE_QA',
      operationalStatus: 'CERTIFIED_OPERATIONAL',
      workSummary: 'Completed full AERB SC/MED-2 periodic QA test battery: Tube voltage kVp accuracy across 80, 100, 120, 140 kVp (< 2.1% error), CTDIvol measured with 32cm PMMA phantom (Pass), Air & Water CT numbers (0.8 HU / -998 HU), Table travel indexing, and Gantry laser alignment verified.',
      checklistItems: [
        { task: 'Lead glass viewing window inspected (Zero chips/cracks)', status: 'PASS' },
        { task: 'Emergency stop buttons tested on gantry & console', status: 'PASS' },
        { task: 'X-ray warning light illuminates during exposure cycle', status: 'PASS' },
        { task: 'Patient intercom clarity & CCTV monitor functioning', status: 'PASS' },
        { task: 'Radiation scatter survey at console operator station (<0.01 mR/hr)', status: 'PASS' },
        { task: 'Chiller water inlet temperature within 18°C-22°C spec', status: 'PASS' }
      ],
      sparesUsed: [],
      engineerSignature: 'Sudhakar S. [Signed: PGP-AQAS-ENG-84920]',
      customerName: 'Dr. R. Natarajan',
      customerDesignation: 'Head of Radio-Diagnosis & RSO',
      customerSignature: 'Dr. R. Natarajan [Signed: VERIFIED-HOSP-RSO-0941]',
      customerRating: 5,
      customerComments: 'Punctual, thorough, and highly knowledgeable. All measurements explained clearly.',
      verificationToken: 'AQAS-FSR-SEC-99182410',
      timestamp: '2026-03-08T14:45:00Z'
    },
    {
      id: 'FSR-2026-082',
      fsrNo: 'AQAS/FSR/2026/082',
      hospitalName: 'Devadoss Multi Speciality Hospital',
      city: 'Madurai',
      department: 'Orthopaedic Operation Theatre 2',
      equipmentModel: 'Allengers HF 49 C-Arm',
      serialNo: 'ALL-HF49-2023-11',
      engineerName: 'Agilan V',
      serviceDate: '2026-03-09',
      startTime: '11:00 AM',
      endTime: '04:15 PM',
      callType: 'BREAKDOWN_REPAIR',
      operationalStatus: 'CERTIFIED_OPERATIONAL',
      workSummary: 'Addressed intermittent fluoroscopic exposure drop and foot switch cable abrasion. Replaced heavy-duty multi-core footswitch harness, re-soldered terminal blocks, performed entrance air kerma rate verification (18.4 mGy/min vs 25 mGy/min limit), and verified 5-minute audible timer safety reset.',
      checklistItems: [
        { task: 'Foot switch strain relief and cable integrity', status: 'PASS' },
        { task: '5-Minute audible cumulative fluoroscopy alarm', status: 'PASS' },
        { task: 'Image intensifier optical alignment & focus test', status: 'PASS' },
        { task: 'Lead apron fluoroscopy inspection on 4 OT aprons', status: 'PASS' }
      ],
      sparesUsed: [
        { partName: 'Multi-Core Heavy Duty Foot-Switch Harness', partNo: 'FS-HAR-ALL-09', qty: 1 },
        { partName: 'Terminal Block 6-Pin Connector', partNo: 'TB-6P-CON', qty: 2 }
      ],
      engineerSignature: 'Agilan V. [Signed: PGP-AQAS-ENG-91048]',
      customerName: 'Er. S. Manikandan',
      customerDesignation: 'Senior Biomedical Engineer',
      customerSignature: 'S. Manikandan [Signed: VERIFIED-BIOMED-8841]',
      customerRating: 5,
      customerComments: 'Replaced harness quickly and resolved OT downtime. Excellent job.',
      verificationToken: 'AQAS-FSR-SEC-77319920',
      timestamp: '2026-03-09T16:15:00Z'
    }
  ];

  initialFsrs.forEach((fsr) => fsrReportsStore.set(fsr.id, fsr));

  // 3. Seed Field Dosimetry Toolkit & Calibration Safety Lockout
  const initialToolkit: FieldToolkitItem[] = [
    {
      id: 'TLK-001',
      toolCode: 'AQAS-DOS-01',
      name: 'RaySafe X2 Multi-Modality QA System',
      manufacturer: 'Fluke Biomedical / RaySafe',
      model: 'X2 Base Unit with R/F & CT Sensors',
      serialNo: 'RS-X2-29184',
      category: 'MULTIMETER',
      assignedEngineer: 'Sudhakar S',
      currentLocation: 'Madurai Base Camp (South Hub)',
      calibrationAgency: 'BARC / NABL Accredited Primary Lab',
      calibrationDate: '2025-06-10',
      calibrationDueDate: '2027-06-10',
      calibrationCertificateNo: 'CAL-BARC-2025-RS-0941',
      isLockedDueToCalibration: false,
      batteryHealthPct: 94,
      lastCheckSourceReading: '0.04 mGy/s (Reference ± 1.2%)',
      status: 'READY_IN_FIELD'
    },
    {
      id: 'TLK-002',
      toolCode: 'AQAS-SURV-02',
      name: 'Fluke 451P Pressurized Ion Chamber Survey Meter',
      manufacturer: 'Fluke Biomedical',
      model: '451P-RYR High Sensitivity',
      serialNo: 'FLK-451P-84019',
      category: 'SURVEY_METER',
      assignedEngineer: 'Agilan V',
      currentLocation: 'Trichy & Tanjore Regional Route',
      calibrationAgency: 'Electronics Corporation of India Limited (ECIL)',
      calibrationDate: '2025-08-14',
      calibrationDueDate: '2027-08-14',
      calibrationCertificateNo: 'CAL-ECIL-SURV-2025-112',
      isLockedDueToCalibration: false,
      batteryHealthPct: 88,
      lastCheckSourceReading: '0.12 mR/h (Cs-137 Check Source Pass)',
      status: 'READY_IN_FIELD'
    },
    {
      id: 'TLK-003',
      toolCode: 'AQAS-ION-03',
      name: 'Radcal 10X6-3CT Computed Tomography Chamber',
      manufacturer: 'Radcal Corporation',
      model: '10X6-3CT Pencil Chamber',
      serialNo: 'RDC-10X6-0491',
      category: 'ION_CHAMBER',
      assignedEngineer: 'Sudhakar S',
      currentLocation: 'Madurai Calibration Vault',
      calibrationAgency: 'BARC Radiation Safety Systems Division',
      calibrationDate: '2024-02-10',
      calibrationDueDate: '2026-02-10', // EXPIRED!
      calibrationCertificateNo: 'CAL-BARC-2024-RDC-881',
      isLockedDueToCalibration: true, // System Lockout!
      batteryHealthPct: 100,
      lastCheckSourceReading: 'Calibration Expired by 30 days. Testing locked out.',
      status: 'LOCKED_EXPIRED_CALIBRATION'
    },
    {
      id: 'TLK-004',
      toolCode: 'AQAS-KVP-04',
      name: 'Unfors Mult-O-Meter Digital kVp & Timer Divider',
      manufacturer: 'Unfors Instruments',
      model: 'Mult-O-Meter 512',
      serialNo: 'UNF-512-9901',
      category: 'KVP_DIVIDER',
      assignedEngineer: 'Engineering Pool (Madurai)',
      currentLocation: 'Central Equipment Depot, Madurai',
      calibrationAgency: 'NABL Certified Calibration Labs India',
      calibrationDate: '2025-11-20',
      calibrationDueDate: '2027-11-20',
      calibrationCertificateNo: 'CAL-NABL-2025-UNF-441',
      isLockedDueToCalibration: false,
      batteryHealthPct: 91,
      lastCheckSourceReading: 'Accuracy ±0.5% against primary standard',
      status: 'READY_IN_FIELD'
    }
  ];

  initialToolkit.forEach((tool) => toolkitStore.set(tool.id, tool));

  // 4. Seed DRS Inspection Readiness Audits
  const initialDrsAudits: DrsInspectionAudit[] = [
    {
      id: 'DRS-2026-01',
      auditNo: 'AQAS/DRS-SIM/2026/01',
      hospitalName: 'Apollo Speciality Hospitals',
      city: 'Madurai',
      stateAgency: 'TAMIL_NADU_DRS',
      leadInspectorName: 'Dr. R. Vel (Medical Physicist / Lead Auditor)',
      hospitalRsoName: 'Dr. R. Natarajan',
      auditDate: '2026-03-05',
      readinessScorePct: 94,
      verdict: 'READY_FOR_DRS',
      checklist: [
        {
          id: 'D1',
          category: 'Statutory Licensing',
          question: 'Are all diagnostic radiology equipment licenses in eLORA valid and not expired?',
          aerbReference: 'AERB/SC/MED-2 § 3.1',
          status: 'COMPLIANT',
          evidenceDoc: 'eLORA License Reg: AERB/RSD/TN-MDU-2023-9081 (Valid till 2028)',
          remarks: 'All 8 units active in eLORA dashboard.'
        },
        {
          id: 'D2',
          category: 'Statutory Licensing',
          question: 'Is an approved Radiological Safety Officer (RSO) nominated with formal AERB approval letter on display?',
          aerbReference: 'Atomic Energy Rules 2004, Rule 19',
          status: 'COMPLIANT',
          evidenceDoc: 'AERB RSO Approval Order No. AERB/RSD/RSO-L2/2024/774',
          remarks: 'Dr. Natarajan certificate valid till Oct 2027.'
        },
        {
          id: 'D3',
          category: 'Physical Protection & Signage',
          question: 'Are bilingual warning signs (Trefoil symbol in English & Tamil) and Warning Red Indicator lights active?',
          aerbReference: 'AERB/SC/MED-2 § 6.4',
          status: 'COMPLIANT',
          evidenceDoc: 'Physical inspection photos attached in vault',
          remarks: 'Warning lights wired to X-ray generator contactor.'
        },
        {
          id: 'D4',
          category: 'Room Shielding & Structure',
          question: 'Is the lead glass viewing window minimum 1.5 mm Pb eq (General X-ray) or 2.0 mm Pb eq (CT)?',
          aerbReference: 'AERB/SC/MED-2 § 6.2',
          status: 'COMPLIANT',
          evidenceDoc: 'OEM Lead Glass Certificate Schott RD-50 2.0mm Pb',
          remarks: 'No gaps or beam streaming detected.'
        },
        {
          id: 'D5',
          category: 'Periodic QA Testing',
          question: 'Are Periodic Quality Assurance test certificates available for all equipment within 2-year periodicity?',
          aerbReference: 'AERB/SC/MED-2 § 7.1',
          status: 'COMPLIANT',
          evidenceDoc: 'AQAS CJR Certificate Series AQAS/CJR/2025/110-118',
          remarks: 'All equipment tested in last 8 months.'
        },
        {
          id: 'D6',
          category: 'Personnel Monitoring',
          question: 'Are CaSO4:Dy TLD badges assigned to all radiation workers with updated quarterly dose reports filed?',
          aerbReference: 'AERB Safety Guide SG/G-1 § 4.2',
          status: 'COMPLIANT',
          evidenceDoc: 'Avanttec PMS Dose Ledger Q4-2025',
          remarks: 'All doses below 1.5 mSv quarterly.'
        },
        {
          id: 'D7',
          category: 'Protective Apparel',
          question: 'Are lead aprons and thyroid shields fluoroscopically inspected annually with inspection tags attached?',
          aerbReference: 'IEC 61331-3 & AERB Safety Directive',
          status: 'GAP_FOUND',
          evidenceDoc: 'PRPE Register 2026',
          remarks: '1 thyroid collar (APX-CT-TH02) had small seam tear; condemned and replaced with new 0.5mm Pb collar.'
        },
        {
          id: 'D8',
          category: 'Local Rules & Emergency Protocol',
          question: 'Are written Local Radiation Protection Rules and AERB Emergency Phone Numbers displayed at the console?',
          aerbReference: 'AERB Safety Code § 8.1',
          status: 'COMPLIANT',
          evidenceDoc: 'Laminated console placards',
          remarks: 'Bilingual emergency instructions framed at console.'
        }
      ],
      criticalFlags: ['Verify replacement thyroid shield invoice has been uploaded to DRS compliance folder before inspection.']
    }
  ];

  initialDrsAudits.forEach((audit) => drsAuditsStore.set(audit.id, audit));
}

// Statistics Helpers
export function getPhase7Stats() {
  const incidents = Array.from(incidentsStore.values());
  const fsrs = Array.from(fsrReportsStore.values());
  const tools = Array.from(toolkitStore.values());
  const audits = Array.from(drsAuditsStore.values());

  const openIncidents = incidents.filter((i) => i.status !== 'CLOSED_VERIFIED').length;
  const lockedTools = tools.filter((t) => t.isLockedDueToCalibration).length;
  const avgDrsScore = audits.length > 0 ? Math.round(audits.reduce((acc, a) => acc + a.readinessScorePct, 0) / audits.length) : 100;

  return {
    totalIncidents: incidents.length,
    openIncidents,
    totalFsrCount: fsrs.length,
    totalToolkitCount: tools.length,
    lockedToolsCount: lockedTools,
    avgDrsScore
  };
}
