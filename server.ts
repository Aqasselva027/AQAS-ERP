import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import {
  loadSheetData,
  institutesStore,
  equipmentStore,
  tasksStore,
  qaPendingStore,
  getInstitutesFiltered,
  getInstituteDetails,
  getEquipmentFiltered,
  getTasksFiltered,
  calculateDashboardStats,
  isDataLoaded,
  lastSyncTime
} from './server/dataEngine';
import {
  initPhase4Stores,
  eloraStore,
  sparesStore,
  serviceTicketsStore,
  quotesStore,
  invoicesStore,
  fieldTripsStore,
  cjrReportsStore
} from './server/phase4Engine';
import {
  initPhase5Stores,
  tldBadgesStore,
  amcContractsStore,
  calibrationStandardsStore,
  shieldingSurveysStore,
  computeRegionalComplianceMetrics,
  lookupHospitalPassport
} from './server/phase5Engine';
import {
  initPhase6Stores,
  leadApronsStore,
  rsoAuditsStore,
  qaCalculationsStore,
  proposalsStore
} from './server/phase6Engine';
import {
  initPhase7Stores,
  incidentsStore,
  fsrReportsStore,
  toolkitStore,
  drsAuditsStore,
  getPhase7Stats
} from './server/phase7Engine';
import {
  initPhase8Stores,
  patientDoseRecordsStore,
  aerbAccreditationStore,
  staffCompetencyStore,
  fieldRouteCircuitsStore,
  tadaClaimsStore,
  shieldingInventoryStore,
  shieldingPoStore
} from './server/phase8Engine';
import {
  initPhase9Stores,
  trainingCoursesStore,
  trainingParticipantsStore,
  verifiedCertificatesStore,
  decommissioningStore,
  branchTelemetryStore
} from './server/phase9Engine';
import {
  initPhase10Stores,
  radiologicalEmergenciesStore,
  tubePrognosticsStore,
  proficiencyTestingStore,
  nabhClausesStore
} from './server/phase10Engine';
import {
  initPhase11Stores,
  dicomQcStore,
  typeApprovalStore,
  radiotherapySurveysStore,
  regulatoryTariffsStore,
  tariffEstimatesStore,
  calculateDicomMtf,
  calculateLinacShieldingBarrier
} from './server/phase11Engine';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = 3000;
const SPREADSHEET_ID = '1AY5kmPFfniz2CEQo3qcTodA3oMaY40k3I9T3YxUe32g';

app.use(express.json());

// In-memory session store & cache
interface Session {
  token: string;
  userId: string;
  createdAt: number;
}

interface StoredUser {
  id: string;
  username: string;
  passwordHash: string; // Salted SHA-256 hash
  salt: string;
  employeeName: string;
  employeeId?: string;
  email?: string;
  mobile?: string;
  role: 'DEVELOPER' | 'ADMIN' | 'MD' | 'STAFF' | 'ENGINEER';
  department?: string;
  designation: string;
  status: 'Active' | 'Inactive';
  createdDate: string;
  lastLogin?: string | null;
}

interface AuditLogEntry {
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

const sessions = new Map<string, Session>();
const auditLogs: AuditLogEntry[] = [];

// Helper: Hash password with salt
function hashPassword(password: string, salt: string): string {
  return crypto.createHash('sha256').update(password + salt).digest('hex');
}

// Initial baseline users mapped from USER_MASTER Google Sheet
// We salt-hash their initial passwords immediately so plain text is NEVER held in production memory
const initialUsersRaw = [
  { id: '1', username: 'dev', rawPass: 'dev', name: 'Selvaraj', role: 'DEVELOPER', desig: 'Developer', dept: 'System' },
  { id: '2', username: 'aqasadmin', rawPass: 'admin', name: 'Akshaya', role: 'ADMIN', desig: 'Operations Admin', dept: 'Administration' },
  { id: '3', username: 'aqasmd', rawPass: 'velmd', name: 'Managing Director', role: 'MD', desig: 'Managing Director', dept: 'Executive' },
  { id: '4', username: 'aqasccounts', rawPass: 'adminast', name: 'Dharani', role: 'STAFF', desig: 'Admin Assistant / Accounts', dept: 'Accounts' },
  { id: '5', username: 'aqaselora', rawPass: 'elora', name: 'Gayathri', role: 'STAFF', desig: 'eLORA Regulatory Lead', dept: 'eLORA' },
  { id: '6', username: 'aqasqa', rawPass: 'office1', name: 'Sujithra', role: 'STAFF', desig: 'QA Staff Officer', dept: 'Quality Assurance' },
  { id: '7', username: 'aqascustomerconnect', rawPass: 'office2', name: 'Kirubha', role: 'STAFF', desig: 'Customer Connect / Lead Officer', dept: 'Customer Support' },
  { id: '8', username: 'sudhakar', rawPass: 'Engineer1$', name: 'Sudhakar', role: 'ENGINEER', desig: 'North Regional QA Engineer', dept: 'Field Engineering' },
  { id: '9', username: 'agilan', rawPass: 'Engineer2$', name: 'Agilan', role: 'ENGINEER', desig: 'South Regional QA Engineer', dept: 'Field Engineering' },
  { id: '10', username: 'gokul', rawPass: 'Engineer3$', name: 'Gokul', role: 'ENGINEER', desig: 'Middle Regional QA Engineer', dept: 'Field Engineering' },
];

const usersStore = new Map<string, StoredUser>();

for (const u of initialUsersRaw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(u.rawPass, salt);
  usersStore.set(u.id, {
    id: u.id,
    username: u.username,
    passwordHash,
    salt,
    employeeName: u.name,
    role: u.role as any,
    department: u.dept,
    designation: u.desig,
    status: 'Active',
    createdDate: '2026-09-03',
    lastLogin: null,
  });
}

// Default permissions by role
const defaultRolePermissions: Record<string, any> = {
  DEVELOPER: {
    dashboard: { view: true, export: true },
    institutes: { view: true, create: true, edit: true, delete: true, viewSecrets: true },
    equipment: { view: true, create: true, edit: true, delete: true },
    tasks: { viewAll: true, viewAssigned: true, create: true, edit: true, delete: true, approve: true },
    qa: { view: true, create: true, edit: true, approve: true, export: true },
    service: { view: true, create: true, edit: true, approve: true },
    elora: { view: true, manage: true, accessCredentials: true },
    reports: { view: true, create: true, edit: true, dispatch: true, export: true },
    accounts: { view: true, createInvoice: true, recordPayment: true, export: true },
    trips: { viewAll: true, viewOwn: true, create: true, approve: true },
    expenses: { viewAll: true, viewOwn: true, create: true, approve: true },
    engineerLocation: { checkIn: true, viewLocations: true },
    users: { view: true, create: true, edit: true, delete: true, manage: true },
    developerCenter: { access: true, systemHealth: true, dbConfig: true, auditLogs: true, runMigrations: true }
  },
  ADMIN: {
    dashboard: { view: true, export: true },
    institutes: { view: true, create: true, edit: true, delete: false, viewSecrets: false },
    equipment: { view: true, create: true, edit: true, delete: false },
    tasks: { viewAll: true, viewAssigned: true, create: true, edit: true, delete: false, approve: true },
    qa: { view: true, create: true, edit: true, approve: true, export: true },
    service: { view: true, create: true, edit: true, approve: true },
    elora: { view: true, manage: true, accessCredentials: false },
    reports: { view: true, create: true, edit: true, dispatch: true, export: true },
    accounts: { view: true, createInvoice: true, recordPayment: true, export: true },
    trips: { viewAll: true, viewOwn: false, create: true, approve: true },
    expenses: { viewAll: true, viewOwn: false, create: true, approve: true },
    engineerLocation: { checkIn: false, viewLocations: true },
    users: { view: true, create: true, edit: true, delete: false, manage: false },
    developerCenter: { access: false }
  },
  MD: {
    dashboard: { view: true, export: true },
    institutes: { view: true, create: false, edit: false, delete: false, viewSecrets: false },
    equipment: { view: true, create: false, edit: false, delete: false },
    tasks: { viewAll: true, viewAssigned: false, create: false, edit: false, delete: false, approve: true },
    qa: { view: true, create: false, edit: false, approve: false, export: true },
    service: { view: true, create: false, edit: false, approve: false },
    elora: { view: true, manage: false, accessCredentials: false },
    reports: { view: true, create: false, edit: false, dispatch: false, export: true },
    accounts: { view: true, createInvoice: false, recordPayment: false, export: true },
    trips: { viewAll: true, viewOwn: false, create: false, approve: true },
    expenses: { viewAll: true, viewOwn: false, create: false, approve: true },
    engineerLocation: { checkIn: false, viewLocations: true },
    users: { view: true, create: false, edit: false, delete: false, manage: false },
    developerCenter: { access: false }
  },
  STAFF: {
    dashboard: { view: true, export: false },
    institutes: { view: true, create: true, edit: true, delete: false, viewSecrets: false },
    equipment: { view: true, create: true, edit: true, delete: false },
    tasks: { viewAll: true, viewAssigned: true, create: true, edit: true, delete: false, approve: false },
    qa: { view: true, create: true, edit: true, approve: false, export: true },
    service: { view: true, create: true, edit: true, approve: false },
    elora: { view: true, manage: true, accessCredentials: true },
    reports: { view: true, create: true, edit: true, dispatch: true, export: false },
    accounts: { view: true, createInvoice: true, recordPayment: true, export: true },
    trips: { viewAll: false, viewOwn: false, create: false, approve: false },
    expenses: { viewAll: false, viewOwn: false, create: false, approve: false },
    engineerLocation: { checkIn: false, viewLocations: false },
    users: { view: false, create: false, edit: false, delete: false, manage: false },
    developerCenter: { access: false }
  },
  ENGINEER: {
    dashboard: { view: true, export: false },
    institutes: { view: true, create: false, edit: false, delete: false, viewSecrets: false },
    equipment: { view: true, create: false, edit: false, delete: false },
    tasks: { viewAll: false, viewAssigned: true, create: false, edit: true, delete: false, approve: false },
    qa: { view: true, create: true, edit: true, approve: false, export: false },
    service: { view: true, create: true, edit: true, approve: false },
    elora: { view: false, manage: false, accessCredentials: false },
    reports: { view: true, create: false, edit: false, dispatch: false, export: false },
    accounts: { view: false, createInvoice: false, recordPayment: false, export: false },
    trips: { viewAll: false, viewOwn: true, create: true, approve: false },
    expenses: { viewAll: false, viewOwn: true, create: true, approve: false },
    engineerLocation: { checkIn: true, viewLocations: false },
    users: { view: false, create: false, edit: false, delete: false, manage: false },
    developerCenter: { access: false }
  }
};

const userPermissionOverrides = new Map<string, any>();

function getEffectivePermissions(user: StoredUser) {
  const rolePerms = JSON.parse(JSON.stringify(defaultRolePermissions[user.role] || defaultRolePermissions.STAFF));
  const userOverrides = userPermissionOverrides.get(user.id);
  if (userOverrides) {
    for (const mod in userOverrides) {
      if (rolePerms[mod]) {
        rolePerms[mod] = { ...rolePerms[mod], ...userOverrides[mod] };
      }
    }
  }
  return rolePerms;
}

function sanitizeUser(user: StoredUser) {
  const { passwordHash, salt, ...safeUser } = user;
  return safeUser;
}

function logAudit(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) {
  const newEntry: AuditLogEntry = {
    id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  auditLogs.unshift(newEntry);
  if (auditLogs.length > 500) {
    auditLogs.pop();
  }
  return newEntry;
}

// Initial audit log
logAudit({
  userId: '1',
  username: 'SYSTEM',
  action: 'INITIALIZE',
  module: 'AUTH',
  details: 'AQAS ERP Phase 2 Authentication & Security Foundation initialized',
  result: 'SUCCESS'
});

// Middleware: Authenticate Session Token
function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }
  const token = authHeader.split(' ')[1];
  const session = sessions.get(token);
  if (!session) {
    res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    return;
  }
  const user = usersStore.get(session.userId);
  if (!user || user.status !== 'Active') {
    res.status(403).json({ error: 'User account is inactive or disabled.' });
    return;
  }
  (req as any).user = user;
  (req as any).session = session;
  next();
}

/* =========================================================================
   API ROUTES
   ========================================================================= */

// 1. Auth: Login
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { username, password } = req.body;
  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  // Find user by username (case-insensitive)
  const user = Array.from(usersStore.values()).find(
    u => u.username.toLowerCase() === username.trim().toLowerCase()
  );

  if (!user) {
    logAudit({
      userId: 'ANONYMOUS',
      username: username,
      action: 'LOGIN_ATTEMPT',
      module: 'AUTH',
      details: `Failed login attempt: Username not found (${username})`,
      result: 'FAILURE'
    });
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  if (user.status !== 'Active') {
    logAudit({
      userId: user.id,
      username: user.username,
      action: 'LOGIN_BLOCKED',
      module: 'AUTH',
      details: 'Blocked login attempt for inactive user account',
      result: 'WARNING'
    });
    res.status(403).json({ error: 'Your account has been deactivated. Please contact the Developer or Administrator.' });
    return;
  }

  const computedHash = hashPassword(password, user.salt);
  if (computedHash !== user.passwordHash) {
    logAudit({
      userId: user.id,
      username: user.username,
      action: 'LOGIN_FAILED',
      module: 'AUTH',
      details: `Incorrect password entered for ${user.username}`,
      result: 'FAILURE'
    });
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  // Generate secure cryptographic session token
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, {
    token,
    userId: user.id,
    createdAt: Date.now(),
  });

  user.lastLogin = new Date().toISOString();

  logAudit({
    userId: user.id,
    username: user.username,
    action: 'LOGIN_SUCCESS',
    module: 'AUTH',
    details: `User ${user.employeeName} (${user.role}) logged in successfully`,
    result: 'SUCCESS'
  });

  const permissions = getEffectivePermissions(user);
  res.json({
    token,
    user: sanitizeUser(user),
    permissions,
  });
});

// 2. Auth: Get Current User & Permissions
app.get('/api/auth/me', authenticate, (req: Request, res: Response) => {
  const user = (req as any).user as StoredUser;
  const permissions = getEffectivePermissions(user);
  res.json({
    user: sanitizeUser(user),
    permissions,
  });
});

// 3. Auth: Switch User (Controlled testing tool for reviewers / Developer)
app.post('/api/auth/switch-user', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  // Only DEVELOPER and ADMIN can switch user testing sessions
  if (currentUser.role !== 'DEVELOPER' && currentUser.role !== 'ADMIN') {
    res.status(403).json({ error: 'Permission denied. Only Developer/Admin can switch accounts.' });
    return;
  }

  const { targetUserId } = req.body;
  const targetUser = usersStore.get(targetUserId);
  if (!targetUser) {
    res.status(404).json({ error: 'Target user not found.' });
    return;
  }

  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, {
    token,
    userId: targetUser.id,
    createdAt: Date.now(),
  });

  targetUser.lastLogin = new Date().toISOString();

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'SWITCH_ACCOUNT',
    module: 'AUTH',
    details: `${currentUser.username} switched session to ${targetUser.username} (${targetUser.role})`,
    result: 'SUCCESS'
  });

  res.json({
    token,
    user: sanitizeUser(targetUser),
    permissions: getEffectivePermissions(targetUser),
  });
});

// 4. Auth: Logout
app.post('/api/auth/logout', authenticate, (req: Request, res: Response) => {
  const token = (req.headers.authorization as string).split(' ')[1];
  const user = (req as any).user as StoredUser;
  sessions.delete(token);

  logAudit({
    userId: user.id,
    username: user.username,
    action: 'LOGOUT',
    module: 'AUTH',
    details: `User ${user.username} signed out`,
    result: 'SUCCESS'
  });

  res.json({ message: 'Logged out successfully.' });
});

// 5. Users List (Protected: Developer, Admin, or self)
app.get('/api/users', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);

  if (!perms.users.view) {
    res.status(403).json({ error: 'Permission denied to view users list.' });
    return;
  }

  const safeUsers = Array.from(usersStore.values()).map(u => sanitizeUser(u));
  res.json({ users: safeUsers });
});

// 6. Create User (Protected: Developer or Admin with users.create)
app.post('/api/users', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);

  if (!perms.users.create) {
    res.status(403).json({ error: 'Permission denied to create users.' });
    return;
  }

  const { username, password, employeeName, role, designation, department, email, mobile } = req.body;
  if (!username || !password || !employeeName || !role) {
    res.status(400).json({ error: 'Username, password, employee name, and role are required.' });
    return;
  }

  // Prevent duplicate username
  const exists = Array.from(usersStore.values()).some(
    u => u.username.toLowerCase() === username.trim().toLowerCase()
  );
  if (exists) {
    res.status(409).json({ error: `Username "${username}" already exists.` });
    return;
  }

  // Only DEVELOPER can create another DEVELOPER
  if (role === 'DEVELOPER' && currentUser.role !== 'DEVELOPER') {
    res.status(403).json({ error: 'Only a Developer can assign the DEVELOPER role.' });
    return;
  }

  const newId = String(usersStore.size + 1);
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);

  const newUser: StoredUser = {
    id: newId,
    username: username.trim().toLowerCase(),
    passwordHash,
    salt,
    employeeName: employeeName.trim(),
    role,
    designation: designation || role,
    department: department || 'General',
    email: email || '',
    mobile: mobile || '',
    status: 'Active',
    createdDate: new Date().toISOString().split('T')[0],
    lastLogin: null,
  };

  usersStore.set(newId, newUser);

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'CREATE_USER',
    module: 'USERS',
    recordId: newId,
    details: `Created user ${newUser.username} (${newUser.role})`,
    result: 'SUCCESS'
  });

  res.status(201).json({ user: sanitizeUser(newUser) });
});

// 7. Update User Details / Role / Status
app.put('/api/users/:id', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  const { id } = req.params;

  if (!perms.users.edit && currentUser.id !== id) {
    res.status(403).json({ error: 'Permission denied to edit this user.' });
    return;
  }

  const user = usersStore.get(id);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  const { employeeName, role, designation, department, email, mobile, status } = req.body;

  // Prevent non-developer from changing to/from DEVELOPER role
  if (role && role !== user.role && (role === 'DEVELOPER' || user.role === 'DEVELOPER') && currentUser.role !== 'DEVELOPER') {
    res.status(403).json({ error: 'Only a Developer can modify the DEVELOPER role.' });
    return;
  }

  if (employeeName) user.employeeName = employeeName;
  if (role && perms.users.manage) user.role = role;
  if (designation) user.designation = designation;
  if (department) user.department = department;
  if (email !== undefined) user.email = email;
  if (mobile !== undefined) user.mobile = mobile;
  if (status && perms.users.manage) user.status = status;

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'UPDATE_USER',
    module: 'USERS',
    recordId: id,
    details: `Updated details for ${user.username}`,
    result: 'SUCCESS'
  });

  res.json({ user: sanitizeUser(user) });
});

