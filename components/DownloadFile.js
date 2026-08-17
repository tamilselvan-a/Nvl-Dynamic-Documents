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

      // Dates — store as DD-MM-YYYY string to avoid serial number issue
      const toDisplayDate = (dateStr) => {
        if (!dateStr) return null;
        const [y, m, d] = dateStr.split("-");
        return `${d}-${m}-${y}`;
      };

      row.getCell(idxStart).value = toDisplayDate(data.startDate);
      row.getCell(idxEnd).value = toDisplayDate(data.endDate);

      // =========================
      // DURATION → HH:mm CONVERSION
      // =========================
      const durationValue = Number(data.duration || 0);

      if (!isNaN(durationValue) && durationValue !== 0) {
        const rounded = Math.round(durationValue * 100) / 100;
        row.getCell(idxDuration).value = rounded;
        row.getCell(idxDuration).numFmt = Number.isInteger(rounded) ? "0" : "0.##";
      } else {
        row.getCell(idxDuration).value = null;
      }

      row.getCell(idxSubTask).font = { bold: true };
    }
  });

  // Fixed width + wrapText, auto row height based on content
  worksheet.getColumn(idxCustomization).width = 60;
  worksheet.getColumn(idxCustomization).alignment = { wrapText: true };

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const text = String(row.getCell(idxCustomization).value || "");
    const lines = Math.ceil(text.length / 60) || 1;
    row.height = Math.max(15, lines * 15);
  });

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