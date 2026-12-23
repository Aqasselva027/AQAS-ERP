export type Role = 'DEVELOPER' | 'ADMIN' | 'MD' | 'STAFF' | 'ENGINEER';

export interface ModulePermission {
  view: boolean;
  create?: boolean;
  edit?: boolean;
  delete?: boolean;
  approve?: boolean;
  export?: boolean;
  upload?: boolean;
  download?: boolean;
  manage?: boolean;
  viewAll?: boolean;
  viewAssigned?: boolean;
  viewOwn?: boolean;
  viewSecrets?: boolean;
  accessCredentials?: boolean;
  createInvoice?: boolean;
  recordPayment?: boolean;
  checkIn?: boolean;
  viewLocations?: boolean;
  access?: boolean;
}

export interface UserPermissions {
  dashboard: ModulePermission;
  institutes: ModulePermission;
  equipment: ModulePermission;
  tasks: ModulePermission;
  qa: ModulePermission;
  service: ModulePermission;
  elora: ModulePermission;
  reports: ModulePermission;
  accounts: ModulePermission;
  trips: ModulePermission;
  expenses: ModulePermission;
  engineerLocation: ModulePermission;
  users: ModulePermission;
  developerCenter: ModulePermission;
}

export interface User {
  id: string;
  username: string;
  employeeName: string;
  employeeId?: string;
  email?: string;
  mobile?: string;
  role: Role;
  department?: string;
  designation: string;
  status: 'Active' | 'Inactive';
  createdDate: string;
  lastLogin?: string | null;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  username: string;
  action: string;
  module: string;
  recordId?: string;
  details: string;
  result: 'SUCCESS' | 'FAILURE' | 'WARNING';
}

export interface SheetHealthStatus {
  name: string;
  status: 'ONLINE' | 'ERROR';
  rowCount: number;
  lastChecked: string;
  error?: string;
}

export interface DatabaseStatus {
  spreadsheetId: string;
  connected: boolean;
  lastSync: string;
  sheets: SheetHealthStatus[];
}

export interface Institute {
  id: string;
  aqasId: string;
  hospitalName: string;
  region: string;
  code?: string | number;
  address1?: string;
  address2?: string;
  cityTown?: string;
  district?: string;
  pincode?: string | number;
  username?: string;
  password?: string;
  hospitalContactNo?: string;
  drContact?: string;
  technicianContact?: string;
  customerEmailId?: string;
  instEmailId?: string;
  eloraEmailId?: string;
  eloraContactNo?: string | number;
  rsoUserName?: string;
  rsoPassword?: string;
  rsoRegNo?: string;
  rsoApprovalDate?: string;
  institutePmsNo?: string | number;
  dateOfSafetyStatus?: string;
  nabhStatus?: string;
  serviceStatus?: string;
  equipmentCount?: number;
}

export interface Equipment {
  id: string;
  equipmentId: string;
  aqasId: string;
  hospitalName: string;
  region: string;
  code?: string | number;
  equipmentType: string;
  equipmentMake: string;
  equipmentModel: string;
  equipmentStatus: string;
  equipmentLicenseDate?: string;
  qa2026?: string;
  qa2025?: string;
  qa2024?: string;
  qa2023OrBefore?: string;
}

export interface TaskItem {
  id: string;
  taskCode: string;
  date: string;
  enquiries: string;
  taskStatus: 'PENDING' | 'SCHEDULED' | 'IN PROGRESS' | 'WORK DONE' | 'CANCELLED';
  instituteRegCodeDistrict: string;
  city: string;
  district: string;
  contactPerson?: string;
  contactNo?: string | number;
  enqueryBy?: string;
  taskReceived?: string;
  departmentStatus?: string;
  taskAssignee: string;
  department: string;
  paymentStatus: 'PAID' | 'PENDING' | 'ADVANCE' | 'NOT REQUIRED';
  paymentMode?: string;
  paidDate?: string;
  reportDispatch?: string;
  enquiriesBriefly?: string;
  equipmentDetails?: string;
  qaReq?: string;
  qaDone?: string;
  qaDate?: string;
  invoiceNo?: string;
  invoiceAmount?: number;
  paidAmount?: number;
}

export interface QaPendingItem {
  id: string;
  serNo: number;
  hospitalName: string;
  city: string;
  indexNo?: number;
  reg: string;
  noOfEquip: number;
  cjr?: string | number;
  reportNo?: string | number;
  equipmentDetails?: string;
  qaDate?: string;
  todayDate?: string;
  pendingDays: number;
  paymentStatus?: string;
  reportSendingStatus?: string;
  dispatchDate?: string;
}

export interface DashboardStats {
  totalInstitutes: number;
  totalEquipment: number;
  totalTasks: number;
  qaPendingCenters: number;
  completedTasks: number;
  inProgressTasks: number;
  scheduledTasks: number;
  equipmentByType: { type: string; count: number }[];
  equipmentByMake: { make: string; count: number }[];
  tasksByAssignee: { assignee: string; total: number; done: number; pending: number }[];
  regionalDistribution: { region: string; count: number }[];
  recentTasks: TaskItem[];
}

