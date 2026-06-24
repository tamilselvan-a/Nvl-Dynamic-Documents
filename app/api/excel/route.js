import * as XLSX from "xlsx";
import path from "path";
import fs from "fs";

export async function GET() {
  const filePath = path.join(process.cwd(), "templates", "PlanningDetails.xlsx");

  const fileBuffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(fileBuffer, { type: "buffer" });

  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  const jsonData = XLSX.utils.sheet_to_json(sheet);

  return Response.json(jsonData);
}