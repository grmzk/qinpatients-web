import DEPARTMENTS from "../../../shared/config/departments";
import Department, { isDepartment } from "../../../shared/types/Department";

import styles from "./DepartmentSelector.module.css";

type DepartmentSelectorProps = {
  selectedDepartment: Department;
  setSelectedDepartment: (department: Department) => void;
  slim?: boolean;
  excluded?: Department[];
};

type DepartmentRow = {
  name: Department;
  selected: boolean;
};

function DepartmentSelector({
  selectedDepartment,
  setSelectedDepartment,
  slim = false,
  excluded = [],
}: DepartmentSelectorProps) {
  const departmentRows = DEPARTMENTS.filter((department: Department) => !excluded.includes(department)).map(
    (department: Department): DepartmentRow => {
      return { name: department, selected: department === selectedDepartment };
    }
  );

  function handleSelectDepartment(department: Department) {
    if (department === selectedDepartment) {
      return;
    }
    setSelectedDepartment(department);
  }

  return slim ? (
    <select
      className={styles.slim}
      value={selectedDepartment}
      onChange={(event) =>
        handleSelectDepartment(isDepartment(event.target.value) ? event.target.value : selectedDepartment)
      }
    >
      {departmentRows.map(({ name }, index) => (
        <option value={name} key={index}>
          {name}
        </option>
      ))}
    </select>
  ) : (
    <table className={styles.departmentSelector} title="Выбор отделения">
      <tbody>
        {departmentRows.map(({ name, selected }, index) => (
          <tr className={selected ? styles.selected : ""} key={index} onClick={() => handleSelectDepartment(name)}>
            <td>{name}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default DepartmentSelector;
