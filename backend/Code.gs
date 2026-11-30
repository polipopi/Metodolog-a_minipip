const SPREADSHEET_ID = "1RNyv1MoT7J1AhHEMQi12zdcIIaonaNv94Z-uGG5A-04";
const SHEET_ID = 1564595546; // Primera pestaña de la hoja nueva: "Respuestas"

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = getSheet_();
    const scoreNames = [
      "Extraversión",
      "Amabilidad",
      "Responsabilidad",
      "Neuroticismo",
      "Intelecto / Imaginación"
    ];

    const defaultHeaders = [
      "Fecha de registro", "Código participante", "Matrícula", "Nombre completo", "Correo institucional", "Carrera", "Estado de ánimo",
      ...Array.from({length:20}, (_, i) => "Pregunta " + (i + 1)),
      ...scoreNames
    ];

    let headers = [];
    if (sheet.getLastRow() === 0) {
      headers = defaultHeaders.slice();
      sheet.appendRow(headers);
    } else {
      headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
        .map(value => String(value).trim());

      // Si la hoja ya tiene encabezados, agrega Matrícula sin borrar datos.
      if (!headers.includes("Matrícula")) {
        headers.splice(2, 0, "Matrícula");
        sheet.insertColumnBefore(3);
        sheet.getRange(1, 3).setValue("Matrícula");
      }
    }

    const values = {
      "Fecha de registro": new Date(),
      "Código participante": data.participantCode || "",
      "Matrícula": data.matricula || "",
      "Nombre completo": data.fullName || "",
      "Correo institucional": data.email || "",
      "Carrera": data.career || "",
      "Estado de ánimo": data.mood || ""
    };

    for (let i = 1; i <= 20; i++) {
      values["Pregunta " + i] = data.answers?.[String(i)] ?? "";
    }
    scoreNames.forEach(name => {
      values[name] = data.scores?.[name] ?? "";
    });

    sheet.appendRow(headers.map(header => values[header] ?? ""));

    return ContentService.createTextOutput(JSON.stringify({ok:true}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    console.error(error);
    throw error;
  }
}

function getSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetById(SHEET_ID);
  if (!sheet) {
    throw new Error("No se encontró la pestaña con ID 0. Verifica que 'Respuestas' sea la primera pestaña.");
  }
  return sheet;
}
