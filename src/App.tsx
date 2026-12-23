import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { DeveloperCenter } from './pages/DeveloperCenter';
import { AdminPortal } from './pages/AdminPortal';
import { MdDashboard } from './pages/MdDashboard';
import { StaffPortal } from './pages/StaffPortal';
import { EngineerPortal } from './pages/EngineerPortal';
import { InstitutesDirectory } from './pages/InstitutesDirectory';
import { EquipmentRegistry } from './pages/EquipmentRegistry';
import { TasksWorkflow } from './pages/TasksWorkflow';
import { QaReportsDesk } from './pages/QaReportsDesk';
import { EloraRegulatoryDesk } from './pages/EloraRegulatoryDesk';
import { SparesServiceHub } from './pages/SparesServiceHub';
import { BillingQuotesDesk } from './pages/BillingQuotesDesk';
import { CjrReportGenerator } from './pages/CjrReportGenerator';
import { FieldTripsDesk } from './pages/FieldTripsDesk';
import { TldPmsDesk } from './pages/TldPmsDesk';
import { AmcPpmManager } from './pages/AmcPpmManager';
import { DosimetryLabDesk } from './pages/DosimetryLabDesk';
import { ShieldingSurveyDesk } from './pages/ShieldingSurveyDesk';
import { ComplianceRadar } from './pages/ComplianceRadar';
import { ClientPortalView } from './pages/ClientPortalView';
import { RsoAuditVault } from './pages/RsoAuditVault';
import { QaToleranceSuite } from './pages/QaToleranceSuite';
import { AiRegulatoryAssistant } from './pages/AiRegulatoryAssistant';
import { ProposalContractDesk } from './pages/ProposalContractDesk';
import { IncidentBureau } from './pages/IncidentBureau';
import { DigitalFsrDesk } from './pages/DigitalFsrDesk';
import { ToolkitSafetyLockout } from './pages/ToolkitSafetyLockout';
import { DrsReadinessSimulator } from './pages/DrsReadinessSimulator';
import { PatientDoseOptimization } from './pages/PatientDoseOptimization';
import { AerbAccreditationHub } from './pages/AerbAccreditationHub';
import { FieldLogisticsDesk } from './pages/FieldLogisticsDesk';
import { ShieldingSupplyChain } from './pages/ShieldingSupplyChain';
import { TrainingAcademy } from './pages/TrainingAcademy';
import { CertificateVerificationVault } from './pages/CertificateVerificationVault';
import { DecommissioningBureau } from './pages/DecommissioningBureau';
import { BranchTelemetry } from './pages/BranchTelemetry';
import { EmergencyResponseUnit } from './pages/EmergencyResponseUnit';
import { TubeHealthPrognostics } from './pages/TubeHealthPrognostics';
import { ProficiencyTestingHub } from './pages/ProficiencyTestingHub';
import { AccreditationDossier } from './pages/AccreditationDossier';
import DicomQcAnalyzer from './pages/DicomQcAnalyzer';
import TypeApprovalDesk from './pages/TypeApprovalDesk';
import RadiotherapyBureau from './pages/RadiotherapyBureau';
import RegulatoryTariffEngine from './pages/RegulatoryTariffEngine';
import { Building2 } from 'lucide-react';

const MainApp: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('developer');

  // Update default tab whenever user role changes
  useEffect(() => {
    if (!user) return;
    if (user.role === 'DEVELOPER') {
      setCurrentTab('developer');
    } else if (user.role === 'ADMIN') {
      setCurrentTab('admin');
    } else if (user.role === 'MD') {
      setCurrentTab('md');
    } else if (user.role === 'ENGINEER') {
      setCurrentTab('engineer');
    } else {
      setCurrentTab('staff');
    }
  }, [user?.id, user?.role]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-xl bg-teal-800 text-white flex items-center justify-center animate-pulse shadow-md mb-3">
          <Building2 className="w-7 h-7" />
        </div>
        <p className="text-sm font-semibold text-gray-800">AQAS ERP</p>
        <p className="text-xs text-gray-500 mt-0.5">Initializing secure session...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 flex flex-col">
      <Navbar currentTab={currentTab} onSelectTab={setCurrentTab} />

      <main className="flex-1 pb-12">
        {currentTab === 'developer' && user.role === 'DEVELOPER' && <DeveloperCenter />}
        {currentTab === 'admin' && <AdminPortal />}
        {currentTab === 'md' && <MdDashboard />}
        {currentTab === 'staff' && <StaffPortal />}
        {currentTab === 'engineer' && <EngineerPortal />}
        {currentTab === 'institutes' && <InstitutesDirectory />}
        {currentTab === 'equipment' && <EquipmentRegistry />}
        {currentTab === 'tasks' && <TasksWorkflow />}
        {currentTab === 'qa-pending' && <QaReportsDesk />}
        {currentTab === 'elora' && <EloraRegulatoryDesk />}
        {currentTab === 'spares' && <SparesServiceHub />}
        {currentTab === 'billing' && <BillingQuotesDesk />}
        {currentTab === 'cjr' && <CjrReportGenerator />}
        {currentTab === 'trips' && <FieldTripsDesk />}
        {currentTab === 'tld-pms' && <TldPmsDesk />}
        {currentTab === 'amc-ppm' && <AmcPpmManager />}
        {currentTab === 'dosimetry-lab' && <DosimetryLabDesk />}
        {currentTab === 'shielding-survey' && <ShieldingSurveyDesk />}
        {currentTab === 'compliance-radar' && <ComplianceRadar />}
        {currentTab === 'client-portal' && <ClientPortalView />}
        {currentTab === 'rso-vault' && <RsoAuditVault />}
        {currentTab === 'qa-tolerance' && <QaToleranceSuite />}
        {currentTab === 'ai-copilot' && <AiRegulatoryAssistant />}
        {currentTab === 'proposals' && <ProposalContractDesk />}
        {currentTab === 'incidents' && <IncidentBureau />}
        {currentTab === 'drs-readiness' && <DrsReadinessSimulator />}
        {currentTab === 'fsr-desk' && <DigitalFsrDesk />}
        {currentTab === 'toolkit-hub' && <ToolkitSafetyLockout />}
        {currentTab === 'patient-dose' && <PatientDoseOptimization />}
        {currentTab === 'aerb-accreditation' && <AerbAccreditationHub />}
        {currentTab === 'field-logistics' && <FieldLogisticsDesk />}
        {currentTab === 'shielding-supply' && <ShieldingSupplyChain />}
        {currentTab === 'training-academy' && <TrainingAcademy />}
        {currentTab === 'certificate-vault' && <CertificateVerificationVault />}
        {currentTab === 'decommissioning-bureau' && <DecommissioningBureau />}
        {currentTab === 'branch-telemetry' && <BranchTelemetry />}
        {currentTab === 'emergency-response' && <EmergencyResponseUnit />}
        {currentTab === 'tube-prognostics' && <TubeHealthPrognostics />}
        {currentTab === 'proficiency-testing' && <ProficiencyTestingHub />}
        {currentTab === 'nabh-dossier' && <AccreditationDossier />}
        {currentTab === 'dicom-qc' && <DicomQcAnalyzer />}
        {currentTab === 'type-approval' && <TypeApprovalDesk />}
        {currentTab === 'radiotherapy-bureau' && <RadiotherapyBureau />}
        {currentTab === 'regulatory-tariffs' && <RegulatoryTariffEngine />}
      </main>

      <footer className="bg-white border-t border-gray-200 py-4 text-center text-xs text-gray-500">
        <p>Advanced QA Services (OPC) Private Limited • www.aqas.in • South India Diagnostic Radiology Support</p>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
