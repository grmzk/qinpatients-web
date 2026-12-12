import { PayloadAction, createSlice } from "@reduxjs/toolkit";

import { getDiaryToday } from "../../../shared/lib/getDiaryIsoDate";
import { getInitialDepartment } from "../../../shared/lib/restoreDepartment";
import Department from "../../../shared/types/Department";
import { ISODate } from "../../../shared/types/ISODateStrings";

import { MonitorState } from "./MonitorContextValue";

const initialState: MonitorState = {
  department: getInitialDepartment("monitor"),
  diaryDate: getDiaryToday(),
};

const monitorSlice = createSlice({
  name: "monitor",
  initialState,
  reducers: {
    setDepartmentMonitor: (state: MonitorState, action: PayloadAction<Department>) => {
      state.department = action.payload;
    },
    setDiaryDateMonitor: (state: MonitorState, action: PayloadAction<ISODate>) => {
      state.diaryDate = action.payload;
    },
  },
});

export const { setDepartmentMonitor, setDiaryDateMonitor } = monitorSlice.actions;

export default monitorSlice.reducer;
