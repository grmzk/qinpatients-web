export const MOVEMENT_STATUSES = [
  "NOT_MOVED",
  "ADMITTED",
  "DISCHARGED",
  "DEATH",
  "MOVED_FROM_BED_TYPE",
  "MOVED_TO_BED_TYPE",
  "MOVED_FROM_DEPARTMENT",
  "MOVED_TO_DEPARTMENT",
] as const;

type MovementStatus = (typeof MOVEMENT_STATUSES)[number];

type CurrentMovementResponse = {
  current_department: string;
  current_bed_type: string;
  current_status: MovementStatus;
  current_extended_status: string;
};

export default CurrentMovementResponse;
