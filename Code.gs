/**
 * 방사선 선량률 및 작업 이력 관리 시스템 - Google Apps Script (Code.gs)
 * 
 * [연동 파일 정보]
 * - Google Drive 폴더: https://drive.google.com/drive/folders/1EWPqr6_KWEwIhWNRn-ySf2NWSZWzGsK5
 * - 일일 측정 기록 시트: https://docs.google.com/spreadsheets/d/1G0AOgXsf_Xhb7Y66veILNMySnpugnQtFHU1wTnBfyvc/edit?gid=1073636034#gid=1073636034
 * - 작업별 피폭이력 시트: https://docs.google.com/spreadsheets/d/1G0AOgXsf_Xhb7Y66veILNMySnpugnQtFHU1wTnBfyvc/edit?gid=1062541557#gid=1062541557
 * 
 * [설치 방법]
 * 1. 연동할 Google Sheets (스프레드시트) 창을 엽니다.
 * 2. 상단 메뉴에서 [확장 프로그램] -> [Apps Script]를 클릭합니다.
 * 3. 기존 코드를 모두 지우고 이 본문 전체(Code.gs)를 복사하여 붙여넣습니다.
 * 4. SPREADSHEET_ID 상수가 본인의 스프레드시트 ID와 맞는지 확인합니다.
 * 5. 상단 메뉴에서 [배포] -> [새 배포]를 클릭합니다.
 * 6. 유형 선택(톱니바퀴)에서 "웹 앱"을 선택합니다.
 * 7. 설명 입력 후, 다음 설정을 적용합니다:
 *    - 웹 앱을 실행할 사용자: "나 (your-email@gmail.com)"
 *    - 액세스 권한이 있는 사용자: "모든 사용자 (Anyone)" (보안을 위해 필수 설정)
 * 8. [배포]를 누르고 Google 계정 액세스 권한을 승인합니다.
 * 9. 생성된 "웹 앱 URL"을 복사하여 우리 프로그램의 [구글 워크스페이스 제어실] 입력란에 붙여넣고 동기화하십시오.
 */

// 연동할 스프레드시트 ID
const SPREADSHEET_ID = "1G0AOgXsf_Xhb7Y66veILNMySnpugnQtFHU1wTnBfyvc";

/**
 * GET 요청 처리 (웹 애플리케이션 데이터를 시트로부터 가져오기)
 */
function doGet(e) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    
    // 시트가 없는 경우 기본 헤더로 강제 자동생성
    const dailySheet = getOrCreateSheet(ss, "일일 측정결과", ["ID", "날짜", "건물명", "룸넘버", "최고선량률", "공간선량"]);
    const workSheet = getOrCreateSheet(ss, "작업이력 검색", ["ID", "날짜", "작업위치", "작업명", "실제피록선량률", "안전조치", "계통번호", "작업시간(분)"]);
    const modelSheet = getOrCreateSheet(ss, "선량률 예측", ["ID", "구역(지역명)", "원자로 출력", "계통", "룸넘", "내용"]);

    const dailyData = getSheetRowsAsJSON(dailySheet);
    const workData = getSheetRowsAsJSON(workSheet);
    const modelData = getSheetRowsAsJSON(modelSheet);

    const responseData = {
      status: "success",
      dailyDoseRecords: dailyData.map(r => ({
        id: String(r["ID"] || ""),
        date: String(r["날짜"] || ""),
        building: String(r["건물명"] || r["건물"] || ""),
        room: String(r["룸넘버"] || r["구역"] || ""),
        peakDoseRate: parseFloat(r["최고선량률"]) || 0,
        spatialDoseRate: parseFloat(r["공간선량"]) || parseFloat(r["공간선량률"]) || 0,
        measuredBy: String(r["담당자"] || "안전관리자")
      })),
      workHistoryRecords: workData.map(r => ({
        id: String(r["ID"] || ""),
        date: String(r["날짜"] || ""),
        location: String(r["작업위치"] || ""),
        workName: String(r["작업명"] || ""),
        actualDoseRate: String(r["실제피록선량률"] || r["실제피폭선량률"] || ""),
        safetyMeasures: String(r["안전조치"] || ""),
        systemNumber: String(r["계통번호"] || ""),
        workTime: String(r["작업시간(분)"] || r["작업시간"] || "")
      })),
      doseRateRecords: modelData.map(r => ({
        id: String(r["ID"] || ""),
        area: String(r["구역(지역명)"] || r["구역명"] || ""),
        power: String(r["원자로 출력"] || r["출력"] || ""),
        system: String(r["계통"] || ""),
        roomNum: String(r["룸넘"] || ""),
        description: String(r["내용"] || "")
      }))
    };

    return ContentService.createTextOutput(JSON.stringify(responseData))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * POST 요청 처리 (웹 애플리케이션 데이터를 시트에 저장하기)
 */
