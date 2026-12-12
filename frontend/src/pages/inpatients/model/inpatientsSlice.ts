import { PayloadAction, createSlice } from "@reduxjs/toolkit";

import { getDiaryToday } from "../../../shared/lib/getDiaryIsoDate";
import { getInitialDepartment } from "../../../shared/lib/restoreDepartment";
import Department from "../../../shared/types/Department";
import { ISODate } from "../../../shared/types/ISODateStrings";

import { InpatientsState } from "./InpatientsContextValue";

const initialState: InpatientsState = {
  department: getInitialDepartment("inpatients"),
  diaryDate: getDiaryToday(),
};

const inpatientsSlice = createSlice({
  name: "inpatients",
  initialState,
  reducers: {
    setDepartmentInpatients: (state: InpatientsState, action: PayloadAction<Department>) => {
      state.department = action.payload;
    },
    setDiaryDateInpatients: (state: InpatientsState, action: PayloadAction<ISODate>) => {
      state.diaryDate = action.payload;
    },
  },
});

export const { setDepartmentInpatients, setDiaryDateInpatients } = inpatientsSlice.actions;

export default inpatientsSlice.reducer;
