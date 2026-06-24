import ExcelJS from "exceljs";

export const handleExport = async (
  formData,
  targetDuration,
  customizationValue,
  applyCustomization,
  ticketId
) => {


  // convert decimal hours → HH:mm
  const convertToHHMM = (value) => {
    const hours = Math.floor(value);
    const minutes = Math.round((value - hours) * 60);
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  };

  const total = Object.values(formData).reduce(
    (sum, item) => sum + (Number(item?.duration) || 0),
    0
  );

  const roundedTotal = Math.round(total * 100) / 100;

  if (roundedTotal !== targetDuration) {
    alert(
      `Total duration ${roundedTotal} hrs does not equal target ${targetDuration} hrs`
    );
    return;
  }

  // =========================
  // PROGRESS INFO (optional UI use later)
  // =========================
  const progress = (roundedTotal / targetDuration) * 100;

  console.log("Progress:", progress + "%");
  console.log("Used:", roundedTotal);
  console.log("Remaining:", targetDuration - roundedTotal);

  // =========================
  // LOAD EXCEL TEMPLATE
  // =========================
  const response = await fetch("/templates/PlanningDetails.xlsx");
  const arrayBuffer = await response.arrayBuffer();

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(arrayBuffer);

  const worksheet = workbook.worksheets[0];

  // =========================
  // FIND COLUMNS
  // =========================
  const headerRow = worksheet.getRow(1);

  const idxDeveloper = headerRow.values.indexOf("Developers");
  const idxCustomization = headerRow.values.indexOf("Customization");
  const idxSubTask = headerRow.values.indexOf("Sub-Task");
  const idxStart = headerRow.values.indexOf("Plan start date");
  const idxEnd = headerRow.values.indexOf("Plan end date");
  const idxDuration = headerRow.values.indexOf("Duration");

  // Force duration column format
  worksheet.getColumn(idxDuration).numFmt = "[h]:mm";

  // =========================
  // APPLY STYLING + DATA
  // =========================
  worksheet.eachRow((row, rowNumber) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    });

    if (rowNumber === 1) {
      row.font = { bold: true };
      return;
    }

    const subTask = String(row.getCell(idxSubTask).value || "").trim();
    const data = formData[subTask];

    if (data) {
      // Developer
      row.getCell(idxDeveloper).value = data.developer || "";

      // Customization
      row.getCell(idxCustomization).value = applyCustomization
        ? customizationValue
        : data.customization || "";

      // Dates
      row.getCell(idxStart).value = data.startDate
        ? new Date(data.startDate)
        : null;

      row.getCell(idxEnd).value = data.endDate
        ? new Date(data.endDate)
        : null;

      row.getCell(idxStart).numFmt = "dd-mm-yyyy";
      row.getCell(idxEnd).numFmt = "dd-mm-yyyy";

      // =========================
      // DURATION → HH:mm CONVERSION
      // =========================
      const durationValue = Number(data.duration || 0);

      /*if (!isNaN(durationValue)) {
        const hhmm = convertToHHMM(durationValue);

        // store as TEXT so Excel never treats it as date
        row.getCell(idxDuration).value = hhmm;
      } else {
        row.getCell(idxDuration).value = "";
      }*/
     if (!isNaN(durationValue)) {
  const rounded = Math.round(durationValue * 100) / 100;

  row.getCell(idxDuration).value = rounded; // numeric only
  row.getCell(idxDuration).numFmt = "0.##"; // show clean format
} else {
  row.getCell(idxDuration).value = null;
}

      row.getCell(idxSubTask).font = { bold: true };
    }
  });

  // Auto width
  worksheet.getColumn(idxCustomization).width = 60;
  worksheet.getColumn(idxCustomization).alignment = { wrapText: true };
   worksheet.getColumn(idxStart).numFmt = "dd-mm-yyyy";
      worksheet.getColumn(idxEnd).numFmt = "dd-mm-yyyy";
worksheet.getColumn(idxDuration).numFmt = "0.##";
  // =========================
  // EXPORT FILE
  // =========================
  const buffer = await workbook.xlsx.writeBuffer();

  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = `${ticketId}_PlanningDetails.xlsx`;
  a.click();

  URL.revokeObjectURL(url);
};