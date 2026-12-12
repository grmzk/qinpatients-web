import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import DepartmentSelector from "./DepartmentSelector";

afterEach(cleanup);

describe("DepartmentSelector", () => {
  it.each([false, true])("updates exclusions and selection (slim: %s)", (slim) => {
    const setSelectedDepartment = vi.fn();
    const { rerender } = render(
      <DepartmentSelector
        selectedDepartment="ТРАВМАТОЛОГИЯ"
        setSelectedDepartment={setSelectedDepartment}
        slim={slim}
      />
    );

    expect(screen.getByText("НЕЙРОХИРУРГИЯ")).toBeTruthy();
    rerender(
      <DepartmentSelector
        selectedDepartment="ТРАВМАТОЛОГИЯ"
        setSelectedDepartment={setSelectedDepartment}
        slim={slim}
        excluded={["НЕЙРОХИРУРГИЯ"]}
      />
    );
    expect(screen.queryByText("НЕЙРОХИРУРГИЯ")).toBeNull();

    if (slim) {
      fireEvent.change(screen.getByRole("combobox"), { target: { value: "УРОЛОГИЯ" } });
    } else {
      fireEvent.click(screen.getByText("УРОЛОГИЯ"));
    }
    expect(setSelectedDepartment).toHaveBeenCalledWith("УРОЛОГИЯ");
  });
});