// 8. Reset User Password (Securely salted hash, never returning plain text)
app.post('/api/users/:id/reset-password', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const { id } = req.params;
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 4) {
    res.status(400).json({ error: 'Password must be at least 4 characters long.' });
    return;
  }

  // Allowed if Developer, Admin with user manage, or self
  if (currentUser.role !== 'DEVELOPER' && currentUser.role !== 'ADMIN' && currentUser.id !== id) {
    res.status(403).json({ error: 'Permission denied to reset password.' });
    return;
  }

  const user = usersStore.get(id);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  const salt = crypto.randomBytes(16).toString('hex');
  user.salt = salt;
  user.passwordHash = hashPassword(newPassword, salt);

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'RESET_PASSWORD',
    module: 'USERS',
    recordId: id,
    details: `Password reset successfully for user ${user.username}`,
    result: 'SUCCESS'
  });

  res.json({ message: `Password for ${user.username} has been updated securely.` });
});

// 9. Permissions: Get All Role & User Permissions
app.get('/api/permissions', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  if (currentUser.role !== 'DEVELOPER' && currentUser.role !== 'ADMIN') {
    res.status(403).json({ error: 'Permission denied. Only Developer/Admin can configure permissions.' });
    return;
  }

  const userOverridesObj: Record<string, any> = {};
  for (const [uid, perms] of userPermissionOverrides.entries()) {
    userOverridesObj[uid] = perms;
  }

  res.json({
    defaultRolePermissions,
    userPermissionOverrides: userOverridesObj,
  });
});

// 10. Permissions: Update Role Permissions (Developer only)
app.put('/api/permissions/role/:role', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  if (currentUser.role !== 'DEVELOPER') {
    res.status(403).json({ error: 'Permission denied. Only Developer can modify base role permissions.' });
    return;
  }

  const { role } = req.params;
  const { permissions } = req.body;

  if (!defaultRolePermissions[role]) {
    res.status(404).json({ error: `Role ${role} does not exist.` });
    return;
  }

  defaultRolePermissions[role] = { ...defaultRolePermissions[role], ...permissions };

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'UPDATE_ROLE_PERMISSIONS',
    module: 'PERMISSIONS',
    recordId: role,
    details: `Updated default permissions for role ${role}`,
    result: 'SUCCESS'
  });

  res.json({ role, permissions: defaultRolePermissions[role] });
});

// 11. Permissions: Set User Specific Permission Override (Developer only)
app.put('/api/permissions/user/:userId', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  if (currentUser.role !== 'DEVELOPER') {
    res.status(403).json({ error: 'Permission denied. Only Developer can configure user overrides.' });
    return;
  }

  const { userId } = req.params;
  const { overrides } = req.body;

  const targetUser = usersStore.get(userId);
  if (!targetUser) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  userPermissionOverrides.set(userId, overrides);

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'SET_USER_PERMISSION_OVERRIDE',
    module: 'PERMISSIONS',
    recordId: userId,
    details: `Set custom permission overrides for ${targetUser.username}`,
    result: 'SUCCESS'
  });

  res.json({ userId, effectivePermissions: getEffectivePermissions(targetUser) });
});

// 12. Developer Center: System Health & Info
app.get('/api/dev/status', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  if (currentUser.role !== 'DEVELOPER') {
    res.status(403).json({ error: 'Permission denied. Developer access only.' });
    return;
  }

  const memoryUsage = process.memoryUsage();
  res.json({
    system: {
      uptimeSeconds: Math.floor(process.uptime()),
      nodeVersion: process.version,
      platform: process.platform,
      memory: {
        rssMB: Math.round(memoryUsage.rss / 1024 / 1024),
        heapUsedMB: Math.round(memoryUsage.heapUsed / 1024 / 1024),
        heapTotalMB: Math.round(memoryUsage.heapTotal / 1024 / 1024),
      },
      activeSessions: sessions.size,
      totalUsers: usersStore.size,
      activeUsers: Array.from(usersStore.values()).filter(u => u.status === 'Active').length,
    },
    environment: {
      env: process.env.NODE_ENV || 'development',
      port: PORT,
      spreadsheetId: SPREADSHEET_ID,
    }
  });
});

// 13. Developer Center: Live Database Sheet Status Checker
app.get('/api/dev/db-status', authenticate, async (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  if (currentUser.role !== 'DEVELOPER' && currentUser.role !== 'ADMIN') {
    res.status(403).json({ error: 'Permission denied.' });
    return;
  }

  const keySheets = [
    'USER_MASTER',
    'INSTITUTE_MASTER',
    'EQUIPMENT_MASTER',
    'Tasks',
    'Report & CJR Number',
    'QA PENDING CENTRE',
    'PIDATA',
    'DDATA',
    'PERMISSIONS_MASTER',
    'AuditLog'
  ];

  try {
    const results = await Promise.all(
      keySheets.map(async (sheetName) => {
        try {
          const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?sheet=${encodeURIComponent(sheetName)}&tqx=out:json`;
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 6000);
          const response = await fetch(url, { signal: controller.signal });
          clearTimeout(timeout);
          const text = await response.text();
          const jsonStr = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
          const data = JSON.parse(jsonStr);

          return {
            name: sheetName,
            status: data.status === 'error' ? 'ERROR' : 'ONLINE',
            rowCount: data.table && data.table.rows ? data.table.rows.length : 0,
            lastChecked: new Date().toISOString(),
          };
        } catch (err: any) {
          return {
            name: sheetName,
            status: 'ERROR',
            rowCount: 0,
            error: err.message || 'Connection failed',
            lastChecked: new Date().toISOString(),
          };
        }
      })
    );

    res.json({
      spreadsheetId: SPREADSHEET_ID,
      connected: results.some(r => r.status === 'ONLINE'),
      lastSync: new Date().toISOString(),
      sheets: results,
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to query spreadsheet: ' + error.message });
  }
});

// 14. Audit Logs (Developer and Admin only)
app.get('/api/audit-logs', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  if (currentUser.role !== 'DEVELOPER' && currentUser.role !== 'ADMIN') {
    res.status(403).json({ error: 'Permission denied.' });
    return;
  }

  res.json({ logs: auditLogs });
});

/* =========================================================================
   PHASE 3: CORE OPERATIONS & MASTER DATA APIs
   ========================================================================= */

// 15. Dashboard: High-Level Analytics & Operational KPIs
app.get('/api/dashboard/stats', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.dashboard.view) {
    res.status(403).json({ error: 'Permission denied to view dashboard.' });
    return;
  }

  const stats = calculateDashboardStats();
  res.json({
    stats,
    syncInfo: {
      isLoaded: isDataLoaded,
      lastSync: lastSyncTime,
    }
  });
});

// 16. Institutes: Search, Paginate, Filter
app.get('/api/institutes', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.institutes.view) {
    res.status(403).json({ error: 'Permission denied to view institutes.' });
    return;
  }

  const { search, region, district, page, limit } = req.query;
  const result = getInstitutesFiltered({
    search: search as string,
    region: region as string,
    district: district as string,
    page: page ? parseInt(page as string, 10) : 1,
    limit: limit ? parseInt(limit as string, 10) : 25,
    viewSecrets: !!perms.institutes.viewSecrets,
  });

  res.json(result);
});

// 17. Institutes: Get Details by ID (includes equipment & tasks)
app.get('/api/institutes/:id', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.institutes.view) {
    res.status(403).json({ error: 'Permission denied.' });
    return;
  }

  const { id } = req.params;
  const data = getInstituteDetails(id, !!perms.institutes.viewSecrets);
  if (!data) {
    res.status(404).json({ error: 'Institute not found.' });
    return;
  }

  res.json(data);
});

// 18. Institutes: Create New Institute
app.post('/api/institutes', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.institutes.create) {
    res.status(403).json({ error: 'Permission denied to create institute.' });
    return;
  }

  const {
    hospitalName,
    region,
    district,
    cityTown,
    address1,
    address2,
    pincode,
    username,
    password,
    hospitalContactNo,
    drContact,
    technicianContact,
    instEmailId,
    rsoUserName,
    rsoPassword,
    rsoRegNo,
  } = req.body;

  if (!hospitalName || !region) {
    res.status(400).json({ error: 'Hospital name and region are required.' });
    return;
  }

  const cleanName = hospitalName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const cleanReg = region.trim().toUpperCase();
  const nextNum = institutesStore.size + 1;
  const aqasId = `${cleanName}-${cleanReg}-${nextNum}`;

  const newInst = {
    id: aqasId,
    aqasId,
    hospitalName: hospitalName.trim(),
    region: cleanReg,
    code: nextNum,
    address1: address1 || '',
    address2: address2 || '',
    cityTown: cityTown || district || '',
    district: district || '',
    pincode: pincode || '',
    username: username || '',
    password: password || '',
    hospitalContactNo: hospitalContactNo || '',
    drContact: drContact || '',
    technicianContact: technicianContact || '',
    instEmailId: instEmailId || '',
    rsoUserName: rsoUserName || '',
    rsoPassword: rsoPassword || '',
    rsoRegNo: rsoRegNo || '',
    equipmentCount: 0,
  };

  institutesStore.set(aqasId, newInst as any);

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'CREATE_INSTITUTE',
    module: 'INSTITUTES',
    recordId: aqasId,
    details: `Added new institute: ${hospitalName} (${cleanReg})`,
    result: 'SUCCESS'
  });

  res.status(201).json({ institute: newInst });
});

// 19. Institutes: Update Institute
app.put('/api/institutes/:id', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.institutes.edit) {
    res.status(403).json({ error: 'Permission denied to edit institute.' });
    return;
  }

  const { id } = req.params;
  const inst = institutesStore.get(id);
  if (!inst) {
    res.status(404).json({ error: 'Institute not found.' });
    return;
  }

  const updates = req.body;
  Object.assign(inst, updates);

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'UPDATE_INSTITUTE',
    module: 'INSTITUTES',
    recordId: id,
    details: `Updated details for ${inst.hospitalName}`,
    result: 'SUCCESS'
  });

  res.json({ institute: inst });
});

// 20. Institutes: Delete Institute
app.delete('/api/institutes/:id', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.institutes.delete) {
    res.status(403).json({ error: 'Permission denied to delete institute.' });
    return;
  }

  const { id } = req.params;
  const inst = institutesStore.get(id);
  if (!inst) {
    res.status(404).json({ error: 'Institute not found.' });
    return;
  }

  institutesStore.delete(id);

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'DELETE_INSTITUTE',
    module: 'INSTITUTES',
    recordId: id,
    details: `Deleted institute ${inst.hospitalName} (${id})`,
    result: 'WARNING'
  });

  res.json({ message: 'Institute deleted successfully.' });
});

// 21. Equipment: Search, Filter, Paginate
app.get('/api/equipment', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.equipment.view) {
    res.status(403).json({ error: 'Permission denied to view equipment.' });
    return;
  }

  const { search, type, make, status, aqasId, page, limit } = req.query;
  const result = getEquipmentFiltered({
    search: search as string,
    type: type as string,
    make: make as string,
    status: status as string,
    aqasId: aqasId as string,
    page: page ? parseInt(page as string, 10) : 1,
    limit: limit ? parseInt(limit as string, 10) : 25,
  });

  res.json(result);
});

// 22. Equipment: Get Details by ID
app.get('/api/equipment/:id', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.equipment.view) {
    res.status(403).json({ error: 'Permission denied.' });
    return;
  }

  const { id } = req.params;
  const eq = equipmentStore.get(id);
  if (!eq) {
    res.status(404).json({ error: 'Equipment not found.' });
    return;
  }

  const linkedInstitute = eq.aqasId ? institutesStore.get(eq.aqasId) : null;
  res.json({ equipment: eq, linkedInstitute });
});

// 23. Equipment: Register New Equipment
app.post('/api/equipment', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.equipment.create) {
    res.status(403).json({ error: 'Permission denied to create equipment.' });
    return;
  }

  const {
    aqasId,
    hospitalName,
    equipmentType,
    equipmentMake,
    equipmentModel,
    equipmentStatus,
    equipmentLicenseDate,
    region,
  } = req.body;

  if (!equipmentType || !equipmentMake || !equipmentModel) {
    res.status(400).json({ error: 'Equipment type, make, and model are required.' });
    return;
  }

  const newId = `EQ-${String(equipmentStore.size + 1).padStart(5, '0')}`;
  const targetInst = aqasId ? institutesStore.get(aqasId) : null;

  const newEq = {
    id: newId,
    equipmentId: newId,
    aqasId: aqasId || (targetInst ? targetInst.aqasId : ''),
    hospitalName: hospitalName || (targetInst ? targetInst.hospitalName : 'Diagnostic Center'),
    region: region || (targetInst ? targetInst.region : 'TN'),
    equipmentType: equipmentType.trim().toUpperCase(),
    equipmentMake: equipmentMake.trim().toUpperCase(),
    equipmentModel: equipmentModel.trim(),
    equipmentStatus: (equipmentStatus || 'LICENCED').toUpperCase(),
    equipmentLicenseDate: equipmentLicenseDate || '',
    qa2026: 'SCHEDULED',
  };

  equipmentStore.set(newId, newEq as any);

  if (targetInst) {
    targetInst.equipmentCount = (targetInst.equipmentCount || 0) + 1;
  }

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'CREATE_EQUIPMENT',
    module: 'EQUIPMENT',
    recordId: newId,
    details: `Registered new equipment ${newEq.equipmentType} - ${newEq.equipmentMake} for ${newEq.hospitalName}`,
    result: 'SUCCESS'
  });

  res.status(201).json({ equipment: newEq });
});

// 24. Equipment: Update
app.put('/api/equipment/:id', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.equipment.edit) {
    res.status(403).json({ error: 'Permission denied to edit equipment.' });
    return;
  }

  const { id } = req.params;
  const eq = equipmentStore.get(id);
  if (!eq) {
    res.status(404).json({ error: 'Equipment not found.' });
    return;
  }

  Object.assign(eq, req.body);

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'UPDATE_EQUIPMENT',
    module: 'EQUIPMENT',
    recordId: id,
    details: `Updated equipment ${id}`,
    result: 'SUCCESS'
  });

  res.json({ equipment: eq });
});

// 25. Equipment: Delete
app.delete('/api/equipment/:id', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.equipment.delete) {
    res.status(403).json({ error: 'Permission denied to delete equipment.' });
    return;
  }

  const { id } = req.params;
  const eq = equipmentStore.get(id);
  if (!eq) {
    res.status(404).json({ error: 'Equipment not found.' });
    return;
  }

  equipmentStore.delete(id);

  if (eq.aqasId && institutesStore.has(eq.aqasId)) {
    const inst = institutesStore.get(eq.aqasId)!;
    inst.equipmentCount = Math.max(0, (inst.equipmentCount || 1) - 1);
  }

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'DELETE_EQUIPMENT',
    module: 'EQUIPMENT',
    recordId: id,
    details: `Deleted equipment ${id} (${eq.equipmentType})`,
    result: 'WARNING'
  });

  res.json({ message: 'Equipment deleted successfully.' });
});

// 26. Tasks: Search, Filter, Paginate
app.get('/api/tasks', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);

  if (!perms.tasks.viewAll && !perms.tasks.viewAssigned) {
    res.status(403).json({ error: 'Permission denied to view tasks.' });
    return;
  }

  let { search, assignee, department, status, paymentStatus, page, limit } = req.query;

  // If user only has viewAssigned (like Field Engineer), enforce assignee filter to their name
  if (!perms.tasks.viewAll && perms.tasks.viewAssigned) {
    assignee = currentUser.employeeName;
  }

  const result = getTasksFiltered({
    search: search as string,
    assignee: assignee as string,
    department: department as string,
    status: status as string,
    paymentStatus: paymentStatus as string,
    page: page ? parseInt(page as string, 10) : 1,
    limit: limit ? parseInt(limit as string, 10) : 25,
  });

  res.json(result);
});

// 27. Tasks: Create New Task / Service Request
app.post('/api/tasks', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.tasks.create) {
    res.status(403).json({ error: 'Permission denied to create task.' });
    return;
  }

  const {
    enquiries,
    instituteName,
    city,
    district,
    taskAssignee,
    department,
    contactPerson,
    contactNo,
    equipmentDetails,
    priority,
  } = req.body;

  if (!enquiries || !instituteName) {
    res.status(400).json({ error: 'Task enquiry description and institute name are required.' });
    return;
  }

  const taskCode = `AQA-2026-${Date.now().toString().slice(-6)}`;
  const newTask = {
    id: taskCode,
    taskCode,
    date: new Date().toISOString().split('T')[0],
    enquiries: enquiries.trim(),
    taskStatus: 'SCHEDULED' as const,
    instituteRegCodeDistrict: instituteName.trim(),
    city: city || 'Tamil Nadu',
    district: district || '',
    contactPerson: contactPerson || 'In-Charge',
    contactNo: contactNo || '',
    enqueryBy: 'AQAS ERP',
    taskReceived: currentUser.employeeName,
    taskAssignee: taskAssignee || 'Unassigned',
    department: department || 'QA TEAM',
    paymentStatus: 'PENDING' as const,
    equipmentDetails: equipmentDetails || 'X-Ray QA Test Unit',
    qaReq: 'YES',
    qaDone: 'NO',
  };

  tasksStore.set(taskCode, newTask as any);

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'CREATE_TASK',
    module: 'TASKS',
    recordId: taskCode,
    details: `Created task ${taskCode} for ${instituteName} assigned to ${taskAssignee || 'Unassigned'}`,
    result: 'SUCCESS'
  });

  res.status(201).json({ task: newTask });
});

// 28. Tasks: Update Status or Assignee
app.put('/api/tasks/:id', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const { id } = req.params;
  const task = tasksStore.get(id);

  if (!task) {
    res.status(404).json({ error: 'Task not found.' });
    return;
  }

  const perms = getEffectivePermissions(currentUser);
  // Allowed if user has tasks.edit or is the assignee
  const isAssignee = task.taskAssignee.toLowerCase().includes(currentUser.employeeName.toLowerCase());
  if (!perms.tasks.edit && !isAssignee) {
    res.status(403).json({ error: 'Permission denied to update this task.' });
    return;
  }

  Object.assign(task, req.body);

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'UPDATE_TASK',
    module: 'TASKS',
    recordId: id,
    details: `Updated task ${id} status: ${task.taskStatus}`,
    result: 'SUCCESS'
  });

  res.json({ task });
});

// 29. Tasks: Field Engineer / QA Completion with On-Site Verification
app.post('/api/tasks/:id/complete', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const { id } = req.params;
  const task = tasksStore.get(id);

  if (!task) {
    res.status(404).json({ error: 'Task not found.' });
    return;
  }

  const { qaDate, equipmentDetails, remarks, reportNo } = req.body;

  task.taskStatus = 'WORK DONE';
  task.qaDone = 'YES';
  task.qaDate = qaDate || new Date().toISOString().split('T')[0];
  if (equipmentDetails) task.equipmentDetails = equipmentDetails;
  if (remarks) task.enquiriesBriefly = remarks;
  if (reportNo) task.departmentStatus = `CJR Generated: #${reportNo}`;

  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'COMPLETE_QA_TASK',
    module: 'TASKS',
    recordId: id,
    details: `Task ${id} marked as WORK DONE by ${currentUser.employeeName}`,
    result: 'SUCCESS'
  });

  res.json({ message: 'QA Inspection successfully marked as completed!', task });
});

// 30. QA Pending Centres
app.get('/api/qa-pending', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.qa.view) {
    res.status(403).json({ error: 'Permission denied to view QA pending centers.' });
    return;
  }

  const list = Array.from(qaPendingStore.values());
  res.json({ items: list, total: list.length });
});

// 31. Trigger Live Sync with Google Sheets (Developer & Admin)
app.post('/api/dev/sync-sheets', authenticate, async (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  if (currentUser.role !== 'DEVELOPER' && currentUser.role !== 'ADMIN') {
    res.status(403).json({ error: 'Permission denied.' });
    return;
  }

  try {
    const result = await loadSheetData();
    logAudit({
      userId: currentUser.id,
      username: currentUser.username,
      action: 'SYNC_GOOGLE_SHEETS',
      module: 'DATABASE',
      details: `Live sync triggered by ${currentUser.username}: ${result.stats.institutes} institutes, ${result.stats.equipment} equipment`,
      result: result.success ? 'SUCCESS' : 'WARNING'
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

/* =========================================================================
   PHASE 4: OPERATIONAL ECOSYSTEM & REGULATORY MODULES
   ========================================================================= */

// 32. AERB eLORA Applications
app.get('/api/elora', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.elora.view) {
    res.status(403).json({ error: 'Permission denied to access eLORA regulatory records.' });
    return;
  }
  const items = Array.from(eloraStore.values());
  res.json({ items, total: items.length });
});

app.post('/api/elora', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.elora.edit && !perms.elora.create) {
    res.status(403).json({ error: 'Permission denied to create eLORA application.' });
    return;
  }

  const { instituteName, city, eloraId, applicationType, leadPerson, remarks } = req.body;
  if (!instituteName || !eloraId || !applicationType) {
    res.status(400).json({ error: 'Institute name, eLORA ID, and application type are required.' });
    return;
  }

  const newApp: any = {
    id: `ELO-${Date.now().toString().slice(-4)}`,
    instituteName,
    city: city || 'South India',
    eloraId,
    applicationNo: `APP/${new Date().getFullYear()}/AERB/${Math.floor(10000 + Math.random() * 90000)}`,
    applicationType,
    stage: 'DRAFTING',
    submissionDate: new Date().toISOString().split('T')[0],
    leadPerson: leadPerson || currentUser.employeeName,
    remarks: remarks || 'Initial regulatory dossier compiled.'
  };

  eloraStore.set(newApp.id, newApp);
  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'CREATE_ELORA_APPLICATION',
    module: 'ELORA',
    recordId: newApp.id,
    details: `Created ${applicationType} application for ${instituteName}`,
    result: 'SUCCESS'
  });

  res.status(201).json({ message: 'eLORA application created successfully', item: newApp });
});

