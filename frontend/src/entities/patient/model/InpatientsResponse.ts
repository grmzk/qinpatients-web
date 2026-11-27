import CaseDiseaseResponse from "./CaseDiseaseResponse";
import CurrentMovementResponse from "./CurrentMovement";
import PatientInfoResponse from "./PatientInfoResponse";

type InpatientsResponse = {
  patient: PatientInfoResponse;
  case_disease: CaseDiseaseResponse;
  current_movement: CurrentMovementResponse;
};

export default InpatientsResponse;
