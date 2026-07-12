export const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  DISPATCHER: "dispatcher",
  FLEET_MANAGER: "fleet_manager",
  MAINTENANCE_MANAGER: "maintenance_manager",
  ACCOUNTANT: "accountant",
  VIEWER: "viewer"
};

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: "Super Admin",
  [ROLES.ADMIN]: "Admin",
  [ROLES.DISPATCHER]: "Dispatcher",
  [ROLES.FLEET_MANAGER]: "Fleet Manager",
  [ROLES.MAINTENANCE_MANAGER]: "Maintenance Manager",
  [ROLES.ACCOUNTANT]: "Accountant",
  [ROLES.VIEWER]: "Viewer"
};

export const PUBLIC_REGISTRATION_ROLES = [
  ROLES.VIEWER,
  ROLES.DISPATCHER,
  ROLES.FLEET_MANAGER,
  ROLES.MAINTENANCE_MANAGER,
  ROLES.ACCOUNTANT
];