export interface EloraApplication {
  id: string;
  instituteId?: string;
  instituteName: string;
  city: string;
  district?: string;
  eloraId: string;
  applicationNo: string;
  applicationType: 
    | 'INSTITUTE_REGISTRATION' 
    | 'SITE_LAYOUT_APPROVAL' 
    | 'PROCUREMENT_NOC' 
    | 'PRE_COMMISSIONING_QA' 
    | 'LICENSE_TO_OPERATE' 
    | 'LICENSE_RENEWAL' 
    | 'RSO_APPROVAL' 
    | 'DECOMMISSIONING';
  stage: 
    | 'DRAFTING' 
    | 'SUBMITTED' 
    | 'UNDER_AERB_REVIEW' 
    | 'QUERY_RAISED' 
    | 'QUERY_REPLIED' 
    | 'LICENSE_ISSUED' 
    | 'EXPIRED';
  submissionDate: string;
  approvalDate?: string;
  expiryDate?: string;
  leadPerson: string;
  remarks?: string;
  licenseNumber?: string;
}

export interface SparePart {
  id: string;
  partCode: string;
  name: string;
  category: 'X-Ray Tube' | 'HT Cable' | 'Collimator Lamp' | 'Hand Switch' | 'Timer / PCB' | 'Lead Shielding' | 'Accessories';
  compatibleModalities: string[];
  compatibleOEMs: string[];
  unitPrice: number;
  stockQuantity: number;
  minStockLevel: number;
  location: string;
}

export interface ServiceTicket {
  id: string;
  ticketNo: string;
  instituteName: string;
  city: string;
  equipmentModel: string;
  equipmentMake?: string;
  issueDescription: string;
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL';
  status: 'OPEN' | 'ASSIGNED' | 'PARTS_AWAITED' | 'RESOLVED' | 'CLOSED';
  assignedEngineer: string;
  createdDate: string;
  resolvedDate?: string;
  sparePartsUsed?: { partId: string; partName: string; quantity: number }[];
  charges?: number;
}

export interface CommercialQuote {
  id: string;
  quoteNo: string;
  quoteDate: string;
  instituteName: string;
  city: string;
  contactPerson: string;
  contactPhone: string;
  items: { description: string; qty: number; unitPrice: number; taxRate: number; amount: number }[];
  subTotal: number;
  gstAmount: number;
  grandTotal: number;
  validityDays: number;
  status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'CONVERTED_TO_INVOICE';
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  invoiceDate: string;
  dueDate: string;
  quoteNo?: string;
  instituteName: string;
  city: string;
  gstin?: string;
  items: { description: string; qty: number; unitPrice: number; amount: number }[];
  subTotal: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
  paymentStatus: 'PAID' | 'PARTIALLY_PAID' | 'PENDING' | 'OVERDUE';
  paidAmount: number;
  paymentDate?: string;
  paymentMode?: string;
}

export interface FieldTrip {
  id: string;
  tripCode: string;
  engineerName: string;
  vehicleType: 'Bike' | 'Car' | 'Bus/Train';
  startLocation: string;
  destinationCenters: string[];
  startDate: string;
  endDate?: string;
  startKm?: number;
  endKm?: number;
  totalKm?: number;
  fuelCost?: number;
  tollCost?: number;
  lodgeCost?: number;
  foodCost?: number;
  totalClaimAmount: number;
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'SETTLED' | 'REJECTED';
  approvedBy?: string;
}

export interface CjrReport {
  id: string;
  cjrNo: string;
  reportDate: string;
  instituteName: string;
  address: string;
  city: string;
  district: string;
  regCode: string;
  equipmentType: string;
  make: string;
  model: string;
  serialNo: string;
  roomNo?: string;
  maxKvp: number;
  maxMa: number;
  engineerName: string;
  dosimeterModel: string;
  dosimeterSerial: string;
  dosimeterCalibDate: string;
  kvpTest: { setKvp: number; measuredKvp: number; errorPct: number; passed: boolean }[];
  timerTest: { setTimeMs: number; measuredTimeMs: number; errorPct: number; passed: boolean }[];
  radiationOutput: { kvp: number; ma: number; timeSec: number; doseMgy: number; cov: number; passed: boolean }[];
  hvlMmAl: number;
  hvlPassed: boolean;
  collimatorPassed: boolean;
  leakageMgyHr: number;
  leakagePassed: boolean;
  overallCompliance: 'PASS' | 'FAIL';
  status: 'DRAFT' | 'VERIFIED' | 'DISPATCHED';
}

/* =========================================================================
   PHASE 5: ADVANCED COMPLIANCE, TLD PMS, AMC, DOSIMETRY LAB & CLIENT PORTAL
   ========================================================================= */