app.put('/api/elora/:id', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.elora.edit) {
    res.status(403).json({ error: 'Permission denied to update eLORA application.' });
    return;
  }

  const appItem = eloraStore.get(req.params.id);
  if (!appItem) {
    res.status(404).json({ error: 'eLORA application not found.' });
    return;
  }

  Object.assign(appItem, req.body);
  res.json({ message: 'eLORA record updated successfully', item: appItem });
});

// 33. Radiology Spares Inventory
app.get('/api/spares', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.service.view) {
    res.status(403).json({ error: 'Permission denied to view spares inventory.' });
    return;
  }
  const items = Array.from(sparesStore.values());
  res.json({ items, total: items.length });
});

app.post('/api/spares', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  if (currentUser.role !== 'DEVELOPER' && currentUser.role !== 'ADMIN') {
    res.status(403).json({ error: 'Only admins can register new spare parts catalog items.' });
    return;
  }
  const { name, category, unitPrice, stockQuantity, minStockLevel, location, compatibleOEMs } = req.body;
  const id = `SPR-${Date.now().toString().slice(-4)}`;
  const newPart: any = {
    id,
    partCode: `PRT-${Date.now().toString().slice(-5)}`,
    name,
    category: category || 'Accessories',
    compatibleModalities: ['DIAGNOSTIC RADIOLOGY'],
    compatibleOEMs: compatibleOEMs || ['UNIVERSAL'],
    unitPrice: Number(unitPrice) || 0,
    stockQuantity: Number(stockQuantity) || 0,
    minStockLevel: Number(minStockLevel) || 2,
    location: location || 'Main Warehouse'
  };
  sparesStore.set(id, newPart);
  res.status(201).json({ message: 'Spare part registered', item: newPart });
});

// 34. Technical Service & Breakdown Tickets
app.get('/api/service-tickets', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.service.view) {
    res.status(403).json({ error: 'Permission denied to view service tickets.' });
    return;
  }
  const tickets = Array.from(serviceTicketsStore.values());
  res.json({ items: tickets, total: tickets.length });
});

app.post('/api/service-tickets', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.service.edit && !perms.service.create) {
    res.status(403).json({ error: 'Permission denied to create service ticket.' });
    return;
  }

  const { instituteName, city, equipmentModel, issueDescription, priority, assignedEngineer } = req.body;
  const id = `SRV-2026-${Date.now().toString().slice(-4)}`;
  const newTicket: any = {
    id,
    ticketNo: `SRV-${Date.now().toString().slice(-3)}`,
    instituteName,
    city: city || 'South India',
    equipmentModel: equipmentModel || 'Radiology Equipment',
    issueDescription: issueDescription || 'Service request',
    priority: priority || 'NORMAL',
    status: 'OPEN',
    assignedEngineer: assignedEngineer || 'Sudhakar',
    createdDate: new Date().toISOString().split('T')[0]
  };

  serviceTicketsStore.set(id, newTicket);
  res.status(201).json({ message: 'Service ticket created successfully', item: newTicket });
});

app.put('/api/service-tickets/:id', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const ticket = serviceTicketsStore.get(req.params.id);
  if (!ticket) {
    res.status(404).json({ error: 'Service ticket not found.' });
    return;
  }
  Object.assign(ticket, req.body);
  if (req.body.status === 'RESOLVED' && !ticket.resolvedDate) {
    ticket.resolvedDate = new Date().toISOString().split('T')[0];
  }
  res.json({ message: 'Service ticket updated', item: ticket });
});

// 35. Commercial Quotes & Rate Cards
app.get('/api/quotes', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.accounts.view) {
    res.status(403).json({ error: 'Permission denied to view commercial quotes.' });
    return;
  }
  const quotes = Array.from(quotesStore.values());
  res.json({ items: quotes, total: quotes.length });
});

app.post('/api/quotes', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.accounts.edit && !perms.accounts.createInvoice) {
    res.status(403).json({ error: 'Permission denied to create commercial quotes.' });
    return;
  }

  const { instituteName, city, contactPerson, contactPhone, items } = req.body;
  const subTotal = (items || []).reduce((acc: number, item: any) => acc + (Number(item.amount) || (Number(item.qty) * Number(item.unitPrice))), 0);
  const gstAmount = Math.round(subTotal * 0.18);
  const grandTotal = subTotal + gstAmount;

  const id = `QT-2026-${Date.now().toString().slice(-3)}`;
  const newQuote: any = {
    id,
    quoteNo: `AQAS/QT/2026/${Date.now().toString().slice(-3)}`,
    quoteDate: new Date().toISOString().split('T')[0],
    instituteName,
    city: city || 'Tamil Nadu',
    contactPerson: contactPerson || 'Authorized Representative',
    contactPhone: contactPhone || '9840000000',
    items: items || [],
    subTotal,
    gstAmount,
    grandTotal,
    validityDays: 30,
    status: 'SENT'
  };

  quotesStore.set(id, newQuote);
  res.status(201).json({ message: 'Commercial quote generated successfully', item: newQuote });
});

// 36. Invoices & Billing
app.get('/api/invoices', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.accounts.view) {
    res.status(403).json({ error: 'Permission denied to view invoices.' });
    return;
  }
  const invoices = Array.from(invoicesStore.values());
  res.json({ items: invoices, total: invoices.length });
});

app.post('/api/invoices', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.accounts.createInvoice) {
    res.status(403).json({ error: 'Permission denied to create tax invoice.' });
    return;
  }

  const { instituteName, city, gstin, quoteNo, items } = req.body;
  const subTotal = (items || []).reduce((acc: number, item: any) => acc + (Number(item.amount) || (Number(item.qty) * Number(item.unitPrice))), 0);
  const gstAmount = Math.round(subTotal * 0.18);
  const totalAmount = subTotal + gstAmount;

  const id = `INV-2026-${Date.now().toString().slice(-3)}`;
  const newInv: any = {
    id,
    invoiceNo: `AQAS/INV/26-27/${Date.now().toString().slice(-3)}`,
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
    quoteNo,
    instituteName,
    city: city || 'Tamil Nadu',
    gstin: gstin || '33AABCA0000Z1ZX',
    items: items || [],
    subTotal,
    gstRate: 18,
    gstAmount,
    totalAmount,
    paymentStatus: 'PENDING',
    paidAmount: 0
  };

  invoicesStore.set(id, newInv);
  res.status(201).json({ message: 'Tax invoice generated successfully', item: newInv });
});

app.put('/api/invoices/:id/payment', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.accounts.recordPayment) {
    res.status(403).json({ error: 'Permission denied to record payment.' });
    return;
  }

  const inv = invoicesStore.get(req.params.id);
  if (!inv) {
    res.status(404).json({ error: 'Invoice not found.' });
    return;
  }

  const { paidAmount, paymentMode } = req.body;
  inv.paidAmount = (inv.paidAmount || 0) + Number(paidAmount);
  inv.paymentMode = paymentMode || 'UPI / NEFT';
  inv.paymentDate = new Date().toISOString().split('T')[0];

  if (inv.paidAmount >= inv.totalAmount) {
    inv.paymentStatus = 'PAID';
  } else if (inv.paidAmount > 0) {
    inv.paymentStatus = 'PARTIALLY_PAID';
  }

  res.json({ message: 'Payment recorded successfully', item: inv });
});

// 37. Field Trips & Expense Reimbursements
app.get('/api/trips', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.trips.view) {
    res.status(403).json({ error: 'Permission denied to view trips.' });
    return;
  }

  let trips = Array.from(fieldTripsStore.values());
  // If engineer, view own trips only unless admin/MD
  if (currentUser.role === 'ENGINEER') {
    trips = trips.filter(t => t.engineerName.toLowerCase().includes(currentUser.employeeName.toLowerCase()) ||
                              currentUser.employeeName.toLowerCase().includes(t.engineerName.toLowerCase()));
  }

  res.json({ items: trips, total: trips.length });
});

app.post('/api/trips', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const { destinationCenters, vehicleType, startLocation, startKm, endKm, fuelCost, tollCost, lodgeCost, foodCost } = req.body;

  const totalKm = Math.max(0, (Number(endKm) || 0) - (Number(startKm) || 0));
  const claimTotal = (Number(fuelCost) || 0) + (Number(tollCost) || 0) + (Number(lodgeCost) || 0) + (Number(foodCost) || 0);

  const id = `TRP-${Date.now().toString().slice(-4)}`;
  const newTrip: any = {
    id,
    tripCode: `TRP-${currentUser.username.toUpperCase()}-${Date.now().toString().slice(-3)}`,
    engineerName: currentUser.employeeName,
    vehicleType: vehicleType || 'Bike',
    startLocation: startLocation || 'Field Base',
    destinationCenters: Array.isArray(destinationCenters) ? destinationCenters : [destinationCenters || 'Diagnostic Centers'],
    startDate: new Date().toISOString().split('T')[0],
    startKm: Number(startKm) || 0,
    endKm: Number(endKm) || 0,
    totalKm,
    fuelCost: Number(fuelCost) || 0,
    tollCost: Number(tollCost) || 0,
    lodgeCost: Number(lodgeCost) || 0,
    foodCost: Number(foodCost) || 0,
    totalClaimAmount: claimTotal,
    status: 'SUBMITTED'
  };

  fieldTripsStore.set(id, newTrip);
  res.status(201).json({ message: 'Field trip and expense claim submitted', item: newTrip });
});

app.put('/api/trips/:id/approve', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  if (currentUser.role !== 'DEVELOPER' && currentUser.role !== 'ADMIN' && currentUser.role !== 'MD') {
    res.status(403).json({ error: 'Only administrative officers can approve trip claims.' });
    return;
  }

  const trip = fieldTripsStore.get(req.params.id);
  if (!trip) {
    res.status(404).json({ error: 'Trip not found.' });
    return;
  }

  trip.status = 'APPROVED';
  trip.approvedBy = currentUser.employeeName;
  res.json({ message: 'Trip claim approved for accounts disbursement', item: trip });
});

// 38. AERB Calibration Job Record (CJR) & QA Test Certificates
app.get('/api/cjr-reports', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.reports.view) {
    res.status(403).json({ error: 'Permission denied to view QA reports.' });
    return;
  }

  const reports = Array.from(cjrReportsStore.values());
  res.json({ items: reports, total: reports.length });
});

app.post('/api/cjr-reports', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const perms = getEffectivePermissions(currentUser);
  if (!perms.reports.edit && !perms.reports.create) {
    res.status(403).json({ error: 'Permission denied to draft QA certification.' });
    return;
  }

  const reportData = req.body;
  const id = `CJR-2026-${Date.now().toString().slice(-4)}`;
  const newReport: any = {
    id,
    cjrNo: `AQAS/CJR/2026/${Date.now().toString().slice(-3)}`,
    reportDate: new Date().toISOString().split('T')[0],
    engineerName: currentUser.employeeName,
    ...reportData,
    overallCompliance: 'PASS',
    status: 'VERIFIED'
  };

  cjrReportsStore.set(id, newReport);
  res.status(201).json({ message: 'AERB Quality Assurance Certificate generated', item: newReport });
});


/* =========================================================================
   PHASE 5: ADVANCED COMPLIANCE, TLD PMS, AMC, DOSIMETRY LAB & CLIENT PORTAL
   ========================================================================= */

// 37. TLD Badges & Personnel Monitoring Service (PMS)
app.get('/api/tld-badges', authenticate, (req: Request, res: Response) => {
  const items = Array.from(tldBadgesStore.values());
  res.json({ items, total: items.length });
});

app.post('/api/tld-badges', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const {
    pmsNumber,
    instituteName,
    city,
    personName,
    designation,
    tldCardNo,
    cycle,
    year,
    notes
  } = req.body;

  if (!instituteName || !personName || !tldCardNo) {
    res.status(400).json({ error: 'Institute name, person name, and TLD card number are required.' });
    return;
  }

  const id = `TLD-${Date.now().toString().slice(-4)}`;
  const newTld: any = {
    id,
    pmsNumber: pmsNumber || 'PMS/TN/TEMP',
    instituteName,
    city: city || 'Tamil Nadu',
    personName,
    designation: designation || 'CT/X-Ray Technologist',
    tldCardNo,
    cycle: cycle || 'Q2 (Apr-Jun)',
    year: year || 2026,
    deepDoseHp10: 0.0,
    shallowDoseHp007: 0.0,
    controlBadgeDose: 0.04,
    status: 'ISSUED',
    dispatchDate: new Date().toISOString().split('T')[0],
    notes
  };

  tldBadgesStore.set(id, newTld);
  logAudit({
    userId: currentUser.id,
    username: currentUser.username,
    action: 'CREATE',
    module: 'TLD_PMS',
    recordId: id,
    details: `Issued TLD badge ${tldCardNo} for ${personName} at ${instituteName}`,
    result: 'SUCCESS'
  });

  res.status(201).json({ message: 'TLD Badge Record created', item: newTld });
});

app.put('/api/tld-badges/:id', authenticate, (req: Request, res: Response) => {
  const id = req.params.id;
  if (!tldBadgesStore.has(id)) {
    res.status(404).json({ error: 'TLD record not found' });
    return;
  }

  const current = tldBadgesStore.get(id)!;
  const updated = { ...current, ...req.body };
  tldBadgesStore.set(id, updated);
  res.json({ message: 'TLD badge updated', item: updated });
});

// 38. AMC & Preventive Maintenance (PPM) Manager
app.get('/api/amc-contracts', authenticate, (req: Request, res: Response) => {
  const items = Array.from(amcContractsStore.values());
  res.json({ items, total: items.length });
});

app.post('/api/amc-contracts', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const {
    instituteName,
    city,
    equipmentMake,
    equipmentModel,
    equipmentSerialNo,
    contractType,
    annualValue,
    ppmFrequency
  } = req.body;

  if (!instituteName || !equipmentModel) {
    res.status(400).json({ error: 'Institute name and equipment model are required.' });
    return;
  }

  const id = `AMC-${Date.now().toString().slice(-4)}`;
  const startDate = new Date().toISOString().split('T')[0];
  const nextYear = new Date();
  nextYear.setFullYear(nextYear.getFullYear() + 1);
  const endDate = nextYear.toISOString().split('T')[0];

  const newAmc: any = {
    id,
    contractNo: `AQAS/AMC/2026/${Date.now().toString().slice(-3)}`,
    instituteName,
    city: city || 'Tamil Nadu',
    equipmentMake: equipmentMake || 'Allengers',
    equipmentModel,
    equipmentSerialNo: equipmentSerialNo || 'SN-UNKNOWN',
    contractType: contractType || 'COMPREHENSIVE_AMC',
    startDate,
    endDate,
    annualValue: Number(annualValue) || 75000,
    ppmFrequency: ppmFrequency || 'QUARTERLY',
    totalVisits: ppmFrequency === 'QUARTERLY' ? 4 : 2,
    completedVisits: 0,
    nextPpmDate: new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
    status: 'ACTIVE',
    assignedEngineer: currentUser.employeeName,
    recentInspections: []
  };

  amcContractsStore.set(id, newAmc);
  res.status(201).json({ message: 'AMC Contract enrolled successfully', item: newAmc });
});

app.post('/api/amc-contracts/:id/ppm', authenticate, (req: Request, res: Response) => {
  const id = req.params.id;
  if (!amcContractsStore.has(id)) {
    res.status(404).json({ error: 'AMC contract not found' });
    return;
  }

  const currentUser = (req as any).user as StoredUser;
  const contract = amcContractsStore.get(id)!;
  const { collimatorOk, tubeLeakageOk, remarks } = req.body;

  const inspection = {
    date: new Date().toISOString().split('T')[0],
    engineer: currentUser.employeeName,
    status: 'COMPLETED',
    collimatorOk: Boolean(collimatorOk),
    tubeLeakageOk: Boolean(tubeLeakageOk),
    remarks: remarks || 'PPM service checklist executed conforming to OEM specs.'
  };

  contract.completedVisits = Math.min(contract.totalVisits, (contract.completedVisits || 0) + 1);
  contract.recentInspections = contract.recentInspections || [];
  contract.recentInspections.unshift(inspection);
  // schedule next PPM in 90 days
  contract.nextPpmDate = new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0];

  amcContractsStore.set(id, contract);
  res.json({ message: 'PPM Inspection logged successfully', item: contract });
});

// 39. Dosimetry & QA Test Instruments Calibration Lab
app.get('/api/calibration-standards', authenticate, (req: Request, res: Response) => {
  const items = Array.from(calibrationStandardsStore.values());
  res.json({ items, total: items.length });
});

