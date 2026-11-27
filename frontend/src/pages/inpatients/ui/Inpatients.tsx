import { useCallback, useEffect, useState } from "react";

import { useAppDispatch, useAppSelector } from "../../../app/store/hooks";
import { patientApi, InpatientsResponse } from "../../../entities/patient";
import { DATE_INPUT_DELAY, INPATIENTS_UPDATE_INTERVAL } from "../../../shared/config/config";
import Department from "../../../shared/types/Department";
import { ISODate } from "../../../shared/types/ISODateStrings";
import DateSelector from "../../../shared/ui/DateSelector";
import DepartmentSelector from "../../../shared/ui/DepartmentSelector";
import MainContentLayout from "../../../shared/ui/layouts/MainContentLayout";
import { setDepartmentInpatients, setDiaryDateInpatients } from "../model/inpatientsSlice";

import InpatientsTable from "./InpatientsTable";
import Summary from "./Summary";

function Inpatients() {
  const department = useAppSelector((state) => state.inpatients.department);
  const diaryDate = useAppSelector((state) => state.inpatients.diaryDate);

  const dispatch = useAppDispatch();
  const setDepartment = (department: Department) => dispatch(setDepartmentInpatients(department));
  const setDiaryDate = (diaryDate: ISODate) => dispatch(setDiaryDateInpatients(diaryDate));

  const [inpatients, setInpatients] = useState<InpatientsResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const getInpatients = useCallback(() => {
    patientApi
      .getInpatients(department, diaryDate)
      .then(setInpatients)
      .catch(console.warn)
      .finally(() => setIsLoading(false));
  }, [department, diaryDate]);

  useEffect(() => {
    const intervalId = setInterval(getInpatients, INPATIENTS_UPDATE_INTERVAL);
    setIsLoading(true);
    return () => clearInterval(intervalId);
  }, [diaryDate, department, getInpatients]);

  useEffect(() => {
    const timeoutId = setTimeout(getInpatients, DATE_INPUT_DELAY);
    return () => clearTimeout(timeoutId);
  }, [diaryDate, getInpatients]);

  return (
    <MainContentLayout>
      <>
        <DateSelector diaryDate={diaryDate} setDiaryDate={setDiaryDate} title="Пациенты на дату" />
        <DepartmentSelector
          selectedDepartment={department}
          setSelectedDepartment={setDepartment}
          excluded={["РЕАН ЗАЛ", "ВСЕ ОТДЕЛЕНИЯ"]}
        />
        <Summary department={department} inpatients={inpatients} isLoading={isLoading} />
      </>
      <InpatientsTable department={department} inpatients={inpatients} isLoading={isLoading} />
    </MainContentLayout>
  );
}

export default Inpatients;
