import {
  RadiologicalEmergencyEvent,
  TubeHealthPrognostic,
  ProficiencyTestingRound,
  NabhRadiologyAuditClause
} from '../src/types';

export const radiologicalEmergenciesStore = new Map<string, RadiologicalEmergencyEvent>();
export const tubePrognosticsStore = new Map<string, TubeHealthPrognostic>();
export const proficiencyTestingStore = new Map<string, ProficiencyTestingRound>();
export const nabhClausesStore = new Map<string, NabhRadiologyAuditClause>();

export function initPhase10Stores() {
  if (radiologicalEmergenciesStore.size > 0) return;

  // 1. Radiological Emergency Events (AERB Incident & Rapid Response Unit)
  const emergencies: RadiologicalEmergencyEvent[] = [
    {
      id: 'EMERG-2026-001',
      caseCode: 'AQAS-ERR-2026-001',
      hospitalName: 'Apollo Speciality Hospitals, Madurai',
      city: 'Madurai',
      equipmentModel: 'Philips Allura Xper FD20 Cath Lab',
      modality: 'CATH_LAB',
      emergencyCode: 'CODE_RED',
      incidentDescription: 'Motorized collimator upper leaf mechanical jam during emergency PTCA. Beam continuous interlock alarm activated. Radiation level at patient table elevated.',
      radiationBreachDoseRate: '18.4 mGy/min at table surface',
      affectedZone: 'Cath Lab Suite 2 & Control Console',
      dispatchTeam: 'Madurai Rapid Response Unit (Vehicle TN-58-AQ-2024)',
      leadPhysicist: 'Dr. R. Vel, Lead Physicist (RSO Level-III)',
      responseStatus: 'ON_SITE_CONTAINMENT',
      reportedAt: '2026-09-08 14:15',
      checklistMainsTripped: true,
      checklistZoneCordoned: true,
      checklistBaffleInstalled: true,
      checklistSurveyConducted: true,
      aerbSitrepRef: 'AERB/RSD/SITREP/2026/TN-089',
      actionLogs: [
        { timestamp: '14:15', action: 'Emergency distress call logged via 24x7 Code Magenta Hotline', actor: 'Hospital RSO Dr. Senthil' },
        { timestamp: '14:22', action: 'Immediate remote guidance: Primary mains breaker (EPO) tripped', actor: 'AQAS Duty Physicist' },
        { timestamp: '14:40', action: 'Rapid deployment team on-site with Fluke 451P Ion Chamber', actor: 'Dr. R. Vel' },
        { timestamp: '15:10', action: '10-meter perimeter tape cordoned; lead collimator shutter mechanically secured', actor: 'Field Engineer Agilan' },
        { timestamp: '15:45', action: 'Preliminary SITREP submitted to Head, RSD, AERB Mumbai', actor: 'Dr. R. Vel' }
      ]
    },
    {
      id: 'EMERG-2026-002',
      caseCode: 'AQAS-ERR-2026-002',
      hospitalName: 'Ganga Medical Centre & Hospitals, Coimbatore',
      city: 'Coimbatore',
      equipmentModel: 'GE Healthcare OEC One C-Arm',
      modality: 'C_ARM',
      emergencyCode: 'CODE_ORANGE',
      incidentDescription: 'High-voltage monoblock transformer oil dielectric expansion during spinal fixation. Audible electric arc discharge with pungent vapor smell in OT-4.',
      radiationBreachDoseRate: 'Residual static charge; background 0.12 µSv/h post-trip',
      affectedZone: 'Operation Theatre OT-4',
      dispatchTeam: 'Coimbatore Branch Technical Squad',
      leadPhysicist: 'Er. Sudhakar S., Senior Field Physicist',
      responseStatus: 'MITIGATED_SAFE',
      reportedAt: '2026-09-02 09:30',
      checklistMainsTripped: true,
      checklistZoneCordoned: true,
      checklistBaffleInstalled: false,
      checklistSurveyConducted: true,
      aerbSitrepRef: 'AERB/RSD/SITREP/2026/TN-084',
      actionLogs: [
        { timestamp: '09:30', action: 'OT Charge Sister reported transformer smoke alarm', actor: 'Ganga OT Tech' },
        { timestamp: '09:35', action: 'OT equipment isolated; patient safely transferred to OT-2', actor: 'Lead Anesthetist' },
        { timestamp: '10:15', action: 'AQAS inspection confirmed monoblock bladder seal rupture', actor: 'Er. Sudhakar S.' },
        { timestamp: '11:00', action: 'Equipment officially locked out with Danger Radiation Warning Tag', actor: 'Er. Sudhakar S.' }
      ]
    },
    {
      id: 'EMERG-2026-003',
      caseCode: 'AQAS-ERR-2026-003',
      hospitalName: 'Meenakshi Mission Hospital & Research Centre, Madurai',
      city: 'Madurai',
      equipmentModel: 'Siemens Multix Select DR Fixed X-Ray',
      modality: 'FIXED_XRAY',
      emergencyCode: 'CODE_YELLOW',
      incidentDescription: 'Adjacent corridor HVAC duct core-drilling contractor penetrated 23cm brick shielding wall behind vertical chest bucky, creating 150mm unshielded aperture.',
      radiationBreachDoseRate: '12.6 µSv/h in public waiting corridor during chest exposure',
      affectedZone: 'Ground Floor OPD X-Ray Corridor B',
      dispatchTeam: 'AQAS Radiation Shielding Taskforce',
      leadPhysicist: 'Dr. R. Vel, Lead Physicist (RSO Level-III)',
      responseStatus: 'MITIGATED_SAFE',
      reportedAt: '2026-08-28 11:20',
      checklistMainsTripped: false,
      checklistZoneCordoned: true,
      checklistBaffleInstalled: true,
      checklistSurveyConducted: true,
      aerbSitrepRef: 'AERB/RSD/SITREP/2026/TN-079',
      actionLogs: [
        { timestamp: '11:20', action: 'Hospital RSO detected wall damage during routine corridor round', actor: 'RSO Mr. Ganesan' },
        { timestamp: '11:50', action: 'AQAS team installed temporary 3.0 mm Lead baffle shield', actor: 'AQAS Shielding Team' },
        { timestamp: '12:30', action: 'Post-baffle radiation survey registered 0.18 µSv/h (<1 µSv/h public limit)', actor: 'Dr. R. Vel' },
        { timestamp: '14:00', action: 'Permanent barium plaster (50mm Pb equivalent) repair commissioned', actor: 'Hospital Infra Team' }
      ]
    }
  ];

  emergencies.forEach(e => radiologicalEmergenciesStore.set(e.id, e));

  // 2. Predictive Tube Anode & High-Voltage Health Prognostics
  const tubeRecords: TubeHealthPrognostic[] = [
    {
      id: 'TUBE-001',
      equipmentId: 'EQ-VEL-CT01',
      hospitalName: 'Velammal Medical College Hospital, Madurai',
      equipmentModel: 'Siemens SOMATOM go.Now 32-Slice CT',
      tubeSerialNumber: 'SN-MX-STRATON-98441',
      tubeType: 'STRATON_DIRECT_COOLED',
      totalShotsExposed: 418500,
      currentHeatUnitAccumulatedKhu: 2850,
      maxHeatCapacityKhu: 3500,
      filamentRunHours: 3840,
      statorRunUpSeconds: 4.8,
      highVoltageArcCountLast30Days: 9,
      focalSpotDegradationPercent: 14.2,
      remainingUsefulLifeDays: 28,
      failureRiskIndex: 78,
      healthStatus: 'CRITICAL_OVERHAUL',
      recommendedAction: 'Schedule urgent tube replacement within 30 days; vacuum degradation detected via arc discharge frequency. Prohibit continuous ultra-high pitch helical scans.',
      lastInspectionDate: '2026-08-30'
    },
    {
      id: 'TUBE-002',
      equipmentId: 'EQ-APL-CL02',
      hospitalName: 'Apollo Speciality Hospitals, Madurai',
      equipmentModel: 'Philips Allura Xper FD20 Cath Lab',
      tubeSerialNumber: 'SN-MRC-200-08129',
      tubeType: 'ROTATING_ANODE',
      totalShotsExposed: 684200,
      currentHeatUnitAccumulatedKhu: 1980,
      maxHeatCapacityKhu: 2400,
      filamentRunHours: 5120,
      statorRunUpSeconds: 5.4,
      highVoltageArcCountLast30Days: 14,
      focalSpotDegradationPercent: 18.9,
      remainingUsefulLifeDays: 12,
      failureRiskIndex: 89,
      healthStatus: 'IMMINENT_FAILURE',
      recommendedAction: 'High likelihood of filament open-circuit or target micro-cracking. Standby replacement tube assembly must be staged in hospital biomeds depot immediately.',
      lastInspectionDate: '2026-09-05'
    },
    {
      id: 'TUBE-003',
      equipmentId: 'EQ-KGH-XR03',
      hospitalName: 'KG Hospital & Post Graduate Institute, Coimbatore',
      equipmentModel: 'Allengers Pride 500mA Fixed X-Ray',
      tubeSerialNumber: 'SN-TOSH-ROT-44210',
      tubeType: 'ROTATING_ANODE',
      totalShotsExposed: 82400,
      currentHeatUnitAccumulatedKhu: 620,
      maxHeatCapacityKhu: 1500,
      filamentRunHours: 920,
      statorRunUpSeconds: 3.1,
      highVoltageArcCountLast30Days: 0,
      focalSpotDegradationPercent: 3.1,
      remainingUsefulLifeDays: 480,
      failureRiskIndex: 12,
      healthStatus: 'OPTIMAL',
      recommendedAction: 'All acoustic and electrical parameters within nominal BARC/AERB specifications. Next periodic inspection due February 2027.',
      lastInspectionDate: '2026-08-15'
    },
    {
      id: 'TUBE-004',
      equipmentId: 'EQ-RC-CA01',
      hospitalName: 'Royal Care Super Speciality Hospital, Coimbatore',
      equipmentModel: 'Siemens Cios Select C-Arm',
      tubeSerialNumber: 'SN-SIEM-OPX-77192',
      tubeType: 'ROTATING_ANODE',
      totalShotsExposed: 215000,
      currentHeatUnitAccumulatedKhu: 940,
      maxHeatCapacityKhu: 1750,
      filamentRunHours: 2180,
      statorRunUpSeconds: 3.8,
      highVoltageArcCountLast30Days: 3,
      focalSpotDegradationPercent: 7.4,
      remainingUsefulLifeDays: 190,
      failureRiskIndex: 38,
      healthStatus: 'MODERATE_WEAR',
      recommendedAction: 'Normal operational aging. Check stator run-up brake circuit during upcoming quarterly PPM. Clean HV cable termination grease.',
      lastInspectionDate: '2026-08-20'
    },
    {
      id: 'TUBE-005',
      equipmentId: 'EQ-MAM-002',
      hospitalName: 'Meenakshi Mission Hospital, Madurai',
      equipmentModel: 'Hologic Lorad Selenia Mammography',
      tubeSerialNumber: 'SN-HOLOGIC-M113T-1029',
      tubeType: 'ROTATING_ANODE',
      totalShotsExposed: 112000,
      currentHeatUnitAccumulatedKhu: 520,
      maxHeatCapacityKhu: 1100,
      filamentRunHours: 1450,
      statorRunUpSeconds: 3.2,
      highVoltageArcCountLast30Days: 1,
      focalSpotDegradationPercent: 4.8,
      remainingUsefulLifeDays: 310,
      failureRiskIndex: 22,
      healthStatus: 'OPTIMAL',
      recommendedAction: 'Molybdenum/Rhodium dual track target integrity pristine. Half-Value Layer (HVL) verified 0.38 mm Al at 28 kVp.',
      lastInspectionDate: '2026-08-25'
    }
  ];

  tubeRecords.forEach(t => tubePrognosticsStore.set(t.id, t));

  // 3. Inter-Laboratory Comparison & Proficiency Testing Network (ISO/IEC 17043)
  const ptRounds: ProficiencyTestingRound[] = [
    {
      id: 'PT-2026-01',
      roundCode: 'PT-AERB-DRS-2026-R1',
      testParameter: 'Operating Tube Potential Accuracy (80.0 kVp Set)',
      unit: 'kVp',
      nominalReferenceValue: 80.00,
      referenceLab: 'Bhabha Atomic Research Centre (BARC) Secondary Standards Dosimetry Lab',
      robustStdDev: 0.65,
      aqasMeasuredValue: 80.32,
      zScore: 0.49,
      enRatio: 0.38,
      evaluationResult: 'SATISFACTORY',
      completedDate: '2026-08-10',
      cycleYear: '2026 Cycle-A',
      participantLabsCount: 14,
      calibratedStandardUsed: 'RaySafe X2 Multimeter (S/N 294811, Cal Date 2026-01-15)'
    },
    {
      id: 'PT-2026-02',
      roundCode: 'PT-AERB-DRS-2026-R2',
      testParameter: 'Half-Value Layer (HVL at 80 kVp / Total Filtration)',
      unit: 'mm Al',
      nominalReferenceValue: 2.85,
      referenceLab: 'State Directorate of Radiation Safety (DRS) Calibration Cell, Chennai',
      robustStdDev: 0.08,
      aqasMeasuredValue: 2.88,
      zScore: 0.38,
      enRatio: 0.32,
      evaluationResult: 'SATISFACTORY',
      completedDate: '2026-08-12',
      cycleYear: '2026 Cycle-A',
      participantLabsCount: 14,
      calibratedStandardUsed: 'High Purity 99.9% Type 1100 Aluminium Filter Set (BARC Calibrated)'
    },
    {
      id: 'PT-2026-03',
      roundCode: 'PT-AERB-DRS-2026-R3',
      testParameter: 'Exposure Timer Repeatability & Precision (100 ms)',
      unit: 'ms',
      nominalReferenceValue: 100.00,
      referenceLab: 'Bhabha Atomic Research Centre (BARC) Secondary Standards Dosimetry Lab',
      robustStdDev: 0.85,
      aqasMeasuredValue: 100.45,
      zScore: 0.53,
      enRatio: 0.41,
      evaluationResult: 'SATISFACTORY',
      completedDate: '2026-08-15',
      cycleYear: '2026 Cycle-A',
      participantLabsCount: 14,
      calibratedStandardUsed: 'Unfors Xi Platinum Detector (S/N 184920)'
    },
    {
      id: 'PT-2026-04',
      roundCode: 'PT-AERB-DRS-2026-R4',
      testParameter: 'Air Kerma Output Linearity Coefficient of Variation (CoV)',
      unit: 'Dimensionless (CoV)',
      nominalReferenceValue: 0.012,
      referenceLab: 'National Accreditation Board for Testing Laboratories (NABL) Reference Node',
      robustStdDev: 0.003,
      aqasMeasuredValue: 0.014,
      zScore: 0.67,
      enRatio: 0.44,
      evaluationResult: 'SATISFACTORY',
      completedDate: '2026-08-18',
      cycleYear: '2026 Cycle-A',
      participantLabsCount: 14,
      calibratedStandardUsed: 'Radcal 10X6-6 Ionization Chamber & Accu-Gold System'
    },
    {
      id: 'PT-2026-05',
      roundCode: 'PT-AERB-DRS-2026-R5',
      testParameter: 'Tube Housing Leakage Radiation at 1.0 Meter (100 kVp / 100 mAs)',
      unit: 'mGy/h',
      nominalReferenceValue: 0.42,
      referenceLab: 'BARC Radiological Safety Division Reference Laboratory',
      robustStdDev: 0.05,
      aqasMeasuredValue: 0.45,
      zScore: 0.60,
      enRatio: 0.47,
      evaluationResult: 'SATISFACTORY',
      completedDate: '2026-08-22',
      cycleYear: '2026 Cycle-A',
      participantLabsCount: 14,
      calibratedStandardUsed: 'Fluke 451P Pressurized Ionization Chamber Survey Meter'
    }
  ];

  ptRounds.forEach(p => proficiencyTestingStore.set(p.id, p));

  // 4. NABH & JCI Diagnostic Radiology Accreditation Readiness Dossier (Chapter MIS)
  const nabhClauses: NabhRadiologyAuditClause[] = [
    {
      id: 'NABH-MIS-1',
      clauseCode: 'MIS.1',
      standardTitle: 'Statutory Licenses & eLORA Consent to Operate',
      requirementSummary: 'The imaging service operates with valid AERB registrations and operational licenses for all diagnostic X-ray, CT, C-arm, and interventional units.',
      complianceStatus: 'COMPLIANT',
      scorePercentage: 100,
      attachedEvidenceRefs: ['eLORA-LIC-2026-MMH-01', 'eLORA-LIC-2026-APL-02', 'AERB-REG-MAD-094'],
      aerbRegulatoryRef: 'AERB Safety Code (AERB/SC/MED-2) Section 3.1',
      mandatoryActionRequired: 'Keep renewal calendar active 90 days before expiration date.',
      verificationDueDate: '2027-01-15',
      responsibleRso: 'Dr. R. Vel, Lead Physicist (RSO Level-III)'
    },
    {
      id: 'NABH-MIS-2',
      clauseCode: 'MIS.2',
      standardTitle: 'Qualified Personnel & Statutory Radiation Safety Officer',
      requirementSummary: 'The organization has appointed an AERB-approved RSO, certified medical physicists, and certified radiographers holding BARC/AERB recognized credentials.',
      complianceStatus: 'COMPLIANT',
      scorePercentage: 100,
      attachedEvidenceRefs: ['RSO-APPROVAL-TN-2024-81', 'AERB-CME-CREDITS-2026-LOG', 'STAFF-COMPETENCY-REG-2026'],
      aerbRegulatoryRef: 'Atomic Energy (Radiation Protection) Rules 2004, Rule 19',
      mandatoryActionRequired: 'All radiographers must maintain minimum 8 CME credit hours biennially.',
      verificationDueDate: '2026-12-31',
      responsibleRso: 'Dr. R. Vel & Er. Sudhakar S.'
    },
    {
      id: 'NABH-MIS-3',
      clauseCode: 'MIS.3',
      standardTitle: 'Periodic Quality Assurance (QA) Testing & Calibration',
      requirementSummary: 'Regular Quality Assurance (QA) testing is conducted biennially or post-tube repair by an AERB-recognized agency using BARC-traceable instruments.',
      complianceStatus: 'PARTIAL',
      scorePercentage: 88,
      attachedEvidenceRefs: ['AQAS-QA-CERT-2026-MMH01', 'AQAS-QA-CERT-2026-KGH03', 'TOOL-CAL-TRACEABILITY-BARC'],
      aerbRegulatoryRef: 'AERB/SC/MED-2 Appendix-A (Periodic QA Schedule)',
      mandatoryActionRequired: '2 older mobile C-arms at Devadoss Hospital pending re-QA following tube stator service.',
      verificationDueDate: '2026-09-25',
      responsibleRso: 'Agilan M., Field QA Physicist'
    },
    {
      id: 'NABH-MIS-4',
      clauseCode: 'MIS.4',
      standardTitle: 'Occupational Radiation Protection & Dosimetry Surveillance',
      requirementSummary: 'All radiation workers wear assigned quarterly TLD badges; PRPE lead aprons, thyroid shields, and gonadal shields undergo annual fluoroscopic integrity inspection.',
      complianceStatus: 'COMPLIANT',
      scorePercentage: 96,
      attachedEvidenceRefs: ['TLD-Q2-2026-AVANTHA-REPORT', 'PRPE-LEAD-APRON-INSPECTION-VAULT-2026', 'DOSE-INVESTIGATION-ZERO-OVEREXPOSURE'],
      aerbRegulatoryRef: 'AERB Safety Guide (AERB/SG/MED-1) & ICRP 103',
      mandatoryActionRequired: 'Replace 3 cracked thyroid shields flagged during July inspection at Meenakshi Mission.',
      verificationDueDate: '2026-10-15',
      responsibleRso: 'Dr. R. Vel, Lead Physicist'
    },
    {
      id: 'NABH-MIS-5',
      clauseCode: 'MIS.5',
      standardTitle: 'Patient Radiation Safety & Diagnostic Reference Levels (DRLs)',
      requirementSummary: 'Imaging protocols follow ALARA principles; pediatric low-dose protocols are instituted; patient dose audits against National DRLs are recorded and reviewed.',
      complianceStatus: 'PARTIAL',
      scorePercentage: 84,
      attachedEvidenceRefs: ['AQAS-DRL-AUDIT-Q2-2026', 'PEDIATRIC-CT-WEIGHT-BASED-CHART', 'PREGNANCY-SCREENING-SOP-MIS5'],
      aerbRegulatoryRef: 'ICRP Publication 135 & AERB Patient Dose Guidelines',
      mandatoryActionRequired: 'Complete quarterly DRL audit for Pelvis AP and Lumbar Spine AP in Apollo Cath Lab suite.',
      verificationDueDate: '2026-10-05',
      responsibleRso: 'Er. Sudhakar S., Senior Physicist'
    },
    {
      id: 'NABH-MIS-6',
      clauseCode: 'MIS.6',
      standardTitle: 'Radiological Incident Reporting & Emergency Procedures',
      requirementSummary: 'Documented SOP for radiation accidents, uncommanded beam output, mechanical gantry failures, and Form MED-4 submission within 24 hours to AERB.',
      complianceStatus: 'COMPLIANT',
      scorePercentage: 94,
      attachedEvidenceRefs: ['AERB-MED4-SOP-REVISION-4', 'ANNUAL-MOCK-RADIATION-DRILL-LOG', 'CODE-MAGENTA-HOTLINE-MATRIX'],
      aerbRegulatoryRef: 'AERB Safety Code Section 7 (Unusual Occurrences)',
      mandatoryActionRequired: 'Conduct Q4 mock evacuation drill for high-voltage fire scenario in CT room.',
      verificationDueDate: '2026-11-20',
      responsibleRso: 'Dr. R. Vel, Lead Physicist'
    },
    {
      id: 'NABH-MIS-7',
      clauseCode: 'MIS.7',
      standardTitle: 'Diagnostic Image Quality & Film/Exposure Reject Analysis',
      requirementSummary: 'Digital radiology detector calibration and monthly reject rate analysis (target <5% re-takes) are documented with root causes (positioning vs. exposure error).',
      complianceStatus: 'PARTIAL',
      scorePercentage: 82,
      attachedEvidenceRefs: ['PACS-REJECT-ANALYSIS-AUG-2026', 'DIGITAL-DETECTOR-CAL-REPORT'],
      aerbRegulatoryRef: 'AERB Diagnostic Radiology QA Manual (Section 4.5)',
      mandatoryActionRequired: 'Radiographer refresher training required for Chest PA scapula rotation artifacts.',
      verificationDueDate: '2026-10-18',
      responsibleRso: 'Agilan M., Field QA Physicist'
    }
  ];

  nabhClauses.forEach(n => nabhClausesStore.set(n.id, n));
}