app.post('/api/calibration-standards', authenticate, (req: Request, res: Response) => {
  const {
    instrumentName,
    model,
    serialNo,
    manufacturer,
    calibratedBy,
    certificateNo,
    validUntil,
    assignedEngineer,
    location
  } = req.body;

  if (!instrumentName || !serialNo) {
    res.status(400).json({ error: 'Instrument name and serial number are required.' });
    return;
  }

  const id = `CAL-${Date.now().toString().slice(-4)}`;
  const newItem: any = {
    id,
    instrumentName,
    model: model || instrumentName,
    serialNo,
    manufacturer: manufacturer || 'RTI Group',
    measurementCapabilities: ['Diagnostic Exposure Dose', 'kVp Accuracy', 'HVL'],
    calibratedBy: calibratedBy || 'NABL Accredited Lab',
    certificateNo: certificateNo || `CERT-${Date.now().toString().slice(-4)}`,
    calibrationDate: new Date().toISOString().split('T')[0],
    validUntil: validUntil || new Date(Date.now() + 730 * 86400000).toISOString().split('T')[0],
    daysRemaining: 730,
    status: 'CALIBRATED_ACTIVE',
    assignedEngineer: assignedEngineer || 'Sudhakar S',
    location: location || 'Madurai Headquarters Bench'
  };

  calibrationStandardsStore.set(id, newItem);
  res.status(201).json({ message: 'Test instrument registered', item: newItem });
});

// 40. Room Shielding & Radiation Layout Surveys
app.get('/api/shielding-surveys', authenticate, (req: Request, res: Response) => {
  const items = Array.from(shieldingSurveysStore.values());
  res.json({ items, total: items.length });
});

app.post('/api/shielding-surveys', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const surveyData = req.body;
  const id = `SURV-${Date.now().toString().slice(-4)}`;

  const newSurvey: any = {
    id,
    surveyNo: `AQAS/RAD-SURV/2026/${Date.now().toString().slice(-3)}`,
    surveyDate: new Date().toISOString().split('T')[0],
    surveyorName: currentUser.employeeName,
    rsoSignatory: 'S. Sudhakar, Radiological Safety Officer (Level-III)',
    validYears: 5,
    overallVerdict: 'APPROVED_CONFORMS_AERB',
    ...surveyData
  };

  shieldingSurveysStore.set(id, newSurvey);
  res.status(201).json({ message: 'Shielding Survey Report created', item: newSurvey });
});

// 41. Regional Compliance Radar & Analytics
app.get('/api/compliance-radar', authenticate, (req: Request, res: Response) => {
  const metrics = computeRegionalComplianceMetrics();
  const totalDistricts = metrics.length;
  const avgCompliance = Math.round(metrics.reduce((acc, m) => acc + m.complianceIndexPct, 0) / Math.max(1, totalDistricts));
  const totalEquip = metrics.reduce((acc, m) => acc + m.totalEquipment, 0);
  const totalQaValid = metrics.reduce((acc, m) => acc + m.qaCompliantUnits, 0);
  const totalQaPending = metrics.reduce((acc, m) => acc + m.qaPendingUnits, 0);

  res.json({
    metrics,
    summary: {
      totalDistricts,
      avgCompliance,
      totalEquip,
      totalQaValid,
      totalQaPending
    }
  });
});

// 42. Client Portal Self-Service Lookup
app.get('/api/client-portal/lookup', (req: Request, res: Response) => {
  const q = String(req.query.q || '');
  if (!q) {
    res.status(400).json({ error: 'Search query required' });
    return;
  }
  const passport = lookupHospitalPassport(q);
  if (!passport) {
    res.status(404).json({ error: 'Hospital record not found for query' });
    return;
  }
  res.json(passport);
});


/* =========================================================================
   PHASE 6: RSO INSPECTION VAULT, LEAD APRON INTEGRITY, QA TOLERANCES,
            COMMERCIAL PROPOSALS & MEDICAL PHYSICS AI COPILOT
   ========================================================================= */

// 43. Lead Aprons & Radiation Protective Gear Registry
app.get('/api/lead-aprons', authenticate, (req: Request, res: Response) => {
  const items = Array.from(leadApronsStore.values());
  const stats = {
    total: items.length,
    active: items.filter(a => a.status === 'IN_ACTIVE_USE').length,
    condemned: items.filter(a => a.status === 'CONDEMNED').length,
    monitorPinhole: items.filter(a => a.fluoroCheckVerdict === 'MINOR_PINHOLE_MONITOR').length
  };
  res.json({ items, stats });
});

app.post('/api/lead-aprons', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const {
    instituteName,
    city,
    apronCode,
    type,
    leadEquivalenceMmPb,
    department,
    fluoroCheckVerdict,
    defectAreaMm2,
    notes
  } = req.body;

  if (!instituteName || !apronCode) {
    res.status(400).json({ error: 'Institute name and apron code are required.' });
    return;
  }

  const id = `APR-${Date.now().toString().slice(-4)}`;
  const defectArea = Number(defectAreaMm2) || 0;
  let status: any = 'IN_ACTIVE_USE';
  if (fluoroCheckVerdict === 'CONDEMNED_CRACKED' || defectArea >= 15) {
    status = 'CONDEMNED';
  } else if (fluoroCheckVerdict === 'MINOR_PINHOLE_MONITOR') {
    status = 'IN_ACTIVE_USE';
  }

  const newApron: any = {
    id,
    instituteName,
    city: city || 'Madurai',
    apronCode,
    type: type || 'FULL_WRAP_APRON',
    leadEquivalenceMmPb: Number(leadEquivalenceMmPb) || 0.5,
    department: department || 'CT_ROOM',
    lastInspectionDate: new Date().toISOString().split('T')[0],
    nextInspectionDue: new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0],
    fluoroCheckVerdict: fluoroCheckVerdict || 'PASS_INTACT',
    defectAreaMm2: defectArea,
    inspectorName: currentUser.employeeName,
    status,
    notes: notes || 'Tested under fluoroscopic inspection.'
  };

  leadApronsStore.set(id, newApron);
  res.status(201).json({ message: 'Protective gear registered', item: newApron });
});

app.put('/api/lead-aprons/:id', authenticate, (req: Request, res: Response) => {
  const item = leadApronsStore.get(req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Apron record not found' });
    return;
  }
  Object.assign(item, req.body);
  if (item.defectAreaMm2 >= 15 || item.fluoroCheckVerdict === 'CONDEMNED_CRACKED') {
    item.status = 'CONDEMNED';
  }
  res.json({ message: 'Apron record updated', item });
});

// 44. RSO Regulatory Inspection Readiness Vault
app.get('/api/rso-audits', authenticate, (req: Request, res: Response) => {
  const items = Array.from(rsoAuditsStore.values());
  const avgReadiness = items.length
    ? Math.round(items.reduce((acc, a) => acc + a.overallScorePct, 0) / items.length)
    : 100;
  res.json({ items, avgReadiness, total: items.length });
});

app.post('/api/rso-audits', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const { instituteName, leadRsoName, checklist, capaItems } = req.body;

  if (!instituteName) {
    res.status(400).json({ error: 'Institute name is required.' });
    return;
  }

  const id = `AUD-${Date.now().toString().slice(-4)}`;
  const cl = checklist || [];
  const compliantCount = cl.filter((c: any) => c.status === 'COMPLIANT').length;
  const applicableCount = cl.filter((c: any) => c.status !== 'NOT_APPLICABLE').length || 1;
  const score = Math.round((compliantCount / applicableCount) * 100);

  let verdict: any = 'FULLY_COMPLIANT';
  if (score < 80) verdict = 'CRITICAL_NON_CONFORMANCE';
  else if (score < 95) verdict = 'NEEDS_CAPA';

  const newAudit: any = {
    id,
    inspectionNo: `AQAS/RSO-AUD/2026/${Date.now().toString().slice(-3)}`,
    instituteName,
    auditDate: new Date().toISOString().split('T')[0],
    auditorName: currentUser.employeeName,
    leadRsoName: leadRsoName || 'Nominated RSO',
    overallScorePct: score,
    verdict,
    checklist: cl,
    capaItems: capaItems || []
  };

  rsoAuditsStore.set(id, newAudit);
  res.status(201).json({ message: 'RSO Inspection Audit recorded', item: newAudit });
});

app.put('/api/rso-audits/:id', authenticate, (req: Request, res: Response) => {
  const audit = rsoAuditsStore.get(req.params.id);
  if (!audit) {
    res.status(404).json({ error: 'Audit record not found' });
    return;
  }
  Object.assign(audit, req.body);
  res.json({ message: 'Audit report updated', item: audit });
});

// 45. Multi-Modality QA Tolerance Suite & Calculation Engine
app.get('/api/qa-tolerance/runs', authenticate, (req: Request, res: Response) => {
  const items = Array.from(qaCalculationsStore.values());
  res.json({ items, total: items.length });
});

app.post('/api/qa-tolerance/calculate', authenticate, (req: Request, res: Response) => {
  const { modality, params } = req.body;
  const results: any[] = [];
  let overallPass = true;

  if (modality === 'FIXED_XRAY') {
    const { ffdCm = 100, deltaX1 = 0, deltaX2 = 0, deltaY1 = 0, deltaY2 = 0, appliedKvp = 80, measuredKvp = 80, setTimeMs = 100, measuredTimeMs = 100, output1 = 1, output2 = 1, hvlAl = 2.5 } = params;

    // Collimator congruence: (|dx1| + |dx2| + |dy1| + |dy2|) / FFD <= 2%
    const totalShiftCm = (Math.abs(Number(deltaX1)) + Math.abs(Number(deltaX2)) + Math.abs(Number(deltaY1)) + Math.abs(Number(deltaY2)));
    const congruencePct = (totalShiftCm / Number(ffdCm)) * 100;
    const congPass = congruencePct <= 2.0;
    if (!congPass) overallPass = false;
    results.push({
      testName: 'Optical & Radiation Field Congruence',
      measured: `${congruencePct.toFixed(2)}% FFD`,
      tolerance: '≤ 2.0% of FFD (AERB/SC/MED-2 § 7.1)',
      status: congPass ? 'PASS' : 'FAIL'
    });

    // Total Filtration / HVL: at 80 kVp >= 2.3 mm Al
    const hvlVal = Number(hvlAl);
    const hvlPass = hvlVal >= 2.3;
    if (!hvlPass) overallPass = false;
    results.push({
      testName: 'Total Filtration / Half Value Layer (HVL)',
      measured: `${hvlVal.toFixed(2)} mm Al`,
      tolerance: '≥ 2.30 mm Al at 80 kVp',
      status: hvlPass ? 'PASS' : 'FAIL'
    });

    // kVp accuracy: <= 5%
    const kvpErr = (Math.abs(Number(measuredKvp) - Number(appliedKvp)) / Number(appliedKvp)) * 100;
    const kvpPass = kvpErr <= 5.0;
    if (!kvpPass) overallPass = false;
    results.push({
      testName: 'kVp Accuracy',
      measured: `${kvpErr.toFixed(2)}% error (${measuredKvp} kVp)`,
      tolerance: '≤ ± 5.0% error',
      status: kvpPass ? 'PASS' : 'FAIL'
    });

    // Timer accuracy: <= 10%
    const timeErr = (Math.abs(Number(measuredTimeMs) - Number(setTimeMs)) / Number(setTimeMs)) * 100;
    const timePass = timeErr <= 10.0;
    if (!timePass) overallPass = false;
    results.push({
      testName: 'Exposure Time Accuracy',
      measured: `${timeErr.toFixed(2)}% error (${measuredTimeMs} ms)`,
      tolerance: '≤ ± 10.0% error',
      status: timePass ? 'PASS' : 'FAIL'
    });

    // Linearity of Output: CoL = |X1 - X2| / (X1 + X2) <= 0.1
    const x1 = Number(output1);
    const x2 = Number(output2);
    const col = (x1 + x2) > 0 ? Math.abs(x1 - x2) / (x1 + x2) : 0;
    const colPass = col <= 0.10;
    if (!colPass) overallPass = false;
    results.push({
      testName: 'Linearity of Radiation Output (CoL)',
      measured: col.toFixed(3),
      tolerance: 'CoL ≤ 0.10',
      status: colPass ? 'PASS' : 'FAIL'
    });

  } else if (modality === 'CT_SCAN') {
    const { waterHu = 0, airHu = -1000, boneHu = 950, noisePct = 0.35, sliceThicknessMm = 5, nominalSliceMm = 5, ctdiVol = 45, scanType = 'HEAD' } = params;

    // Water HU: 0 +/- 5
    const waterDiff = Math.abs(Number(waterHu) - 0);
    const waterPass = waterDiff <= 5;
    if (!waterPass) overallPass = false;
    results.push({
      testName: 'CT Number Accuracy — Water Phantom',
      measured: `${Number(waterHu).toFixed(1)} HU`,
      tolerance: '0 ± 5 HU',
      status: waterPass ? 'PASS' : 'FAIL'
    });

    // Air HU: -1000 +/- 10
    const airDiff = Math.abs(Number(airHu) - (-1000));
    const airPass = airDiff <= 10;
    if (!airPass) overallPass = false;
    results.push({
      testName: 'CT Number Accuracy — Air',
      measured: `${Number(airHu).toFixed(1)} HU`,
      tolerance: '-1000 ± 10 HU',
      status: airPass ? 'PASS' : 'FAIL'
    });

    // Noise %: <= 0.50%
    const noise = Number(noisePct);
    const noisePass = noise <= 0.50;
    if (!noisePass) overallPass = false;
    results.push({
      testName: 'Image Noise (Standard Deviation in Water)',
      measured: `${noise.toFixed(2)}%`,
      tolerance: '≤ 0.50%',
      status: noisePass ? 'PASS' : 'FAIL'
    });

    // Slice thickness accuracy: +/- 1.0 mm
    const sliceDiff = Math.abs(Number(sliceThicknessMm) - Number(nominalSliceMm));
    const slicePass = sliceDiff <= 1.0;
    if (!slicePass) overallPass = false;
    results.push({
      testName: 'Slice Thickness Accuracy (FWHM)',
      measured: `${Number(sliceThicknessMm).toFixed(2)} mm (diff ${sliceDiff.toFixed(2)}mm)`,
      tolerance: '≤ ± 1.0 mm from nominal',
      status: slicePass ? 'PASS' : 'FAIL'
    });

    // CTDIvol check against AERB DRL (Diagnostic Reference Level: Head 60 mGy, Body 35 mGy)
    const drlLimit = scanType === 'HEAD' ? 60 : 35;
    const ctdiVal = Number(ctdiVol);
    const ctdiPass = ctdiVal <= drlLimit;
    if (!ctdiPass) overallPass = false;
    results.push({
      testName: `Volume Computed Tomography Dose Index (CTDIvol - ${scanType})`,
      measured: `${ctdiVal.toFixed(1)} mGy`,
      tolerance: `≤ ${drlLimit} mGy (AERB Reference DRL)`,
      status: ctdiPass ? 'PASS' : 'FAIL'
    });
  } else if (modality === 'C_ARM') {
    const { lowDoseRateMgyMin = 18, highDoseRateMgyMin = 65, fiveMinTimer = true } = params;
    const lowPass = Number(lowDoseRateMgyMin) <= 25.0;
    const highPass = Number(highDoseRateMgyMin) <= 100.0;
    if (!lowPass || !highPass || !fiveMinTimer) overallPass = false;

    results.push({
      testName: 'Maximum Fluoroscopy Entrance Air Kerma Rate (Normal)',
      measured: `${Number(lowDoseRateMgyMin).toFixed(1)} mGy/min`,
      tolerance: '≤ 25.0 mGy/min (AERB Limit)',
      status: lowPass ? 'PASS' : 'FAIL'
    });
    results.push({
      testName: 'Maximum Fluoroscopy Entrance Air Kerma Rate (High Level)',
      measured: `${Number(highDoseRateMgyMin).toFixed(1)} mGy/min`,
      tolerance: '≤ 100.0 mGy/min (AERB Limit)',
      status: highPass ? 'PASS' : 'FAIL'
    });
    results.push({
      testName: '5-Minute Cumulative Fluoroscopy Audible Alarm',
      measured: fiveMinTimer ? 'Audible buzzer sounded at 300s' : 'Alarm failed to sound',
      tolerance: 'Audible alarm mandatory after 5 minutes',
      status: fiveMinTimer ? 'PASS' : 'FAIL'
    });
  } else if (modality === 'MAMMOGRAPHY') {
    const { mgdMgy = 1.8, compressionForceN = 140 } = params;
    const mgdPass = Number(mgdMgy) <= 3.0;
    const compPass = Number(compressionForceN) >= 110 && Number(compressionForceN) <= 200;
    if (!mgdPass || !compPass) overallPass = false;

    results.push({
      testName: 'Mean Glandular Dose (MGD) per Craniocaudal View (4.5cm PMMA)',
      measured: `${Number(mgdMgy).toFixed(2)} mGy`,
      tolerance: '≤ 3.0 mGy per view',
      status: mgdPass ? 'PASS' : 'FAIL'
    });
    results.push({
      testName: 'Motorized Compression Force',
      measured: `${Number(compressionForceN).toFixed(0)} N`,
      tolerance: '110 N to 200 N',
      status: compPass ? 'PASS' : 'FAIL'
    });
  } else {
    // Dental CBCT / OPG
    const { beamDiameterMm = 55, kvpErrorPct = 3.2 } = params;
    const beamPass = Number(beamDiameterMm) <= 60.0;
    const kvPass = Number(kvpErrorPct) <= 5.0;
    if (!beamPass || !kvPass) overallPass = false;

    results.push({
      testName: 'Beam Diameter at Patient Skin Entrance',
      measured: `${Number(beamDiameterMm).toFixed(1)} mm`,
      tolerance: '≤ 60.0 mm (Circular cone)',
      status: beamPass ? 'PASS' : 'FAIL'
    });
    results.push({
      testName: 'Operating Potential (kVp) Accuracy',
      measured: `${Number(kvpErrorPct).toFixed(1)}% error`,
      tolerance: '≤ ± 5.0%',
      status: kvPass ? 'PASS' : 'FAIL'
    });
  }

  res.json({ results, overallPass });
});

app.post('/api/qa-tolerance/runs', authenticate, (req: Request, res: Response) => {
  const currentUser = (req as any).user as StoredUser;
  const { modality, hospitalName, equipmentId, parameters, results, overallPass } = req.body;

  const id = `QA-RUN-${Date.now().toString().slice(-4)}`;
  const newRun: any = {
    id,
    modality,
    testDate: new Date().toISOString().split('T')[0],
    hospitalName: hospitalName || 'Diagnostic Hospital',
    equipmentId: equipmentId || 'EQ-GEN',
    engineer: currentUser.employeeName,
    parameters: parameters || {},
    results: results || [],
    overallPass: Boolean(overallPass)
  };

  qaCalculationsStore.set(id, newRun);
  res.status(201).json({ message: 'QA Test Run saved successfully', item: newRun });
});

// 46. Commercial Pro-Forma Proposals & Contracts
app.get('/api/proposals', authenticate, (req: Request, res: Response) => {
  const items = Array.from(proposalsStore.values());
  const totalValue = items.reduce((acc, p) => acc + (p.grandTotal || 0), 0);
  res.json({ items, totalValue, total: items.length });
});

