import { configureStore } from "@reduxjs/toolkit";

import { editorReducer } from "../../features/editor/model";
import { inpatientsReducer } from "../../pages/inpatients/model";
import { monitorReducer } from "../../pages/monitor/model";
import { saveDepartmentsSnapshot } from "../../shared/lib/restoreDepartment";

const store = configureStore({
  reducer: {
    monitor: monitorReducer,
    inpatients: inpatientsReducer,
    editor: editorReducer,
  },
});

store.subscribe(() => {
  const { monitor, inpatients } = store.getState();
  saveDepartmentsSnapshot({ monitor: monitor.department, inpatients: inpatients.department });
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
