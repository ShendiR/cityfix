import type { Role } from "@/lib/session";

export const statusLabels: Record<string, string> = {
  submitted: "E dorëzuar",
  assigned: "E caktuar",
  accepted: "E pranuar",
  in_progress: "Në proces",
  resolved: "E zgjidhur",
  rejected: "E refuzuar",
};

export const roleLabels: Record<Role, string> = {
  citizen: "Qytetar",
  staff: "Staf përgjegjës",
  admin: "Administrator",
};