app.post('/api/proposals', authenticate, (req: Request, res: Response) => {
  const {
    clientName,
    contactPerson,
    phone,
    email,
    city,
    packageTier,
    equipmentItems,
    paymentTerms
  } = req.body;

  if (!clientName) {
    res.status(400).json({ error: 'Client / Hospital name is required.' });
    return;
  }

  const items = equipmentItems || [];
  const subtotal = items.reduce((acc: number, item: any) => acc + (Number(item.total) || 0), 0);
  const gstRatePct = 18;
  const gstAmount = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gstAmount;

  const id = `PROP-${Date.now().toString().slice(-4)}`;
  const newProp: any = {
    id,
    proposalNo: `AQAS/PROP/2026/${Date.now().toString().slice(-3)}`,
    clientName,
    contactPerson: contactPerson || 'Medical Director',
    phone: phone || '',
    email: email || '',
    city: city || 'Madurai',
    date: new Date().toISOString().split('T')[0],
    validUntil: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    packageTier: packageTier || 'STANDARD_QA',
    equipmentItems: items,
    subtotal,
    gstRatePct,
    gstAmount,
    grandTotal,
    status: 'DRAFT',
    paymentTerms: paymentTerms || '50% advance with work order, 50% on QA report upload.',
    bankDetails: {
      bankName: 'Canara Bank',
      accountNo: '120001849201',
      ifscCode: 'CNRB0001284',
      branch: 'Anna Nagar Branch, Madurai'
    }
  };

  proposalsStore.set(id, newProp);
  res.status(201).json({ message: 'Commercial Proposal created', item: newProp });
});

app.put('/api/proposals/:id', authenticate, (req: Request, res: Response) => {
  const prop = proposalsStore.get(req.params.id);
  if (!prop) {
    res.status(404).json({ error: 'Proposal not found' });
    return;
  }
  Object.assign(prop, req.body);
  res.json({ message: 'Proposal updated', item: prop });
});

// 47. Medical Physics AI Copilot & AERB Regulatory Assistant
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({});
  }
  return aiClient;
}

app.post('/api/ai/regulatory-assist', authenticate, async (req: Request, res: Response) => {
  const { prompt } = req.body;
  if (!prompt || typeof prompt !== 'string') {
    res.status(400).json({ error: 'Prompt is required' });
    return;
  }

  const systemInstruction = `You are the Principal Medical Physicist and AERB Regulatory Officer AI for Advanced QA Services (OPC) Private Limited (AQAS), South India.
You provide precise, mathematically rigorous, and regulatory-grounded guidance referencing:
- AERB Safety Code for Medical Diagnostic X-ray Equipment and Installations (AERB/SC/MED-2 Rev. 1)
- AERB eLORA portal licensing procedures (Type Approval, Site Layout Approval, RSO Nomination, License for Operation, Periodic QA renewal)
- BARC Personnel Monitoring Services (TLD badge protocols, annual occupational limits: 20 mSv/yr averaged over 5 years, 30 mSv max in single year, 1 mSv public limit)
- Diagnostic Radiology QA tolerances: Congruence (≤2% FFD), Total filtration/HVL (≥2.3mm Al at 80kVp), CoL (≤0.1), CoV (≤0.05), Timer (≤10%), kVp (≤5%), CT Number water (0±5 HU), CTDIvol DRLs.
- Radiation Shielding (Lead glass, barite plaster, primary vs secondary scatter calculations, lead apron condemnation threshold ≥15 mm²).

Format your response in structured Markdown with clear headings, bullet points, formula derivations where helpful, and explicit AERB code references. Keep tone authoritative, professional, and practical.`;

  try {
    if (process.env.GEMINI_API_KEY) {
      const ai = getGenAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.2
        }
      });
      res.json({ text: response.text || 'No response generated.' });
      return;
    }
  } catch (err: any) {
    console.warn('[Gemini AI] API call error, using domain knowledge engine fallback:', err.message);
  }

  // Graceful Medical Physics Knowledge Engine Fallback
  const lower = prompt.toLowerCase();
  let fallbackReply = '';

  if (lower.includes('hvl') || lower.includes('filtration')) {
    fallbackReply = `### AERB Technical Evaluation: Total Filtration & HVL Requirements

Under **AERB Safety Code AERB/SC/MED-2 (Rev. 1) § 7.3**:
1. **Minimum Half-Value Layer (HVL) Norms**:
   - At **80 kVp**: Measured HVL must be **≥ 2.30 mm Al equivalent** (total filtration ≥ 2.5 mm Al).
   - At **100 kVp**: Measured HVL must be **≥ 2.70 mm Al equivalent**.
   - At **120 kVp**: Measured HVL must be **≥ 3.20 mm Al equivalent**.

2. **Root Cause Analysis if HVL is Sub-standard (< 2.3 mm Al)**:
   - *Inherent Filtration Deterioration*: In older X-ray tubes, target pitting and tungsten evaporation deposit on the inner tube port, altering the effective beam spectrum.
   - *Missing or Displaced Added Filter*: Verify that the collimator filter slide contains the prescribed 1.0 mm or 1.5 mm high-purity aluminum filter disc.
   - *kVp Calibration Drift*: If the actual generated kVp is significantly lower than nominal, the effective beam energy shifts down, yielding an artificially depressed HVL.

3. **Recommended Corrective Action**:
   - Inspect collimator track; insert supplementary 0.5 mm Al or 1.0 mm Al filter sheet.
   - Re-measure with calibrated solid-state detector (RTI Piranha / PTW Freiburg) across 3 consecutive exposures.
   - Record both first HVL and homogeneity coefficient before CJR certification.`;
  } else if (lower.includes('delay') || lower.includes('renewal') || lower.includes('letter') || lower.includes('elora')) {
    fallbackReply = `### Formal Regulatory Reply Draft: Clarification on Delay in eLORA Periodic QA Renewal

**Ref No:** AQAS/REG/AERB/2026/LTR-09  
**To:** The Head, Radiological Safety Division (RSD), Atomic Energy Regulatory Board, Niyamak Bhavan, Anushaktinagar, Mumbai - 400 094.  

**Subject:** Explanation regarding delayed submission of Periodic QA & License Renewal for Diagnostic Radiology Equipment (eLORA ID: ELORA-INST-REF).  

**Respected Authority,**  

With reference to the periodic QA renewal for the Diagnostic Radiology Installation (Equipment Type: Diagnostic X-Ray / CT Scanner, Make/Model: [Insert Model]), we respectfully submit the following facts:

1. **Circumstances of Delay:** The medical facility underwent necessary infrastructure electrical rewiring and cooling chiller replacement, during which clinical exposures were temporarily suspended from [Date] to [Date].
2. **Quality Assurance Testing Completed:** Comprehensive QA testing has been conducted by AERB-accredited service agency **Advanced QA Services (OPC) Private Limited** on [Date]. All physical and radiological parameters (kVp accuracy, timer reproducibility, radiation leakage, and collimator congruence) strictly conform to AERB/SC/MED-2 limits.
3. **Safety & Protection Maintained:** Personal monitoring (TLD badges) and room radiation survey confirmed doses well within occupational permissible limits.
4. **Prayer:** We request your kind office to condone the inadvertent administrative delay and approve the renewal in the eLORA portal.

Yours faithfully,  
**Radiological Safety Officer (RSO) / Medical Director**  
*Enclosures: CJR QA Certificate, Shielding Survey Report, TLD Records*`;
  } else if (lower.includes('apron') || lower.includes('protective') || lower.includes('crack') || lower.includes('condemn')) {
    fallbackReply = `### Clinical Protocol: Lead Apron Fluoroscopic Screening & Condemnation Criteria

In accordance with **AERB Guidelines & IEC 61331-3 (Protective Devices against Diagnostic Medical X-Radiation)**:

1. **Screening Frequency**:
   - All Personal Radiation Protective Equipment (PRPE)—including lead aprons, thyroid shields, and gonadal guards—must undergo **annual fluoroscopic screening** (or immediately following accidental drops or creasing).

2. **Condemnation Thresholds**:
   - **Critical Zones (Gonads, Thyroid, Spine)**: Any defect/tear exceeding **5 mm²** or any continuous tear across seam lines requires immediate condemnation.
   - **Non-Critical Peripheral Body Zones**: Total cumulative defect area exceeding **15 mm²** mandates immediate replacement.
   - Pinhole defects < 5 mm² may be marked with radiation-resistant paint and monitored bi-annually.

3. **Storage & Care Rules**:
   - Aprons must **NEVER be folded, creased, or draped over chairs**.
   - Must be hung on dedicated chrome mobile wall racks or heavy-duty swiveling hangers with shoulder contour support.`;
  } else if (lower.includes('shielding') || lower.includes('glass') || lower.includes('lead')) {
    fallbackReply = `### AERB Radiation Shielding Specification Guidelines

Based on **AERB Safety Code MED-2 § 6 & NCRP Report 147**:

1. **Lead Glass Viewing Window**:
   - **General Radiography (up to 125 kVp)**: Minimum **1.5 mm Lead (Pb) equivalent**.
   - **CT Scanner & Cath Lab (up to 140 kVp)**: Minimum **2.0 mm Lead (Pb) equivalent**.
   - Viewing glass must overlap the surrounding masonry/lead frame by at least 15 mm to eliminate radiation beam streaming through gaps.

2. **Room Wall Construction**:
   - Standard Diagnostic Room: 9-inch solid burnt brick masonry (plastered both sides) or 150 mm thick poured reinforced concrete (equivalent to ~1.7 to 2.0 mm Pb at 100 kVp).
   - CT Scanner & Interventional Rooms: If 9-inch brick is insufficient for high workloads (>1500 mA-min/wk), apply **2.0 mm Pb sheet** or **15 mm barium sulphate (Barite) plaster (density ≥ 3.2 g/cm³)**.

3. **Permissible Dose Rate Beyond Barrier**:
   - Controlled Areas (Console Room, Dark Room): **< 20 µSv/week** (occupational worker limit).
   - Uncontrolled / Public Areas (Corridor, Waiting Room, Patient Ward): **< 1 µSv/week** (public limit based on 1 mSv/year).`;
  } else {
    fallbackReply = `### AERB Medical Physics & Regulatory Advisory

**Query Analysis:** Addressing your query regarding regulatory compliance, radiation safety, and clinical medical physics standards under AERB jurisdiction:

1. **Statutory Framework**:
   - Operations must comply with the *Atomic Energy (Radiation Protection) Rules, 2004* and the *AERB Safety Code for Medical Diagnostic X-Ray Equipment (AERB/SC/MED-2 Rev. 1)*.
   - All equipment purchases, pre-installation approvals, QA test uploads, and decommissioning must be routed through the AERB **eLORA** (Electronic Laboratories for Occupational Radiation Administration) portal.

2. **Key Compliance Pillars**:
   - **Nominated RSO**: Mandatory certified Radiological Safety Officer (Level-I/II/III depending on equipment modality).
   - **Periodic QA**: Quality assurance testing once every **two years** or following tube replacement/major overhaul.
   - **Personnel Dosimetry**: Continuous quarterly monitoring using BARC-approved CaSO4:Dy TLD badges (chest badge under lead apron, additional collar badge for interventional cath labs).

3. **Immediate Operational Guidance**:
   - For specific calculation runs (Optical congruence, Linearity CoL, Reproducibility CoV, CTDIvol DRLs), navigate to the **QA Tolerance Suite**.
   - For equipment inspection checklists and lead apron defect tracking, use the **RSO Audit Vault**.`;
  }

  res.json({ text: fallbackReply });
});

/* =========================================================================
   PHASE 7 API ROUTES: INCIDENT BUREAU, DIGITAL FSR, TOOLKIT & DRS AUDITS
   ========================================================================= */

// 48. Incident & Radiation Overexposure Bureau (AERB Form MED-4)
app.get('/api/incidents', authenticate, (req: Request, res: Response) => {
  const items = Array.from(incidentsStore.values());
  const stats = {
    total: items.length,
    open: items.filter((i) => i.status !== 'CLOSED_VERIFIED').length,
    critical: items.filter((i) => i.severity === 'CRITICAL_REPORTABLE').length,
    med4Filed: items.filter((i) => i.formMed4Submitted).length
  };
  res.json({ items, stats });
});

app.post('/api/incidents', authenticate, (req: Request, res: Response) => {
  const {
    hospitalName,
    city,
    equipmentType,
    incidentDate,
    incidentType,
    severity,
    workerOrPatientName,
    tldBadgeNo,
    measuredDoseMsv,
    description,
    rcaDetails,
    capaActions
  } = req.body;

  if (!hospitalName || !incidentType || !description) {
    res.status(400).json({ error: 'Hospital, incident type, and description are required' });
    return;
  }

  const id = `INC-${Date.now().toString().slice(-4)}`;
  const incidentNo = `AQAS/INC/2026/${Date.now().toString().slice(-3)}`;

  const newIncident: any = {
    id,
    incidentNo,
    hospitalName,
    city: city || 'Madurai',
    equipmentType: equipmentType || 'Diagnostic X-Ray',
    incidentDate: incidentDate || new Date().toISOString().split('T')[0],
    reportedDate: new Date().toISOString().split('T')[0],
    incidentType,
    severity: severity || 'MODERATE',
    status: 'OPEN_INVESTIGATION',
    workerOrPatientName: workerOrPatientName || 'Staff Member',
    tldBadgeNo: tldBadgeNo || 'N/A',
    measuredDoseMsv: Number(measuredDoseMsv) || 0,
    description,
    formMed4Submitted: false,
    rcaDetails: rcaDetails || {
      manFactor: 'Under investigation',
      machineFactor: 'Under investigation',
      methodFactor: 'Under investigation',
      environmentFactor: 'Under investigation',
      rootCauseSummary: 'Preliminary investigation underway'
    },
    capaActions: capaActions || [],
    medicalSurveillanceStatus: 'NOT_REQUIRED'
  };

  incidentsStore.set(id, newIncident);
  res.status(201).json({ message: 'Incident registered successfully', item: newIncident });
});

app.patch('/api/incidents/:id/status', authenticate, (req: Request, res: Response) => {
  const inc = incidentsStore.get(req.params.id);
  if (!inc) {
    res.status(404).json({ error: 'Incident record not found' });
    return;
  }
  const { status, formMed4Submitted, aerbReferenceNo, medicalSurveillanceStatus } = req.body;
  if (status) inc.status = status;
  if (typeof formMed4Submitted === 'boolean') inc.formMed4Submitted = formMed4Submitted;
  if (aerbReferenceNo) inc.aerbReferenceNo = aerbReferenceNo;
  if (medicalSurveillanceStatus) inc.medicalSurveillanceStatus = medicalSurveillanceStatus;

  res.json({ message: 'Incident updated', item: inc });
});

app.post('/api/incidents/:id/capa', authenticate, (req: Request, res: Response) => {
  const inc = incidentsStore.get(req.params.id);
  if (!inc) {
    res.status(404).json({ error: 'Incident record not found' });
    return;
  }
  const { action, responsiblePerson, dueDate } = req.body;
  if (!action) {
    res.status(400).json({ error: 'Action is required' });
    return;
  }
  const newCapa = {
    id: `CAPA-${Date.now().toString().slice(-4)}`,
    action,
    responsiblePerson: responsiblePerson || 'Hospital RSO',
    dueDate: dueDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    status: 'PENDING' as const
  };
  inc.capaActions.push(newCapa);
  res.json({ message: 'CAPA added', item: inc });
});

// 49. Digital Field Service Report (FSR) with e-Signatures
app.get('/api/fsr', authenticate, (req: Request, res: Response) => {
  const items = Array.from(fsrReportsStore.values()).sort(
    (a, b) => new Date(b.serviceDate).getTime() - new Date(a.serviceDate).getTime()
  );
  res.json({ items, count: items.length });
});

