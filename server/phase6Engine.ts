import {
  LeadApronRecord,
  RsoAuditInspection,
  QaToleranceTestRun,
  CommercialProposal
} from '../src/types';

// Phase 6 In-Memory Stores
export const leadApronsStore = new Map<string, LeadApronRecord>();
export const rsoAuditsStore = new Map<string, RsoAuditInspection>();
export const qaCalculationsStore = new Map<string, QaToleranceTestRun>();
export const proposalsStore = new Map<string, CommercialProposal>();

export function initPhase6Stores() {
  if (leadApronsStore.size > 0) return;

  console.log('[Phase6Engine] Initializing Phase 6 enterprise data stores...');

  // 1. Seed Lead Aprons & PRPE Protection Gear
  const initialAprons: LeadApronRecord[] = [
    {
      id: 'APR-001',
      instituteName: 'Apex Diagnostic & Scans',
      city: 'Madurai',
      apronCode: 'APX-CT-01',
      type: 'FULL_WRAP_APRON',
      leadEquivalenceMmPb: 0.5,
      department: 'CT_ROOM',
      lastInspectionDate: '2026-01-15',
      nextInspectionDue: '2027-01-15',
      fluoroCheckVerdict: 'PASS_INTACT',
      defectAreaMm2: 0,
      inspectorName: 'Sudhakar S',
      status: 'IN_ACTIVE_USE',
      notes: 'Passed fluoroscopic screening. Zero tears or seam separation.'
    },
    {
      id: 'APR-002',
      instituteName: 'Apex Diagnostic & Scans',
      city: 'Madurai',
      apronCode: 'APX-CT-TH01',
      type: 'THYROID_COLLAR',
      leadEquivalenceMmPb: 0.5,
      department: 'CT_ROOM',
      lastInspectionDate: '2026-01-15',
      nextInspectionDue: '2027-01-15',
      fluoroCheckVerdict: 'PASS_INTACT',
      defectAreaMm2: 0,
      inspectorName: 'Sudhakar S',
      status: 'IN_ACTIVE_USE',
      notes: 'Velcro intact, lead sheet homogeneous.'
    },
    {
      id: 'APR-003',
      instituteName: 'Apex Diagnostic & Scans',
      city: 'Madurai',
      apronCode: 'APX-XR-02',
      type: 'FRONTAL_APRON',
      leadEquivalenceMmPb: 0.35,
      department: 'X_RAY',
      lastInspectionDate: '2026-02-10',
      nextInspectionDue: '2026-08-10',
      fluoroCheckVerdict: 'MINOR_PINHOLE_MONITOR',
      defectAreaMm2: 6,
      inspectorName: 'Agilan M',
      status: 'IN_ACTIVE_USE',
      notes: 'Minor pinhole (6mm²) detected on lower lateral hem. Below 15mm² condemnation threshold. Monitored biannually.'
    },
    {
      id: 'APR-004',
      instituteName: 'Meenakshi Mission Hospital',
      city: 'Madurai',
      apronCode: 'MMH-CATH-04',
      type: 'FULL_WRAP_APRON',
      leadEquivalenceMmPb: 0.5,
      department: 'CATH_LAB',
      lastInspectionDate: '2025-11-20',
      nextInspectionDue: '2026-05-20',
      fluoroCheckVerdict: 'CONDEMNED_CRACKED',
      defectAreaMm2: 32,
      inspectorName: 'Sudhakar S',
      status: 'CONDEMNED',
      notes: '32mm² transverse crack along right shoulder crease. Condemned and removed from service under IEC 61331-3.'
    },
    {
      id: 'APR-005',
      instituteName: 'Meenakshi Mission Hospital',
      city: 'Madurai',
      apronCode: 'MMH-CARM-07',
      type: 'FRONTAL_APRON',
      leadEquivalenceMmPb: 0.5,
      department: 'C_ARM_OT',
      lastInspectionDate: '2026-03-01',
      nextInspectionDue: '2027-03-01',
      fluoroCheckVerdict: 'PASS_INTACT',
      defectAreaMm2: 0,
      inspectorName: 'Gokul R',
      status: 'IN_ACTIVE_USE',
      notes: 'New Kiran Healthcare apron commissioned with certificate.'
    },
    {
      id: 'APR-006',
      instituteName: 'Apollo Speciality Hospitals',
      city: 'Madurai',
      apronCode: 'APL-CATH-01',
      type: 'LEAD_GLASSES',
      leadEquivalenceMmPb: 0.75,
      department: 'CATH_LAB',
      lastInspectionDate: '2026-01-28',
      nextInspectionDue: '2027-01-28',
      fluoroCheckVerdict: 'PASS_INTACT',
      defectAreaMm2: 0,
      inspectorName: 'Agilan M',
      status: 'IN_ACTIVE_USE',
      notes: 'Side shielding intact, zero scratches on lead acrylic lenses.'
    }
  ];

  initialAprons.forEach(a => leadApronsStore.set(a.id, a));

  // 2. Seed RSO Inspection Audit Records
  const initialAudits: RsoAuditInspection[] = [
    {
      id: 'AUD-2026-001',
      inspectionNo: 'AQAS/RSO-AUD/2026/014',
      instituteName: 'Apex Diagnostic & Scans',
      auditDate: '2026-02-18',
      auditorName: 'Sudhakar S (Lead QA Physicist)',
      leadRsoName: 'Dr. S. Senthilkumar',
      overallScorePct: 94,
      verdict: 'FULLY_COMPLIANT',
      checklist: [
        { category: 'REGULATORY DISPLAY', item: 'AERB Operating License on display in console room', standard: 'AERB Safety Code MED-2 § 4.1', status: 'COMPLIANT', remarks: 'Valid until 2029 on acrylic display board.' },
        { category: 'WARNING SIGNAGE', item: 'Red warning light above entrance coupled with X-ray exposure', standard: 'AERB Safety Code MED-2 § 5.2', status: 'COMPLIANT', remarks: 'Illuminates synchronously when prep pedal pressed.' },
        { category: 'WARNING SIGNAGE', item: 'Caution: Radiation Area & Pregnancy Warning (Tamil & English)', standard: 'AERB Safety Code MED-2 § 5.3', status: 'COMPLIANT', remarks: 'Bilingual signboards prominently affixed on doors.' },
        { category: 'LEAD SHIELDING', item: 'Lead glass viewing window integrity (min 2.0 mm Pb eq at 140 kVp)', standard: 'AERB Safety Code MED-2 § 6.1', status: 'COMPLIANT', remarks: 'Certified 2.2 mm Pb eq lead glass installed.' },
        { category: 'PERSONNEL MONITORING', item: 'TLD badges worn correctly at chest level under lead apron', standard: 'BARC Radiation Monitoring Protocol', status: 'COMPLIANT', remarks: 'Staff verified; badges stored outside radiation zone on TLD rack.' },
        { category: 'PROTECTIVE GEAR', item: 'Lead aprons hung on dedicated chrome wall racks (not folded)', standard: 'IEC 61331-3 Care Guidelines', status: 'COMPLIANT', remarks: 'Proper wall hangers deployed.' },
        { category: 'SAFETY INTERLOCKS', item: 'Door interlock terminates radiation if door opened during exposure', standard: 'AERB Safety Code MED-2 § 5.4', status: 'COMPLIANT', remarks: 'Tested at 80 kVp, 100 mA; immediately cuts beam.' },
        { category: 'QA VALIDITY', item: 'Valid Periodic Quality Assurance Certificate (< 24 months)', standard: 'AERB Periodic Testing Norms', status: 'COMPLIANT', remarks: 'AQAS QA tested Jan 2026, valid till Jan 2028.' }
      ],
      capaItems: [
        {
          id: 'CAPA-01',
          issue: 'TLD log register missing date of return for 2 old badges',
          correctiveAction: 'Updated logbook with BARC courier dispatch receipt numbers',
          targetDate: '2026-02-25',
          status: 'RESOLVED'
        }
      ]
    },
    {
      id: 'AUD-2026-002',
      inspectionNo: 'AQAS/RSO-AUD/2026/015',
      instituteName: 'Apollo Speciality Hospitals',
      auditDate: '2026-03-02',
      auditorName: 'Agilan M',
      leadRsoName: 'Dr. C. Ramanathan',
      overallScorePct: 88,
      verdict: 'NEEDS_CAPA',
      checklist: [
        { category: 'REGULATORY DISPLAY', item: 'AERB Operating License on display in console room', standard: 'AERB Safety Code MED-2 § 4.1', status: 'COMPLIANT', remarks: 'Displayed in frame.' },
        { category: 'WARNING SIGNAGE', item: 'Red warning light above entrance coupled with X-ray exposure', standard: 'AERB Safety Code MED-2 § 5.2', status: 'NON_COMPLIANT', remarks: 'Console bulb fused; needs replacement with LED flasher.' },
        { category: 'WARNING SIGNAGE', item: 'Caution: Radiation Area & Pregnancy Warning (Tamil & English)', standard: 'AERB Safety Code MED-2 § 5.3', status: 'COMPLIANT', remarks: 'Displayed.' },
        { category: 'LEAD SHIELDING', item: 'Lead glass viewing window integrity (min 2.0 mm Pb eq)', standard: 'AERB Safety Code MED-2 § 6.1', status: 'COMPLIANT', remarks: '2.0 mm Pb verified.' },
        { category: 'PERSONNEL MONITORING', item: 'TLD badges worn correctly at chest level', standard: 'BARC Radiation Monitoring Protocol', status: 'COMPLIANT', remarks: 'All technologists wear active Q1 badges.' },
        { category: 'PROTECTIVE GEAR', item: 'Lead aprons hung on dedicated racks', standard: 'IEC 61331-3 Care Guidelines', status: 'NON_COMPLIANT', remarks: 'One apron found folded over chair; technologist re-trained.' },
        { category: 'SAFETY INTERLOCKS', item: 'Door interlock terminates radiation', standard: 'AERB Safety Code MED-2 § 5.4', status: 'COMPLIANT', remarks: 'Operational.' },
        { category: 'QA VALIDITY', item: 'Valid Periodic Quality Assurance Certificate (< 24 months)', standard: 'AERB Periodic Testing Norms', status: 'COMPLIANT', remarks: 'QA conducted Dec 2025.' }
      ],
      capaItems: [
        {
          id: 'CAPA-02',
          issue: 'Entrance warning red indicator bulb fused',
          correctiveAction: 'Electrician replacing with 230V AC red LED flashing lamp wired to exposure contactor',
          targetDate: '2026-03-10',
          status: 'OPEN'
        },
        {
          id: 'CAPA-03',
          issue: 'Lead apron folding practice detected',
          correctiveAction: 'Procured 4-arm heavy duty chrome mobile apron hanger stand',
          targetDate: '2026-03-12',
          status: 'OPEN'
        }
      ]
    }
  ];

  initialAudits.forEach(a => rsoAuditsStore.set(a.id, a));

  // 3. Seed Commercial Proposals & Pro-Formas
  const initialProposals: CommercialProposal[] = [
    {
      id: 'PROP-2026-001',
      proposalNo: 'AQAS/PROP/2026/048',
      clientName: 'City Scans & Multi-Speciality Clinic',
      contactPerson: 'Dr. K. Ananth',
      phone: '+91 98421 55667',
      email: 'dr.ananth@cityscans.in',
      city: 'Dindigul',
      date: '2026-03-04',
      validUntil: '2026-04-03',
      packageTier: 'GOLD_COMPREHENSIVE_AMC',
      equipmentItems: [
        { description: 'Siemens Somatom 16-Slice CT Scanner Annual QA & PPM', modality: 'Computed Tomography', qty: 1, unitRate: 35000, total: 35000 },
        { description: 'Allengers 500mA Fixed Radiography Unit QA & eLORA Support', modality: 'Fixed X-Ray', qty: 1, unitRate: 12000, total: 12000 },
        { description: 'GE OEC C-Arm Fluoroscopy Machine QA & Leakage Test', modality: 'C-Arm', qty: 1, unitRate: 16000, total: 16000 },
        { description: 'Personnel Monitoring Service (TLD) Quarterly Liaison (5 Badges)', modality: 'TLD Dosimetry', qty: 5, unitRate: 1800, total: 9000 },
        { description: 'CT Room Radiation Shielding Survey & Form MED-2 Clearance', modality: 'Shielding Survey', qty: 1, unitRate: 15000, total: 15000 }
      ],
      subtotal: 87000,
      gstRatePct: 18,
      gstAmount: 15660,
      grandTotal: 102660,
      status: 'SENT_TO_CLIENT',
      paymentTerms: '50% advance on confirmation, 50% upon successful upload of CJR to AERB eLORA portal.',
      bankDetails: {
        bankName: 'Canara Bank',
        accountNo: '120001849201',
        ifscCode: 'CNRB0001284',
        branch: 'Anna Nagar Branch, Madurai'
      }
    },
    {
      id: 'PROP-2026-002',
      proposalNo: 'AQAS/PROP/2026/049',
      clientName: 'Royal Care Diagnostics',
      contactPerson: 'Mrs. Radhika Balan',
      phone: '+91 94432 11980',
      email: 'admin@royalcare.org',
      city: 'Tirunelveli',
      date: '2026-03-08',
      validUntil: '2026-04-07',
      packageTier: 'SILVER_ELORA_CARE',
      equipmentItems: [
        { description: 'Wipro GE HF Digital Radiography X-Ray QA Certification', modality: 'Fixed X-Ray', qty: 1, unitRate: 12000, total: 12000 },
        { description: 'Carestream Dental OPG & Cephalometry QA Testing', modality: 'Dental OPG', qty: 1, unitRate: 10000, total: 10000 },
        { description: 'Lead Apron & Thyroid Collar Fluoroscopic Integrity Testing (6 pcs)', modality: 'PRPE Screening', qty: 6, unitRate: 500, total: 3000 },
        { description: 'AERB eLORA Institute Registration & RSO Approval Dossier', modality: 'Regulatory Liaison', qty: 1, unitRate: 8000, total: 8000 }
      ],
      subtotal: 33000,
      gstRatePct: 18,
      gstAmount: 5940,
      grandTotal: 38940,
      status: 'ACCEPTED',
      paymentTerms: '100% advance with Purchase Order.',
      bankDetails: {
        bankName: 'Canara Bank',
        accountNo: '120001849201',
        ifscCode: 'CNRB0001284',
        branch: 'Anna Nagar Branch, Madurai'
      }
    }
  ];

  initialProposals.forEach(p => proposalsStore.set(p.id, p));

  // 4. Seed QA Calculation Runs
  const initialCalculations: QaToleranceTestRun[] = [
    {
      id: 'QA-RUN-001',
      modality: 'FIXED_XRAY',
      testDate: '2026-02-28',
      hospitalName: 'Apex Diagnostic & Scans',
      equipmentId: 'EQ-001',
      engineer: 'Sudhakar S',
      parameters: {
        ffdCm: 100,
        deltaX1: 0.4,
        deltaX2: 0.3,
        deltaY1: 0.5,
        deltaY2: 0.4,
        appliedKvp: 80,
        measuredKvp: 79.4,
        setTimerMs: 100,
        measuredTimerMs: 98.2,
        output1: 1.42,
        output2: 1.45,
        hvlAlMm: 2.85
      },
      results: [
        { testName: 'Optical & Radiation Field Congruence', measured: '1.6% FFD', tolerance: '≤ 2.0% FFD', status: 'PASS' },
        { testName: 'Total Filtration / Half Value Layer (HVL)', measured: '2.85 mm Al', tolerance: '≥ 2.3 mm Al @ 80 kVp', status: 'PASS' },
        { testName: 'kVp Accuracy', measured: '0.75% error', tolerance: '≤ ± 5.0%', status: 'PASS' },
        { testName: 'Exposure Timer Accuracy', measured: '1.8% error', tolerance: '≤ ± 10.0%', status: 'PASS' },
        { testName: 'Linearity of Radiation Output (CoL)', measured: '0.010', tolerance: 'CoL ≤ 0.10', status: 'PASS' }
      ],
      overallPass: true
    }
  ];

  initialCalculations.forEach(c => qaCalculationsStore.set(c.id, c));
}