export interface TldBadgeRecord {
  id: string;
  pmsNumber: string;
  instituteName: string;
  city: string;
  district?: string;
  personName: string;
  designation: 'RSO' | 'Radiologist' | 'CT/X-Ray Technologist' | 'Cath Lab Tech' | 'Dental Surgeon';
  tldCardNo: string;
  cycle: 'Q1 (Jan-Mar)' | 'Q2 (Apr-Jun)' | 'Q3 (Jul-Sep)' | 'Q4 (Oct-Dec)';
  year: number;
  deepDoseHp10: number; // mSv
  shallowDoseHp007: number; // mSv
  controlBadgeDose: number; // mSv
  status: 'ISSUED' | 'EXPOSED_IN_USE' | 'RETURNED_FOR_READING' | 'DOSE_REPORTED' | 'OVEREXPOSURE_INVESTIGATION';
  barcBatchNo?: string;
  dispatchDate?: string;
  returnDate?: string;
  notes?: string;
}

export interface AmcContract {
  id: string;
  contractNo: string;
  instituteName: string;
  city: string;
  district?: string;
  equipmentMake: string;
  equipmentModel: string;
  equipmentSerialNo: string;
  contractType: 'COMPREHENSIVE_AMC' | 'NON_COMPREHENSIVE_AMC' | 'LABOUR_ONLY' | 'PREVENTIVE_MAINTENANCE_ONLY';
  startDate: string;
  endDate: string;
  annualValue: number;
  ppmFrequency: 'QUARTERLY' | 'HALF_YEARLY' | 'ANNUAL';
  totalVisits: number;
  completedVisits: number;
  nextPpmDate: string;
  status: 'ACTIVE' | 'EXPIRING_SOON' | 'EXPIRED' | 'RENEWED';
  assignedEngineer: string;
  recentInspections?: {
    date: string;
    engineer: string;
    status: string;
    collimatorOk: boolean;
    tubeLeakageOk: boolean;
    remarks: string;
  }[];
}

export interface CalibrationStandard {
  id: string;
  instrumentName: string;
  model: string;
  serialNo: string;
  manufacturer: 'RTI Group' | 'Radcal Corporation' | 'Fluke Biomedical' | 'Unfors RaySafe' | 'PTW Freiburg';
  measurementCapabilities: string[];
  calibratedBy: 'BARC Mumbai' | 'PTW Freiburg Germany' | 'NABL Accredited Lab' | 'OEM Factory Calibrated';
  certificateNo: string;
  calibrationDate: string;
  validUntil: string;
  daysRemaining: number;
  status: 'CALIBRATED_ACTIVE' | 'DUE_FOR_CALIBRATION' | 'UNDER_RECALIBRATION' | 'OUT_OF_SERVICE';
  assignedEngineer: string;
  location: string;
}

export interface ShieldingSurveyReport {
  id: string;
  surveyNo: string;
  surveyDate: string;
  instituteName: string;
  address: string;
  city: string;
  district: string;
  roomName: string;
  equipmentType: string;
  equipmentMake: string;
  equipmentModel: string;
  workloadMaMinPerWeek: number;
  surveyorName: string;
  surveyMeterUsed: string;
  surveyMeterSerial: string;
  leadGlassMmPb: number;
  wallShieldingMmPb: number;
  doorShieldingMmPb: number;
  points: {
    pointId: string;
    locationDescription: string;
    leadEquivMmPb: number;
    measuredDoseRateMicroSvHr: number;
    weeklyDoseMicroSv: number;
    occupancyFactorT: number;
    permissibleLimitMicroSvWk: number;
    conforming: boolean;
  }[];
  overallVerdict: 'APPROVED_CONFORMS_AERB' | 'ADDITIONAL_SHIELDING_MANDATED';
  rsoSignatory: string;
  validYears: number;
}

export interface RegionalComplianceMetric {
  district: string;
  region: string;
  totalInstitutes: number;
  totalEquipment: number;
  qaCompliantUnits: number;
  qaPendingUnits: number;
  licenseValidUnits: number;
  licenseExpiringSoon: number;
  licenseExpiredUnits: number;
  tldCompliantCenters: number;
  complianceIndexPct: number;
}

// Phase 6: RSO Inspection & PRPE Protection Gear
export interface LeadApronRecord {
  id: string;
  instituteName: string;
  city: string;
  apronCode: string;
  type: 'FULL_WRAP_APRON' | 'FRONTAL_APRON' | 'THYROID_COLLAR' | 'GONADAL_SHIELD' | 'LEAD_GLASSES';
  leadEquivalenceMmPb: number;
  department: 'CT_ROOM' | 'C_ARM_OT' | 'CATH_LAB' | 'X_RAY' | 'MAMMO';
  lastInspectionDate: string;
  nextInspectionDue: string;
  fluoroCheckVerdict: 'PASS_INTACT' | 'MINOR_PINHOLE_MONITOR' | 'CONDEMNED_CRACKED';
  defectAreaMm2: number;
  inspectorName: string;
  status: 'IN_ACTIVE_USE' | 'QUARANTINED' | 'CONDEMNED';
  notes?: string;
}