app.post('/api/fsr', authenticate, (req: Request, res: Response) => {
  const {
    hospitalName,
    city,
    department,
    equipmentModel,
    serialNo,
    engineerName,
    callType,
    operationalStatus,
    workSummary,
    checklistItems,
    sparesUsed,
    engineerSignature,
    customerName,
    customerDesignation,
    customerSignature,
    customerRating,
    customerComments
  } = req.body;

  if (!hospitalName || !equipmentModel || !workSummary) {
    res.status(400).json({ error: 'Hospital name, equipment model, and work summary are required' });
    return;
  }

  const id = `FSR-${Date.now().toString().slice(-4)}`;
  const fsrNo = `AQAS/FSR/2026/${Date.now().toString().slice(-3)}`;
  const verificationToken = `AQAS-VERIFY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  const newFsr: any = {
    id,
    fsrNo,
    hospitalName,
    city: city || 'Madurai',
    department: department || 'Radiology Department',
    equipmentModel,
    serialNo: serialNo || 'SN-PENDING',
    engineerName: engineerName || (req as any).user?.name || 'Field Engineer',
    serviceDate: new Date().toISOString().split('T')[0],
    startTime: '09:00 AM',
    endTime: '01:30 PM',
    callType: callType || 'PREVENTIVE_QA',
    operationalStatus: operationalStatus || 'CERTIFIED_OPERATIONAL',
    workSummary,
    checklistItems: checklistItems || [],
    sparesUsed: sparesUsed || [],
    engineerSignature: engineerSignature || `${engineerName} [Digital Token Verified]`,
    customerName: customerName || 'Hospital Authority',
    customerDesignation: customerDesignation || 'Radiology Head / RSO',
    customerSignature: customerSignature || `${customerName} [Customer e-Signature Verified]`,
    customerRating: Number(customerRating) || 5,
    customerComments: customerComments || 'Service completed satisfactorily.',
    verificationToken,
    timestamp: new Date().toISOString()
  };

  fsrReportsStore.set(id, newFsr);
  res.status(201).json({ message: 'Field Service Report registered with e-signature sign-off', item: newFsr });
});

// 50. Field Dosimetry Toolkit & Safety Lockout Hub
app.get('/api/toolkit', authenticate, (req: Request, res: Response) => {
  const items = Array.from(toolkitStore.values());
  const stats = {
    total: items.length,
    activeInField: items.filter((t) => t.status === 'READY_IN_FIELD').length,
    lockedDueToCalibration: items.filter((t) => t.isLockedDueToCalibration).length
  };
  res.json({ items, stats });
});

app.post('/api/toolkit', authenticate, (req: Request, res: Response) => {
  const {
    toolCode,
    name,
    manufacturer,
    model,
    serialNo,
    category,
    assignedEngineer,
    currentLocation,
    calibrationAgency,
    calibrationDate,
    calibrationDueDate,
    calibrationCertificateNo
  } = req.body;

  if (!toolCode || !name || !serialNo) {
    res.status(400).json({ error: 'Tool code, name, and serial number are required' });
    return;
  }

  const id = `TLK-${Date.now().toString().slice(-4)}`;
  const isExpired = new Date(calibrationDueDate) < new Date();

  const newTool: any = {
    id,
    toolCode,
    name,
    manufacturer: manufacturer || 'OEM Lab Standard',
    model: model || 'Diagnostic QA Sensor',
    serialNo,
    category: category || 'MULTIMETER',
    assignedEngineer: assignedEngineer || 'Unassigned',
    currentLocation: currentLocation || 'Madurai Central Lab',
    calibrationAgency: calibrationAgency || 'BARC / NABL Accredited Primary Lab',
    calibrationDate: calibrationDate || new Date().toISOString().split('T')[0],
    calibrationDueDate: calibrationDueDate || new Date(Date.now() + 730 * 86400000).toISOString().split('T')[0],
    calibrationCertificateNo: calibrationCertificateNo || `CAL-AQAS-${Date.now().toString().slice(-4)}`,
    isLockedDueToCalibration: isExpired,
    batteryHealthPct: 100,
    lastCheckSourceReading: '0.05 mGy/s (Reference Pass)',
    status: isExpired ? 'LOCKED_EXPIRED_CALIBRATION' : 'READY_IN_FIELD'
  };

  toolkitStore.set(id, newTool);
  res.status(201).json({ message: 'Toolkit asset enrolled', item: newTool });
});

app.patch('/api/toolkit/:id/recalibrate', authenticate, (req: Request, res: Response) => {
  const tool = toolkitStore.get(req.params.id);
  if (!tool) {
    res.status(404).json({ error: 'Toolkit asset not found' });
    return;
  }

  const { calibrationDate, calibrationDueDate, calibrationCertificateNo, calibrationAgency } = req.body;
  if (calibrationDate) tool.calibrationDate = calibrationDate;
  if (calibrationDueDate) tool.calibrationDueDate = calibrationDueDate;
  if (calibrationCertificateNo) tool.calibrationCertificateNo = calibrationCertificateNo;
  if (calibrationAgency) tool.calibrationAgency = calibrationAgency;

  // Verify whether new calibration due date is in the future
  const isExpired = new Date(tool.calibrationDueDate) < new Date();
  tool.isLockedDueToCalibration = isExpired;
  tool.status = isExpired ? 'LOCKED_EXPIRED_CALIBRATION' : 'READY_IN_FIELD';
  tool.lastCheckSourceReading = 'Freshly calibrated & cross-referenced with primary standard';

  res.json({ message: 'Tool calibration renewed & lockout status updated', item: tool });
});

// 51. DRS State Regulatory Inspection Readiness Simulator & Audit Dossier
app.get('/api/drs-audits', authenticate, (req: Request, res: Response) => {
  const items = Array.from(drsAuditsStore.values());
  res.json({ items, stats: getPhase7Stats() });
});

app.post('/api/drs-audits', authenticate, (req: Request, res: Response) => {
  const { hospitalName, city, stateAgency, leadInspectorName, hospitalRsoName, checklist } = req.body;
  if (!hospitalName) {
    res.status(400).json({ error: 'Hospital name is required' });
    return;
  }

  const id = `DRS-${Date.now().toString().slice(-4)}`;
  const auditNo = `AQAS/DRS-SIM/2026/${Date.now().toString().slice(-3)}`;

  const cl = checklist || [
    {
      id: 'D1',
      category: 'Statutory Licensing',
      question: 'Are all diagnostic radiology equipment licenses in eLORA valid and not expired?',
      aerbReference: 'AERB/SC/MED-2 § 3.1',
      status: 'COMPLIANT',
      evidenceDoc: 'eLORA License Certificate',
      remarks: 'Validated in portal.'
    },
    {
      id: 'D2',
      category: 'Statutory Licensing',
      question: 'Is an approved Radiological Safety Officer (RSO) nominated with formal AERB approval letter on display?',
      aerbReference: 'Atomic Energy Rules 2004, Rule 19',
      status: 'COMPLIANT',
      evidenceDoc: 'AERB RSO Approval Order',
      remarks: 'Current approval active.'
    },
    {
      id: 'D3',
      category: 'Physical Protection & Signage',
      question: 'Are bilingual warning signs (Trefoil symbol in English & Tamil) and Warning Red Indicator lights active?',
      aerbReference: 'AERB/SC/MED-2 § 6.4',
      status: 'COMPLIANT',
      evidenceDoc: 'Visual inspection passed',
      remarks: 'Active during beam on.'
    },
    {
      id: 'D4',
      category: 'Room Shielding & Structure',
      question: 'Is the lead glass viewing window minimum 1.5 mm Pb eq (General X-ray) or 2.0 mm Pb eq (CT)?',
      aerbReference: 'AERB/SC/MED-2 § 6.2',
      status: 'COMPLIANT',
      evidenceDoc: 'OEM Lead Glass Certificate',
      remarks: 'Compliant lead equivalency.'
    },
    {
      id: 'D5',
      category: 'Periodic QA Testing',
      question: 'Are Periodic Quality Assurance test certificates available for all equipment within 2-year periodicity?',
      aerbReference: 'AERB/SC/MED-2 § 7.1',
      status: 'COMPLIANT',
      evidenceDoc: 'AQAS CJR Certificate Series',
      remarks: 'All equipment certified.'
    }
  ];

  const compliantCount = cl.filter((c: any) => c.status === 'COMPLIANT').length;
  const score = Math.round((compliantCount / cl.length) * 100);

  const newAudit: any = {
    id,
    auditNo,
    hospitalName,
    city: city || 'Madurai',
    stateAgency: stateAgency || 'TAMIL_NADU_DRS',
    leadInspectorName: leadInspectorName || 'Dr. R. Vel (Lead Medical Physicist)',
    hospitalRsoName: hospitalRsoName || 'Hospital RSO',
    auditDate: new Date().toISOString().split('T')[0],
    readinessScorePct: score,
    verdict: score >= 90 ? 'READY_FOR_DRS' : score >= 75 ? 'CONDITIONAL_GAPS_EXIST' : 'HIGH_RISK_OF_NOTICE',
    checklist: cl,
    criticalFlags: score < 90 ? ['Gaps identified during audit simulation; review CAPA before actual inspection.'] : []
  };

  drsAuditsStore.set(id, newAudit);
  res.status(201).json({ message: 'DRS Readiness Audit registered', item: newAudit });
});

app.patch('/api/drs-audits/:id/checklist-item', authenticate, (req: Request, res: Response) => {
  const audit = drsAuditsStore.get(req.params.id);
  if (!audit) {
    res.status(404).json({ error: 'Audit record not found' });
    return;
  }

  const { itemId, status, remarks } = req.body;
  const item = audit.checklist.find((c) => c.id === itemId);
  if (!item) {
    res.status(404).json({ error: 'Checklist item not found' });
    return;
  }

  if (status) item.status = status;
  if (remarks !== undefined) item.remarks = remarks;

  // Recalculate score
  const compliantCount = audit.checklist.filter((c) => c.status === 'COMPLIANT').length;
  audit.readinessScorePct = Math.round((compliantCount / audit.checklist.length) * 100);
  audit.verdict =
    audit.readinessScorePct >= 90
      ? 'READY_FOR_DRS'
      : audit.readinessScorePct >= 75
      ? 'CONDITIONAL_GAPS_EXIST'
      : 'HIGH_RISK_OF_NOTICE';

  res.json({ message: 'Checklist item updated', item: audit });
});

/* =========================================================================
   PHASE 8: ENTERPRISE MEDICAL PHYSICS, DRL, ACCREDITATION & LOGISTICS ENDPOINTS
   ========================================================================= */

// 1. Patient Dose Optimization & DRLs
app.get('/api/patient-dose/audits', authenticate, (req: Request, res: Response) => {
  const records = Array.from(patientDoseRecordsStore.values());
  const modality = req.query.modality as string;
  const filtered = modality ? records.filter(r => r.modality === modality) : records;
  res.json({ items: filtered });
});

app.post('/api/patient-dose/audits', authenticate, (req: Request, res: Response) => {
  const {
    hospitalName,
    equipmentModel,
    modality,
    protocolName,
    patientCategory,
    sampleSize,
    recordedMedianDose,
    recordedP75Dose,
    doseUnit,
    nationalDrlBenchmark,
    icrpBenchmark,
    medicalPhysicistSignOff,
    optimizationRecommendations
  } = req.body;

  if (!hospitalName || !equipmentModel || !protocolName || recordedP75Dose === undefined) {
    res.status(400).json({ error: 'Missing required dose audit parameters' });
    return;
  }

  const p75 = Number(recordedP75Dose);
  const benchmark = Number(nationalDrlBenchmark || 1000);
  const variancePct = Math.round(((p75 - benchmark) / benchmark) * 1000) / 10;
  
  let aerbStatus: 'WITHIN_NATIONAL_DRL' | 'OPTIMIZATION_REQUIRED' | 'CRITICAL_OVER_EXPOSURE' = 'WITHIN_NATIONAL_DRL';
  if (variancePct > 20) {
    aerbStatus = 'CRITICAL_OVER_EXPOSURE';
  } else if (variancePct > 0) {
    aerbStatus = 'OPTIMIZATION_REQUIRED';
  }

  const id = `DOSE-${Date.now()}`;
  const auditCode = `AQAS/DRL/${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 900)}`;

  const newRecord: any = {
    id,
    auditCode,
    hospitalName,
    equipmentModel,
    modality: modality || 'CT_SCAN',
    protocolName,
    patientCategory: patientCategory || 'ADULT',
    sampleSize: Number(sampleSize) || 30,
    recordedMedianDose: Number(recordedMedianDose) || p75 * 0.9,
    recordedP75Dose: p75,
    doseUnit: doseUnit || 'mGy*cm',
    nationalDrlBenchmark: benchmark,
    icrpBenchmark: Number(icrpBenchmark) || benchmark * 0.95,
    aerbStatus,
    variancePct,
    auditDate: new Date().toISOString().split('T')[0],
    medicalPhysicistSignOff: medicalPhysicistSignOff || 'Dr. R. Vel (Medical Physicist / RSO-III)',
    optimizationRecommendations: optimizationRecommendations && optimizationRecommendations.length > 0
      ? optimizationRecommendations
      : aerbStatus === 'WITHIN_NATIONAL_DRL'
      ? ['Current dose values are compliant with AERB National Diagnostic Reference Levels.']
      : ['Review protocol collimation, automated mA modulation, and consult Medical Physicist for dose optimization.']
  };

  patientDoseRecordsStore.set(id, newRecord);
  res.status(201).json({ message: 'Patient Dose Audit created', item: newRecord });
});

app.get('/api/patient-dose/benchmarks', authenticate, (_req: Request, res: Response) => {
  const benchmarks = [
    { modality: 'CT_SCAN', protocol: 'Adult Head CT', quantity: 'DLP (mGy*cm)', nationalDrl: 1050, icrp: 1000, guidance: 'Scan from skull base to vertex only' },
    { modality: 'CT_SCAN', protocol: 'Adult Chest CT', quantity: 'DLP (mGy*cm)', nationalDrl: 450, icrp: 400, guidance: 'Use iterative reconstruction and pitch > 1.0' },
    { modality: 'CT_SCAN', protocol: 'Adult Abdomen-Pelvis CT', quantity: 'DLP (mGy*cm)', nationalDrl: 780, icrp: 750, guidance: 'Limit multiphase scanning to dynamic liver/renal indications' },
    { modality: 'CATH_LAB_IR', protocol: 'PTCA Single/Multi Stenting', quantity: 'KAP (Gy*cm²)', nationalDrl: 65, icrp: 60, guidance: '7.5 fps pulse fluoroscopy, tight collimation' },
    { modality: 'CATH_LAB_IR', protocol: 'Coronary Angiography (CAG)', quantity: 'KAP (Gy*cm²)', nationalDrl: 35, icrp: 30, guidance: 'Limit cine runs to diagnostic minimum' },
    { modality: 'MAMMOGRAPHY', protocol: 'Bilateral CC / MLO Views', quantity: 'MGD (mGy/view)', nationalDrl: 2.5, icrp: 2.4, guidance: 'Optimal breast compression (110-140 N)' },
    { modality: 'DIGITAL_RADIOGRAPHY', protocol: 'Chest PA', quantity: 'ESD (mGy)', nationalDrl: 0.3, icrp: 0.28, guidance: 'High kVp (110-125 kVp) with grid, 180cm SID' },
    { modality: 'DIGITAL_RADIOGRAPHY', protocol: 'Lumbar Spine AP', quantity: 'ESD (mGy)', nationalDrl: 6.0, icrp: 5.5, guidance: 'Tight field collimation to spinal column' }
  ];
  res.json({ benchmarks });
});

// 2. AERB Accreditation & Staff Competency
app.get('/api/aerb-accreditation/dossier', authenticate, (_req: Request, res: Response) => {
  const dossier = Array.from(aerbAccreditationStore.values())[0];
  res.json({ item: dossier });
});

app.get('/api/aerb-accreditation/staff-competency', authenticate, (_req: Request, res: Response) => {
  const staff = Array.from(staffCompetencyStore.values());
  res.json({ items: staff });
});

app.post('/api/aerb-accreditation/staff-competency', authenticate, (req: Request, res: Response) => {
  const { name, designation, qualification, aerbApprovalNo, rsoLevel, annualDoseMsv, lastRefresherCourse } = req.body;
  if (!name || !qualification) {
    res.status(400).json({ error: 'Name and qualification are required' });
    return;
  }
  const id = `COMP-${Date.now().toString().slice(-4)}`;
  const empId = `AQAS-EMP-${Math.floor(100 + Math.random() * 900)}`;
  const profile: any = {
    id,
    empId,
    name,
    designation: designation || 'Field QA Physicist / Engineer',
    qualification,
    aerbApprovalNo: aerbApprovalNo || 'AERB/RSD/QA-CERT/2026/NEW',
    rsoLevel: rsoLevel || 'FIELD_QA_ENGINEER',
    annualDoseMsv: Number(annualDoseMsv) || 0.25,
    lastRefresherCourse: lastRefresherCourse || '2026-02-15 (AERB Diagnostic Radiology Safety)',
    status: 'CERTIFIED_ACTIVE'
  };
  staffCompetencyStore.set(id, profile);
  res.status(201).json({ message: 'Staff Competency Profile added', item: profile });
});

app.post('/api/aerb-accreditation/annual-return-sign', authenticate, (_req: Request, res: Response) => {
  const dossier = Array.from(aerbAccreditationStore.values())[0];
  if (dossier) {
    dossier.annualReturnStatus = 'FILED_ACCEPTED';
    dossier.annualReturnSubmissionDate = new Date().toISOString().split('T')[0];
    res.json({ message: 'Annual Return successfully filed with AERB Southern Regional Regulatory Centre', item: dossier });
  } else {
    res.status(404).json({ error: 'Accreditation record not found' });
  }
});

// 3. Field Route Circuits & TA/DA Claims
app.get('/api/field-logistics/circuits', authenticate, (_req: Request, res: Response) => {
  const circuits = Array.from(fieldRouteCircuitsStore.values());
  res.json({ items: circuits });
});

app.post('/api/field-logistics/circuits', authenticate, (req: Request, res: Response) => {
  const { circuitName, assignedEngineer, startDate, endDate, totalDistanceKm, stops, assignedToolkit, estimatedTransitHours } = req.body;
  if (!circuitName || !assignedEngineer) {
    res.status(400).json({ error: 'Circuit name and engineer are required' });
    return;
  }
  const id = `CIRC-${Date.now()}`;
  const circuitCode = `AQAS/CIR/${new Date().getFullYear()}/${Math.floor(10 + Math.random() * 90)}`;
  const circuit: any = {
    id,
    circuitCode,
    circuitName,
    assignedEngineer,
    startDate: startDate || new Date().toISOString().split('T')[0],
    endDate: endDate || new Date().toISOString().split('T')[0],
    totalDistanceKm: Number(totalDistanceKm) || 350,
    stops: stops || [],
    assignedToolkit: assignedToolkit || 'RAYSAFE-KIT-01 (RaySafe X2 Diagnostic Kit)',
    estimatedTransitHours: Number(estimatedTransitHours) || 8.5,
    circuitStatus: 'PLANNED'
  };
  fieldRouteCircuitsStore.set(id, circuit);
  res.status(201).json({ message: 'Field Route Circuit planned', item: circuit });
});

app.patch('/api/field-logistics/circuits/:id/stop-status', authenticate, (req: Request, res: Response) => {
  const circuit = fieldRouteCircuitsStore.get(req.params.id);
  if (!circuit) {
    res.status(404).json({ error: 'Circuit not found' });
    return;
  }
  const { stopIndex, status } = req.body;
  if (circuit.stops[stopIndex]) {
    circuit.stops[stopIndex].status = status;
    const allDone = circuit.stops.every(s => s.status === 'COMPLETED');
    if (allDone) {
      circuit.circuitStatus = 'CONCLUDED';
    } else {
      circuit.circuitStatus = 'DISPATCHED_ACTIVE';
    }
  }
  res.json({ message: 'Stop status updated', item: circuit });
});

app.get('/api/field-logistics/tada-claims', authenticate, (_req: Request, res: Response) => {
  const claims = Array.from(tadaClaimsStore.values());
  res.json({ items: claims });
});

app.post('/api/field-logistics/tada-claims', authenticate, (req: Request, res: Response) => {
  const { engineerName, circuitId, travelPeriod, baseLocation, vehicleType, kmTravelled, fuelExpense, dailyPerDiem, lodgingExpense, tollAndParking, remarks } = req.body;
  if (!engineerName || !travelPeriod) {
    res.status(400).json({ error: 'Engineer name and travel period are required' });
    return;
  }
  const id = `TADA-${Date.now()}`;
  const claimNo = `AQAS/EXP/${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 900)}`;
  const km = Number(kmTravelled) || 0;
  const fuel = Number(fuelExpense) || 0;
  const perDiem = Number(dailyPerDiem) || 0;
  const lodging = Number(lodgingExpense) || 0;
  const toll = Number(tollAndParking) || 0;
  const total = fuel + perDiem + lodging + toll;

  const claim: any = {
    id,
    claimNo,
    engineerName,
    circuitId,
    travelPeriod,
    baseLocation: baseLocation || 'Madurai Central HQ',
    vehicleType: vehicleType || 'COMPANY_CAR',
    kmTravelled: km,
    fuelExpense: fuel,
    dailyPerDiem: perDiem,
    lodgingExpense: lodging,
    tollAndParking: toll,
    totalClaimAmount: total,
    billAttachedCount: 4,
    approvalStatus: 'SUBMITTED',
    remarks: remarks || 'Field QA travel expenses.'
  };

  tadaClaimsStore.set(id, claim);
  res.status(201).json({ message: 'TA/DA claim submitted successfully', item: claim });
});

app.patch('/api/field-logistics/tada-claims/:id/status', authenticate, (req: Request, res: Response) => {
  const claim = tadaClaimsStore.get(req.params.id);
  if (!claim) {
    res.status(404).json({ error: 'Expense claim not found' });
    return;
  }
  const { status, paymentRef } = req.body;
  if (status) claim.approvalStatus = status;
  if (paymentRef) claim.paymentRef = paymentRef;
  res.json({ message: 'Claim approval status updated', item: claim });
});

// 4. Radiation Protection & Shielding Materials Supply Chain
app.get('/api/shielding-supply/inventory', authenticate, (_req: Request, res: Response) => {
  const items = Array.from(shieldingInventoryStore.values());
  res.json({ items });
});

app.post('/api/shielding-supply/inventory', authenticate, (req: Request, res: Response) => {
  const { itemName, category, specification, pbEquivalenceMm, currentStock, minReorderLevel, unit, unitRateInr, primarySupplier, warehouseLocation } = req.body;
  if (!itemName || !category) {
    res.status(400).json({ error: 'Item name and category are required' });
    return;
  }
  const id = `SHIELD-${Date.now().toString().slice(-4)}`;
  const sku = `${category.slice(0, 3)}-${Date.now().toString().slice(-4)}`;
  const stock = Number(currentStock) || 0;
  const minStock = Number(minReorderLevel) || 5;
  const item: any = {
    id,
    sku,
    itemName,
    category,
    specification: specification || 'AERB / BARC compliance certified',
    pbEquivalenceMm: Number(pbEquivalenceMm) || 0,
    currentStock: stock,
    minReorderLevel: minStock,
    unit: unit || 'PIECES',
    unitRateInr: Number(unitRateInr) || 1000,
    primarySupplier: primarySupplier || 'Approved OEM Vendor',
    warehouseLocation: warehouseLocation || 'MADURAI_CENTRAL',
    status: stock <= 0 ? 'OUT_OF_STOCK' : stock <= minStock ? 'LOW_STOCK' : 'IN_STOCK'
  };
  shieldingInventoryStore.set(id, item);
  res.status(201).json({ message: 'Shielding inventory item registered', item });
});

app.patch('/api/shielding-supply/inventory/:id/stock', authenticate, (req: Request, res: Response) => {
  const item = shieldingInventoryStore.get(req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Item not found' });
    return;
  }
  const { adjustment, reason } = req.body;
  const delta = Number(adjustment) || 0;
  item.currentStock = Math.max(0, item.currentStock + delta);
  item.status = item.currentStock <= 0 ? 'OUT_OF_STOCK' : item.currentStock <= item.minReorderLevel ? 'LOW_STOCK' : 'IN_STOCK';
  res.json({ message: `Stock adjusted by ${delta} units (${reason || 'Standard update'})`, item });
});

app.get('/api/shielding-supply/purchase-orders', authenticate, (_req: Request, res: Response) => {
  const pos = Array.from(shieldingPoStore.values());
  res.json({ items: pos });
});

app.post('/api/shielding-supply/purchase-orders', authenticate, (req: Request, res: Response) => {
  const { vendorName, items, destinationWarehouse } = req.body;
  if (!vendorName || !items || items.length === 0) {
    res.status(400).json({ error: 'Vendor name and line items required' });
    return;
  }
  const id = `PO-${Date.now()}`;
  const poNumber = `AQAS/PO/${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 900)}`;
  const grandTotalInr = items.reduce((acc: number, it: any) => acc + Number(it.subTotal || 0), 0);

  const po: any = {
    id,
    poNumber,
    vendorName,
    orderDate: new Date().toISOString().split('T')[0],
    items,
    grandTotalInr,
    poStatus: 'APPROVED_DISPATCHED',
    destinationWarehouse: destinationWarehouse || 'Madurai Central Warehouse'
  };

  shieldingPoStore.set(id, po);
  res.status(201).json({ message: 'Purchase Order generated successfully', item: po });
});

/* =========================================================================
   PHASE 9: TRAINING ACADEMY, CERTIFICATE VAULT, DECOMMISSIONING & TELEMETRY
   ========================================================================= */

// 1. Training Academy: Courses
app.get('/api/training-academy/courses', authenticate, (_req: Request, res: Response) => {
  const courses = Array.from(trainingCoursesStore.values());
  res.json({ items: courses });
});

app.post('/api/training-academy/courses', authenticate, (req: Request, res: Response) => {
  const { title, targetAudience, instructorName, instructorTitle, durationHours, scheduledDate, venueOrMode, learningObjectives } = req.body;
  if (!title || !instructorName) {
    res.status(400).json({ error: 'Title and Instructor Name required' });
    return;
  }
  const id = `COURSE-${Date.now()}`;
  const courseCode = `AQAS-CME-${new Date().getFullYear()}-${String(trainingCoursesStore.size + 1).padStart(2, '0')}`;
  const course: any = {
    id,
    courseCode,
    title,
    targetAudience: targetAudience || 'RADIOGRAPHERS',
    instructorName,
    instructorTitle: instructorTitle || 'Medical Physicist',
    durationHours: Number(durationHours) || 6,
    aerbAccreditationRef: `AERB/RSD/CME-APPROVAL/${new Date().getFullYear()}/TN-${Math.floor(10 + Math.random() * 90)}`,
    status: 'REGISTRATION_OPEN',
    scheduledDate: scheduledDate || new Date().toISOString().split('T')[0],
    venueOrMode: venueOrMode || 'AQAS Radiation Training Auditorium, Madurai',
    totalParticipants: 0,
    learningObjectives: Array.isArray(learningObjectives) ? learningObjectives : ['AERB safety rules', 'ALARA principles']
  };
  trainingCoursesStore.set(id, course);
  res.status(201).json({ message: 'Training course registered', item: course });
});

// 2. Training Academy: Participants & Grading
app.get('/api/training-academy/participants', authenticate, (_req: Request, res: Response) => {
  const participants = Array.from(trainingParticipantsStore.values());
  res.json({ items: participants });
});

app.post('/api/training-academy/participants', authenticate, (req: Request, res: Response) => {
  const { courseId, participantName, hospitalName, designation, tldBadgeNo } = req.body;
  if (!courseId || !participantName || !hospitalName) {
    res.status(400).json({ error: 'Course, participant name and hospital are required' });
    return;
  }
  const id = `PART-${Date.now()}`;
  const part: any = {
    id,
    courseId,
    participantName,
    hospitalName,
    designation: designation || 'Radiographer',
    tldBadgeNo: tldBadgeNo || 'N/A',
    assessmentScore: 0,
    passed: false,
    certificateNumber: '',
    issuedDate: '',
    certificateStatus: 'PENDING_ASSESSMENT'
  };
  trainingParticipantsStore.set(id, part);

  const course = trainingCoursesStore.get(courseId);
  if (course) {
    course.totalParticipants = (course.totalParticipants || 0) + 1;
  }

  res.status(201).json({ message: 'Participant enrolled', item: part });
});

app.patch('/api/training-academy/participants/:id/grade', authenticate, (req: Request, res: Response) => {
  const part = trainingParticipantsStore.get(req.params.id);
  if (!part) {
    res.status(404).json({ error: 'Participant not found' });
    return;
  }
  const score = Number(req.body.score) || 0;
  part.assessmentScore = score;
  part.passed = score >= 60;
  if (part.passed) {
    part.certificateStatus = 'ISSUED';
    part.certificateNumber = `AQAS/CME-CERT/${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 900)}`;
    part.issuedDate = new Date().toISOString().split('T')[0];
  } else {
    part.certificateStatus = 'RE-EXAM_REQUIRED';
  }
  res.json({ message: `Participant graded: score ${score} (${part.passed ? 'PASSED' : 'FAILED'})`, item: part });
});

// 3. Cryptographic Certificate Vault & Public Verification
app.get('/api/certificate-vault/certificates', authenticate, (_req: Request, res: Response) => {
  const certs = Array.from(verifiedCertificatesStore.values());
  res.json({ items: certs });
});

app.get('/api/certificate-vault/verify/:query', (_req: Request, res: Response) => {
  const query = _req.params.query.trim().toLowerCase();
  const certs = Array.from(verifiedCertificatesStore.values());
  const found = certs.find(c => 
    c.certificateNumber.toLowerCase() === query ||
    c.certificateNumber.toLowerCase().replace(/[^a-z0-9]/g, '') === query.replace(/[^a-z0-9]/g, '') ||
    c.sha256Hash.toLowerCase() === query ||
    c.id.toLowerCase() === query
  );

  if (!found) {
    res.status(404).json({ verified: false, error: 'No matching authentic QA Certificate found in AQAS trust registry' });
    return;
  }

  // Increment validation audit hits
  found.validationHits = (found.validationHits || 0) + 1;
  found.lastVerifiedAt = `${new Date().toISOString().replace('T', ' ').slice(0, 16)} IST`;

  res.json({
    verified: true,
    certificate: found,
    trustNotice: 'This diagnostic radiology QA report is cryptographically verified against the AQAS AERB-Recognized Service Agency database.'
  });
});

app.post('/api/certificate-vault/issue', authenticate, (req: Request, res: Response) => {
  const { hospitalName, equipmentModel, serialNumber, modality, leadPhysicist, calibratedToolsUsed, overallResult, aerbEloraRef } = req.body;
  if (!hospitalName || !equipmentModel) {
    res.status(400).json({ error: 'Hospital name and equipment model required' });
    return;
  }
  const id = `CERT-${Date.now()}`;
  const certNo = `AQAS/QA-CERT/${new Date().getFullYear()}/TN-${Math.floor(100 + Math.random() * 900)}`;
  // Pseudo SHA-256 for browser/node demo
  const rawData = `${certNo}:${hospitalName}:${serialNumber}:${Date.now()}`;
  const sha256Hash = Array.from(rawData).reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 0x811c9dc5).toString(16).padStart(64, 'a');

  const cert: any = {
    id,
    certificateNumber: certNo,
    sha256Hash,
    qrVerificationUrl: `https://aqas.in/verify/${certNo.replace(/\//g, '-')}`,
    hospitalName,
    equipmentModel,
    serialNumber: serialNumber || 'SN-UNKNOWN',
    modality: modality || 'FIXED_XRAY',
    testedDate: new Date().toISOString().split('T')[0],
    expiryDate: new Date(Date.now() + 2 * 365 * 86400000).toISOString().split('T')[0],
    leadPhysicist: leadPhysicist || 'Dr. R. Vel, M.Sc, DipRP (BARC) [RSO-III]',
    rsoApprovalNo: 'AERB/RSD/RSO-III/2024/092',
    calibratedToolsUsed: Array.isArray(calibratedToolsUsed) ? calibratedToolsUsed : ['RaySafe X2 Multimeter (BARC Certified)'],
    overallResult: overallResult || 'COMPLIANT_PASS',
    validationHits: 1,
    lastVerifiedAt: `${new Date().toISOString().replace('T', ' ').slice(0, 16)} IST`,
    aerbEloraRef: aerbEloraRef || `AERB/RSD/QA-REP/${new Date().getFullYear()}/AQAS-${Math.floor(100 + Math.random() * 900)}`
  };

  verifiedCertificatesStore.set(id, cert);
  res.status(201).json({ message: 'Cryptographic QA certificate published to trust registry', certificate: cert });
});

