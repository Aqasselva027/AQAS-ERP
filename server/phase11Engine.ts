import {
  DicomQcEvaluation,
  TypeApprovalDossier,
  RadiotherapyFacilitySurvey,
  RegulatoryTariffItem,
  CommercialTariffEstimate
} from '../src/types';

export const dicomQcStore = new Map<string, DicomQcEvaluation>();
export const typeApprovalStore = new Map<string, TypeApprovalDossier>();
export const radiotherapySurveysStore = new Map<string, RadiotherapyFacilitySurvey>();
export const regulatoryTariffsStore = new Map<string, RegulatoryTariffItem>();
export const tariffEstimatesStore = new Map<string, CommercialTariffEstimate>();

export function initPhase11Stores() {
  if (dicomQcStore.size > 0) return;

  // 1. DICOM QC & Modulation Transfer Function (MTF) Image Quality Evaluations
  const dicomEvaluations: DicomQcEvaluation[] = [
    {
      id: 'DQC-2026-001',
      evaluationCode: 'AQAS/DQC/2026/041',
      hospitalName: 'Meenakshi Mission Hospital & Research Centre, Madurai',
      equipmentModel: 'Carestream DRX-Plus 3543 Wireless Flat Panel DR',
      modality: 'DR_SYSTEM',
      detectorSerial: 'CS-DRX-9941-B',
      phantomUsed: 'LEEDS_TOR_18FG',
      acquisitionKvp: 75,
      acquisitionMas: 5.0,
      spatialResolutionLpMm: 3.4,
      spatialResolutionTolerance: 2.8,
      mtf50PercentLpMm: 2.1,
      mtf10PercentLpMm: 3.6,
      snrValue: 48.6,
      cnrValue: 8.4,
      uniformityIndexPercent: 2.1,
      pixelDefectsCount: 14,
      complianceStatus: 'PASSED',
      evaluatedBy: 'Dr. R. Vel, Senior Medical Physicist',
      evaluationDate: '2026-09-05',
      certificateRef: 'AQAS/QC-IMG/2026/8821',
      findings: 'Excellent spatial resolution (3.4 lp/mm vs limit 2.8 lp/mm). MTF50 at 2.1 lp/mm exhibits pristine sharpness. Zero cluster pixel defects.'
    },
    {
      id: 'DQC-2026-002',
      evaluationCode: 'AQAS/DQC/2026/042',
      hospitalName: 'Kovai Medical Center & Hospital (KMCH), Coimbatore',
      equipmentModel: 'Siemens Mammomat Revelation 3D Tomosynthesis',
      modality: 'DIGITAL_MAMMOGRAPHY',
      detectorSerial: 'SIE-MAM-7721-X',
      phantomUsed: 'HUTTNER_LINE_PAIR',
      acquisitionKvp: 28,
      acquisitionMas: 60.0,
      spatialResolutionLpMm: 5.4,
      spatialResolutionTolerance: 4.5,
      mtf50PercentLpMm: 3.8,
      mtf10PercentLpMm: 5.8,
      snrValue: 62.1,
      cnrValue: 12.2,
      uniformityIndexPercent: 1.6,
      pixelDefectsCount: 6,
      complianceStatus: 'PASSED',
      evaluatedBy: 'Er. Sudhakar S., Diagnostic QA Specialist',
      evaluationDate: '2026-09-02',
      certificateRef: 'AQAS/QC-IMG/2026/8822',
      findings: 'Ultra-high resolution compliant with AERB digital mammography codes. Microcalcification detectability verified down to 0.16 mm specks.'
    },
    {
      id: 'DQC-2026-003',
      evaluationCode: 'AQAS/DQC/2026/043',
      hospitalName: 'G. Kuppuswamy Naidu Memorial Hospital (GKNM), Coimbatore',
      equipmentModel: 'Philips Ingenuity 128-Slice CT',
      modality: 'CT_DETECTOR',
      detectorSerial: 'PH-ING128-4412',
      phantomUsed: 'AAPM_CT_PERFORMANCE',
      acquisitionKvp: 120,
      acquisitionMas: 250.0,
      spatialResolutionLpMm: 1.2,
      spatialResolutionTolerance: 1.0,
      mtf50PercentLpMm: 0.75,
      mtf10PercentLpMm: 1.35,
      snrValue: 34.2,
      cnrValue: 5.9,
      uniformityIndexPercent: 0.8,
      pixelDefectsCount: 2,
      complianceStatus: 'PASSED',
      evaluatedBy: 'Dr. R. Vel, Lead Physicist',
      evaluationDate: '2026-08-28',
      certificateRef: 'AQAS/QC-IMG/2026/8823',
      findings: 'CT number linearity (Water = 0.4 HU, Air = -998 HU) and high-contrast spatial resolution exceed AERB benchmark specifications.'
    },
    {
      id: 'DQC-2026-004',
      evaluationCode: 'AQAS/DQC/2026/044',
      hospitalName: 'Thanjavur Heart & Neuro Hospital, Thanjavur',
      equipmentModel: 'Planmeca ProMax 3D Dental CBCT',
      modality: 'CBCT_DENTAL',
      detectorSerial: 'PLN-3D-9912-T',
      phantomUsed: 'SMPTE_TG18',
      acquisitionKvp: 90,
      acquisitionMas: 12.0,
      spatialResolutionLpMm: 2.2,
      spatialResolutionTolerance: 2.0,
      mtf50PercentLpMm: 1.4,
      mtf10PercentLpMm: 2.3,
      snrValue: 38.0,
      cnrValue: 6.1,
      uniformityIndexPercent: 3.8,
      pixelDefectsCount: 42,
      complianceStatus: 'BORDERLINE',
      evaluatedBy: 'Field Engineer Agilan M.',
      evaluationDate: '2026-08-19',
      certificateRef: 'AQAS/QC-IMG/2026/8824',
      findings: 'Uniformity index is 3.8% (close to 5% ceiling); gain calibration cycle advised to eliminate minor vertical detector seam artifact.'
    }
  ];

  dicomEvaluations.forEach(e => dicomQcStore.set(e.id, e));

  // 2. AERB Type Approval & Factory Acceptance Testing (FAT) Dossiers
  const typeApprovals: TypeApprovalDossier[] = [
    {
      id: 'TA-2026-001',
      dossierNumber: 'AQAS/FAT/2026/012',
      oemManufacturer: 'Allengers Medical Systems Limited',
      originCountry: 'India (Domestic OEM)',
      equipmentModelName: 'Allengers Pride HP High-Frequency Mobile C-Arm',
      modalityCategory: 'MOBILE_C_ARM',
      aerbStandardRef: 'AERB/SC/Med-2 (Rev. 1) & IEC 60601-1-3',
      submissionDate: '2026-07-15',
      targetApprovalDate: '2026-10-15',
      status: 'FAT_VERIFIED',
      housingLeakageAt1mMGyPerHr: 0.38, // Limit < 1.0 mGy/h
      focalSpotNominalSizeMm: '0.6 / 1.5 mm',
      focalSpotMeasuredSizeMm: '0.62 / 1.54 mm',
      hvlFiltrationMmAl: 3.1, // Limit min 2.5 mm Al
      covOutputReproducibility: 0.021, // Limit <= 0.05
      iecSafetyStandardConformity: 'IEC 60601-1, IEC 60601-1-3, IEC 60601-2-54',
      factoryAcceptanceReportNumber: 'AQAS/FAT-REP/2026/719',
      leadAssessor: 'Dr. R. Vel, Certified AERB Technical Assessor',
      keyVerdict: 'Satisfies all radiation leakage, linearity, and beam filtration safety mandates under AERB/SC/Med-2. Recommended for formal Type Approval grant.'
    },
    {
      id: 'TA-2026-002',
      dossierNumber: 'AQAS/FAT/2026/014',
      oemManufacturer: 'BPL Medical Technologies Pvt. Ltd.',
      originCountry: 'India (Domestic OEM)',
      equipmentModelName: 'BPL M-Rad 3.5 Portable High-Frequency Diagnostic Unit',
      modalityCategory: 'DIAGNOSTIC_XRAY',
      aerbStandardRef: 'AERB/SC/Med-2 (Rev. 1)',
      submissionDate: '2026-08-01',
      targetApprovalDate: '2026-11-01',
      status: 'AERB_COMMITTEE_REVIEW',
      housingLeakageAt1mMGyPerHr: 0.42,
      focalSpotNominalSizeMm: '1.5 mm',
      focalSpotMeasuredSizeMm: '1.52 mm',
      hvlFiltrationMmAl: 2.9,
      covOutputReproducibility: 0.018,
      iecSafetyStandardConformity: 'IEC 60601-1, IEC 60601-1-3',
      factoryAcceptanceReportNumber: 'AQAS/FAT-REP/2026/722',
      leadAssessor: 'Er. Sudhakar S., Assessor',
      keyVerdict: 'All bench tests passed with margin. Prototype audit documents submitted to RSD, AERB Mumbai.'
    },
    {
      id: 'TA-2026-003',
      dossierNumber: 'AQAS/FAT/2026/015',
      oemManufacturer: 'GE Healthcare India',
      originCountry: 'India / USA',
      equipmentModelName: 'GE Revolution ACTs 16-Slice CT',
      modalityCategory: 'COMPUTED_TOMOGRAPHY',
      aerbStandardRef: 'AERB/SC/Med-2 & AERB Code of Practice CT',
      submissionDate: '2026-05-10',
      targetApprovalDate: '2026-08-30',
      status: 'TYPE_APPROVAL_GRANTED',
      housingLeakageAt1mMGyPerHr: 0.22,
      focalSpotNominalSizeMm: '0.7 / 1.2 mm',
      focalSpotMeasuredSizeMm: '0.71 / 1.22 mm',
      hvlFiltrationMmAl: 4.8,
      covOutputReproducibility: 0.012,
      iecSafetyStandardConformity: 'IEC 60601-2-44, IEC 60601-1-3',
      factoryAcceptanceReportNumber: 'AQAS/FAT-REP/2026/690',
      leadAssessor: 'Dr. R. Vel, Certified AERB Technical Assessor',
      keyVerdict: 'Formal Type Approval Certificate issued by AERB (Cert No: AERB/RSD/TA/2026/4102).'
    }
  ];

  typeApprovals.forEach(t => typeApprovalStore.set(t.id, t));

  // 3. Radiation Oncology & High-Energy Linac / Brachytherapy Survey Bureau
  const radiotherapySurveys: RadiotherapyFacilitySurvey[] = [
    {
      id: 'RT-2026-001',
      surveyId: 'AQAS/RT-SURV/2026/001',
      cancerCenterName: 'Apollo Proton & Speciality Cancer Hospital, Chennai',
      city: 'Chennai',
      facilityType: 'MEDICAL_LINAC',
      bunkerId: 'Bunker Linac-2 (TrueBeam)',
      beamEnergyNominal: '6 MV & 15 MV Photon / 6-18 MeV Electron',
      dosimetryWorkloadCgyPerWeek: 100000,
      primaryBarrierThicknessCmConcrete: 220,
      secondaryBarrierThicknessCmConcrete: 110,
      mazeNeutronDoorEquivalentPbMm: 12,
      surveyPoints: [
        {
          pointName: 'Location A: Control Console Area',
          locationDescription: 'Directly in front of operator control console desk',
          occupancyFactorT: 1.0,
          measuredDoseRateMicroSvPerHr: 0.42,
          statutoryPermissibleLimitMicroSvPerHr: 1.0,
          status: 'SAFE'
        },
        {
          pointName: 'Location B: Outside Primary Barrier Wall (East)',
          locationDescription: 'Public corridor leading to waiting hall',
          occupancyFactorT: 0.2,
          measuredDoseRateMicroSvPerHr: 0.88,
          statutoryPermissibleLimitMicroSvPerHr: 1.0,
          status: 'SAFE'
        },
        {
          pointName: 'Location C: Bunker Roof (Directly Above Isocenter)',
          locationDescription: 'Plant room and chiller terrace',
          occupancyFactorT: 0.05,
          measuredDoseRateMicroSvPerHr: 3.2,
          statutoryPermissibleLimitMicroSvPerHr: 20.0,
          status: 'CONTROLLED'
        },
        {
          pointName: 'Location D: Maze Entrance & Heavy Motorized Door',
          locationDescription: 'Outer boundary of maze barrier with 15 MV operation',
          occupancyFactorT: 0.5,
          measuredDoseRateMicroSvPerHr: 0.65,
          statutoryPermissibleLimitMicroSvPerHr: 1.0,
          status: 'SAFE'
        }
      ],
      trs398OutputConstancyPercent: 0.4,
      overallBunkerShieldingStatus: 'AERB_COMPLIANT',
      chiefMedicalPhysicist: 'Dr. K. Jayaraman, Ph.D, DABR, Lead Oncological Physicist',
      lastSurveyDate: '2026-08-15',
      nextAnnualRecertificationDue: '2027-08-14'
    },
    {
      id: 'RT-2026-002',
      surveyId: 'AQAS/RT-SURV/2026/002',
      cancerCenterName: 'Meenakshi Mission Hospital Comprehensive Cancer Institute, Madurai',
      city: 'Madurai',
      facilityType: 'MEDICAL_LINAC',
      bunkerId: 'Bunker-1 (Elekta Versa HD)',
      beamEnergyNominal: '6 MV & 10 MV FFF Photon',
      dosimetryWorkloadCgyPerWeek: 85000,
      primaryBarrierThicknessCmConcrete: 195,
      secondaryBarrierThicknessCmConcrete: 98,
      mazeNeutronDoorEquivalentPbMm: 10,
      surveyPoints: [
        {
          pointName: 'Location 1: Tech Console Workstation',
          locationDescription: 'Physics and therapy tech console desk',
          occupancyFactorT: 1.0,
          measuredDoseRateMicroSvPerHr: 0.38,
          statutoryPermissibleLimitMicroSvPerHr: 1.0,
          status: 'SAFE'
        },
        {
          pointName: 'Location 2: Adjacent CT Simulation Room',
          locationDescription: 'West secondary barrier shared with CT Simulator',
          occupancyFactorT: 0.5,
          measuredDoseRateMicroSvPerHr: 0.52,
          statutoryPermissibleLimitMicroSvPerHr: 1.0,
          status: 'SAFE'
        },
        {
          pointName: 'Location 3: Outer Waiting Foyer',
          locationDescription: 'Uncontrolled public patient seating',
          occupancyFactorT: 0.2,
          measuredDoseRateMicroSvPerHr: 0.28,
          statutoryPermissibleLimitMicroSvPerHr: 0.5,
          status: 'SAFE'
        }
      ],
      trs398OutputConstancyPercent: -0.6,
      overallBunkerShieldingStatus: 'AERB_COMPLIANT',
      chiefMedicalPhysicist: 'Dr. R. Vel, Radiation Oncology Survey Director',
      lastSurveyDate: '2026-07-20',
      nextAnnualRecertificationDue: '2027-07-19'
    }
  ];

  radiotherapySurveys.forEach(s => radiotherapySurveysStore.set(s.id, s));

  // 4. Regulatory Tariff Schedule & Commercial Billing Engine
  const tariffs: RegulatoryTariffItem[] = [
    {
      id: 'TRF-001',
      tariffCode: 'AQAS/TRF/QA-FIXED',
      serviceCategory: 'QA_TESTING',
      modalityOrScope: 'Fixed Radiography (Up to 500 mA)',
      description: 'Comprehensive AERB Quality Assurance testing including kVp/timer accuracy, output linearity, HVL, collimator alignment, and leakage radiation survey.',
      baseRateInr: 8500,
      sacCode: '998346',
      statutoryAerbChallanInr: 2500,
      deliveryTurnaroundDays: 2
    },
    {
      id: 'TRF-002',
      tariffCode: 'AQAS/TRF/QA-CARM',
      serviceCategory: 'QA_TESTING',
      modalityOrScope: 'Mobile C-Arm (Image Intensifier / FPD)',
      description: 'Orthopaedic/Surgical C-Arm QA testing: low-contrast resolution, fluoroscopy dose rate at patient entrance, timer cutoff, and primary beam shielding.',
      baseRateInr: 9500,
      sacCode: '998346',
      statutoryAerbChallanInr: 2500,
      deliveryTurnaroundDays: 2
    },
    {
      id: 'TRF-003',
      tariffCode: 'AQAS/TRF/QA-CT',
      serviceCategory: 'QA_TESTING',
      modalityOrScope: 'CT Scanner (16 to 128 Slice)',
      description: 'Full AAPM/AERB multi-slice CT QA: CTDIw, CTDIvol dose profiling (head/body PMMA phantoms), slice thickness, low-contrast detectability, MTF spatial resolution.',
      baseRateInr: 24000,
      sacCode: '998346',
      statutoryAerbChallanInr: 5000,
      deliveryTurnaroundDays: 3
    },
    {
      id: 'TRF-004',
      tariffCode: 'AQAS/TRF/QA-CATHLAB',
      serviceCategory: 'QA_TESTING',
      modalityOrScope: 'Interventional Cardiology Cath Lab',
      description: 'Single/Bi-plane Angiography Cath Lab QA: Cine run dose rates, entrance surface air kerma, high-voltage ripple, image lag, and scattered radiation map.',
      baseRateInr: 28000,
      sacCode: '998346',
      statutoryAerbChallanInr: 5000,
      deliveryTurnaroundDays: 3
    },
    {
      id: 'TRF-005',
      tariffCode: 'AQAS/TRF/QA-MAMMO',
      serviceCategory: 'QA_TESTING',
      modalityOrScope: 'Digital / Tomosynthesis Mammography',
      description: 'AERB Full-Field Digital Mammography QA: Mean Glandular Dose (MGD) with PMMA, compression force, HVL at Mo/Mo and W/Rh, detector MTF resolution.',
      baseRateInr: 16000,
      sacCode: '998346',
      statutoryAerbChallanInr: 3000,
      deliveryTurnaroundDays: 2
    },
    {
      id: 'TRF-006',
      tariffCode: 'AQAS/TRF/SURV-ROOM',
      serviceCategory: 'SHIELDING_SURVEY',
      modalityOrScope: 'Diagnostic X-Ray Room Shielding Survey',
      description: 'Physical radiation survey with calibrated ionization chamber around room perimeter, doors, viewing window, operator console, and occupied zones.',
      baseRateInr: 7500,
      sacCode: '998346',
      statutoryAerbChallanInr: 0,
      deliveryTurnaroundDays: 2
    },
    {
      id: 'TRF-007',
      tariffCode: 'AQAS/TRF/ELORA-OP',
      serviceCategory: 'ELORA_LICENSING',
      modalityOrScope: 'eLORA Operation License Filing & Liaison',
      description: 'Preparation of Form MED-2/MED-3, layout plan approval verification, RSO nomination, QA report linkage, and statutory liaison till license grant.',
      baseRateInr: 6500,
      sacCode: '998346',
      statutoryAerbChallanInr: 0,
      deliveryTurnaroundDays: 5
    }
  ];

  tariffs.forEach(t => regulatoryTariffsStore.set(t.id, t));

  // Sample Commercial Proposal Estimate
  const initialEstimate: CommercialTariffEstimate = {
    id: 'EST-2026-001',
    estimateNumber: 'AQAS/EST/2026/TN-108',
    clientHospital: 'Kauvery Hospital, Tiruchirappalli',
    state: 'TAMIL_NADU',
    distanceKmFromHQ: 135,
    distanceSurchargeInr: 1500,
    items: [
      {
        tariffId: 'TRF-003',
        description: 'CT Scanner (128 Slice) Full AERB QA & CTDI Dosimetry',
        qty: 1,
        unitRateInr: 24000,
        totalInr: 24000
      },
      {
        tariffId: 'TRF-004',
        description: 'Philips Azurion Cath Lab Annual QA & Scattered Dose Mapping',
        qty: 1,
        unitRateInr: 28000,
        totalInr: 28000
      },
      {
        tariffId: 'TRF-002',
        description: 'GE OEC Elite C-Arm OT QA Testing',
        qty: 2,
        unitRateInr: 9500,
        totalInr: 19000
      },
      {
        tariffId: 'TRF-006',
        description: 'Room Shielding Radiation Perimeter Surveys (3 Rooms)',
        qty: 3,
        unitRateInr: 7500,
        totalInr: 22500
      }
    ],
    subtotalInr: 95000,
    volumeDiscountPercent: 10,
    volumeDiscountAmountInr: 9500,
    netTaxableInr: 85500,
    gstRatePercent: 18,
    gstAmountInr: 15390,
    grandTotalInr: 100890,
    createdDate: '2026-09-08',
    validUntilDate: '2026-10-08',
    preparedBy: 'Dr. R. Vel, Managing Director',
    status: 'ISSUED'
  };

  tariffEstimatesStore.set(initialEstimate.id, initialEstimate);
}

