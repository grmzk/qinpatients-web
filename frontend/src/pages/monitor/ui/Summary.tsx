import { SummaryResponse } from "../../../entities/patient";
import Department from "../../../shared/types/Department";
import Loader from "../../../shared/ui/Loader";

import styles from "./Summary.module.css";

type SummaryProps = {
  department: Department;
  summary: SummaryResponse[] | undefined;
  isLoading: boolean;
};

function Summary({ department, summary, isLoading }: SummaryProps) {
  function isDepartmentSummary() {
    return !["РЕАН ЗАЛ", "ВСЕ ОТДЕЛЕНИЯ"].includes(department);
  }

  let inpatientsAll = 0;
  let inpatientsOwn = 0;
  let inpatientsOther = 0;
  let inpatientsFromOther = 0;
  let reanimationHoles = 0;
  let reanimationHoleDeaths = 0;
  let noDataTransmitted = 0;
  let missedMoves = 0;

  summary?.forEach(({ case_disease }) => {
    if (case_disease.is_reanimation) reanimationHoles += 1;
    if (case_disease.is_inpatient) inpatientsAll += 1;
    if (case_disease.result === "УМЕР В РЕАН ЗАЛЕ") reanimationHoleDeaths += 1;
    if (case_disease.result === "ДАННЫЕ ОБ ИСХОДЕ НЕ ПЕРЕДАНЫ В РЕГИСТРАТУРУ") noDataTransmitted += 1;
    if (case_disease.result === "РЕГИСТРАТУРОЙ НЕ ЗАПОЛНЕНО ДВИЖЕНИЕ") missedMoves += 1;
    if (
      case_disease.is_inpatient &&
      case_disease.department === department &&
      case_disease.inpatient_department === department
    )
      inpatientsOwn += 1;
    if (
      case_disease.is_inpatient &&
      case_disease.department !== department &&
      case_disease.inpatient_department === department
    )
      inpatientsFromOther += 1;
    if (
      case_disease.is_inpatient &&
      case_disease.department === department &&
      case_disease.inpatient_department !== department
    )
      inpatientsOther += 1;
  });

  return (
    <div className={styles.card}>
      {!isLoading && summary ? (
        <>
          <div className={styles.title}>Сводка</div>
          {isDepartmentSummary() ? (
            <>
              <div className={styles.info}>
                <div className={styles.label}>Всего обращений</div>
                <div className={styles.value}>{summary.length - inpatientsFromOther}</div>
              </div>
              <div className={styles.info}>
                <div className={styles.label}>Госпитализации:</div>
              </div>
              <div className={styles.info}>
                <div className={styles.label}>- своих</div>
                <div className={styles.value}>{inpatientsOwn}</div>
              </div>
              <div className={styles.info}>
                <div className={styles.label}>- от других</div>
                <div className={styles.value}>{inpatientsFromOther}</div>
              </div>
              <div className={styles.info}>
                <div className={styles.label}>- к другим</div>
                <div className={styles.value}>{inpatientsOther}</div>
              </div>
            </>
          ) : (
            <>
              <div className={styles.info}>
                <div className={styles.label}>Всего обращений</div>
                <div className={styles.value}>{summary.length}</div>
              </div>
              <div className={styles.info}>
                <div className={styles.label}>Госпитализации</div>
                <div className={styles.value}>{inpatientsAll}</div>
              </div>
            </>
          )}
          <div className={styles.info}>
            <div className={styles.label}>Реан зал</div>
            <div className={styles.value}>{reanimationHoles}</div>
          </div>
          <div className={styles.info}>
            <div className={styles.label}>Умерло в реан зале</div>
            <div className={styles.value}>{reanimationHoleDeaths}</div>
          </div>
          <hr />
          <div className={styles.info}>
            <div className={styles.label}>Не передано в регистратуру</div>
            <div className={styles.value}>{noDataTransmitted}</div>
          </div>
          <div className={styles.info}>
            <div className={styles.label}>Не заполнено движение</div>
            <div className={styles.value}>{missedMoves}</div>
          </div>
        </>
      ) : (
        <div className={styles.loading}>
          <Loader />
        </div>
      )}
    </div>
  );
}

export default Summary;