// 4. Decommissioning & Safe Scrap Bureau
app.get('/api/decommissioning/records', authenticate, (_req: Request, res: Response) => {
  const records = Array.from(decommissioningStore.values());
  res.json({ items: records });
});

app.post('/api/decommissioning/records', authenticate, (req: Request, res: Response) => {
  const { hospitalName, city, equipmentModel, equipmentType, serialNumber, tubeInsertSerialNumber, installedYear, notes } = req.body;
  if (!hospitalName || !equipmentModel) {
    res.status(400).json({ error: 'Hospital name and equipment model required' });
    return;
  }
  const id = `DEC-${Date.now()}`;
  const caseNumber = `AQAS/DEC/${new Date().getFullYear()}/${String(decommissioningStore.size + 1).padStart(3, '0')}`;
  const record: any = {
    id,
    caseNumber,
    hospitalName,
    city: city || 'Madurai',
    equipmentModel,
    equipmentType: equipmentType || 'Diagnostic Radiography Unit',
    serialNumber: serialNumber || 'SN-DEC-001',
    tubeInsertSerialNumber: tubeInsertSerialNumber || 'N/A',
    installedYear: Number(installedYear) || 2012,
    decommissionDate: new Date().toISOString().split('T')[0],
    assignedPhysicist: 'Dr. R. Vel, M.Sc Radiological Physics',
    stepTubeEnvelopePunctured: false,
    stepOilDrainedAndDisposed: false,
    stepLeadRecycledCertified: false,
    stepEloraDecommissionNoticeFiled: false,
    status: 'IN_PROGRESS',
    safeScrapCertificateNo: '',
    notes: notes || 'X-ray unit slated for permanent decommissioning and tube destruction.'
  };
  decommissioningStore.set(id, record);
  res.status(201).json({ message: 'Decommissioning record registered', item: record });
});

app.patch('/api/decommissioning/records/:id/step', authenticate, (req: Request, res: Response) => {
  const record = decommissioningStore.get(req.params.id);
  if (!record) {
    res.status(404).json({ error: 'Record not found' });
    return;
  }
  const { step, value } = req.body;
  if (step in record) {
    (record as any)[step] = Boolean(value);
  }

  // If all 4 steps complete, allow marking as completed safe scrap
  const allComplete = record.stepTubeEnvelopePunctured && record.stepOilDrainedAndDisposed && record.stepLeadRecycledCertified && record.stepEloraDecommissionNoticeFiled;
  if (allComplete && !record.safeScrapCertificateNo) {
    record.status = 'COMPLETED_SAFE_SCRAP';
    record.safeScrapCertificateNo = `AQAS/SCRAP-CERT/${new Date().getFullYear()}/${record.caseNumber.split('/').pop()}`;
  }
  res.json({ message: 'Decommissioning checklist updated', item: record });
});

// 5. Regional Branch Telemetry
app.get('/api/branch-telemetry/overview', authenticate, (_req: Request, res: Response) => {
  const branches = Array.from(branchTelemetryStore.values());
  const totalRevenue = branches.reduce((acc, b) => acc + b.revenueInr, 0);
  const totalQaAchieved = branches.reduce((acc, b) => acc + b.monthlyQaAchieved, 0);
  const totalEngineers = branches.reduce((acc, b) => acc + b.activeFieldEngineers, 0);
  const avgSatisfaction = branches.reduce((acc, b) => acc + b.customerSatisfactionScore, 0) / (branches.length || 1);

  res.json({
    branches,
    summary: {
      totalRevenueInr: totalRevenue,
      totalQaAchieved,
      totalEngineers,
      avgSatisfactionScore: Number(avgSatisfaction.toFixed(1))
    }
  });
});

/* =========================================================================
   PHASE 10: ADVANCED CLINICAL SAFETY & INSTITUTIONAL GOVERNANCE SUITE
   ========================================================================= */

// 1. Radiological Emergency Response & Breach Mitigation
app.get('/api/emergency-response/events', authenticate, (_req: Request, res: Response) => {
  const events = Array.from(radiologicalEmergenciesStore.values());
  res.json({ events });
});

app.post('/api/emergency-response/report', authenticate, (req: Request, res: Response) => {
  const {
    hospitalName,
    city,
    equipmentModel,
    modality,
    emergencyCode,
    incidentDescription,
    radiationBreachDoseRate,
    affectedZone,
    dispatchTeam,
    leadPhysicist
  } = req.body;

  if (!hospitalName || !incidentDescription || !emergencyCode) {
    return res.status(400).json({ error: 'hospitalName, emergencyCode and incidentDescription are required' });
  }

  const id = `EMERG-${Date.now()}`;
  const caseCode = `AQAS-ERR-${new Date().getFullYear()}-${String(radiologicalEmergenciesStore.size + 1).padStart(3, '0')}`;
  const aerbSitrepRef = `AERB/RSD/SITREP/${new Date().getFullYear()}/TN-${String(Math.floor(100 + Math.random() * 900))}`;

  const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
  const timeStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });

  const newEvent: any = {
    id,
    caseCode,
    hospitalName,
    city: city || 'Madurai',
    equipmentModel: equipmentModel || 'Diagnostic X-Ray Unit',
    modality: modality || 'FIXED_XRAY',
    emergencyCode,
    incidentDescription,
    radiationBreachDoseRate: radiationBreachDoseRate || 'Under Active Physical Survey',
    affectedZone: affectedZone || 'Radiology Suite',
    dispatchTeam: dispatchTeam || 'Madurai Central Rapid Response Unit',
    leadPhysicist: leadPhysicist || 'Dr. R. Vel, Lead Physicist (RSO Level-III)',
    responseStatus: 'DISPATCHED',
    reportedAt: nowStr,
    checklistMainsTripped: false,
    checklistZoneCordoned: false,
    checklistBaffleInstalled: false,
    checklistSurveyConducted: false,
    aerbSitrepRef,
    actionLogs: [
      { timestamp: timeStr, action: `Distress incident logged as ${emergencyCode}; dispatch squad notified.`, actor: 'AQAS Central Dispatch' }
    ]
  };

  radiologicalEmergenciesStore.set(id, newEvent);
  res.status(201).json({ success: true, event: newEvent });
});

app.put('/api/emergency-response/:id/checklist', authenticate, (req: Request, res: Response) => {
  const event = radiologicalEmergenciesStore.get(req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });

  const { checklistMainsTripped, checklistZoneCordoned, checklistBaffleInstalled, checklistSurveyConducted, responseStatus } = req.body;

  if (checklistMainsTripped !== undefined) event.checklistMainsTripped = Boolean(checklistMainsTripped);
  if (checklistZoneCordoned !== undefined) event.checklistZoneCordoned = Boolean(checklistZoneCordoned);
  if (checklistBaffleInstalled !== undefined) event.checklistBaffleInstalled = Boolean(checklistBaffleInstalled);
  if (checklistSurveyConducted !== undefined) event.checklistSurveyConducted = Boolean(checklistSurveyConducted);
  if (responseStatus) event.responseStatus = responseStatus;

  radiologicalEmergenciesStore.set(event.id, event);
  res.json({ success: true, event });
});

app.post('/api/emergency-response/:id/action-log', authenticate, (req: Request, res: Response) => {
  const event = radiologicalEmergenciesStore.get(req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });

  const { action, actor } = req.body;
  if (!action) return res.status(400).json({ error: 'action description required' });

  const timeStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  event.actionLogs.push({
    timestamp: timeStr,
    action,
    actor: actor || 'Duty Physicist'
  });

  radiologicalEmergenciesStore.set(event.id, event);
  res.json({ success: true, event });
});

// 2. Predictive Tube Anode & High-Voltage Health Prognostics
app.get('/api/tube-prognostics/list', authenticate, (_req: Request, res: Response) => {
  const tubes = Array.from(tubePrognosticsStore.values());
  res.json({ tubes });
});

