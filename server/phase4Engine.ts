import { 
  EloraApplication, 
  SparePart, 
  ServiceTicket, 
  CommercialQuote, 
  Invoice, 
  FieldTrip, 
  CjrReport 
} from '../src/types';

// In-Memory Stores for Phase 4
export const eloraStore = new Map<string, EloraApplication>();
export const sparesStore = new Map<string, SparePart>();
export const serviceTicketsStore = new Map<string, ServiceTicket>();
export const quotesStore = new Map<string, CommercialQuote>();
export const invoicesStore = new Map<string, Invoice>();
export const fieldTripsStore = new Map<string, FieldTrip>();
export const cjrReportsStore = new Map<string, CjrReport>();

// Seed Initial Data
export function initPhase4Stores() {
  if (eloraStore.size > 0) return;

  // 1. Seed eLORA Applications
  const initialElora: EloraApplication[] = [
    {
      id: 'ELO-101',
      instituteName: 'Apex Diagnostic & Scans',
      city: 'Madurai',
      district: 'Madurai',
      eloraId: 'TN-MDU-10294',
      applicationNo: 'APP/2026/AERB/84920',
      applicationType: 'LICENSE_RENEWAL',
      stage: 'UNDER_AERB_REVIEW',
      submissionDate: '2026-08-14',
      expiryDate: '2026-09-30',
      leadPerson: 'Gayathri',
      licenseNumber: 'AERB/RSD/TN-9402/2021',
      remarks: '5-Year periodic license renewal submitted with updated QA survey certificates.'
    },
    {
      id: 'ELO-102',
      instituteName: 'Meenakshi Mission Hospital & Research Centre',
      city: 'Madurai',
      district: 'Madurai',
      eloraId: 'TN-MDU-00381',
      applicationNo: 'APP/2026/AERB/85102',
      applicationType: 'SITE_LAYOUT_APPROVAL',
      stage: 'SUBMITTED',
      submissionDate: '2026-08-28',
      leadPerson: 'Gayathri',
      remarks: 'Cath Lab room lead shielding layout drawings & occupancy factor calculation submitted.'
    },
    {
      id: 'ELO-103',
      instituteName: 'Gowri Memorial Scan & Diagnostics',
      city: 'Theni',
      district: 'Theni',
      eloraId: 'TN-THN-04192',
      applicationNo: 'APP/2026/AERB/81092',
      applicationType: 'LICENSE_TO_OPERATE',
      stage: 'LICENSE_ISSUED',
      submissionDate: '2026-06-10',
      approvalDate: '2026-07-22',
      expiryDate: '2031-07-21',
      leadPerson: 'Gayathri',
      licenseNumber: 'AERB/RSD/TN-11849/2026',
      remarks: 'Operation license issued for Allengers 500mA Fixed X-Ray.'
    },
    {
      id: 'ELO-104',
      instituteName: 'Apollo Speciality Hospitals',
      city: 'Tirunelveli',
      district: 'Tirunelveli',
      eloraId: 'TN-TVL-00821',
      applicationNo: 'APP/2026/AERB/86014',
      applicationType: 'RSO_APPROVAL',
      stage: 'QUERY_RAISED',
      submissionDate: '2026-08-20',
      leadPerson: 'Gayathri',
      remarks: 'AERB raised query on RSO Level-1 radiological safety training certificate verification.'
    },
    {
      id: 'ELO-105',
      instituteName: 'Royal Care Super Speciality Hospital',
      city: 'Coimbatore',
      district: 'Coimbatore',
      eloraId: 'TN-CBE-01294',
      applicationNo: 'APP/2026/AERB/86219',
      applicationType: 'PROCUREMENT_NOC',
      stage: 'SUBMITTED',
      submissionDate: '2026-09-02',
      leadPerson: 'Gayathri',
      remarks: 'NOC application for importing Siemens SOMATOM 64-Slice CT Scanner.'
    }
  ];

  initialElora.forEach(app => eloraStore.set(app.id, app));

  // 2. Seed Radiology Spare Parts Inventory
  const initialSpares: SparePart[] = [
    {
      id: 'SPR-01',
      partCode: 'XRT-TOSH-E7239',
      name: 'Toshiba/Canon Rotating Anode X-Ray Tube Insert (E7239X)',
      category: 'X-Ray Tube',
      compatibleModalities: ['FIXED X-RAY', 'C-ARM'],
      compatibleOEMs: ['ALLENGERS', 'SIEMENS', 'MEDITRONICS'],
      unitPrice: 165000,
      stockQuantity: 4,
      minStockLevel: 2,
      location: 'Warehouse Shelf A-1'
    },
    {
      id: 'SPR-02',
      partCode: 'HTC-75KV-12M',
      name: 'High Voltage Shockproof Cable (75kV, 12 Meters, Federal Standard)',
      category: 'HT Cable',
      compatibleModalities: ['FIXED X-RAY'],
      compatibleOEMs: ['ALLENGERS', 'GE HEALTHCARE', 'SHIMADZU'],
      unitPrice: 18500,
      stockQuantity: 12,
      minStockLevel: 5,
      location: 'Warehouse Shelf B-3'
    },
    {
      id: 'SPR-03',
      partCode: 'COL-LAMP-24V',
      name: 'Quartz Halogen / LED Collimator Lamp (24V 150W with pre-aligned mirror)',
      category: 'Collimator Lamp',
      compatibleModalities: ['FIXED X-RAY', 'MOBILE X-RAY', 'C-ARM'],
      compatibleOEMs: ['ALLENGERS', 'SIEMENS', 'PHILIPS', 'BPL'],
      unitPrice: 3200,
      stockQuantity: 35,
      minStockLevel: 10,
      location: 'Warehouse Bin C-12'
    },
    {
      id: 'SPR-04',
      partCode: 'HSW-2STG-COIL',
      name: 'Dual Stage Coiled Exposure Hand Switch (Ready & Expose)',
      category: 'Hand Switch',
      compatibleModalities: ['FIXED X-RAY', 'MOBILE X-RAY'],
      compatibleOEMs: ['UNIVERSAL', 'ALLENGERS', 'SIEMENS'],
      unitPrice: 2800,
      stockQuantity: 28,
      minStockLevel: 8,
      location: 'Warehouse Bin C-14'
    },
    {
      id: 'SPR-05',
      partCode: 'PCB-TIM-DIGI',
      name: 'Microcontroller Solid-State Exposure Timer PCB (0.01 - 5.00s)',
      category: 'Timer / PCB',
      compatibleModalities: ['FIXED X-RAY', 'MOBILE X-RAY'],
      compatibleOEMs: ['ALLENGERS', 'MEDX'],
      unitPrice: 14500,
      stockQuantity: 6,
      minStockLevel: 3,
      location: 'Electronics Lab Cabinet E-2'
    },
    {
      id: 'SPR-06',
      partCode: 'LAD-APR-050',
      name: 'AERB-Approved Zero-Lead / Lightweight Radiation Apron (0.50mm Pb eq)',
      category: 'Lead Shielding',
      compatibleModalities: ['FIXED X-RAY', 'C-ARM', 'CATH LAB', 'CT SCANNER'],
      compatibleOEMs: ['KIRAN', 'RAD-SAFE'],
      unitPrice: 11500,
      stockQuantity: 18,
      minStockLevel: 6,
      location: 'Apparel Rack D-1'
    }
  ];

  initialSpares.forEach(sp => sparesStore.set(sp.id, sp));

  // 3. Seed Service & Breakdown Tickets
  const initialTickets: ServiceTicket[] = [
    {
      id: 'SRV-2026-081',
      ticketNo: 'SRV-81',
      instituteName: 'Saravana Hospital & Diagnostics',
      city: 'Madurai',
      equipmentModel: 'Allengers 100mA Mobile X-Ray',
      equipmentMake: 'Allengers',
      issueDescription: 'Exposure hand switch intermittent contact failure; ready LED lighting but not exposing.',
      priority: 'HIGH',
      status: 'RESOLVED',
      assignedEngineer: 'Agilan',
      createdDate: '2026-09-02',
      resolvedDate: '2026-09-03',
      sparePartsUsed: [{ partId: 'SPR-04', partName: 'Dual Stage Hand Switch', quantity: 1 }],
      charges: 4500
    },
    {
      id: 'SRV-2026-082',
      ticketNo: 'SRV-82',
      instituteName: 'Vasan Scan Centre',
      city: 'Coimbatore',
      equipmentModel: 'Siemens Multix Select DR Fixed X-Ray',
      equipmentMake: 'Siemens',
      issueDescription: 'Collimator light field lamp fused; light-to-radiation congruence test failed.',
      priority: 'NORMAL',
      status: 'ASSIGNED',
      assignedEngineer: 'Gokul',
      createdDate: '2026-09-08',
      charges: 5200
    },
    {
      id: 'SRV-2026-083',
      ticketNo: 'SRV-83',
      instituteName: 'Shifa Multi Speciality Hospital',
      city: 'Tirunelveli',
      equipmentModel: 'Allengers Rolliflex Mobile C-Arm',
      equipmentMake: 'Allengers',
      issueDescription: 'HT cable arcing near cathode connector pot; high voltage spark sound on 90kV exposure.',
      priority: 'CRITICAL',
      status: 'OPEN',
      assignedEngineer: 'Sudhakar',
      createdDate: '2026-09-09',
      charges: 24000
    }
  ];

  initialTickets.forEach(tk => serviceTicketsStore.set(tk.id, tk));

  // 4. Seed Commercial Quotes
  const initialQuotes: CommercialQuote[] = [
    {
      id: 'QT-2026-310',
      quoteNo: 'AQAS/QT/2026/310',
      quoteDate: '2026-09-01',
      instituteName: 'Krishna Diagnostics & Scans',
      city: 'Erode',
      contactPerson: 'Dr. S. K. Krishna',
      contactPhone: '9443128940',
      items: [
        { description: 'Annual Quality Assurance (QA) Radiation Testing for 500mA Fixed X-Ray as per AERB safety code', qty: 1, unitPrice: 8500, taxRate: 18, amount: 8500 },
        { description: 'AERB eLORA 5-Year Operating License Renewal Consultation & Documentation Filing', qty: 1, unitPrice: 6000, taxRate: 18, amount: 6000 }
      ],
      subTotal: 14500,
      gstAmount: 2610,
      grandTotal: 17110,
      validityDays: 30,
      status: 'ACCEPTED'
    },
    {
      id: 'QT-2026-311',
      quoteNo: 'AQAS/QT/2026/311',
      quoteDate: '2026-09-05',
      instituteName: 'Shri Ramachandra Clinic',
      city: 'Tirunelveli',
      contactPerson: 'Mr. Ramesh Babu (Admin)',
      contactPhone: '9842105821',
      items: [
        { description: 'Radiation Protection Survey & Tabletop Scatter Leakage Testing for High Frequency C-Arm', qty: 1, unitPrice: 9500, taxRate: 18, amount: 9500 },
        { description: '0.50mm Pb Equivalent Lightweight Radiation Protective Lead Apron', qty: 2, unitPrice: 11500, taxRate: 18, amount: 23000 }
      ],
      subTotal: 32500,
      gstAmount: 5850,
      grandTotal: 38350,
      validityDays: 30,
      status: 'SENT'
    }
  ];

  initialQuotes.forEach(q => quotesStore.set(q.id, q));

  // 5. Seed Invoices
  const initialInvoices: Invoice[] = [
    {
      id: 'INV-2026-401',
      invoiceNo: 'AQAS/INV/26-27/401',
      invoiceDate: '2026-08-25',
      dueDate: '2026-09-10',
      quoteNo: 'AQAS/QT/2026/295',
      instituteName: 'Sri Balaji Diagnostic Centre',
      city: 'Madurai',
      gstin: '33AABCA9124K1Z0',
      items: [
        { description: 'AERB Diagnostic X-Ray QA Testing & Calibration Job Record (CJR) Certification', qty: 1, unitPrice: 8500, amount: 8500 }
      ],
      subTotal: 8500,
      gstRate: 18,
      gstAmount: 1530,
      totalAmount: 10030,
      paymentStatus: 'PAID',
      paidAmount: 10030,
      paymentDate: '2026-08-28',
      paymentMode: 'NEFT / Bank Transfer'
    },
    {
      id: 'INV-2026-402',
      invoiceNo: 'AQAS/INV/26-27/402',
      invoiceDate: '2026-09-01',
      dueDate: '2026-09-15',
      instituteName: 'Sundaram Medical Foundation',
      city: 'Theni',
      gstin: '33AABCS4412P1ZN',
      items: [
        { description: 'Comprehensive Radiology QA Testing for 2 Units (Fixed X-Ray & C-Arm)', qty: 2, unitPrice: 8000, amount: 16000 },
        { description: 'eLORA Institution Profile Re-validation & RSO Linking', qty: 1, unitPrice: 5000, amount: 5000 }
      ],
      subTotal: 21000,
      gstRate: 18,
      gstAmount: 3780,
      totalAmount: 24780,
      paymentStatus: 'PARTIALLY_PAID',
      paidAmount: 10000,
      paymentDate: '2026-09-03',
      paymentMode: 'UPI'
    }
  ];

  initialInvoices.forEach(inv => invoicesStore.set(inv.id, inv));

  // 6. Seed Field Trips
  const initialTrips: FieldTrip[] = [
    {
      id: 'TRP-101',
      tripCode: 'TRP-SUD-26-01',
      engineerName: 'Sudhakar',
      vehicleType: 'Bike',
      startLocation: 'Chennai Office',
      destinationCenters: ['Kanchipuram Scans', 'Vellore Diagnostic Hub'],
      startDate: '2026-09-04',
      endDate: '2026-09-05',
      startKm: 14200,
      endKm: 14480,
      totalKm: 280,
      fuelCost: 840,
      tollCost: 120,
      lodgeCost: 1200,
      foodCost: 550,
      totalClaimAmount: 2710,
      status: 'APPROVED',
      approvedBy: 'Akshaya'
    },
    {
      id: 'TRP-102',
      tripCode: 'TRP-AGI-26-02',
      engineerName: 'Agilan',
      vehicleType: 'Bike',
      startLocation: 'Madurai Office',
      destinationCenters: ['Theni Scan Centre', 'Bodinayakanur Hospital'],
      startDate: '2026-09-08',
      endDate: '2026-09-09',
      startKm: 22150,
      endKm: 22390,
      totalKm: 240,
      fuelCost: 720,
      tollCost: 60,
      lodgeCost: 950,
      foodCost: 480,
      totalClaimAmount: 2210,
      status: 'SUBMITTED'
    }
  ];

  initialTrips.forEach(tr => fieldTripsStore.set(tr.id, tr));

  // 7. Seed Official AERB CJR Reports
  const initialCjrs: CjrReport[] = [
    {
      id: 'CJR-2026-001',
      cjrNo: 'AQAS/CJR/2026/001',
      reportDate: '2026-09-04',
      instituteName: 'Apex Diagnostic & Scans',
      address: '142 Bypass Road',
      city: 'Madurai',
      district: 'Madurai',
      regCode: 'MDU-481',
      equipmentType: 'Fixed Radiography X-Ray Unit',
      make: 'Allengers',
      model: 'MARS 50 Plus (500mA)',
      serialNo: 'AL-500-2021-984',
      roomNo: 'X-Ray Room #1',
      maxKvp: 150,
      maxMa: 500,
      engineerName: 'Agilan',
      dosimeterModel: 'RTI Piranha 657 Multi-function Dosimeter',
      dosimeterSerial: 'PIR-9428',
      dosimeterCalibDate: '2025-11-15 (NABL/BARC Traceable)',
      kvpTest: [
        { setKvp: 60, measuredKvp: 60.8, errorPct: 1.33, passed: true },
        { setKvp: 80, measuredKvp: 81.2, errorPct: 1.50, passed: true },
        { setKvp: 100, measuredKvp: 101.9, errorPct: 1.90, passed: true },
        { setKvp: 120, measuredKvp: 121.5, errorPct: 1.25, passed: true }
      ],
      timerTest: [
        { setTimeMs: 50, measuredTimeMs: 50.8, errorPct: 1.60, passed: true },
        { setTimeMs: 100, measuredTimeMs: 101.4, errorPct: 1.40, passed: true },
        { setTimeMs: 200, measuredTimeMs: 202.1, errorPct: 1.05, passed: true }
      ],
      radiationOutput: [
        { kvp: 80, ma: 100, timeSec: 0.1, doseMgy: 1.48, cov: 0.018, passed: true },
        { kvp: 80, ma: 100, timeSec: 0.1, doseMgy: 1.50, cov: 0.018, passed: true },
        { kvp: 80, ma: 100, timeSec: 0.1, doseMgy: 1.49, cov: 0.018, passed: true }
      ],
      hvlMmAl: 2.85,
      hvlPassed: true,
      collimatorPassed: true,
      leakageMgyHr: 0.28,
      leakagePassed: true,
      overallCompliance: 'PASS',
      status: 'DISPATCHED'
    }
  ];

  initialCjrs.forEach(c => cjrReportsStore.set(c.id, c));
  console.log('[Phase4Engine] Stores initialized successfully.');
}
