export const hasRoleAccess = (user, roles = []) => {
  if (!roles.length) return true;
  return Boolean(user?.role && roles.includes(user.role));
};
