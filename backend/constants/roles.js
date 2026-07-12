const ROLES = {
  FLEET_MANAGER: "fleet_manager",
  DRIVER: "driver",
  SAFETY_OFFICER: "safety_officer",
  FINANCIAL_ANALYST: "financial_analyst",
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin"
};

const ROLE_VALUES = Object.values(ROLES);

const PUBLIC_REGISTRATION_ROLES = [
  ROLES.FLEET_MANAGER,
  ROLES.DRIVER,
  ROLES.SAFETY_OFFICER,
  ROLES.FINANCIAL_ANALYST
];

module.exports = {
  ROLES,
  ROLE_VALUES,
  PUBLIC_REGISTRATION_ROLES
};
