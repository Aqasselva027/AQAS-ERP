import {
  TrainingCourse,
  TrainingParticipant,
  PublicVerifiedCertificate,
  DecommissioningRecord,
  RegionalBranchTelemetry
} from '../src/types';

export const trainingCoursesStore = new Map<string, TrainingCourse>();
export const trainingParticipantsStore = new Map<string, TrainingParticipant>();
export const verifiedCertificatesStore = new Map<string, PublicVerifiedCertificate>();
export const decommissioningStore = new Map<string, DecommissioningRecord>();
export const branchTelemetryStore = new Map<string, RegionalBranchTelemetry>();

export function initPhase9Stores() {
  if (trainingCoursesStore.size > 0) return;

  // 1. Training Courses
  const courses: TrainingCourse[] = [
    {
      id: 'COURSE-001',
      courseCode: 'AQAS-CME-2026-01',
      title: 'Radiation Safety & ALARA Optimization in Interventional Fluoroscopy & Cath Labs',
      targetAudience: 'RADIOGRAPHERS',
      instructorName: 'Dr. R. Vel, M.Sc Radiological Physics, DipRP (BARC)',
      instructorTitle: 'Lead Medical Physicist & RSO Level-III',
      durationHours: 8,
      aerbAccreditationRef: 'AERB/RSD/CME-APPROVAL/2026/TN-14',
      status: 'REGISTRATION_OPEN',
      scheduledDate: '2026-09-25',
      venueOrMode: 'AQAS Madurai Radiation Training Auditorium & Hybrid Webinar',
      totalParticipants: 34,
      learningObjectives: [
        'Inverse square law application in catheterization labs',
        'Proper placement and usage of articulated ceiling and table lead curtains',
        'Dose-Area Product (DAP/KAP) meter reading interpretation',
        'Pediatric fluoroscopy dose reduction and pulsed fluoroscopy configuration',
        'Statutory requirements under AERB Safety Code (AERB/SC/MED-2)'
      ]
    },
    {
      id: 'COURSE-002',
      courseCode: 'AQAS-CME-2026-02',
      title: 'Mandatory Refresher on eLORA Regulatory Filing & Radiation Safety Officer Compliance',
      targetAudience: 'RSO_CANDIDATES',
      instructorName: 'Er. Sudhakar S., B.E., DipRP',
      instructorTitle: 'Senior Field QA Physicist & Regulatory Auditor',
      durationHours: 6,
      aerbAccreditationRef: 'AERB/RSD/CME-APPROVAL/2026/TN-18',
      status: 'COMPLETED',
      scheduledDate: '2026-08-14',
      venueOrMode: 'Coimbatore Medical Association Hall',
      totalParticipants: 42,
      learningObjectives: [
        'Form MED-1 room layout approval submission nuances',
        'Managing TLD badge changeover cycles and handling overexposure alerts',
        'Annual quality assurance test reporting on eLORA',
        'Preparation for DRS State Radiation Inspection audits'
      ]
    },
    {
      id: 'COURSE-003',
      courseCode: 'AQAS-CME-2026-03',
      title: 'Personal Protective Equipment (PRPE) Integrity & Nursing Radiation Protection',
      targetAudience: 'NURSING_STAFF',
      instructorName: 'Agilan M., M.Sc Medical Physics',
      instructorTitle: 'Field QA & Dosimetry Specialist',
      durationHours: 4,
      aerbAccreditationRef: 'AERB/RSD/CME-APPROVAL/2026/TN-22',
      status: 'UPCOMING',
      scheduledDate: '2026-10-10',
      venueOrMode: 'Meenakshi Mission Hospital Conference Hall, Madurai',
      totalParticipants: 28,
      learningObjectives: [
        'Fluoroscopic and radiographic tactile tactile check for lead rubber cracking',
        'Proper storage on heavy-duty rounded hangers to prevent folding fractures',
        'Thyroid shield and lead gonad shield correct ergonomic placement',
        'Pregnant radiation worker notification protocols under ICRP 84'
      ]
    }
  ];

  courses.forEach(c => trainingCoursesStore.set(c.id, c));

  // 2. Training Participants
  const participants: TrainingParticipant[] = [
    {
      id: 'PART-001',
      courseId: 'COURSE-002',
      participantName: 'M. Senthil Nathan',
      hospitalName: 'Meenakshi Mission Hospital & Research Centre, Madurai',
      designation: 'Senior Radiographer / RSO Candidate',
      tldBadgeNo: 'TLD-MMH-042',
      assessmentScore: 92,
      passed: true,
      certificateNumber: 'AQAS/CME-CERT/2026/089',
      issuedDate: '2026-08-14',
      certificateStatus: 'ISSUED'
    },
    {
      id: 'PART-002',
      courseId: 'COURSE-002',
      participantName: 'K. Priya Dharshini',
      hospitalName: 'Apollo Speciality Hospitals, Madurai',
      designation: 'Cath Lab Technologist',
      tldBadgeNo: 'TLD-APL-018',
      assessmentScore: 88,
      passed: true,
      certificateNumber: 'AQAS/CME-CERT/2026/090',
      issuedDate: '2026-08-14',
      certificateStatus: 'ISSUED'
    },
    {
      id: 'PART-003',
      courseId: 'COURSE-002',
      participantName: 'V. Ramkumar',
      hospitalName: 'KG Hospital & Post Graduate Institute, Coimbatore',
      designation: 'CT Lead Radiographer',
      tldBadgeNo: 'TLD-KGH-031',
      assessmentScore: 96,
      passed: true,
      certificateNumber: 'AQAS/CME-CERT/2026/091',
      issuedDate: '2026-08-14',
      certificateStatus: 'ISSUED'
    },
    {
      id: 'PART-004',
      courseId: 'COURSE-001',
      participantName: 'A. Subash Chandra Bose',
      hospitalName: 'Devadoss Multi-Speciality Hospital, Madurai',
      designation: 'Interventional Radiographer',
      tldBadgeNo: 'TLD-DEV-007',
      assessmentScore: 0,
      passed: false,
      certificateNumber: '',
      issuedDate: '',
      certificateStatus: 'PENDING_ASSESSMENT'
    }
  ];

  participants.forEach(p => trainingParticipantsStore.set(p.id, p));

  // 3. Cryptographically Verified QA Certificates
  const certs: PublicVerifiedCertificate[] = [
    {
      id: 'CERT-001',
      certificateNumber: 'AQAS/QA-CERT/2026/TN-084',
      sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      qrVerificationUrl: 'https://aqas.in/verify/AQAS-QA-CERT-2026-TN-084',
      hospitalName: 'Meenakshi Mission Hospital & Research Centre, Madurai',
      equipmentModel: 'Siemens Somatom go.Top 128-Slice CT',
      serialNumber: 'SN-SOMATOM-9941',
      modality: 'CT_SCANNER',
      testedDate: '2026-08-10',
      expiryDate: '2028-08-09',
      leadPhysicist: 'Dr. R. Vel, M.Sc, DipRP (BARC) [RSO-III]',
      rsoApprovalNo: 'AERB/RSD/RSO-III/2024/092',
      calibratedToolsUsed: [
        'RaySafe X2 CT Detector (Cal: BARC/2025/1102)',
        'Standard 16cm & 32cm PMMA CTDI Phantoms'
      ],
      overallResult: 'COMPLIANT_PASS',
      validationHits: 47,
      lastVerifiedAt: '2026-09-08 11:24 IST',
      aerbEloraRef: 'AERB/RSD/QA-REP/2026/MMH-CT01'
    },
    {
      id: 'CERT-002',
      certificateNumber: 'AQAS/QA-CERT/2026/TN-091',
      sha256Hash: 'a8f5f167f44f4964e6c998dee827110c0175fed8abb5eb8f121110757656910a',
      qrVerificationUrl: 'https://aqas.in/verify/AQAS-QA-CERT-2026-TN-091',
      hospitalName: 'Apollo Speciality Hospitals, Madurai',
      equipmentModel: 'Philips Azurion 7 Biplane Cath Lab',
      serialNumber: 'SN-AZUR-4412',
      modality: 'CATH_LAB',
      testedDate: '2026-07-22',
      expiryDate: '2028-07-21',
      leadPhysicist: 'Dr. R. Vel, M.Sc, DipRP (BARC) [RSO-III]',
      rsoApprovalNo: 'AERB/RSD/RSO-III/2024/092',
      calibratedToolsUsed: [
        'RaySafe X2 R/F Sensor (Cal: BARC/2025/1102)',
        'Cu/Al Attenuation Filters',
        'High-contrast Leeds Test Tool TOR-18FG'
      ],
      overallResult: 'COMPLIANT_PASS',
      validationHits: 32,
      lastVerifiedAt: '2026-09-04 15:40 IST',
      aerbEloraRef: 'AERB/RSD/QA-REP/2026/APL-CL02'
    },
    {
      id: 'CERT-003',
      certificateNumber: 'AQAS/QA-CERT/2026/TN-105',
      sha256Hash: '3b0922883a9926b48348d3db8623ec2ffb4ca6469cfbdf6f56191b98b9821817',
      qrVerificationUrl: 'https://aqas.in/verify/AQAS-QA-CERT-2026-TN-105',
      hospitalName: 'Tirunelveli Medical College Hospital, Tirunelveli',
      equipmentModel: 'Allengers HF 49R High Frequency C-Arm',
      serialNumber: 'SN-ALLENG-7721',
      modality: 'C_ARM',
      testedDate: '2026-06-15',
      expiryDate: '2028-06-14',
      leadPhysicist: 'Er. Sudhakar S., B.E., DipRP',
      rsoApprovalNo: 'AERB/RSD/RSO-I/2025/144',
      calibratedToolsUsed: [
        'Unfors Mult-O-Meter Diagnostic Detector',
        'Aluminium Step Wedge 21-step'
      ],
      overallResult: 'COMPLIANT_PASS',
      validationHits: 19,
      lastVerifiedAt: '2026-08-30 09:12 IST',
      aerbEloraRef: 'AERB/RSD/QA-REP/2026/TVM-CA01'
    }
  ];

  certs.forEach(c => verifiedCertificatesStore.set(c.id, c));

  // 4. Decommissioning Records
  const decomms: DecommissioningRecord[] = [
    {
      id: 'DEC-001',
      caseNumber: 'AQAS/DEC/2026/014',
      hospitalName: 'Devadoss Multi-Speciality Hospital, Madurai',
      city: 'Madurai',
      equipmentModel: 'Wipro GE CT/e Single Slice CT Scanner',
      equipmentType: 'Computed Tomography Scanner',
      serialNumber: 'GE-CTE-1998-042',
      tubeInsertSerialNumber: 'Varian GS-2072 / 99120',
      installedYear: 2004,
      decommissionDate: '2026-08-19',
      assignedPhysicist: 'Dr. R. Vel, M.Sc Radiological Physics',
      stepTubeEnvelopePunctured: true,
      stepOilDrainedAndDisposed: true,
      stepLeadRecycledCertified: true,
      stepEloraDecommissionNoticeFiled: true,
      status: 'COMPLETED_SAFE_SCRAP',
      safeScrapCertificateNo: 'AQAS/SCRAP-CERT/2026/014',
      notes: 'X-ray tube glass envelope mechanically punctured to permanently destroy vacuum. High-dielectric transformer oil safely drained into UN-approved barrels for authorized hazardous waste reprocessing. Lead collimator shielding sent to Gravita India recycling plant.'
    },
    {
      id: 'DEC-002',
      caseNumber: 'AQAS/DEC/2026/015',
      hospitalName: 'Royal Care Super Speciality Hospital, Coimbatore',
      city: 'Coimbatore',
      equipmentModel: 'Philips Practix 100 Mobile X-Ray',
      equipmentType: 'Mobile Diagnostic Radiography Unit',
      serialNumber: 'PH-PRX-2011-841',
      tubeInsertSerialNumber: 'ROT-350 / 84102',
      installedYear: 2011,
      decommissionDate: '2026-09-02',
      assignedPhysicist: 'Er. Sudhakar S., Senior QA Engineer',
      stepTubeEnvelopePunctured: true,
      stepOilDrainedAndDisposed: true,
      stepLeadRecycledCertified: false,
      stepEloraDecommissionNoticeFiled: true,
      status: 'IN_PROGRESS',
      safeScrapCertificateNo: '',
      notes: 'Tube rendered non-functional. Hospital asset committee completing scrap auction documentation for structural frame.'
    }
  ];

  decomms.forEach(d => decommissioningStore.set(d.id, d));

  // 5. Regional Branch Telemetry
  const telemetry: RegionalBranchTelemetry[] = [
    {
      branchId: 'BR-MADURAI',
      branchName: 'Madurai Central HQ & Calibration Lab',
      region: 'TAMIL_NADU_SOUTH',
      hubCity: 'Madurai',
      managerName: 'Er. R. Senthilvel',
      activeFieldEngineers: 4,
      monthlyQaTarget: 45,
      monthlyQaAchieved: 48,
      activeAmcUnits: 142,
      revenueInr: 2850000,
      customerSatisfactionScore: 99.1,
      avgTurnaroundHours: 24.5
    },
    {
      branchId: 'BR-CHENNAI',
      branchName: 'Chennai Regional Regulatory Hub',
      region: 'TAMIL_NADU_NORTH',
      hubCity: 'Chennai',
      managerName: 'K. Rajasekaran',
      activeFieldEngineers: 3,
      monthlyQaTarget: 35,
      monthlyQaAchieved: 37,
      activeAmcUnits: 98,
      revenueInr: 2420000,
      customerSatisfactionScore: 98.4,
      avgTurnaroundHours: 28.0
    },
    {
      branchId: 'BR-COIMBATORE',
      branchName: 'Coimbatore Kongu-Belt Operations',
      region: 'TAMIL_NADU_SOUTH',
      hubCity: 'Coimbatore',
      managerName: 'V. Sundaramurthy',
      activeFieldEngineers: 3,
      monthlyQaTarget: 30,
      monthlyQaAchieved: 29,
      activeAmcUnits: 86,
      revenueInr: 1980000,
      customerSatisfactionScore: 97.8,
      avgTurnaroundHours: 26.2
    },
    {
      branchId: 'BR-KOCHI',
      branchName: 'Kochi & Central Kerala Branch',
      region: 'KERALA',
      hubCity: 'Kochi',
      managerName: 'Mathew Varghese',
      activeFieldEngineers: 2,
      monthlyQaTarget: 22,
      monthlyQaAchieved: 24,
      activeAmcUnits: 64,
      revenueInr: 1650000,
      customerSatisfactionScore: 98.9,
      avgTurnaroundHours: 31.0
    },
    {
      branchId: 'BR-BENGALURU',
      branchName: 'Bengaluru Karnataka Corporate Desk',
      region: 'KARNATAKA',
      hubCity: 'Bengaluru',
      managerName: 'Anil Kulkarni',
      activeFieldEngineers: 2,
      monthlyQaTarget: 20,
      monthlyQaAchieved: 21,
      activeAmcUnits: 52,
      revenueInr: 1540000,
      customerSatisfactionScore: 98.2,
      avgTurnaroundHours: 25.0
    }
  ];

  telemetry.forEach(t => branchTelemetryStore.set(t.branchId, t));
}