function doPost(e) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const postData = JSON.parse(e.postData.contents);
    const action = postData.action;

    if (action === "sync_all") {
      // 1. 일일 측정결과 전체 동기화 (오버라이트)
      if (postData.dailyDoseRecords) {
        const dailySheet = ss.getSheetByName("일일 측정결과") || getOrCreateSheet(ss, "일일 측정결과", ["ID", "날짜", "건물명", "룸넘버", "최고선량률", "공간선량"]);
        const dailyRows = postData.dailyDoseRecords.map(r => [
          r.id, r.date, r.building, r.room, r.peakDoseRate, r.spatialDoseRate
        ]);
        overwriteSheet(dailySheet, ["ID", "날짜", "건물명", "룸넘버", "최고선량률", "공간선량"], dailyRows);
      }

      // 2. 작업이력 검색 전체 동기화 (오버라이트)
      if (postData.workHistoryRecords) {
        const workSheet = ss.getSheetByName("작업이력 검색") || getOrCreateSheet(ss, "작업이력 검색", ["ID", "날짜", "작업위치", "작업명", "실제피록선량률", "안전조치", "계통번호", "작업시간(분)"]);
        const workRows = postData.workHistoryRecords.map(r => [
          r.id, r.date, r.location, r.workName, r.actualDoseRate, r.safetyMeasures, r.systemNumber || "", r.workTime || ""
        ]);
        overwriteSheet(workSheet, ["ID", "날짜", "작업위치", "작업명", "실제피록선량률", "안전조치", "계통번호", "작업시간(분)"], workRows);
      }

      // 3. 선량률 예측 전체 동기화 (오버라이트)
      if (postData.doseRateRecords) {
        const modelSheet = ss.getSheetByName("선량률 예측") || getOrCreateSheet(ss, "선량률 예측", ["ID", "구역(지역명)", "원자로 출력", "계통", "룸넘", "내용"]);
        const modelRows = postData.doseRateRecords.map(r => [
          r.id, r.area, r.power, r.system || "", r.roomNum || "", r.description || ""
        ]);
        overwriteSheet(modelSheet, ["ID", "구역(지역명)", "원자로 출력", "계통", "룸넘", "내용"], modelRows);
      }

      return ContentService.createTextOutput(JSON.stringify({ 
        status: "success", 
        message: "스프레드시트 전체 양방향 동기화가 성공적으로 완료되었습니다!" 
      })).setMimeType(ContentService.MimeType.JSON);
    } 
    
    else if (action === "add_daily") {
      // 개별 일일 데이터 추가 요청
      const dailySheet = ss.getSheetByName("일일 측정결과") || getOrCreateSheet(ss, "일일 측정결과", ["ID", "날짜", "건물명", "룸넘버", "최고선량률", "공간선량"]);
      const r = postData.record;
      dailySheet.appendRow([r.id, r.date, r.building, r.room, r.peakDoseRate, r.spatialDoseRate]);
      
      return ContentService.createTextOutput(JSON.stringify({ 
        status: "success", 
        message: "구글 시트에 신규 일일 측정값이 즉시 실시간 추가되었습니다." 
      })).setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService.createTextOutput(JSON.stringify({ 
      status: "error", 
      message: "알 수 없는 요청 액션: " + action 
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ 
      status: "error", 
      message: err.toString() 
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 시트가 존재하지 않으면 헤더와 함께 신규 생성하는 헬퍼 함수
 */
function getOrCreateSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    // 첫 행 헤더 스타일링 (어두운 회색 배경, 흰색 굵은 텍스트)
    const range = sheet.getRange(1, 1, 1, headers.length);
    range.setBackground("#1e293b").setFontColor("#ffffff").setFontWeight("bold").setHorizontalAlignment("center");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * 시트 데이터를 완전히 덮어쓰는 동기화 헬퍼 함수
 */
function overwriteSheet(sheet, headers, rows) {
  sheet.clear();
  sheet.appendRow(headers);
  // 헤더 스타일
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setBackground("#1e293b").setFontColor("#ffffff").setFontWeight("bold").setHorizontalAlignment("center");
  sheet.setFrozenRows(1);
  
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
}

/**
 * 시트 행 전체를 JSON 데이터 형식으로 변환하여 반환
 */
function getSheetRowsAsJSON(sheet) {
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  const jsonArray = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = row[j];
    }
    jsonArray.push(obj);
  }
  return jsonArray;
}
