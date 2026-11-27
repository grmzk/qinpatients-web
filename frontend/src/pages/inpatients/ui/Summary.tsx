import { InpatientsResponse } from "../../../entities/patient";
import Department from "../../../shared/types/Department";
import Loader from "../../../shared/ui/Loader";

import styles from "./Summary.module.css";

type SummaryProps = {
  department: Department;
  inpatients: InpatientsResponse[] | undefined;
  isLoading: boolean;
};

function Summary({ inpatients, isLoading }: SummaryProps) {
  const inpatientsAll = inpatients?.length || 0;
  let admitted = 0;
  let moved_from = 0;
  let discharged = 0;
  let moved_to = 0;
  let death = 0;

  inpatients?.forEach(({ current_movement }) => {
    if (current_movement.current_status == "ADMITTED") admitted += 1;
    if (current_movement.current_status == "MOVED_FROM_DEPARTMENT") moved_from += 1;
    if (current_movement.current_status == "DISCHARGED") discharged += 1;
    if (current_movement.current_status == "MOVED_TO_DEPARTMENT") moved_to += 1;
    if (current_movement.current_status == "DEATH") death += 1;
  });

  return (
    <div className={styles.card}>
      {!isLoading && inpatients ? (
        <>
          <div className={styles.title}>Сводка</div>
          <div className={styles.info}>
            <div className={styles.label}>Всего пациентов:</div>
            <div className={styles.value}>{inpatientsAll}</div>
          </div>
          <div className={styles.info}>
            <div className={styles.label}>Поступило:</div>
          </div>
          <div className={styles.info}>
            <div className={styles.label}>- новых</div>
            <div className={styles.value}>{admitted}</div>
          </div>
          <div className={styles.info}>
            <div className={styles.label}>- переведено</div>
            <div className={styles.value}>{moved_from}</div>
          </div>
          <div className={styles.info}>
            <div className={styles.label}>Выбыло:</div>
          </div>
          <div className={styles.info}>
            <div className={styles.label}>- выписано</div>
            <div className={styles.value}>{discharged}</div>
          </div>
          <div className={styles.info}>
            <div className={styles.label}>- переведено</div>
            <div className={styles.value}>{moved_to}</div>
          </div>
          <div className={styles.info}>
            <div className={styles.label}>- умерло</div>
            <div className={styles.value}>{death}</div>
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