export interface RsoAuditInspection {
  id: string;
  inspectionNo: string;
  instituteName: string;
  auditDate: string;
  auditorName: string;
  leadRsoName: string;
  overallScorePct: number;
  verdict: 'FULLY_COMPLIANT' | 'NEEDS_CAPA' | 'CRITICAL_NON_CONFORMANCE';
  checklist: {
    category: string;
    item: string;
    standard: string;
    status: 'COMPLIANT' | 'NON_COMPLIANT' | 'NOT_APPLICABLE';
    remarks: string;
  }[];
  capaItems: {
    id: string;
    issue: string;
    correctiveAction: string;
    targetDate: string;
    status: 'OPEN' | 'RESOLVED';
  }[];
}

// Phase 6: QA Protocol Tolerance Engine
export interface QaToleranceTestRun {
  id: string;
  modality: 'FIXED_XRAY' | 'CT_SCAN' | 'C_ARM' | 'MAMMOGRAPHY' | 'DENTAL_CBCT';
  testDate: string;
  hospitalName: string;
  equipmentId: string;
  engineer: string;
  parameters: Record<string, any>;
  results: {
    testName: string;
    measured: string | number;
    tolerance: string;
    status: 'PASS' | 'FAIL';
  }[];
  overallPass: boolean;
}

// Phase 6: Commercial Pro-Forma Proposal & Contract
export interface CommercialProposal {
  id: string;
  proposalNo: string;
  clientName: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  date: string;
  validUntil: string;
  packageTier: 'STANDARD_QA' | 'SILVER_ELORA_CARE' | 'GOLD_COMPREHENSIVE_AMC';
  equipmentItems: {
    description: string;
    modality: string;
    qty: number;
    unitRate: number;
    total: number;
  }[];
  subtotal: number;
  gstRatePct: number;
  gstAmount: number;
  grandTotal: number;
  status: 'DRAFT' | 'SENT_TO_CLIENT' | 'ACCEPTED' | 'REJECTED';
  paymentTerms: string;
  bankDetails?: {
    bankName: string;
    accountNo: string;
    ifscCode: string;
    branch: string;
  };
}

// =========================================================================
// Phase 7: Field Service Execution, Incident Bureau & DRS Audit Readiness
// =========================================================================

export type IncidentSeverity = 'MINOR' | 'MODERATE' | 'CRITICAL_REPORTABLE';
export type IncidentStatus = 'OPEN_INVESTIGATION' | 'SUBMITTED_TO_AERB' | 'CAPA_PENDING' | 'CLOSED_VERIFIED';
export type IncidentType =
  | 'EXCESSIVE_TLD_EXPOSURE'
  | 'BADGE_LEFT_IN_ROOM'
  | 'TUBE_RUNAWAY_EXPOSURE'
  | 'INTERLOCK_BYPASS'
  | 'RADIATION_LEAKAGE_ANOMALY'
  | 'PATIENT_UNINTENDED_DOSE';

export interface RadiationIncident {
  id: string;
  incidentNo: string;
  hospitalName: string;
  city: string;
  equipmentType: string;
  incidentDate: string;
  reportedDate: string;
  incidentType: IncidentType;
  severity: IncidentSeverity;
  status: IncidentStatus;
  workerOrPatientName: string;
  tldBadgeNo?: string;
  measuredDoseMsv: number;
  description: string;
  formMed4Submitted: boolean;
  aerbReferenceNo?: string;
  rcaDetails: {
    manFactor: string;
    machineFactor: string;
    methodFactor: string;
    environmentFactor: string;
    rootCauseSummary: string;
  };
  capaActions: {
    id: string;
    action: string;
    responsiblePerson: string;
    dueDate: string;
    status: 'PENDING' | 'COMPLETED';
  }[];
  medicalSurveillanceStatus: 'NOT_REQUIRED' | 'CBC_NORMAL' | 'AWAITING_CYTOGENETICS' | 'CLEARED';
}

export interface FieldServiceReport {
  id: string;
  fsrNo: string;
  hospitalName: string;
  city: string;
  department: string;
  equipmentModel: string;
  serialNo: string;
  engineerName: string;
  serviceDate: string;
  startTime: string;
  endTime: string;
  callType: 'PREVENTIVE_QA' | 'BREAKDOWN_REPAIR' | 'COMMISSIONING' | 'POST_TUBE_REPLACEMENT';
  operationalStatus: 'CERTIFIED_OPERATIONAL' | 'CONDITIONAL_USE' | 'LOTO_DECOMMISSIONED';
  workSummary: string;
  checklistItems: {
    task: string;
    status: 'PASS' | 'ATTENTION' | 'N_A';
  }[];
  sparesUsed: {
    partName: string;
    partNo: string;
    qty: number;
  }[];
  engineerSignature: string;
  customerName: string;
  customerDesignation: string;
  customerSignature: string;
  customerRating: number;
  customerComments: string;
  verificationToken: string;
  timestamp: string;
}

