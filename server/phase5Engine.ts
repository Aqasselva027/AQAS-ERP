import { 
  TldBadgeRecord, 
  AmcContract, 
  CalibrationStandard, 
  ShieldingSurveyReport, 
  RegionalComplianceMetric 
} from '../src/types';
import { institutesStore, equipmentStore, tasksStore, qaPendingStore } from './dataEngine';
import { cjrReportsStore } from './phase4Engine';

// Phase 5 In-Memory Stores
export const tldBadgesStore = new Map<string, TldBadgeRecord>();
export const amcContractsStore = new Map<string, AmcContract>();
export const calibrationStandardsStore = new Map<string, CalibrationStandard>();
export const shieldingSurveysStore = new Map<string, ShieldingSurveyReport>();

export function initPhase5Stores() {
  if (tldBadgesStore.size > 0) return;

  console.log('[Phase5Engine] Initializing Phase 5 enterprise data stores...');

  // 1. Seed TLD Badges & Personnel Monitoring Records
  const initialTld: TldBadgeRecord[] = [
    {
      id: 'TLD-2026-001',
      pmsNumber: 'PMS/TN/8492',
      instituteName: 'Apex Diagnostic & Scans',
      city: 'Madurai',
      district: 'Madurai',
      personName: 'Dr. S. Senthilkumar',
      designation: 'Radiologist',
      tldCardNo: 'TC-94820',
      cycle: 'Q1 (Jan-Mar)',
      year: 2026,
      deepDoseHp10: 0.18,
      shallowDoseHp007: 0.22,
      controlBadgeDose: 0.05,
      status: 'DOSE_REPORTED',
      barcBatchNo: 'BARC-RNV-2026-Q1-MDU',
      dispatchDate: '2026-01-02',
      returnDate: '2026-04-05',
      notes: 'Standard quarterly monitoring under 20 mSv/yr AERB limit.'
    },
    {
      id: 'TLD-2026-002',
      pmsNumber: 'PMS/TN/8492',
      instituteName: 'Apex Diagnostic & Scans',
      city: 'Madurai',
      district: 'Madurai',
      personName: 'R. Murugan',
      designation: 'CT/X-Ray Technologist',
      tldCardNo: 'TC-94821',
      cycle: 'Q1 (Jan-Mar)',
      year: 2026,
      deepDoseHp10: 0.42,
      shallowDoseHp007: 0.48,
      controlBadgeDose: 0.05,
      status: 'DOSE_REPORTED',
      barcBatchNo: 'BARC-RNV-2026-Q1-MDU',
      dispatchDate: '2026-01-02',
      returnDate: '2026-04-05',
      notes: 'Routine radiography workload.'
    },
    {
      id: 'TLD-2026-003',
      pmsNumber: 'PMS/TN/8492',
      instituteName: 'Apex Diagnostic & Scans',
      city: 'Madurai',
      district: 'Madurai',
      personName: 'K. Balaji (RSO)',
      designation: 'RSO',
      tldCardNo: 'TC-94822',
      cycle: 'Q2 (Apr-Jun)',
      year: 2026,
      deepDoseHp10: 0.00,
      shallowDoseHp007: 0.00,
      controlBadgeDose: 0.04,
      status: 'EXPOSED_IN_USE',
      barcBatchNo: 'BARC-RNV-2026-Q2-MDU',
      dispatchDate: '2026-04-01',
      notes: 'Active badge in badge rack during exposure hours.'
    },
    {
      id: 'TLD-2026-004',
      pmsNumber: 'PMS/TN/0381',
      instituteName: 'Meenakshi Mission Hospital & Research Centre',
      city: 'Madurai',
      district: 'Madurai',
      personName: 'P. Jayakumar',
      designation: 'Cath Lab Tech',
      tldCardNo: 'TC-48201',
      cycle: 'Q1 (Jan-Mar)',
      year: 2026,
      deepDoseHp10: 1.15,
      shallowDoseHp007: 1.40,
      controlBadgeDose: 0.06,
      status: 'DOSE_REPORTED',
      barcBatchNo: 'BARC-RNV-2026-Q1-CATH',
      dispatchDate: '2026-01-02',
      returnDate: '2026-04-07',
      notes: 'Cardiology Interventional suite. Under 0.50mm Pb apron measurement.'
    },
    {
      id: 'TLD-2026-005',
      pmsNumber: 'PMS/TN/0381',
      instituteName: 'Meenakshi Mission Hospital & Research Centre',
      city: 'Madurai',
      district: 'Madurai',
      personName: 'Dr. Anand Ramanathan',
      designation: 'Radiologist',
      tldCardNo: 'TC-48202',
      cycle: 'Q2 (Apr-Jun)',
      year: 2026,
      deepDoseHp10: 0.00,
      shallowDoseHp007: 0.00,
      controlBadgeDose: 0.00,
      status: 'ISSUED',
      barcBatchNo: 'BARC-RNV-2026-Q2-CATH',
      dispatchDate: '2026-04-03',
      notes: 'Dispatched to RSO desk.'
    },
    {
      id: 'TLD-2026-006',
      pmsNumber: 'PMS/TN/4192',
      instituteName: 'Gowri Memorial Scan & Diagnostics',
      city: 'Theni',
      district: 'Theni',
      personName: 'T. Vasanth',
      designation: 'CT/X-Ray Technologist',
      tldCardNo: 'TC-33901',
      cycle: 'Q1 (Jan-Mar)',
      year: 2026,
      deepDoseHp10: 0.28,
      shallowDoseHp007: 0.35,
      controlBadgeDose: 0.05,
      status: 'DOSE_REPORTED',
      barcBatchNo: 'BARC-RNV-2026-Q1-THN',
      dispatchDate: '2026-01-04',
      returnDate: '2026-04-08',
      notes: 'General radiography and OPG console.'
    }
  ];

  initialTld.forEach(t => tldBadgesStore.set(t.id, t));

  // 2. Seed AMC / PPM Contracts
  const initialAmc: AmcContract[] = [
    {
      id: 'AMC-2026-01',
      contractNo: 'AQAS/AMC/2026/041',
      instituteName: 'Apex Diagnostic & Scans',
      city: 'Madurai',
      district: 'Madurai',
      equipmentMake: 'Allengers',
      equipmentModel: 'MARS 50 Plus Fixed Radiography',
      equipmentSerialNo: 'AL-500-2022',
      contractType: 'COMPREHENSIVE_AMC',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      annualValue: 85000,
      ppmFrequency: 'QUARTERLY',
      totalVisits: 4,
      completedVisits: 2,
      nextPpmDate: '2026-09-25',
      status: 'ACTIVE',
      assignedEngineer: 'Sudhakar S (Lead QA)',
      recentInspections: [
        {
          date: '2026-03-12',
          engineer: 'Sudhakar S',
          status: 'COMPLETED',
          collimatorOk: true,
          tubeLeakageOk: true,
          remarks: 'Q1 PPM executed. Replaced collimator lamp, adjusted optical alignment.'
        },
        {
          date: '2026-06-18',
          engineer: 'Sudhakar S',
          status: 'COMPLETED',
          collimatorOk: true,
          tubeLeakageOk: true,
          remarks: 'Q2 PPM executed. High voltage cable insulation and ground resistance 0.8 ohm checked.'
        }
      ]
    },
    {
      id: 'AMC-2026-02',
      contractNo: 'AQAS/AMC/2026/042',
      instituteName: 'Meenakshi Mission Hospital & Research Centre',
      city: 'Madurai',
      district: 'Madurai',
      equipmentMake: 'Philips',
      equipmentModel: 'Allura Xper FD20 Interventional Cath Lab',
      equipmentSerialNo: 'PH-FD20-8819',
      contractType: 'NON_COMPREHENSIVE_AMC',
      startDate: '2025-10-15',
      endDate: '2026-10-14',
      annualValue: 145000,
      ppmFrequency: 'QUARTERLY',
      totalVisits: 4,
      completedVisits: 3,
      nextPpmDate: '2026-09-18',
      status: 'EXPIRING_SOON',
      assignedEngineer: 'A. Ramanathan',
      recentInspections: [
        {
          date: '2026-06-04',
          engineer: 'A. Ramanathan',
          status: 'COMPLETED',
          collimatorOk: true,
          tubeLeakageOk: true,
          remarks: 'C-arm brake mechanism tension and emergency stop push buttons calibrated.'
        }
      ]
    },
    {
      id: 'AMC-2026-03',
      contractNo: 'AQAS/AMC/2026/043',
      instituteName: 'Thanjavur Heart & Medical Center',
      city: 'Thanjavur',
      district: 'Thanjavur',
      equipmentMake: 'GE Healthcare',
      equipmentModel: 'Optima XR646 Digital Radiography',
      equipmentSerialNo: 'GE-XR-39102',
      contractType: 'COMPREHENSIVE_AMC',
      startDate: '2026-02-01',
      endDate: '2027-01-31',
      annualValue: 110000,
      ppmFrequency: 'HALF_YEARLY',
      totalVisits: 2,
      completedVisits: 1,
      nextPpmDate: '2026-10-10',
      status: 'ACTIVE',
      assignedEngineer: 'Sudhakar S (Lead QA)',
      recentInspections: [
        {
          date: '2026-02-15',
          engineer: 'Sudhakar S',
          status: 'COMPLETED',
          collimatorOk: true,
          tubeLeakageOk: true,
          remarks: 'Initial onboarding PPM. Generator calibration checked with RTI Piranha.'
        }
      ]
    }
  ];

  initialAmc.forEach(a => amcContractsStore.set(a.id, a));

  // 3. Seed Calibration Standards (AQAS Test Tools Fleet)
  const initialTools: CalibrationStandard[] = [
    {
      id: 'CAL-01',
      instrumentName: 'RTI Piranha 657 Multi-function Dosimeter',
      model: 'Piranha 657 (Rad/Fluoro/Dental/CT/Mammography)',
      serialNo: 'PIR-9428',
      manufacturer: 'RTI Group',
      measurementCapabilities: ['kVp (20-160 kV)', 'Dose (1 nGy - 1000 Gy)', 'Dose Rate', 'HVL', 'Total Filtration', 'Pulse/Frame Rate'],
      calibratedBy: 'PTW Freiburg Germany',
      certificateNo: 'PTW-CAL-2025-88194',
      calibrationDate: '2025-11-15',
      validUntil: '2027-11-14',
      daysRemaining: 430,
      status: 'CALIBRATED_ACTIVE',
      assignedEngineer: 'Sudhakar S (Lead QA)',
      location: 'Primary Field Kit #1 (Madurai Base)'
    },
    {
      id: 'CAL-02',
      instrumentName: 'Radcal 10X6-6 Diagnostic Ionization Chamber',
      model: 'Accu-Gold+ with 6cc Chamber',
      serialNo: 'RAD-66014',
      manufacturer: 'Radcal Corporation',
      measurementCapabilities: ['Diagnostic Exposure Dose', 'Dose Linearity', 'Radiation Output Reproducibility'],
      calibratedBy: 'BARC Mumbai',
      certificateNo: 'BARC/RSSD/NABL/2026/019',
      calibrationDate: '2026-01-20',
      validUntil: '2028-01-19',
      daysRemaining: 496,
      status: 'CALIBRATED_ACTIVE',
      assignedEngineer: 'A. Ramanathan',
      location: 'Calibration Standard Standard Bench'
    },
    {
      id: 'CAL-03',
      instrumentName: 'Fluke Biomedical Victoreen 451P Ion Chamber Survey Meter',
      model: '451P Pressurized Ion Chamber (Scatter & Leakage)',
      serialNo: 'VIC-451-3910',
      manufacturer: 'Fluke Biomedical',
      measurementCapabilities: ['Scatter Radiation Dose Rate (0.1 µR/h - 5 R/h)', 'Tube Housing Leakage', 'Room Shielding Survey'],
      calibratedBy: 'BARC Mumbai',
      certificateNo: 'BARC/RSSD/SURVEY/2025/110',
      calibrationDate: '2025-08-10',
      validUntil: '2026-08-09',
      daysRemaining: -32,
      status: 'DUE_FOR_CALIBRATION',
      assignedEngineer: 'M. Sangeetha (Field QA)',
      location: 'Radiation Survey Kit #2'
    },
    {
      id: 'CAL-04',
      instrumentName: 'Unfors RaySafe Xi Base Unit & R/F Sensor',
      model: 'RaySafe Xi R/F Detector',
      serialNo: 'RS-XI-1092',
      manufacturer: 'Unfors RaySafe',
      measurementCapabilities: ['kVp accuracy', 'Dose', 'mAs Non-invasive', 'Waveform Capture'],
      calibratedBy: 'NABL Accredited Lab',
      certificateNo: 'NABL-AQAS-2026-3391',
      calibrationDate: '2026-03-10',
      validUntil: '2028-03-09',
      daysRemaining: 545,
      status: 'CALIBRATED_ACTIVE',
      assignedEngineer: 'K. Balaji',
      location: 'Field QA Kit #3'
    },
    {
      id: 'CAL-05',
      instrumentName: 'High Purity Aluminium HVL Filter Set (Type 1100)',
      model: '0.1mm, 0.5mm, 1.0mm, 2.0mm Calibrated Al Sheets',
      serialNo: 'AL-SET-088',
      manufacturer: 'PTW Freiburg',
      measurementCapabilities: ['Half Value Layer Filtration Verification (AERB Conformity)'],
      calibratedBy: 'NABL Accredited Lab',
      certificateNo: 'NABL-MET-2025-0482',
      calibrationDate: '2025-05-15',
      validUntil: '2030-05-14',
      daysRemaining: 1342,
      status: 'CALIBRATED_ACTIVE',
      assignedEngineer: 'Sudhakar S (Lead QA)',
      location: 'QA Tool Chest A'
    }
  ];

  initialTools.forEach(tool => calibrationStandardsStore.set(tool.id, tool));

  // 4. Seed Shielding Survey Reports
  const initialSurveys: ShieldingSurveyReport[] = [
    {
      id: 'SURV-2026-01',
      surveyNo: 'AQAS/RAD-SURV/2026/014',
      surveyDate: '2026-07-20',
      instituteName: 'Apex Diagnostic & Scans',
      address: 'K.K. Nagar Main Road',
      city: 'Madurai',
      district: 'Madurai',
      roomName: 'X-Ray Room #1 (500mA Fixed)',
      equipmentType: 'Fixed Radiography Unit',
      equipmentMake: 'Allengers',
      equipmentModel: 'MARS 50 Plus',
      workloadMaMinPerWeek: 1000,
      surveyorName: 'Sudhakar S (Certified RSO Level-III)',
      surveyMeterUsed: 'Fluke Victoreen 451P Pressurized Ion Chamber',
      surveyMeterSerial: 'VIC-451-3910',
      leadGlassMmPb: 2.0,
      wallShieldingMmPb: 2.5,
      doorShieldingMmPb: 2.0,
      points: [
        {
          pointId: 'P1',
          locationDescription: 'Behind Control Console (Behind 2.0mm Lead Glass Window)',
          leadEquivMmPb: 2.0,
          measuredDoseRateMicroSvHr: 0.12,
          weeklyDoseMicroSv: 1.8,
          occupancyFactorT: 1.0,
          permissibleLimitMicroSvWk: 400,
          conforming: true
        },
        {
          pointId: 'P2',
          locationDescription: 'Outside Patient Entrance Door (Lined with 2.0mm Lead Sheet)',
          leadEquivMmPb: 2.0,
          measuredDoseRateMicroSvHr: 0.25,
          weeklyDoseMicroSv: 3.2,
          occupancyFactorT: 0.25,
          permissibleLimitMicroSvWk: 20,
          conforming: true
        },
        {
          pointId: 'P3',
          locationDescription: 'Patient Waiting Corridor (North Wall)',
          leadEquivMmPb: 2.5,
          measuredDoseRateMicroSvHr: 0.08,
          weeklyDoseMicroSv: 1.1,
          occupancyFactorT: 0.2,
          permissibleLimitMicroSvWk: 20,
          conforming: true
        },
        {
          pointId: 'P4',
          locationDescription: 'Technologist Dark Room / Reporting Cubicle',
          leadEquivMmPb: 2.5,
          measuredDoseRateMicroSvHr: 0.05,
          weeklyDoseMicroSv: 0.7,
          occupancyFactorT: 0.5,
          permissibleLimitMicroSvWk: 20,
          conforming: true
        }
      ],
      overallVerdict: 'APPROVED_CONFORMS_AERB',
      rsoSignatory: 'S. Sudhakar, Radiological Safety Officer (Level-III)',
      validYears: 5
    },
    {
      id: 'SURV-2026-02',
      surveyNo: 'AQAS/RAD-SURV/2026/015',
      surveyDate: '2026-08-05',
      instituteName: 'Meenakshi Mission Hospital & Research Centre',
      address: 'Lake Area, Melur Road',
      city: 'Madurai',
      district: 'Madurai',
      roomName: 'Cath Lab Suite #2 (Philips Allura FD20)',
      equipmentType: 'Interventional Cardiology Cath Lab',
      equipmentMake: 'Philips',
      equipmentModel: 'Allura Xper FD20',
      workloadMaMinPerWeek: 3500,
      surveyorName: 'Sudhakar S (Certified RSO Level-III)',
      surveyMeterUsed: 'Fluke Victoreen 451P Pressurized Ion Chamber',
      surveyMeterSerial: 'VIC-451-3910',
      leadGlassMmPb: 2.0,
      wallShieldingMmPb: 3.0,
      doorShieldingMmPb: 2.0,
      points: [
        {
          pointId: 'P1',
          locationDescription: 'Control Room Console (Behind 2.0mm Pb Lead Glass Viewing Panel)',
          leadEquivMmPb: 2.0,
          measuredDoseRateMicroSvHr: 0.18,
          weeklyDoseMicroSv: 4.5,
          occupancyFactorT: 1.0,
          permissibleLimitMicroSvWk: 400,
          conforming: true
        },
        {
          pointId: 'P2',
          locationDescription: 'Main Scrub Area Door (2.0mm Pb Lead Lined)',
          leadEquivMmPb: 2.0,
          measuredDoseRateMicroSvHr: 0.30,
          weeklyDoseMicroSv: 4.2,
          occupancyFactorT: 0.25,
          permissibleLimitMicroSvWk: 20,
          conforming: true
        },
        {
          pointId: 'P3',
          locationDescription: 'Sterile Corridor (South Wall, 30cm Concrete + 2.0mm Pb Plaster)',
          leadEquivMmPb: 3.0,
          measuredDoseRateMicroSvHr: 0.04,
          weeklyDoseMicroSv: 0.5,
          occupancyFactorT: 0.1,
          permissibleLimitMicroSvWk: 20,
          conforming: true
        }
      ],
      overallVerdict: 'APPROVED_CONFORMS_AERB',
      rsoSignatory: 'S. Sudhakar, Radiological Safety Officer (Level-III)',
      validYears: 5
    }
  ];

  initialSurveys.forEach(s => shieldingSurveysStore.set(s.id, s));

  console.log('[Phase5Engine] Phase 5 stores loaded successfully.');
}