// Interactive Calculation Engines

export function calculateDicomMtf(spatialResolutionLpMm: number, detectorPitchMicrons: number = 140) {
  // Nyquist limit = 1 / (2 * pixelPitchInMm)
  const pixelPitchMm = detectorPitchMicrons / 1000;
  const nyquistLimitLpMm = Number((1 / (2 * pixelPitchMm)).toFixed(2));
  
  // Empirical Gaussian MTF approximation
  const mtf50 = Number((spatialResolutionLpMm * 0.62).toFixed(2));
  const mtf10 = Number((spatialResolutionLpMm * 1.05).toFixed(2));
  
  const passed = spatialResolutionLpMm >= 2.5;

  return {
    nyquistLimitLpMm,
    mtf50LpMm: mtf50,
    mtf10LpMm: mtf10,
    passed,
    verdict: passed
      ? `Spatial resolution of ${spatialResolutionLpMm} lp/mm complies with AERB DR standards (Nyquist limit: ${nyquistLimitLpMm} lp/mm).`
      : `Spatial resolution of ${spatialResolutionLpMm} lp/mm fails to satisfy the AERB minimum threshold of 2.5 lp/mm.`
  };
}

export function calculateLinacShieldingBarrier(
  workloadCgyPerWeek: number, // W
  useFactorU: number, // U (e.g. 0.25 for walls, 1.0 for floor/roof)
  occupancyFactorT: number, // T (1.0 for offices, 0.2 for corridors)
  distanceMeters: number, // d
  energyMv: 6 | 10 | 15,
  barrierType: 'PRIMARY' | 'SECONDARY',
  concreteDensityGPerCc: number = 2.35
) {
  // Allowable design limit P (NCRP 151 / AERB): 0.1 mSv/week for controlled, 0.02 mSv/week for uncontrolled
  const designLimitP = 0.02; // mSv/week (uncontrolled public conservative limit)

  // Tenth-Value Layer (TVL) in cm of normal concrete (density 2.35 g/cm3)
  // For 6 MV: TVL1 = 37 cm, TVLe = 33 cm
  // For 10 MV: TVL1 = 41 cm, TVLe = 37 cm
  // For 15 MV: TVL1 = 45 cm, TVLe = 43 cm
  let tvl1 = 37;
  let tvle = 33;
  if (energyMv === 10) {
    tvl1 = 41;
    tvle = 37;
  } else if (energyMv === 15) {
    tvl1 = 45;
    tvle = 43;
  }

  // Workload in mSv/week at 1 meter (1 cGy ~ 10 mSv)
  const workloadMsv = (workloadCgyPerWeek * 10);

  if (barrierType === 'PRIMARY') {
    // Required reduction factor B = (P * d^2) / (W * U * T)
    const bFactor = (designLimitP * Math.pow(distanceMeters, 2)) / (workloadMsv * useFactorU * occupancyFactorT);
    const nTvl = -Math.log10(Math.max(bFactor, 1e-12));
    const requiredThicknessCm = Math.round(tvl1 + (Math.max(0, nTvl - 1) * tvle));

    return {
      barrierType,
      reductionFactorB: bFactor.toExponential(3),
      tenthValueLayersRequired: Number(nTvl.toFixed(2)),
      recommendedThicknessCm: requiredThicknessCm,
      concreteVolumeEstimatePerM2M3: Number((requiredThicknessCm / 100).toFixed(2)),
      standardRef: 'AERB/SC/MED-1 & NCRP Report No. 151'
    };
  } else {
    // Secondary scatter & leakage (approx 0.1% of primary)
    const bFactor = (designLimitP * Math.pow(distanceMeters, 2)) / (workloadMsv * 0.001 * occupancyFactorT);
    const nTvl = -Math.log10(Math.max(bFactor, 1e-12));
    const requiredThicknessCm = Math.round(tvle * Math.max(1, nTvl));

    return {
      barrierType,
      reductionFactorB: bFactor.toExponential(3),
      tenthValueLayersRequired: Number(nTvl.toFixed(2)),
      recommendedThicknessCm: requiredThicknessCm,
      concreteVolumeEstimatePerM2M3: Number((requiredThicknessCm / 100).toFixed(2)),
      standardRef: 'AERB/SC/MED-1 & NCRP Report No. 151'
    };
  }
}
