import { DEFAULT_DEPARTMENT } from "../config/config";
import Department, { isDepartment } from "../types/Department";

type DepartmentPage = "monitor" | "inpatients";
type DepartmentsSnapshot = Partial<Record<DepartmentPage, Department>>;

const SNAPSHOT_KEY = "departmentsSnapshot";
const RESTORE_FLAG_KEY = "restoreDepartments";

export function saveDepartmentsSnapshot(snapshot: DepartmentsSnapshot): void {
  try {
    sessionStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch {
    // sessionStorage unavailable: nothing to restore later
  }
}

export function markDepartmentsForRestore(): void {
  try {
    sessionStorage.setItem(RESTORE_FLAG_KEY, "1");
  } catch {
    // sessionStorage unavailable: departments will be reset
  }
}

function readRestoredSnapshot(): DepartmentsSnapshot {
  try {
    const shouldRestore = sessionStorage.getItem(RESTORE_FLAG_KEY);
    sessionStorage.removeItem(RESTORE_FLAG_KEY);
    if (!shouldRestore) return {};
    return JSON.parse(sessionStorage.getItem(SNAPSHOT_KEY) ?? "{}") as DepartmentsSnapshot;
  } catch {
    return {};
  }
}

// Read once at module load so every slice sees the same one-shot restore.
const restoredSnapshot = readRestoredSnapshot();

export function getInitialDepartment(page: DepartmentPage): Department {
  const department = restoredSnapshot[page];
  return isDepartment(department) ? department : DEFAULT_DEPARTMENT;
}