export interface FieldToolkitItem {
  id: string;
  toolCode: string;
  name: string;
  manufacturer: string;
  model: string;
  serialNo: string;
  category: 'MULTIMETER' | 'SURVEY_METER' | 'ION_CHAMBER' | 'KVP_DIVIDER' | 'APRON_TESTER';
  assignedEngineer: string;
  currentLocation: string;
  calibrationAgency: string;
  calibrationDate: string;
  calibrationDueDate: string;
  calibrationCertificateNo: string;
  isLockedDueToCalibration: boolean;
  batteryHealthPct: number;
  lastCheckSourceReading: string;
  status: 'READY_IN_FIELD' | 'LOCKED_EXPIRED_CALIBRATION' | 'IN_LAB_SERVICE' | 'DISPATCHED_TRANSIT';
}

export interface DrsInspectionAudit {
  id: string;
  auditNo: string;
  hospitalName: string;
  city: string;
  stateAgency: 'TAMIL_NADU_DRS' | 'KERALA_KDRS' | 'KARNATAKA_DRS' | 'AERB_RRC_SOUTHERN';
  leadInspectorName: string;
  hospitalRsoName: string;
  auditDate: string;
  readinessScorePct: number;
  verdict: 'READY_FOR_DRS' | 'CONDITIONAL_GAPS_EXIST' | 'HIGH_RISK_OF_NOTICE';
  checklist: {
    id: string;
    category: string;
    question: string;
    aerbReference: string;
    status: 'COMPLIANT' | 'GAP_FOUND' | 'NOT_APPLICABLE';
    evidenceDoc: string;
    remarks: string;
  }[];
  criticalFlags: string[];
}

// ==========================================
// PHASE 8: ENTERPRISE RADIATION SUITE TYPES
// ==========================================

export type DrlModality = 'CT_SCAN' | 'CATH_LAB_IR' | 'MAMMOGRAPHY' | 'DIGITAL_RADIOGRAPHY';

export interface PatientDoseAuditRecord {
  id: string;
  auditCode: string;
  hospitalName: string;
  equipmentModel: string;
  modality: DrlModality;
  protocolName: string; // e.g. "Adult Head CT", "Chest PA", "PTCA Coronary"
  patientCategory: 'ADULT' | 'PEDIATRIC_5YR' | 'PEDIATRIC_10YR' | 'INFANT';
  sampleSize: number; // number of patients audited
  recordedMedianDose: number; // e.g. DLP (mGy*cm) or KAP (Gy*cm2) or ESD (mGy) or MGD (mGy)
  recordedP75Dose: number; // 75th percentile (Facility DRL)
  doseUnit: 'mGy*cm' | 'Gy*cm²' | 'mGy' | 'cGy*cm²';
  nationalDrlBenchmark: number;
  icrpBenchmark: number;
  aerbStatus: 'WITHIN_NATIONAL_DRL' | 'OPTIMIZATION_REQUIRED' | 'CRITICAL_OVER_EXPOSURE';
  variancePct: number;
  auditDate: string;
  medicalPhysicistSignOff: string;
  optimizationRecommendations: string[];
}

export interface AerbAccreditationDossier {
  id: string;
  accreditationNo: string; // e.g. "AERB/RSD/RRC-SR/QA-ORG-082/2026"
  agencyName: string;
  recognitionType: 'DIAGNOSTIC_XRAY_QA_AGENCY' | 'DOSIMETRY_CALIBRATION_LAB' | 'LAYOUT_SHIELDING_CONSULTANT';
  validFrom: string;
  validTo: string;
  renewalStatus: 'ACTIVE_VALID' | 'RENEWAL_WINDOW_OPEN' | 'DOCS_UNDER_REVIEW' | 'EXPIRED';
  jurisdictionStates: string[];
  leadRadiationOfficer: string;
  totalQACertifiedPastYear: number;
  iso17025ReadinessScore: number;
  lastBARCPTRoundResult: 'SATISFACTORY_Z_SCORE_PASS' | 'MARGINAL' | 'PENDING';
  annualReturnSubmissionDate: string;
  annualReturnStatus: 'FILED_ACCEPTED' | 'DRAFT' | 'OVERDUE';
}

export interface StaffCompetencyProfile {
  id: string;
  empId: string;
  name: string;
  designation: string;
  qualification: string; // e.g. "M.Sc Radiological Physics, DipRP (BARC)"
  aerbApprovalNo: string; // e.g. "AERB/RSD/MED-PHYS/2022/114"
  rsoLevel: 'RSO_LEVEL_III_MEDICAL' | 'RSO_LEVEL_I_DIAGNOSTIC' | 'FIELD_QA_ENGINEER';
  annualDoseMsv: number;
  lastRefresherCourse: string;
  status: 'CERTIFIED_ACTIVE' | 'TRAINING_REQUIRED';
}

