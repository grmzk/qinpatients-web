import { PayloadAction, createSlice } from "@reduxjs/toolkit";

import { DEFAULT_DEPARTMENT } from "../../../shared/config/config";
import { getDiaryToday } from "../../../shared/lib/getDiaryIsoDate";
import Department from "../../../shared/types/Department";
import { ISODate } from "../../../shared/types/ISODateStrings";

import { InpatientsState } from "./InpatientsContextValue";

const initialState: InpatientsState = {
  department: DEFAULT_DEPARTMENT,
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
