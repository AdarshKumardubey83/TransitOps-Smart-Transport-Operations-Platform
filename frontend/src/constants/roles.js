export const ROLES = {
  FLEET_MANAGER: "fleet_manager",
  DRIVER: "driver",
  SAFETY_OFFICER: "safety_officer",
  FINANCIAL_ANALYST: "financial_analyst",
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin"
};

export const ROLE_LABELS = {
  [ROLES.FLEET_MANAGER]: "Fleet Manager",
  [ROLES.DRIVER]: "Driver",
  [ROLES.SAFETY_OFFICER]: "Safety Officer",
  [ROLES.FINANCIAL_ANALYST]: "Financial Analyst",
  [ROLES.SUPER_ADMIN]: "Super Admin",
  [ROLES.ADMIN]: "Admin"
};

export const PUBLIC_REGISTRATION_ROLES = [
  ROLES.FLEET_MANAGER,
  ROLES.DRIVER,
  ROLES.SAFETY_OFFICER,
  ROLES.FINANCIAL_ANALYST
];