export interface FieldRouteCircuit {
  id: string;
  circuitCode: string;
  circuitName: string; // e.g. "Madurai - Theni - Dindigul Central Circuit"
  assignedEngineer: string;
  startDate: string;
  endDate: string;
  totalDistanceKm: number;
  stops: {
    hospitalName: string;
    city: string;
    taskType: 'QA_PERIODIC' | 'BREAKDOWN_FSR' | 'SHIELDING_AUDIT' | 'COMMISSIONING';
    scheduledDate: string;
    status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';
  }[];
  assignedToolkit: string;
  estimatedTransitHours: number;
  circuitStatus: 'PLANNED' | 'DISPATCHED_ACTIVE' | 'CONCLUDED';
}

export interface TadaExpenseClaim {
  id: string;
  claimNo: string;
  engineerName: string;
  circuitId?: string;
  travelPeriod: string;
  baseLocation: string;
  vehicleType: 'COMPANY_CAR' | 'OWN_TWO_WHEELER' | 'BUS_TRAIN' | 'TAXI';
  kmTravelled: number;
  fuelExpense: number;
  dailyPerDiem: number;
  lodgingExpense: number;
  tollAndParking: number;
  totalClaimAmount: number;
  billAttachedCount: number;
  approvalStatus: 'SUBMITTED' | 'VERIFIED_BY_ADMIN' | 'APPROVED_BY_MD' | 'DISBURSED';
  paymentRef?: string;
  remarks: string;
}

export interface ShieldingInventoryItem {
  id: string;
  sku: string;
  itemName: string;
  category: 'LEAD_GLASS' | 'LEAD_SHEET' | 'LEAD_RUBBER_CURTAIN' | 'PRPE_APRON_GEAR' | 'COLLIMATOR_SPARES';
  specification: string; // e.g. "2.0 mm Pb eq, 600 x 400 mm, BARC certified"
  pbEquivalenceMm: number;
  currentStock: number;
  minReorderLevel: number;
  unit: 'PIECES' | 'ROLLS' | 'SHEETS' | 'METERS';
  unitRateInr: number;
  primarySupplier: string;
  warehouseLocation: 'MADURAI_CENTRAL' | 'CHENNAI_DEPOT' | 'COIMBATORE_HUB' | 'KOCHI_BRANCH';
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
}

export interface ShieldingPurchaseOrder {
  id: string;
  poNumber: string;
  vendorName: string;
  orderDate: string;
  items: {
    itemId: string;
    itemName: string;
    qty: number;
    unitPrice: number;
    gstPct: number;
    subTotal: number;
  }[];
  grandTotalInr: number;
  poStatus: 'DRAFT' | 'APPROVED_DISPATCHED' | 'RECEIVED_VERIFIED';
  destinationWarehouse: string;
}

// ---------------------------------------------------------------------------
// Phase 9: Public Trust, Training Academy, Decommissioning & Telemetry
// ---------------------------------------------------------------------------

export interface TrainingCourse {
  id: string;
  courseCode: string;
  title: string;
  targetAudience: 'RADIOGRAPHERS' | 'RSO_CANDIDATES' | 'NURSING_STAFF' | 'RADIOLOGISTS' | 'BIOMEDICAL_ENGINEERS';
  instructorName: string;
  instructorTitle: string;
  durationHours: number;
  aerbAccreditationRef: string;
  status: 'UPCOMING' | 'COMPLETED' | 'REGISTRATION_OPEN';
  scheduledDate: string;
  venueOrMode: string;
  totalParticipants: number;
  learningObjectives: string[];
}

export interface TrainingParticipant {
  id: string;
  courseId: string;
  participantName: string;
  hospitalName: string;
  designation: string;
  tldBadgeNo: string;
  assessmentScore: number;
  passed: boolean;
  certificateNumber: string;
  issuedDate: string;
  certificateStatus: 'ISSUED' | 'PENDING_ASSESSMENT' | 'RE-EXAM_REQUIRED';
}

export interface PublicVerifiedCertificate {
  id: string;
  certificateNumber: string;
  sha256Hash: string;
  qrVerificationUrl: string;
  hospitalName: string;
  equipmentModel: string;
  serialNumber: string;
  modality: 'FIXED_XRAY' | 'C_ARM' | 'CATH_LAB' | 'DENTAL_CBCT' | 'MAMMOGRAPHY' | 'CT_SCANNER';
  testedDate: string;
  expiryDate: string;
  leadPhysicist: string;
  rsoApprovalNo: string;
  calibratedToolsUsed: string[];
  overallResult: 'COMPLIANT_PASS' | 'CONDITIONAL_PASS' | 'FAILED_PROHIBITED';
  validationHits: number;
  lastVerifiedAt: string;
  aerbEloraRef: string;
}

export interface DecommissioningRecord {
  id: string;
  caseNumber: string;
  hospitalName: string;
  city: string;
  equipmentModel: string;
  equipmentType: string;
  serialNumber: string;
  tubeInsertSerialNumber: string;
  installedYear: number;
  decommissionDate: string;
  assignedPhysicist: string;
  stepTubeEnvelopePunctured: boolean;
  stepOilDrainedAndDisposed: boolean;
  stepLeadRecycledCertified: boolean;
  stepEloraDecommissionNoticeFiled: boolean;
  status: 'IN_PROGRESS' | 'COMPLETED_SAFE_SCRAP' | 'PENDING_AERB_CLEARANCE';
  safeScrapCertificateNo: string;
  notes: string;
}

