const SPREADSHEET_ID = "1RNyv1MoT7J1AhHEMQi12zdcIIaonaNv94Z-uGG5A-04";
const SHEET_ID = 1564595546;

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
      "Fecha de registro", "Código participante", "Nombre completo",
      "Correo institucional", "Carrera", "Estado de ánimo",
      ...Array.from({length:20}, (_, i) => "Pregunta " + (i + 1)),
      ...scoreNames
    ];

    // Conserva las columnas y los registros que ya existen en la hoja.
    let headers = [];
    if (sheet.getLastRow() === 0) {
      headers = defaultHeaders.slice();
      sheet.appendRow(headers);
    } else {
      headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
        .map(value => String(value).trim());
      if (!headers.includes("Matrícula")) {
        headers.push("Matrícula");
        sheet.getRange(1, headers.length).setValue("Matrícula");
      }
    }

    const values = {
      "Fecha de registro": new Date(),
      "Código participante": data.participantCode,
      "Matrícula": data.matricula,
      "Nombre completo": data.fullName,
      "Correo institucional": data.email,
      "Carrera": data.career,
      "Estado de ánimo": data.mood
    };

    for (let i = 1; i <= 20; i++) {
      values["Pregunta " + i] = data.answers[String(i)] ?? "";
    }
    scoreNames.forEach(name => {
      values[name] = data.scores[name] ?? "";
    });

    const row = headers.map(header => values[header] ?? "");
    sheet.appendRow(row);

    return ContentService.createTextOutput(JSON.stringify({ok:true}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ok:false,error:String(error)}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetById(SHEET_ID);
  if (!sheet) {
    throw new Error("No se encontró la pestaña indicada en la hoja de cálculo.");
  }
  return sheet;
}