// Analytics: Compute Regional Compliance Metrics dynamically from Institutes & Equipment
export function computeRegionalComplianceMetrics(): RegionalComplianceMetric[] {
  const districtMap = new Map<string, {
    region: string;
    totalInstitutes: number;
    totalEquipment: number;
    qaCompliantUnits: number;
    qaPendingUnits: number;
    licenseValidUnits: number;
    licenseExpiringSoon: number;
    licenseExpiredUnits: number;
    tldCompliantCenters: number;
  }>();

  // Aggregate institutes
  for (const inst of institutesStore.values()) {
    const dist = (inst.district || inst.cityTown || 'OTHER').toUpperCase().trim();
    if (!districtMap.has(dist)) {
      districtMap.set(dist, {
        region: inst.region || 'TN',
        totalInstitutes: 0,
        totalEquipment: 0,
        qaCompliantUnits: 0,
        qaPendingUnits: 0,
        licenseValidUnits: 0,
        licenseExpiringSoon: 0,
        licenseExpiredUnits: 0,
        tldCompliantCenters: 0
      });
    }
    const stat = districtMap.get(dist)!;
    stat.totalInstitutes++;
    if (inst.institutePmsNo) {
      stat.tldCompliantCenters++;
    }
  }

  // Aggregate equipment
  for (const eq of equipmentStore.values()) {
    // Find institute district or region
    const inst = eq.aqasId ? institutesStore.get(eq.aqasId) : undefined;
    const dist = (inst?.district || inst?.cityTown || eq.region || 'OTHER').toUpperCase().trim();
    if (!districtMap.has(dist)) {
      districtMap.set(dist, {
        region: eq.region || 'TN',
        totalInstitutes: 0,
        totalEquipment: 0,
        qaCompliantUnits: 0,
        qaPendingUnits: 0,
        licenseValidUnits: 0,
        licenseExpiringSoon: 0,
        licenseExpiredUnits: 0,
        tldCompliantCenters: 0
      });
    }
    const stat = districtMap.get(dist)!;
    stat.totalEquipment++;

    // QA Status (2026/2025)
    if (eq.qa2026 || eq.qa2025) {
      stat.qaCompliantUnits++;
    } else {
      stat.qaPendingUnits++;
    }

    // License Status
    const st = eq.equipmentStatus.toUpperCase();
    if (st.includes('LIC') || st.includes('OPERAT') || st.includes('VALID')) {
      stat.licenseValidUnits++;
    } else if (st.includes('EXPIP') || st.includes('RENEW') || st.includes('SOON')) {
      stat.licenseExpiringSoon++;
    } else {
      stat.licenseExpiredUnits++;
    }
  }

  // Calculate compliance index %
  const results: RegionalComplianceMetric[] = [];
  for (const [dist, d] of districtMap.entries()) {
    if (d.totalInstitutes === 0 && d.totalEquipment === 0) continue;
    const eqCount = Math.max(1, d.totalEquipment);
    const qaScore = (d.qaCompliantUnits / eqCount) * 50;
    const licScore = (d.licenseValidUnits / eqCount) * 50;
    const complianceIndexPct = Math.min(100, Math.round(qaScore + licScore));

    results.push({
      district: dist,
      region: d.region,
      totalInstitutes: d.totalInstitutes,
      totalEquipment: d.totalEquipment,
      qaCompliantUnits: d.qaCompliantUnits,
      qaPendingUnits: d.qaPendingUnits,
      licenseValidUnits: d.licenseValidUnits,
      licenseExpiringSoon: d.licenseExpiringSoon,
      licenseExpiredUnits: d.licenseExpiredUnits,
      tldCompliantCenters: d.tldCompliantCenters,
      complianceIndexPct
    });
  }

  // Sort by total equipment descending
  return results.sort((a, b) => b.totalEquipment - a.totalEquipment);
}

