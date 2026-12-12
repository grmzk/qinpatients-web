import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import { TableContent } from "../../../shared/types/TableContent";

import Table from "./Table";

afterEach(cleanup);

describe("Table", () => {
  it("allows nested data without allowing it as a table column", () => {
    type Data = { name: string; age: number; details: { text: string }[]; trauma: string | null };
    expectTypeOf<TableContent<Data>["head"][string]>().toEqualTypeOf<"name" | "age">();
  });

  it("keeps the clicked cell mounted and handles double-clicks", () => {
    const onDoubleClick = vi.fn();
    render(
      <Table
        title="Table"
        helpMessage=""
        noDataMessage="No data"
        isLoading={false}
        tableContent={{
          head: { Name: "name" },
          content: [{ data: { name: "Patient" }, action: onDoubleClick, extraInfoCol1: "Details" }],
        }}
      />
    );

    const cell = screen.getByText("Patient");
    fireEvent.click(cell);
    expect(screen.getByText("Patient")).toBe(cell);
    expect(screen.getByText("Details")).toBeTruthy();

    userEvent.dblClick(cell);
    expect(onDoubleClick).toHaveBeenCalledTimes(1);
  });

  it("sorts Russian date-times chronologically in both directions", () => {
    render(
      <Table
        title="Table"
        helpMessage=""
        noDataMessage="No data"
        isLoading={false}
        tableContent={{
          head: { Date: "date" },
          content: [
            { data: { date: "02.01.2025 09:00" } },
            { data: { date: "31.12.2024 12:00" } },
            { data: { date: "02.01.2025 08:00" } },
          ],
        }}
      />
    );

    const dates = () =>
      screen
        .getAllByRole("row")
        .slice(1)
        .map((row) => row.querySelectorAll("td")[1].textContent);
    expect(dates()).toEqual(["31.12.2024 12:00", "02.01.2025 08:00", "02.01.2025 09:00"]);

    fireEvent.click(screen.getByText(/Date/));
    expect(dates()).toEqual(["02.01.2025 09:00", "02.01.2025 08:00", "31.12.2024 12:00"]);
  });
});
