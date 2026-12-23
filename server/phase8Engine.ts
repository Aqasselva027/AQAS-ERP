import {
  PatientDoseAuditRecord,
  AerbAccreditationDossier,
  StaffCompetencyProfile,
  FieldRouteCircuit,
  TadaExpenseClaim,
  ShieldingInventoryItem,
  ShieldingPurchaseOrder
} from '../src/types';

// In-Memory Stores
export const patientDoseRecordsStore = new Map<string, PatientDoseAuditRecord>();
export const aerbAccreditationStore = new Map<string, AerbAccreditationDossier>();
export const staffCompetencyStore = new Map<string, StaffCompetencyProfile>();
export const fieldRouteCircuitsStore = new Map<string, FieldRouteCircuit>();
export const tadaClaimsStore = new Map<string, TadaExpenseClaim>();
export const shieldingInventoryStore = new Map<string, ShieldingInventoryItem>();
export const shieldingPoStore = new Map<string, ShieldingPurchaseOrder>();

export function initPhase8Stores() {
  if (patientDoseRecordsStore.size > 0) return;

  console.log('[Phase8Engine] Initializing Phase 8 Enterprise Medical Physics & Logistics stores...');

  // 1. Seed Patient Dose Optimization & DRL Benchmarks
  const initialDoseRecords: PatientDoseAuditRecord[] = [
    {
      id: 'DOSE-2026-001',
      auditCode: 'AQAS/DRL/2026/CT-01',
      hospitalName: 'Meenakshi Mission Hospital & Research Centre',
      equipmentModel: 'GE Revolution EVO 128 Slice CT',
      modality: 'CT_SCAN',
      protocolName: 'Adult Head CT (Routine Non-Contrast)',
      patientCategory: 'ADULT',
      sampleSize: 50,
      recordedMedianDose: 880,
      recordedP75Dose: 940,
      doseUnit: 'mGy*cm',
      nationalDrlBenchmark: 1050,
      icrpBenchmark: 1000,
      aerbStatus: 'WITHIN_NATIONAL_DRL',
      variancePct: -10.5,
      auditDate: '2026-03-01',
      medicalPhysicistSignOff: 'Dr. R. Vel (Medical Physicist / RSO-III)',
      optimizationRecommendations: [
        'Maintain automatic tube current modulation (SmartmA) protocol.',
        'Adaptive Statistical Iterative Reconstruction (ASiR-V) set at 40% target level.',
        'Routine scan range restricted to Skull Base to Vertex.'
      ]
    },
    {
      id: 'DOSE-2026-002',
      auditCode: 'AQAS/DRL/2026/CT-02',
      hospitalName: 'Christian Medical College (CMC)',
      equipmentModel: 'Siemens Somatom Force Dual Source CT',
      modality: 'CT_SCAN',
      protocolName: 'Abdomen-Pelvis Contrast CT',
      patientCategory: 'ADULT',
      sampleSize: 45,
      recordedMedianDose: 735,
      recordedP75Dose: 810,
      doseUnit: 'mGy*cm',
      nationalDrlBenchmark: 780,
      icrpBenchmark: 750,
      aerbStatus: 'OPTIMIZATION_REQUIRED',
      variancePct: 3.8,
      auditDate: '2026-02-24',
      medicalPhysicistSignOff: 'Dr. R. Vel (Medical Physicist / RSO-III)',
      optimizationRecommendations: [
        'Review portal venous phase collimation to avoid scan overlap into lower thorax.',
        'Increase CARE Dose4D target noise index from 14 to 16 for routine hepatic screening.',
        'Implement Tin-filtered (Sn100kV) low-dose protocol for non-contrast stone screening.'
      ]
    },
    {
      id: 'DOSE-2026-003',
      auditCode: 'AQAS/DRL/2026/CATH-01',
      hospitalName: 'Apollo Speciality Hospitals',
      equipmentModel: 'Philips Azurion 7 M20 Biplane Cath Lab',
      modality: 'CATH_LAB_IR',
      protocolName: 'PTCA Single / Double Vessel Stenting',
      patientCategory: 'ADULT',
      sampleSize: 32,
      recordedMedianDose: 46.5,
      recordedP75Dose: 54.0,
      doseUnit: 'Gy*cm²',
      nationalDrlBenchmark: 65.0,
      icrpBenchmark: 60.0,
      aerbStatus: 'WITHIN_NATIONAL_DRL',
      variancePct: -16.9,
      auditDate: '2026-02-28',
      medicalPhysicistSignOff: 'Dr. R. Vel (Medical Physicist / RSO-III)',
      optimizationRecommendations: [
        'Pulse fluoroscopy configured to 7.5 fps for guide-wire navigation.',
        'Collimator electronic shutters aggressively utilized on small coronary fields.',
        'Table height kept at isocenter to maximize distance from focal spot.'
      ]
    },
    {
      id: 'DOSE-2026-004',
      auditCode: 'AQAS/DRL/2026/MAMMO-01',
      hospitalName: 'Royal Care Super Speciality Hospital',
      equipmentModel: 'Hologic Selenia Dimensions 3D Digital Mammography',
      modality: 'MAMMOGRAPHY',
      protocolName: 'Bilateral CC & MLO Screening (4 Views)',
      patientCategory: 'ADULT',
      sampleSize: 60,
      recordedMedianDose: 1.85,
      recordedP75Dose: 2.15,
      doseUnit: 'mGy',
      nationalDrlBenchmark: 2.50,
      icrpBenchmark: 2.40,
      aerbStatus: 'WITHIN_NATIONAL_DRL',
      variancePct: -14.0,
      auditDate: '2026-03-02',
      medicalPhysicistSignOff: 'Dr. R. Vel (Medical Physicist / RSO-III)',
      optimizationRecommendations: [
        'AEC auto-filter (Tungsten/Rhodium Rh/W) operating properly.',
        'Average compression pressure validated at 135 N for adequate breast flattening.',
        'Mean glandular dose compliant with AERB safety limits (< 3.0 mGy per view).'
      ]
    },
    {
      id: 'DOSE-2026-005',
      auditCode: 'AQAS/DRL/2026/RAD-01',
      hospitalName: 'Tirunelveli Medical College Hospital',
      equipmentModel: 'Allengers Pride 500mA Fixed Digital Radiography',
      modality: 'DIGITAL_RADIOGRAPHY',
      protocolName: 'Chest PA (180 cm SID, High kVp)',
      patientCategory: 'ADULT',
      sampleSize: 85,
      recordedMedianDose: 0.21,
      recordedP75Dose: 0.27,
      doseUnit: 'mGy',
      nationalDrlBenchmark: 0.30,
      icrpBenchmark: 0.28,
      aerbStatus: 'WITHIN_NATIONAL_DRL',
      variancePct: -10.0,
      auditDate: '2026-02-15',
      medicalPhysicistSignOff: 'Dr. R. Vel (Medical Physicist / RSO-III)',
      optimizationRecommendations: [
        'High kVp technique (115 kVp, 3.2 mAs) produces excellent penetration with minimal skin entrance dose.',
        'SID maintained at strictly 180 cm.',
        'Lead rubber gonad shield consistently applied for pediatric and young adult patients.'
      ]
    }
  ];

  for (const item of initialDoseRecords) {
    patientDoseRecordsStore.set(item.id, item);
  }

  // 2. Seed AERB Accreditation & Quality Manual Dossier
  const initialAccreditation: AerbAccreditationDossier = {
    id: 'AQAS-AERB-RECOG-2026',
    accreditationNo: 'AERB/RSD/RRC-SR/QA-ORG-082/2026',
    agencyName: 'Advanced QA Services (OPC) Private Limited',
    recognitionType: 'DIAGNOSTIC_XRAY_QA_AGENCY',
    validFrom: '2025-04-01',
    validTo: '2028-03-31',
    renewalStatus: 'ACTIVE_VALID',
    jurisdictionStates: ['Tamil Nadu', 'Kerala', 'Karnataka', 'Andhra Pradesh', 'Telangana', 'Puducherry'],
    leadRadiationOfficer: 'Dr. R. Vel, M.Sc Radiological Physics, DipRP (BARC) [RSO-III]',
    totalQACertifiedPastYear: 486,
    iso17025ReadinessScore: 94.5,
    lastBARCPTRoundResult: 'SATISFACTORY_Z_SCORE_PASS',
    annualReturnSubmissionDate: '2026-01-15',
    annualReturnStatus: 'FILED_ACCEPTED'
  };
  aerbAccreditationStore.set(initialAccreditation.id, initialAccreditation);

  // 3. Seed Staff Competency Profiles
  const staffProfiles: StaffCompetencyProfile[] = [
    {
      id: 'COMP-01',
      empId: 'AQAS-EMP-001',
      name: 'Dr. R. Vel',
      designation: 'Managing Director & Lead Medical Physicist',
      qualification: 'M.Sc Radiological Physics, DipRP (BARC)',
      aerbApprovalNo: 'AERB/RSD/MP/2018/TN-104',
      rsoLevel: 'RSO_LEVEL_III_MEDICAL',
      annualDoseMsv: 0.42,
      lastRefresherCourse: '2025-11-20 (AMPI / AERB Medical Physics CME, Chennai)',
      status: 'CERTIFIED_ACTIVE'
    },
    {
      id: 'COMP-02',
      empId: 'AQAS-EMP-008',
      name: 'Sudhakar S.',
      designation: 'Senior Field QA Engineer (North TN & Chennai)',
      qualification: 'B.E. Biomedical Engineering + AERB QA Certification',
      aerbApprovalNo: 'AERB/RSD/QA-ENG/2021/049',
      rsoLevel: 'FIELD_QA_ENGINEER',
      annualDoseMsv: 0.35,
      lastRefresherCourse: '2026-01-10 (RaySafe X2 Advanced QA Protocols)',
      status: 'CERTIFIED_ACTIVE'
    },
    {
      id: 'COMP-03',
      empId: 'AQAS-EMP-009',
      name: 'Agilan M.',
      designation: 'Regional QA Engineer (South TN & Kerala)',
      qualification: 'B.Tech Medical Electronics + AERB QA Certification',
      aerbApprovalNo: 'AERB/RSD/QA-ENG/2022/078',
      rsoLevel: 'FIELD_QA_ENGINEER',
      annualDoseMsv: 0.28,
      lastRefresherCourse: '2025-12-14 (CT & Interventional Fluoroscopy Testing)',
      status: 'CERTIFIED_ACTIVE'
    },
    {
      id: 'COMP-04',
      empId: 'AQAS-EMP-010',
      name: 'Gokul K.',
      designation: 'Regional QA Engineer (Central TN & Kongu Belt)',
      qualification: 'B.Sc Radiography & Imaging Tech + AERB QA Certification',
      aerbApprovalNo: 'AERB/RSD/QA-ENG/2023/112',
      rsoLevel: 'FIELD_QA_ENGINEER',
      annualDoseMsv: 0.31,
      lastRefresherCourse: '2026-02-05 (Radiation Shielding & Room Layout Evaluation)',
      status: 'CERTIFIED_ACTIVE'
    }
  ];

  for (const s of staffProfiles) {
    staffCompetencyStore.set(s.id, s);
  }

  // 4. Seed Field Route Circuits
  const initialCircuits: FieldRouteCircuit[] = [
    {
      id: 'CIRC-2026-01',
      circuitCode: 'AQAS/CIR/2026/S-TN',
      circuitName: 'Southern Tamil Nadu Multi-Hospital QA Express',
      assignedEngineer: 'Agilan M.',
      startDate: '2026-03-12',
      endDate: '2026-03-15',
      totalDistanceKm: 485,
      stops: [
        {
          hospitalName: 'Tirunelveli Medical College Hospital',
          city: 'Tirunelveli',
          taskType: 'QA_PERIODIC',
          scheduledDate: '2026-03-12',
          status: 'COMPLETED'
        },
        {
          hospitalName: 'Galaxy Hospital & Trauma Care',
          city: 'Tirunelveli',
          taskType: 'BREAKDOWN_FSR',
          scheduledDate: '2026-03-13',
          status: 'IN_PROGRESS'
        },
        {
          hospitalName: 'Kanyakumari Govt Medical College Hospital',
          city: 'Asaripallam / Nagercoil',
          taskType: 'QA_PERIODIC',
          scheduledDate: '2026-03-14',
          status: 'SCHEDULED'
        },
        {
          hospitalName: 'Sundaram Arulraj Hospital',
          city: 'Tuticorin',
          taskType: 'SHIELDING_AUDIT',
          scheduledDate: '2026-03-15',
          status: 'SCHEDULED'
        }
      ],
      assignedToolkit: 'RAYSAFE-KIT-01 (Multimeter + CT Probe + Ion Chamber)',
      estimatedTransitHours: 11.5,
      circuitStatus: 'DISPATCHED_ACTIVE'
    },
    {
      id: 'CIRC-2026-02',
      circuitCode: 'AQAS/CIR/2026/KONGU',
      circuitName: 'Kongu Industrial Belt High-Volume Circuit',
      assignedEngineer: 'Gokul K.',
      startDate: '2026-03-16',
      endDate: '2026-03-18',
      totalDistanceKm: 340,
      stops: [
        {
          hospitalName: 'Royal Care Super Speciality Hospital',
          city: 'Coimbatore',
          taskType: 'QA_PERIODIC',
          scheduledDate: '2026-03-16',
          status: 'SCHEDULED'
        },
        {
          hospitalName: 'Revathi Medical Center',
          city: 'Tiruppur',
          taskType: 'QA_PERIODIC',
          scheduledDate: '2026-03-17',
          status: 'SCHEDULED'
        },
        {
          hospitalName: 'Manipal Hospital Salem',
          city: 'Salem',
          taskType: 'COMMISSIONING',
          scheduledDate: '2026-03-18',
          status: 'SCHEDULED'
        }
      ],
      assignedToolkit: 'RAYSAFE-KIT-02 (RaySafe X2 Diagnostic Kit)',
      estimatedTransitHours: 8.0,
      circuitStatus: 'PLANNED'
    }
  ];

  for (const c of initialCircuits) {
    fieldRouteCircuitsStore.set(c.id, c);
  }

  // 5. Seed TA/DA Expense Claims
  const initialClaims: TadaExpenseClaim[] = [
    {
      id: 'TADA-2026-001',
      claimNo: 'AQAS/EXP/2026/089',
      engineerName: 'Sudhakar S.',
      circuitId: 'CIRC-2026-01',
      travelPeriod: '02 Mar 2026 – 05 Mar 2026',
      baseLocation: 'Madurai Central HQ',
      vehicleType: 'COMPANY_CAR',
      kmTravelled: 520,
      fuelExpense: 4680,
      dailyPerDiem: 2000,
      lodgingExpense: 4200,
      tollAndParking: 680,
      totalClaimAmount: 11560,
      billAttachedCount: 6,
      approvalStatus: 'APPROVED_BY_MD',
      paymentRef: 'NEFT-AQAS-992014',
      remarks: 'Completed 6 QA audits across Tirunelveli and Tuticorin. All petrol receipts verified.'
    },
    {
      id: 'TADA-2026-002',
      claimNo: 'AQAS/EXP/2026/090',
      engineerName: 'Agilan M.',
      travelPeriod: '08 Mar 2026 – 10 Mar 2026',
      baseLocation: 'Madurai Central HQ',
      vehicleType: 'OWN_TWO_WHEELER',
      kmTravelled: 185,
      fuelExpense: 1295,
      dailyPerDiem: 1500,
      lodgingExpense: 1800,
      tollAndParking: 120,
      totalClaimAmount: 4715,
      billAttachedCount: 4,
      approvalStatus: 'VERIFIED_BY_ADMIN',
      remarks: 'Theni and Dindigul hospital QA visits. Lodging bill from Hotel Western Gatz verified.'
    }
  ];

  for (const t of initialClaims) {
    tadaClaimsStore.set(t.id, t);
  }

  // 6. Seed Shielding & Radiation Protection Materials Inventory
  const initialShieldingInventory: ShieldingInventoryItem[] = [
    {
      id: 'SHIELD-01',
      sku: 'LG-20-6040',
      itemName: 'Radiation Shielding Lead Glass Window (2.0 mm Pb eq)',
      category: 'LEAD_GLASS',
      specification: '2.0 mm Pb equivalence at 100 kVp, 600 mm x 400 mm x 8.5 mm, High optical transmission, BARC test report certified',
      pbEquivalenceMm: 2.0,
      currentStock: 14,
      minReorderLevel: 4,
      unit: 'PIECES',
      unitRateInr: 38500,
      primarySupplier: 'Corning Med-Glass India Pvt Ltd',
      warehouseLocation: 'MADURAI_CENTRAL',
      status: 'IN_STOCK'
    },
    {
      id: 'SHIELD-02',
      sku: 'LG-15-3030',
      itemName: 'Lead Glass Observation Window (1.5 mm Pb eq)',
      category: 'LEAD_GLASS',
      specification: '1.5 mm Pb equivalence at 100 kVp, 300 mm x 300 mm x 7.0 mm, polished bevel edges',
      pbEquivalenceMm: 1.5,
      currentStock: 3,
      minReorderLevel: 5,
      unit: 'PIECES',
      unitRateInr: 18200,
      primarySupplier: 'Corning Med-Glass India Pvt Ltd',
      warehouseLocation: 'MADURAI_CENTRAL',
      status: 'LOW_STOCK'
    },
    {
      id: 'SHIELD-03',
      sku: 'LS-20-ROLL',
      itemName: 'Refined Lead Sheet Roll 99.9% Pure (2.0 mm thick)',
      category: 'LEAD_SHEET',
      specification: '2.0 mm uniform thickness, 1000 mm width x 2000 mm length roll, ASTM B29 chemical standard',
      pbEquivalenceMm: 2.0,
      currentStock: 22,
      minReorderLevel: 6,
      unit: 'ROLLS',
      unitRateInr: 14800,
      primarySupplier: 'Gravita India Limited',
      warehouseLocation: 'CHENNAI_DEPOT',
      status: 'IN_STOCK'
    },
    {
      id: 'SHIELD-04',
      sku: 'LRC-05-CATH',
      itemName: 'Table-Mounted Articulated Lead Rubber Curtains',
      category: 'LEAD_RUBBER_CURTAIN',
      specification: '0.50 mm Pb equivalence, flexible overlapping lead vinyl flaps with stainless steel hanger rail, for Cath Lab & C-Arm tables',
      pbEquivalenceMm: 0.5,
      currentStock: 18,
      minReorderLevel: 4,
      unit: 'PIECES',
      unitRateInr: 22500,
      primarySupplier: 'Kiran Medical Systems (Trivitron)',
      warehouseLocation: 'COIMBATORE_HUB',
      status: 'IN_STOCK'
    },
    {
      id: 'SHIELD-05',
      sku: 'PRPE-05-DOUBLE',
      itemName: 'Radiation Protective Double-Sided Lead Apron (Wrap-Around)',
      category: 'PRPE_APRON_GEAR',
      specification: 'Front 0.50 mm Pb, Back 0.25 mm Pb, Feather-weight lead vinyl, BARC approved certification, includes velcro belt',
      pbEquivalenceMm: 0.5,
      currentStock: 34,
      minReorderLevel: 10,
      unit: 'PIECES',
      unitRateInr: 11800,
      primarySupplier: 'Kiran Medical Systems (Trivitron)',
      warehouseLocation: 'MADURAI_CENTRAL',
      status: 'IN_STOCK'
    },
    {
      id: 'SHIELD-06',
      sku: 'SP-COL-24V',
      itemName: 'Collimator Quartz Halogen Field Lamp Assembly (24V 150W)',
      category: 'COLLIMATOR_SPARES',
      specification: 'High illuminance precision halogen lamp with ceramic G6.35 socket base, cross-wire filament centering',
      pbEquivalenceMm: 0,
      currentStock: 48,
      minReorderLevel: 15,
      unit: 'PIECES',
      unitRateInr: 950,
      primarySupplier: 'Osram India Private Limited',
      warehouseLocation: 'MADURAI_CENTRAL',
      status: 'IN_STOCK'
    }
  ];

  for (const s of initialShieldingInventory) {
    shieldingInventoryStore.set(s.id, s);
  }

  // 7. Seed Purchase Orders
  const initialPo: ShieldingPurchaseOrder = {
    id: 'PO-2026-041',
    poNumber: 'AQAS/PO/2026/041',
    vendorName: 'Corning Med-Glass India Pvt Ltd',
    orderDate: '2026-03-05',
    items: [
      {
        itemId: 'SHIELD-02',
        itemName: 'Lead Glass Observation Window (1.5 mm Pb eq 300x300mm)',
        qty: 10,
        unitPrice: 18200,
        gstPct: 18,
        subTotal: 214760
      }
    ],
    grandTotalInr: 214760,
    poStatus: 'APPROVED_DISPATCHED',
    destinationWarehouse: 'Madurai Central Warehouse'
  };
  shieldingPoStore.set(initialPo.id, initialPo);

  console.log('[Phase8Engine] Phase 8 stores successfully loaded with realistic AERB Medical Physics records.');
}
