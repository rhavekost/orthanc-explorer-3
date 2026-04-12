// src/components/domain/DicomTagsTable/DicomTagsTable.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { DicomTagsTable } from "./index";
import type { DicomTagRow } from "./types";

const rows: DicomTagRow[] = [
  { tag: "(0010,0010)", name: "PatientName", vr: "PN", value: "Doe^John" },
  { tag: "(0010,0020)", name: "PatientID",   vr: "LO", value: "12345"    },
];

describe("DicomTagsTable", () => {
  it("renders headers with scope=col", () => {
    render(<DicomTagsTable rows={rows} />);
    for (const name of ["Tag", "Name", "VR", "Value"]) {
      const h = screen.getByRole("columnheader", { name });
      expect(h).toBeInTheDocument();
      expect(h).toHaveAttribute("scope", "col");
    }
  });

  it("renders a grid with aria-rowcount and a caption", () => {
    render(<DicomTagsTable rows={rows} />);
    const grid = screen.getByRole("grid", { name: /DICOM tags/i });
    expect(grid).toHaveAttribute("aria-rowcount", String(rows.length));
    expect(grid).toHaveAttribute("aria-colcount", "4");
  });

  it("renders row data", () => {
    render(<DicomTagsTable rows={rows} />);
    expect(screen.getByText("(0010,0010)")).toBeInTheDocument();
    expect(screen.getByText("PatientName")).toBeInTheDocument();
    expect(screen.getByText("Doe^John")).toBeInTheDocument();
  });
});
