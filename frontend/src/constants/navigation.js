import {
  HiOutlineChartBar,
  HiOutlineClipboardDocumentList,
  HiOutlineCurrencyDollar,
  HiOutlineHome,
  HiOutlineTruck,
  HiOutlineUserGroup,
  HiOutlineWrenchScrewdriver
} from "react-icons/hi2";
import { PiGasPump } from "react-icons/pi";
import { ROLES } from "./roles";

export const NAV_ITEMS = [
  {
    label: "Dashboard",
    to: "/dashboard",
    icon: HiOutlineHome,
    roles: Object.values(ROLES)
  },
  {
    label: "Vehicles",
    to: "/vehicles",
    icon: HiOutlineTruck,
    roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.DISPATCHER, ROLES.VIEWER, ROLES.DRIVER]
  },
  {
    label: "Drivers",
    to: "/drivers",
    icon: HiOutlineUserGroup,
    roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.DISPATCHER, ROLES.VIEWER, ROLES.DRIVER]
  },
  {
    label: "Trips",
    to: "/trips",
    icon: HiOutlineClipboardDocumentList,
    roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.DISPATCHER, ROLES.VIEWER, ROLES.DRIVER]
  },
  {
    label: "Maintenance",
    to: "/maintenance",
    icon: HiOutlineWrenchScrewdriver,
    roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.MAINTENANCE_MANAGER, ROLES.VIEWER, ROLES.DRIVER]
  },
  {
    label: "Fuel Logs",
    to: "/fuel",
    icon: PiGasPump,
    roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.DISPATCHER, ROLES.VIEWER, ROLES.DRIVER]
  },
  {
    label: "Expenses",
    to: "/expenses",
    icon: HiOutlineCurrencyDollar,
    roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.FLEET_MANAGER, ROLES.VIEWER, ROLES.DRIVER]
  },
  {
    label: "Reports",
    to: "/reports",
    icon: HiOutlineChartBar,
    roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.FLEET_MANAGER, ROLES.VIEWER, ROLES.DRIVER]
  }
];
