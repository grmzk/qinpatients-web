import { SyntheticEvent, useEffect } from "react";

import { getDiaryToday, getDiaryYesterday } from "../../../shared/lib/getDiaryIsoDate";
import { reloadWithCacheClear } from "../../../shared/lib/reloadWithCacheClear";
import { ISODate, isISODate, shiftISODate } from "../../../shared/types/ISODateStrings";

import styles from "./DateSelector.module.css";

type DateSelectorProps = {
  diaryDate: ISODate;
  setDiaryDate: (diaryDate: ISODate) => void;
  title?: string;
};

function DateSelector({ diaryDate, setDiaryDate, title = "Дата дежурства" }: DateSelectorProps) {
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    function scheduleNextUpdate(): void {
      const now = new Date();
      const nextUpdate = new Date(now);
      nextUpdate.setHours(8, 0, 0, 0);
      if (nextUpdate <= now) nextUpdate.setDate(nextUpdate.getDate() + 1);

      timeoutId = setTimeout(() => {
        void reloadWithCacheClear();
      }, nextUpdate.getTime() - now.getTime());
    }

    scheduleNextUpdate();
    return () => clearTimeout(timeoutId);
  }, []);
  // useEffect(() => {
  //   let timeoutId: ReturnType<typeof setTimeout>;

  //   function scheduleNextUpdate(): void {
  //     const now = new Date();
  //     const nextUpdate = new Date(now);
  //     nextUpdate.setHours(8, 0, 0, 0);
  //     if (nextUpdate <= now) nextUpdate.setDate(nextUpdate.getDate() + 1);

  //     timeoutId = setTimeout(() => {
  //       setDiaryDate(getDiaryToday());
  //       scheduleNextUpdate();
  //     }, nextUpdate.getTime() - now.getTime());
  //   }

  //   scheduleNextUpdate();
  //   return () => clearTimeout(timeoutId);
  // }, [setDiaryDate]);

  useEffect(() => {
    const dateButtons = document.querySelectorAll(`.${styles.dateButton}`);
    dateButtons.forEach((button: Element) => {
      button.classList.remove(styles.selected);
    });
    if (diaryDate === getDiaryToday()) {
      const button = document.querySelector(`.${styles.dateButton}[name="today"]`);
      if (button) button.classList.add(styles.selected);
      return;
    }
    if (diaryDate === getDiaryYesterday()) {
      const button = document.querySelector(`.${styles.dateButton}[name="yesterday"]`);
      if (button) button.classList.add(styles.selected);
    }
  }, [diaryDate]);

  function setValue(event: SyntheticEvent): void {
    const dateInput = event.target as HTMLInputElement;
    if (!isISODate(dateInput.value)) {
      console.error(`Value "${dateInput.value}" returned from DateSelector is not in ISO format.`);
      return;
    }
    setDiaryDate(dateInput.value);
  }

  return (
    <div className={styles.dateSelectorContainer}>
      <label htmlFor="diaryDate">
        {title + ":"}&nbsp;
        <input
          id="diaryDate"
          className={styles.diaryDateInput}
          type="date"
          value={diaryDate}
          min="2002-11-01"
          max="2050-12-31"
          onChange={setValue}
        />
      </label>
      <div>
        <button
          className={styles.dateButton}
          type="button"
          name="prev"
          onClick={() => setDiaryDate(shiftISODate(diaryDate, -1))}
        >
          ◄
        </button>
        <button
          className={styles.dateButton}
          type="button"
          name="yesterday"
          onClick={() => setDiaryDate(getDiaryYesterday())}
        >
          вчера
        </button>
        <button className={styles.dateButton} type="button" name="today" onClick={() => setDiaryDate(getDiaryToday())}>
          сегодня
        </button>
        <button
          className={styles.dateButton}
          type="button"
          name="next"
          onClick={() => setDiaryDate(shiftISODate(diaryDate, 1))}
        >
          ►
        </button>
      </div>
    </div>
  );
}

export default DateSelector;