// Client Portal Service: Lookup hospital passport by AQAS ID, PMS No, or Name
export function lookupHospitalPassport(query: string) {
  const q = query.toLowerCase().trim();
  if (!q) return null;

  let matchedInst: any = null;
  for (const inst of institutesStore.values()) {
    if (
      inst.aqasId.toLowerCase().includes(q) ||
      inst.hospitalName.toLowerCase().includes(q) ||
      (inst.institutePmsNo && String(inst.institutePmsNo).toLowerCase().includes(q)) ||
      (inst.username && inst.username.toLowerCase().includes(q))
    ) {
      matchedInst = inst;
      break;
    }
  }

  if (!matchedInst) return null;

  // Gather hospital's equipment
  const equipment = Array.from(equipmentStore.values()).filter(
    eq => eq.aqasId === matchedInst.aqasId || eq.hospitalName.toLowerCase() === matchedInst.hospitalName.toLowerCase()
  );

  // Gather hospital's CJR reports
  const cjrs = Array.from(cjrReportsStore.values()).filter(
    r => r.instituteName.toLowerCase().includes(matchedInst.hospitalName.toLowerCase()) ||
         matchedInst.hospitalName.toLowerCase().includes(r.instituteName.toLowerCase())
  );

  // Gather hospital's TLD badges
  const tldBadges = Array.from(tldBadgesStore.values()).filter(
    t => t.instituteName.toLowerCase().includes(matchedInst.hospitalName.toLowerCase()) ||
         matchedInst.hospitalName.toLowerCase().includes(t.instituteName.toLowerCase())
  );

  // Gather hospital's AMC contracts
  const amcs = Array.from(amcContractsStore.values()).filter(
    a => a.instituteName.toLowerCase().includes(matchedInst.hospitalName.toLowerCase()) ||
         matchedInst.hospitalName.toLowerCase().includes(a.instituteName.toLowerCase())
  );

  // Gather hospital's Shielding Surveys
  const surveys = Array.from(shieldingSurveysStore.values()).filter(
    s => s.instituteName.toLowerCase().includes(matchedInst.hospitalName.toLowerCase()) ||
         matchedInst.hospitalName.toLowerCase().includes(s.instituteName.toLowerCase())
  );

  return {
    institute: matchedInst,
    equipment,
    cjrCertificates: cjrs,
    tldBadges,
    amcContracts: amcs,
    shieldingSurveys: surveys
  };
}
