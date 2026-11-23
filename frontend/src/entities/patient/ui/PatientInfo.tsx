import formatToLocaleDate from "../../../shared/lib/formatToLocaleDate";
import Loader from "../../../shared/ui/Loader";
import PatientInfoResponse from "../model/PatientInfoResponse";

import styles from "./PatientInfo.module.css";

type PatientInfoProps = {
  patientInfo: PatientInfoResponse | undefined;
};

function PatientInfo({ patientInfo }: PatientInfoProps) {
  return (
    <div className={styles.card}>
      {patientInfo ? (
        <>
          <div className={styles.title}>Ф. И. О.</div>
          <div className={styles.info}>{patientInfo.full_name?.toUpperCase()}</div>
          <hr />
          <div className={styles.title}>Дата рождения</div>
          <div className={styles.info}>
            {formatToLocaleDate(patientInfo.birthday)} ({patientInfo.age})
          </div>
          {!!patientInfo.address && (
            <>
              <hr />
              <div className={styles.title}>Адрес</div>
              <div className={styles.info}>{patientInfo.address?.toUpperCase()}</div>
            </>
          )}
          {!!patientInfo.workplace && (
            <>
              <hr />
              <div className={styles.title}>Работа</div>
              <div className={styles.info}>{patientInfo.workplace?.toUpperCase()}</div>
            </>
          )}
          {!!patientInfo.extra_info && (
            <>
              <hr />
              <div className={styles.title}>Дополнительная информация</div>
              <div className={styles.info}>{patientInfo.extra_info?.toUpperCase()}</div>
            </>
          )}
        </>
      ) : (
        <div className={styles.loading}>
          <Loader />
        </div>
      )}
    </div>
  );
}

export default PatientInfo;
