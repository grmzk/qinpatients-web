import { useEffect, useState } from "react";

import { useNavigate } from "react-router";

import {
  CaseDiseaseResponse,
  ExtraInfoInpatient,
  ExtraInfoOutpatient,
  ExtraInfoPatient,
  PatientInfoResponse,
  SummaryResponse,
} from "../../../entities/patient";
import Department from "../../../shared/types/Department";
import { ContentOfTableContent, TableContent } from "../../../shared/types/TableContent";
import Table from "../../../shared/ui/Table";
import styles from "../../../shared/ui/Table.module.css";

type MonitorTableProps = {
  department: Department;
  summary: SummaryResponse[];
  isLoading: boolean;
};

function MonitorTable({ department, summary, isLoading }: MonitorTableProps) {
  const [tableContent, setTableContent] = useState<TableContent<PatientInfoResponse & CaseDiseaseResponse>>({
    head: {},
    content: [],
  });

  const navigate = useNavigate();

  useEffect(() => {
    setTableContent({
      head: {
        АСУ: "card_id",
        "Ф. И. О.": "full_name",
        Возраст: "age_at_date",
        Отделение: "department",
        Диагноз: "diagnosis",
        "Время поступления": "admission_date",
        "Время обследования / исход": "result",
      },
      content: summary.reduce<ContentOfTableContent<PatientInfoResponse & CaseDiseaseResponse>[]>(
        (content, { patient, case_disease }) => {
          const classList: string[] = [];
          if (case_disease.is_reanimation) {
            classList.push(styles.reanimation);
          } else if (case_disease.is_inpatient) {
            classList.push(styles.inpatient);
          }
          if (!case_disease.is_outcome) {
            classList.push(styles.processing);
          }
          if (!["РЕАН ЗАЛ", "ВСЕ ОТДЕЛЕНИЯ"].includes(department)) {
            if (case_disease.is_inpatient && case_disease.inpatient_department !== department) {
              classList.push(styles.toOtherDepartment);
            }
            if (case_disease.is_inpatient && case_disease.department !== department) {
              classList.push(styles.fromOtherDepartment);
            }
          }
          if (case_disease.is_reanimation_death) {
            classList.push(styles.death);
          }
          content.push({
            data: { ...patient, ...case_disease },
            classList: classList,
            action: () => navigate(`/patients/${patient.patient_id}`, { relative: "path" }),
            actionTitle: "Все обращения",
            extraInfoCol1: <ExtraInfoPatient patient={patient} />,
            extraInfoCol2: <ExtraInfoOutpatient case_disease={case_disease} />,
            extraInfoCol3: <ExtraInfoInpatient case_disease={case_disease} />,
          });
          return content;
        },
        []
      ),
    });
  }, [department, navigate, summary]);

  return (
    <Table
      title="МОНИТОР"
      helpMessage="Выбор пациента"
      noDataMessage="НЕТ ОБРАЩЕНИЙ"
      tableContent={tableContent}
      isLoading={isLoading}
    />
  );
}

export default MonitorTable;