export interface RegionalBranchTelemetry {
  branchId: string;
  branchName: string;
  region: 'TAMIL_NADU_SOUTH' | 'TAMIL_NADU_NORTH' | 'KERALA' | 'KARNATAKA' | 'ANDHRA_TELANGANA';
  hubCity: string;
  managerName: string;
  activeFieldEngineers: number;
  monthlyQaTarget: number;
  monthlyQaAchieved: number;
  activeAmcUnits: number;
  revenueInr: number;
  customerSatisfactionScore: number;
  avgTurnaroundHours: number;
}

// Phase 10: Advanced Clinical Safety & Institutional Governance Suite
export interface RadiologicalEmergencyEvent {
  id: string;
  caseCode: string;
  hospitalName: string;
  city: string;
  equipmentModel: string;
  modality: 'FIXED_XRAY' | 'C_ARM' | 'CATH_LAB' | 'CT_SCANNER' | 'MAMMOGRAPHY' | 'NUCLEAR_PET_CT';
  emergencyCode: 'CODE_RED' | 'CODE_ORANGE' | 'CODE_YELLOW';
  incidentDescription: string;
  radiationBreachDoseRate: string; // e.g., '14.8 mGy/h at 1 meter'
  affectedZone: string;
  dispatchTeam: string;
  leadPhysicist: string;
  responseStatus: 'DISPATCHED' | 'ON_SITE_CONTAINMENT' | 'MITIGATED_SAFE' | 'AERB_SITREP_SUBMITTED';
  reportedAt: string;
  checklistMainsTripped: boolean;
  checklistZoneCordoned: boolean;
  checklistBaffleInstalled: boolean;
  checklistSurveyConducted: boolean;
  aerbSitrepRef: string;
  actionLogs: Array<{ timestamp: string; action: string; actor: string }>;
}

export interface TubeHealthPrognostic {
  id: string;
  equipmentId: string;
  hospitalName: string;
  equipmentModel: string;
  tubeSerialNumber: string;
  tubeType: 'ROTATING_ANODE' | 'STATIONARY_ANODE' | 'STRATON_DIRECT_COOLED';
  totalShotsExposed: number;
  currentHeatUnitAccumulatedKhu: number;
  maxHeatCapacityKhu: number;
  filamentRunHours: number;
  statorRunUpSeconds: number;
  highVoltageArcCountLast30Days: number;
  focalSpotDegradationPercent: number;
  remainingUsefulLifeDays: number;
  failureRiskIndex: number; // 0 to 100
  healthStatus: 'OPTIMAL' | 'MODERATE_WEAR' | 'CRITICAL_OVERHAUL' | 'IMMINENT_FAILURE';
  recommendedAction: string;
  lastInspectionDate: string;
}

export interface ProficiencyTestingRound {
  id: string;
  roundCode: string;
  testParameter: string;
  unit: string;
  nominalReferenceValue: number;
  referenceLab: string;
  robustStdDev: number;
  aqasMeasuredValue: number;
  zScore: number;
  enRatio: number;
  evaluationResult: 'SATISFACTORY' | 'QUESTIONABLE' | 'ACTION_REQUIRED';
  completedDate: string;
  cycleYear: string;
  participantLabsCount: number;
  calibratedStandardUsed: string;
}

export interface NabhRadiologyAuditClause {
  id: string;
  clauseCode: string;
  standardTitle: string;
  requirementSummary: string;
  complianceStatus: 'COMPLIANT' | 'PARTIAL' | 'NON_COMPLIANT';
  scorePercentage: number;
  attachedEvidenceRefs: string[];
  aerbRegulatoryRef: string;
  mandatoryActionRequired: string;
  verificationDueDate: string;
  responsibleRso: string;
}

// Phase 11: Enterprise Medical Physics Intelligence & Advanced Clinical Radiation Oncology / Nuclear Medicine Expansion

export interface DicomQcEvaluation {
  id: string;
  evaluationCode: string;
  hospitalName: string;
  equipmentModel: string;
  modality: 'DR_SYSTEM' | 'CR_READER' | 'DIGITAL_MAMMOGRAPHY' | 'CBCT_DENTAL' | 'CT_DETECTOR';
  detectorSerial: string;
  phantomUsed: 'LEEDS_TOR_18FG' | 'SMPTE_TG18' | 'HUTTNER_LINE_PAIR' | 'AAPM_CT_PERFORMANCE';
  acquisitionKvp: number;
  acquisitionMas: number;
  spatialResolutionLpMm: number; // e.g. 3.4 lp/mm
  spatialResolutionTolerance: number; // minimum required e.g. 2.8 lp/mm
  mtf50PercentLpMm: number; // Modulation Transfer Function at 50%
  mtf10PercentLpMm: number; // Modulation Transfer Function at 10%
  snrValue: number; // Signal to Noise Ratio
  cnrValue: number; // Contrast to Noise Ratio
  uniformityIndexPercent: number; // Quadrant pixel value variation, <= 5%
  pixelDefectsCount: number; // Bad/dead pixels
  complianceStatus: 'PASSED' | 'BORDERLINE' | 'FAILED';
  evaluatedBy: string;
  evaluationDate: string;
  certificateRef: string;
  findings: string;
}

