import Department from "../../../shared/types/Department";
import { ISODate } from "../../../shared/types/ISODateStrings";

export type InpatientsState = {
  department: Department;
  diaryDate: ISODate;
};

type InpatientsContextValue = {
  inpatientsState: InpatientsState;
  setInpatientsState: (newInpatientsState: InpatientsState) => void;
};

export default InpatientsContextValue;
