import { useEffect, useState } from "react";

import { useNavigate } from "react-router";

import {
  CaseDiseaseResponse,
  ExtraInfoInpatient,
  ExtraInfoOutpatient,
  ExtraInfoPatient,
  PatientInfoResponse,
  InpatientsResponse,
} from "../../../entities/patient";
import CurrentMovementResponse from "../../../entities/patient/model/CurrentMovement";
import Department from "../../../shared/types/Department";
import { ContentOfTableContent, TableContent } from "../../../shared/types/TableContent";
import Table from "../../../shared/ui/Table";
import styles from "../../../shared/ui/Table.module.css";

type InpatientsTableProps = {
  department: Department;
  inpatients: InpatientsResponse[];
  isLoading: boolean;
};

function InpatientsTable({ department, inpatients, isLoading }: InpatientsTableProps) {
  const [tableContent, setTableContent] = useState<
    TableContent<PatientInfoResponse & CaseDiseaseResponse & CurrentMovementResponse>
  >({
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
        Отделение: "current_department",
        "Тип койки": "current_bed_type",
        Диагноз: "diagnosis",
        "Время поступления": "admission_date",
        Движение: "current_extended_status",
      },
      content: inpatients.reduce<
        ContentOfTableContent<PatientInfoResponse & CaseDiseaseResponse & CurrentMovementResponse>[]
      >((content, { patient, case_disease, current_movement }) => {
        const classList: string[] = [];
        if (current_movement.current_bed_type != "ОТДЕЛЕНИЕ") {
          classList.push(styles.reanimation);
        }
        if (case_disease.is_inpatient) {
          classList.push(styles.inpatient);
        }
        if (!case_disease.is_outcome) {
          classList.push(styles.processing);
        }
        if (current_movement.current_status == "MOVED_TO_DEPARTMENT") {
          classList.push(styles.toOtherDepartment);
        } else if (["ADMITTED", "MOVED_FROM_DEPARTMENT"].includes(current_movement.current_status)) {
          classList.push(styles.fromOtherDepartment);
        } else if (current_movement.current_status == "DISCHARGED") {
          classList.push(styles.discharged);
        } else if (current_movement.current_status == "DEATH") {
          classList.push(styles.death);
        }
        content.push({
          data: { ...patient, ...case_disease, ...current_movement },
          classList: classList,
          action: () => navigate(`/patients/${patient.patient_id}`, { relative: "path" }),
          actionTitle: "Все обращения",
          extraInfoCol1: <ExtraInfoPatient patient={patient} />,
          extraInfoCol2: <ExtraInfoOutpatient case_disease={case_disease} />,
          extraInfoCol3: <ExtraInfoInpatient case_disease={case_disease} />,
        });
        return content;
      }, []),
    });
  }, [department, navigate, inpatients]);

  return (
    <Table
      title="СТАЦИОНАР"
      helpMessage="Выбор пациента"
      noDataMessage="НЕТ ПАЦИЕНТОВ НА СТАЦИОНАРНОМ ЛЕЧЕНИИ"
      tableContent={tableContent}
      isLoading={isLoading}
    />
  );
}

export default InpatientsTable;