export interface TypeApprovalDossier {
  id: string;
  dossierNumber: string;
  oemManufacturer: string;
  originCountry: string;
  equipmentModelName: string;
  modalityCategory: 'DIAGNOSTIC_XRAY' | 'MOBILE_C_ARM' | 'CATH_LAB' | 'DENTAL_CBCT' | 'MAMMOGRAPHY' | 'COMPUTED_TOMOGRAPHY';
  aerbStandardRef: string; // e.g. 'AERB/SC/Med-2 (Rev. 1)'
  submissionDate: string;
  targetApprovalDate: string;
  status: 'PROTOTYPE_UNDER_TEST' | 'FAT_VERIFIED' | 'AERB_COMMITTEE_REVIEW' | 'TYPE_APPROVAL_GRANTED';
  housingLeakageAt1mMGyPerHr: number; // limit < 1.0 mGy/h at max continuous rating
  focalSpotNominalSizeMm: string; // e.g. '0.6 / 1.2 mm'
  focalSpotMeasuredSizeMm: string; // measured via slit camera
  hvlFiltrationMmAl: number; // e.g. 3.2 mm Al at 100 kVp (min 2.5 mm)
  covOutputReproducibility: number; // CoV <= 0.05
  iecSafetyStandardConformity: string; // 'IEC 60601-1 / IEC 60601-1-3'
  factoryAcceptanceReportNumber: string;
  leadAssessor: string;
  keyVerdict: string;
}

export interface RadiotherapyFacilitySurvey {
  id: string;
  surveyId: string;
  cancerCenterName: string;
  city: string;
  facilityType: 'MEDICAL_LINAC' | 'CYBERKNIFE' | 'HDR_BRACHYTHERAPY' | 'COBALT_TELETHERAPY';
  bunkerId: string;
  beamEnergyNominal: string; // e.g. '6 MV & 15 MV Photon / 6-18 MeV Electron'
  dosimetryWorkloadCgyPerWeek: number; // W in cGy/week
  primaryBarrierThicknessCmConcrete: number; // e.g. 180 cm
  secondaryBarrierThicknessCmConcrete: number; // e.g. 95 cm
  mazeNeutronDoorEquivalentPbMm: number; // e.g. 10 mm Pb + 10 cm Borated Polyethylene
  surveyPoints: Array<{
    pointName: string;
    locationDescription: string;
    occupancyFactorT: number;
    measuredDoseRateMicroSvPerHr: number;
    statutoryPermissibleLimitMicroSvPerHr: number;
    status: 'SAFE' | 'CONTROLLED' | 'EXCEEDED';
  }>;
  trs398OutputConstancyPercent: number; // % deviation from baseline, limit +/- 2%
  overallBunkerShieldingStatus: 'AERB_COMPLIANT' | 'SUPPLEMENTARY_SHIELDING_RECOMMENDED' | 'NON_COMPLIANT';
  chiefMedicalPhysicist: string;
  lastSurveyDate: string;
  nextAnnualRecertificationDue: string;
}

export interface RegulatoryTariffItem {
  id: string;
  tariffCode: string;
  serviceCategory: 'QA_TESTING' | 'ELORA_LICENSING' | 'SHIELDING_SURVEY' | 'CALIBRATION' | 'RSO_CONSULTING';
  modalityOrScope: string;
  description: string;
  baseRateInr: number;
  sacCode: string; // 998346
  statutoryAerbChallanInr: number;
  deliveryTurnaroundDays: number;
}

export interface CommercialTariffEstimate {
  id: string;
  estimateNumber: string;
  clientHospital: string;
  state: 'TAMIL_NADU' | 'KERALA' | 'KARNATAKA' | 'ANDHRA_PRADESH' | 'TELANGANA' | 'PUDUCHERRY';
  distanceKmFromHQ: number;
  distanceSurchargeInr: number;
  items: Array<{
    tariffId: string;
    description: string;
    qty: number;
    unitRateInr: number;
    totalInr: number;
  }>;
  subtotalInr: number;
  volumeDiscountPercent: number;
  volumeDiscountAmountInr: number;
  netTaxableInr: number;
  gstRatePercent: number; // 18%
  gstAmountInr: number;
  grandTotalInr: number;
  createdDate: string;
  validUntilDate: string;
  preparedBy: string;
  status: 'DRAFT' | 'ISSUED' | 'ACCEPTED_BY_CLIENT';
}