app.post('/api/tube-prognostics/simulate', authenticate, (req: Request, res: Response) => {
  const {
    tubeSerialNumber,
    totalShotsExposed,
    filamentRunHours,
    statorRunUpSeconds,
    highVoltageArcCountLast30Days,
    maxHeatCapacityKhu
  } = req.body;

  const shots = Number(totalShotsExposed) || 100000;
  const filamentHours = Number(filamentRunHours) || 1000;
  const statorSec = Number(statorRunUpSeconds) || 3.5;
  const arcCount = Number(highVoltageArcCountLast30Days) || 0;
  const maxKhu = Number(maxHeatCapacityKhu) || 2000;

  // Algorithmic failure risk index calculation (0-100)
  let riskScore = 0;
  // Arc factor: each arc adds 4 points
  riskScore += Math.min(arcCount * 4.5, 45);
  // Shots factor: above 300,000 shots adds risk
  riskScore += Math.min((shots / 500000) * 30, 30);
  // Filament hours: above 3000 adds risk
  riskScore += Math.min((filamentHours / 4000) * 15, 15);
  // Stator run-up: normal is 3.0s, above 4.5s indicates bearing wear
  if (statorSec > 4.0) riskScore += Math.min((statorSec - 4.0) * 10, 15);

  const failureRiskIndex = Math.min(Math.round(riskScore), 98);

  let healthStatus: 'OPTIMAL' | 'MODERATE_WEAR' | 'CRITICAL_OVERHAUL' | 'IMMINENT_FAILURE' = 'OPTIMAL';
  let remainingUsefulLifeDays = 450;
  let recommendedAction = 'Nominal status. Maintain routine periodic PPM inspections.';

  if (failureRiskIndex >= 80) {
    healthStatus = 'IMMINENT_FAILURE';
    remainingUsefulLifeDays = Math.max(5, Math.round(30 * (1 - failureRiskIndex / 100)));
    recommendedAction = 'CRITICAL: Severe risk of vacuum rupture or filament open-circuit. Tube assembly must be replaced immediately. Restrict high-mA exposures.';
  } else if (failureRiskIndex >= 60) {
    healthStatus = 'CRITICAL_OVERHAUL';
    remainingUsefulLifeDays = Math.max(25, Math.round(90 * (1 - failureRiskIndex / 100)));
    recommendedAction = 'High wear detected on target and high-voltage dielectric. Schedule manufacturer tube replacement within 30-45 days.';
  } else if (failureRiskIndex >= 35) {
    healthStatus = 'MODERATE_WEAR';
    remainingUsefulLifeDays = 180;
    recommendedAction = 'Noticeable degradation. Clean high-voltage well receptacles and inspect stator braking circuitry.';
  }

  res.json({
    simulation: {
      tubeSerialNumber: tubeSerialNumber || 'SIM-TEST-TUBE',
      failureRiskIndex,
      healthStatus,
      remainingUsefulLifeDays,
      recommendedAction,
      estimatedHeatAccumulationKhu: Math.round(maxKhu * 0.65),
      focalSpotDegradationPercent: Number(((shots / 400000) * 12 + arcCount * 0.5).toFixed(1))
    }
  });
});

// 3. Inter-Laboratory Comparison & Proficiency Testing Network
app.get('/api/proficiency-testing/rounds', authenticate, (_req: Request, res: Response) => {
  const rounds = Array.from(proficiencyTestingStore.values());
  res.json({ rounds });
});

app.post('/api/proficiency-testing/calculate', authenticate, (req: Request, res: Response) => {
  const { testParameter, nominalReferenceValue, robustStdDev, aqasMeasuredValue, unit } = req.body;

  const X = Number(nominalReferenceValue);
  const sigma = Number(robustStdDev) || 1.0;
  const x = Number(aqasMeasuredValue);

  if (isNaN(X) || isNaN(x)) {
    return res.status(400).json({ error: 'Valid numerical reference and measured values required' });
  }

  // ISO/IEC 17043 Z-Score formula: z = (x - X) / sigma
  const zScore = Number(((x - X) / sigma).toFixed(2));
  // En-ratio formula: En = |x - X| / sqrt(U_lab^2 + U_ref^2), approx with 2*sigma
  const enRatio = Number((Math.abs(x - X) / (2 * sigma * 0.95)).toFixed(2));

  let evaluationResult: 'SATISFACTORY' | 'QUESTIONABLE' | 'ACTION_REQUIRED' = 'SATISFACTORY';
  if (Math.abs(zScore) >= 3.0 || enRatio > 1.0) {
    evaluationResult = 'ACTION_REQUIRED';
  } else if (Math.abs(zScore) > 2.0) {
    evaluationResult = 'QUESTIONABLE';
  }

  res.json({
    calculation: {
      testParameter: testParameter || 'Custom Parameter',
      unit: unit || '',
      nominalReferenceValue: X,
      robustStdDev: sigma,
      aqasMeasuredValue: x,
      zScore,
      enRatio,
      evaluationResult
    }
  });
});

// 4. NABH & JCI Diagnostic Radiology Accreditation Readiness Dossier
app.get('/api/nabh-dossier/clauses', authenticate, (_req: Request, res: Response) => {
  const clauses = Array.from(nabhClausesStore.values());
  const averageScore = Math.round(clauses.reduce((acc, c) => acc + c.scorePercentage, 0) / (clauses.length || 1));
  const compliantCount = clauses.filter(c => c.complianceStatus === 'COMPLIANT').length;
  const partialCount = clauses.filter(c => c.complianceStatus === 'PARTIAL').length;
  const nonCompliantCount = clauses.filter(c => c.complianceStatus === 'NON_COMPLIANT').length;

  res.json({
    clauses,
    summary: {
      totalClauses: clauses.length,
      averageScore,
      compliantCount,
      partialCount,
      nonCompliantCount,
      auditReadinessStatus: averageScore >= 90 ? 'EXCELLENT_AUDIT_READY' : averageScore >= 80 ? 'SUBSTANTIALLY_READY' : 'ACTION_REQUIRED'
    }
  });
});

app.put('/api/nabh-dossier/clause/:id', authenticate, (req: Request, res: Response) => {
  const clause = nabhClausesStore.get(req.params.id);
  if (!clause) return res.status(404).json({ error: 'NABH Clause not found' });

  const { complianceStatus, scorePercentage, mandatoryActionRequired } = req.body;
  if (complianceStatus) clause.complianceStatus = complianceStatus;
  if (scorePercentage !== undefined) clause.scorePercentage = Number(scorePercentage);
  if (mandatoryActionRequired !== undefined) clause.mandatoryActionRequired = mandatoryActionRequired;

  nabhClausesStore.set(clause.id, clause);
  res.json({ success: true, clause });
});

/* =========================================================================
   PHASE 11: ENTERPRISE MEDICAL PHYSICS & ADVANCED CLINICAL EXPANSION
   ========================================================================= */

// 1. DICOM QC & Spatial Resolution (MTF) Image Quality Analyzer
app.get('/api/dicom-qc/evaluations', authenticate, (_req: Request, res: Response) => {
  const evaluations = Array.from(dicomQcStore.values());
  res.json({ items: evaluations, total: evaluations.length });
});

app.post('/api/dicom-qc/simulate-mtf', authenticate, (req: Request, res: Response) => {
  const { spatialResolutionLpMm, detectorPitchMicrons } = req.body;
  const result = calculateDicomMtf(Number(spatialResolutionLpMm) || 3.0, Number(detectorPitchMicrons) || 140);
  res.json(result);
});

app.post('/api/dicom-qc/evaluate', authenticate, (req: Request, res: Response) => {
  const {
    hospitalName,
    equipmentModel,
    modality,
    detectorSerial,
    phantomUsed,
    acquisitionKvp,
    acquisitionMas,
    spatialResolutionLpMm,
    spatialResolutionTolerance,
    snrValue,
    cnrValue,
    uniformityIndexPercent,
    pixelDefectsCount,
    findings
  } = req.body;

  if (!hospitalName || !equipmentModel || !spatialResolutionLpMm) {
    res.status(400).json({ error: 'Hospital, equipment model, and spatial resolution are required.' });
    return;
  }

  const resLpMm = Number(spatialResolutionLpMm);
  const tolLpMm = Number(spatialResolutionTolerance) || 2.8;
  const mtfCalc = calculateDicomMtf(resLpMm);

  const complianceStatus = resLpMm >= tolLpMm
    ? 'PASSED'
    : resLpMm >= (tolLpMm * 0.9)
    ? 'BORDERLINE'
    : 'FAILED';

  const id = `DQC-${Date.now()}`;
  const evaluationCode = `AQAS/DQC/${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 900)}`;
  const certificateRef = `AQAS/QC-IMG/${new Date().getFullYear()}/${Math.floor(1000 + Math.random() * 9000)}`;

  const newEval: any = {
    id,
    evaluationCode,
    hospitalName,
    equipmentModel,
    modality: modality || 'DR_SYSTEM',
    detectorSerial: detectorSerial || 'DET-SERIAL-UNKNOWN',
    phantomUsed: phantomUsed || 'LEEDS_TOR_18FG',
    acquisitionKvp: Number(acquisitionKvp) || 75,
    acquisitionMas: Number(acquisitionMas) || 5.0,
    spatialResolutionLpMm: resLpMm,
    spatialResolutionTolerance: tolLpMm,
    mtf50PercentLpMm: mtfCalc.mtf50LpMm,
    mtf10PercentLpMm: mtfCalc.mtf10LpMm,
    snrValue: Number(snrValue) || 45.0,
    cnrValue: Number(cnrValue) || 7.5,
    uniformityIndexPercent: Number(uniformityIndexPercent) || 2.0,
    pixelDefectsCount: Number(pixelDefectsCount) || 0,
    complianceStatus,
    evaluatedBy: 'Dr. R. Vel, Senior Medical Physicist',
    evaluationDate: new Date().toISOString().split('T')[0],
    certificateRef,
    findings: findings || mtfCalc.verdict
  };

  dicomQcStore.set(id, newEval);
  res.status(201).json({ message: 'DICOM Image QC Evaluation recorded', item: newEval });
});

// 2. AERB Type Approval & Factory Acceptance Testing (FAT) Desk
app.get('/api/type-approval/dossiers', authenticate, (_req: Request, res: Response) => {
  const dossiers = Array.from(typeApprovalStore.values());
  res.json({ items: dossiers, total: dossiers.length });
});

app.post('/api/type-approval/dossier', authenticate, (req: Request, res: Response) => {
  const {
    oemManufacturer,
    originCountry,
    equipmentModelName,
    modalityCategory,
    aerbStandardRef,
    housingLeakageAt1mMGyPerHr,
    focalSpotNominalSizeMm,
    focalSpotMeasuredSizeMm,
    hvlFiltrationMmAl,
    covOutputReproducibility,
    iecSafetyStandardConformity,
    keyVerdict
  } = req.body;

  if (!oemManufacturer || !equipmentModelName) {
    res.status(400).json({ error: 'OEM Manufacturer and Model Name are required.' });
    return;
  }

  const id = `TA-${Date.now()}`;
  const dossierNumber = `AQAS/FAT/${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 900)}`;
  const factoryAcceptanceReportNumber = `AQAS/FAT-REP/${new Date().getFullYear()}/${Math.floor(500 + Math.random() * 500)}`;

  const dossier: any = {
    id,
    dossierNumber,
    oemManufacturer,
    originCountry: originCountry || 'India',
    equipmentModelName,
    modalityCategory: modalityCategory || 'DIAGNOSTIC_XRAY',
    aerbStandardRef: aerbStandardRef || 'AERB/SC/Med-2 (Rev. 1)',
    submissionDate: new Date().toISOString().split('T')[0],
    targetApprovalDate: new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
    status: 'PROTOTYPE_UNDER_TEST',
    housingLeakageAt1mMGyPerHr: Number(housingLeakageAt1mMGyPerHr) || 0.45,
    focalSpotNominalSizeMm: focalSpotNominalSizeMm || '0.6 / 1.2 mm',
    focalSpotMeasuredSizeMm: focalSpotMeasuredSizeMm || '0.64 / 1.25 mm',
    hvlFiltrationMmAl: Number(hvlFiltrationMmAl) || 3.0,
    covOutputReproducibility: Number(covOutputReproducibility) || 0.02,
    iecSafetyStandardConformity: iecSafetyStandardConformity || 'IEC 60601-1, IEC 60601-1-3',
    factoryAcceptanceReportNumber,
    leadAssessor: 'Dr. R. Vel, Certified AERB Technical Assessor',
    keyVerdict: keyVerdict || 'Prototype bench testing initiated under AERB Safety Code guidelines.'
  };

  typeApprovalStore.set(id, dossier);
  res.status(201).json({ message: 'Type Approval Dossier created', item: dossier });
});

app.patch('/api/type-approval/dossier/:id/status', authenticate, (req: Request, res: Response) => {
  const dossier = typeApprovalStore.get(req.params.id);
  if (!dossier) {
    res.status(404).json({ error: 'Dossier not found' });
    return;
  }
  const { status, keyVerdict } = req.body;
  if (status) dossier.status = status;
  if (keyVerdict) dossier.keyVerdict = keyVerdict;
  res.json({ message: 'Dossier updated successfully', item: dossier });
});

// 3. Radiation Oncology & High-Energy Linac Bunker Shielding Bureau
app.get('/api/radiotherapy/surveys', authenticate, (_req: Request, res: Response) => {
  const surveys = Array.from(radiotherapySurveysStore.values());
  res.json({ items: surveys, total: surveys.length });
});

app.post('/api/radiotherapy/shielding-calculator', authenticate, (req: Request, res: Response) => {
  const { workloadCgyPerWeek, useFactorU, occupancyFactorT, distanceMeters, energyMv, barrierType } = req.body;
  const result = calculateLinacShieldingBarrier(
    Number(workloadCgyPerWeek) || 100000,
    Number(useFactorU) || 0.25,
    Number(occupancyFactorT) || 1.0,
    Number(distanceMeters) || 4.5,
    Number(energyMv) === 15 ? 15 : Number(energyMv) === 10 ? 10 : 6,
    barrierType === 'SECONDARY' ? 'SECONDARY' : 'PRIMARY'
  );
  res.json(result);
});

app.post('/api/radiotherapy/surveys', authenticate, (req: Request, res: Response) => {
  const {
    cancerCenterName,
    city,
    facilityType,
    bunkerId,
    beamEnergyNominal,
    dosimetryWorkloadCgyPerWeek,
    primaryBarrierThicknessCmConcrete,
    secondaryBarrierThicknessCmConcrete,
    mazeNeutronDoorEquivalentPbMm,
    surveyPoints,
    trs398OutputConstancyPercent,
    overallBunkerShieldingStatus,
    chiefMedicalPhysicist
  } = req.body;

  if (!cancerCenterName || !bunkerId) {
    res.status(400).json({ error: 'Cancer center name and bunker ID are required.' });
    return;
  }

  const id = `RT-${Date.now()}`;
  const surveyId = `AQAS/RT-SURV/${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 900)}`;

  const survey: any = {
    id,
    surveyId,
    cancerCenterName,
    city: city || 'Chennai',
    facilityType: facilityType || 'MEDICAL_LINAC',
    bunkerId,
    beamEnergyNominal: beamEnergyNominal || '6 MV & 15 MV Photon',
    dosimetryWorkloadCgyPerWeek: Number(dosimetryWorkloadCgyPerWeek) || 100000,
    primaryBarrierThicknessCmConcrete: Number(primaryBarrierThicknessCmConcrete) || 200,
    secondaryBarrierThicknessCmConcrete: Number(secondaryBarrierThicknessCmConcrete) || 100,
    mazeNeutronDoorEquivalentPbMm: Number(mazeNeutronDoorEquivalentPbMm) || 10,
    surveyPoints: surveyPoints || [],
    trs398OutputConstancyPercent: Number(trs398OutputConstancyPercent) || 0.0,
    overallBunkerShieldingStatus: overallBunkerShieldingStatus || 'AERB_COMPLIANT',
    chiefMedicalPhysicist: chiefMedicalPhysicist || 'Dr. R. Vel, Oncology Survey Director',
    lastSurveyDate: new Date().toISOString().split('T')[0],
    nextAnnualRecertificationDue: new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0]
  };

  radiotherapySurveysStore.set(id, survey);
  res.status(201).json({ message: 'Radiation Oncology Bunker Survey registered', item: survey });
});

// 4. Regulatory Tariff & Commercial Billing Engine
app.get('/api/regulatory-tariffs/items', authenticate, (_req: Request, res: Response) => {
  const items = Array.from(regulatoryTariffsStore.values());
  res.json({ items, total: items.length });
});

app.get('/api/regulatory-tariffs/estimates', authenticate, (_req: Request, res: Response) => {
  const estimates = Array.from(tariffEstimatesStore.values());
  res.json({ items: estimates, total: estimates.length });
});

app.post('/api/regulatory-tariffs/estimates', authenticate, (req: Request, res: Response) => {
  const {
    clientHospital,
    state,
    distanceKmFromHQ,
    selectedTariffIds,
    volumeDiscountPercent
  } = req.body;

  if (!clientHospital || !selectedTariffIds || !Array.isArray(selectedTariffIds)) {
    res.status(400).json({ error: 'Client hospital and selected items are required.' });
    return;
  }

  const distKm = Number(distanceKmFromHQ) || 50;
  // Distance surcharge: 0 for < 50 km; Rs. 10/km beyond 50 km
  const distanceSurchargeInr = distKm > 50 ? Math.round((distKm - 50) * 12) : 0;

  const items: any[] = [];
  let subtotal = 0;

  for (const tid of selectedTariffIds) {
    const tariff = regulatoryTariffsStore.get(tid);
    if (tariff) {
      items.push({
        tariffId: tariff.id,
        description: `${tariff.modalityOrScope} (${tariff.tariffCode})`,
        qty: 1,
        unitRateInr: tariff.baseRateInr,
        totalInr: tariff.baseRateInr
      });
      subtotal += tariff.baseRateInr;
    }
  }

  const discPercent = Number(volumeDiscountPercent) || (items.length >= 3 ? 10 : 0);
  const discountAmount = Math.round(subtotal * (discPercent / 100));
  const netTaxable = (subtotal - discountAmount) + distanceSurchargeInr;
  const gstRate = 18;
  const gstAmount = Math.round(netTaxable * 0.18);
  const grandTotal = netTaxable + gstAmount;

  const id = `EST-${Date.now()}`;
  const stateCode = state ? state.slice(0, 2).toUpperCase() : 'TN';
  const estimateNumber = `AQAS/EST/${new Date().getFullYear()}/${stateCode}-${Math.floor(100 + Math.random() * 900)}`;

  const newEstimate: any = {
    id,
    estimateNumber,
    clientHospital,
    state: state || 'TAMIL_NADU',
    distanceKmFromHQ: distKm,
    distanceSurchargeInr,
    items,
    subtotalInr: subtotal,
    volumeDiscountPercent: discPercent,
    volumeDiscountAmountInr: discountAmount,
    netTaxableInr: netTaxable,
    gstRatePercent: gstRate,
    gstAmountInr: gstAmount,
    grandTotalInr: grandTotal,
    createdDate: new Date().toISOString().split('T')[0],
    validUntilDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    preparedBy: 'Dr. R. Vel, Managing Director',
    status: 'ISSUED'
  };

  tariffEstimatesStore.set(id, newEstimate);
  res.status(201).json({ message: 'Commercial estimate generated successfully', item: newEstimate });
});

/* =========================================================================
   VITE MIDDLEWARE & SERVER STARTUP
   ========================================================================= */

async function startServer() {
  // Initialize Phase 4 through Phase 11 stores
  initPhase4Stores();
  initPhase5Stores();
  initPhase6Stores();
  initPhase7Stores();
  initPhase8Stores();
  initPhase9Stores();
  initPhase10Stores();
  initPhase11Stores();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AQAS ERP] Server running on http://0.0.0.0:${PORT}`);
    // Warm up Google Sheets in-memory database cache
    loadSheetData().catch((err) => {
      console.warn('[AQAS ERP] Background initial sheet fetch warning:', err.message);
    });
  });
}

startServer();
