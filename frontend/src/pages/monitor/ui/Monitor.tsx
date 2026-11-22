import { useCallback, useEffect, useState } from "react";

import { useAppDispatch, useAppSelector } from "../../../app/store/hooks";
import { patientApi, SummaryResponse } from "../../../entities/patient";
import { DATE_INPUT_DELAY, SUMMARY_UPDATE_INTERVAL } from "../../../shared/config/config";
import Department from "../../../shared/types/Department";
import { ISODate } from "../../../shared/types/ISODateStrings";
import DateSelector from "../../../shared/ui/DateSelector";
import DepartmentSelector from "../../../shared/ui/DepartmentSelector";
import MainContentLayout from "../../../shared/ui/layouts/MainContentLayout";
import { setDepartmentMonitor, setDiaryDateMonitor } from "../model/monitorSlice";

import MonitorTable from "./MonitorTable";
import Summary from "./Summary";

function Monitor() {
  const department = useAppSelector((state) => state.monitor.department);
  const diaryDate = useAppSelector((state) => state.monitor.diaryDate);

  const dispatch = useAppDispatch();
  const setDepartment = (department: Department) => dispatch(setDepartmentMonitor(department));
  const setDiaryDate = (diaryDate: ISODate) => dispatch(setDiaryDateMonitor(diaryDate));

  const [summary, setSummary] = useState<SummaryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const getSummary = useCallback(() => {
    patientApi
      .getSummary(department, diaryDate)
      .then(setSummary)
      .catch(console.warn)
      .finally(() => setIsLoading(false));
  }, [department, diaryDate]);

  useEffect(() => {
    const intervalId = setInterval(getSummary, SUMMARY_UPDATE_INTERVAL);
    setIsLoading(true);
    return () => clearInterval(intervalId);
  }, [diaryDate, department, getSummary]);

  useEffect(() => {
    const timeoutId = setTimeout(getSummary, DATE_INPUT_DELAY);
    return () => clearTimeout(timeoutId);
  }, [diaryDate, getSummary]);

  return (
    <MainContentLayout>
      <>
        <DateSelector diaryDate={diaryDate} setDiaryDate={setDiaryDate} />
        <DepartmentSelector selectedDepartment={department} setSelectedDepartment={setDepartment} />
        <Summary department={department} summary={summary} isLoading={isLoading} />
      </>
      <MonitorTable department={department} summary={summary} isLoading={isLoading} />
    </MainContentLayout>
  );
}

export default Monitor;
