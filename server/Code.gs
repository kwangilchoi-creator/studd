/**
 * AI 학생 행동 기록 시스템 - GAS 백엔드
 * 
 * 주요 기능:
 * 1. Next.js 클라이언트로부터 텍스트 데이터 수신
 * 2. Gemini API를 사용하여 학생 행동 분석
 * 3. 분석된 내용을 구글 스프레드시트에 기록
 */

// 상수 설정
const SS = SpreadsheetApp.getActiveSpreadsheet();
const STUDENT_INFO_SHEET = "students_info";
const STUDENT_ACTION_SHEET = "students_action";

/**
 * POST 요청 처리 함수
 */
function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const APP_AUTH_KEY = props.getProperty('APP_AUTH_KEY');
    const GEMINI_API_KEY = props.getProperty('GEMINI_API_KEY');

    // 1. 데이터 파싱 및 인증 확인
    const data = JSON.parse(e.postData.contents);
    const { text, authKey } = data;

    if (authKey !== APP_AUTH_KEY) {
      return createResponse({ status: "error", message: "Invalid Auth Key" }, 403);
    }

    if (!text) {
      return createResponse({ status: "error", message: "Text is empty" }, 400);
    }

    // 2. 학생 명단 읽기
    const studentList = getStudentList();
    const promptContext = studentList.map(s => `${s.번호}번 ${s.이름}`).join(', ');

    // 3. Gemini API 호출하여 분석
    const analysisResult = analyzeWithGemini(text, promptContext, GEMINI_API_KEY);

    // 4. 스프레드시트에 기록
    recordActions(analysisResult);

    return createResponse({ status: "success", data: analysisResult });

  } catch (error) {
    console.error(error);
    return createResponse({ status: "error", message: error.toString() }, 500);
  }
}

/**
 * 학생 명단 읽기 (students_info 시트)
 */
function getStudentList() {
  const sheet = SS.getSheetByName(STUDENT_INFO_SHEET);
  if (!sheet) throw new Error(`${STUDENT_INFO_SHEET} 시트를 찾을 수 없습니다.`);
  
  const data = sheet.getDataRange().getValues();
  const headers = data.shift(); // 헤더: [번호, 이름]
  
  return data.map(row => ({
    번호: row[0].toString(),
    이름: row[1]
  }));
}

/**
 * Gemini API를 사용한 텍스트 분석
 */
function analyzeWithGemini(text, context, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  
  const prompt = `
당신은 학생들의 행동을 기록하는 보조 교사입니다. 
입력된 텍스트에서 학생들의 구체적인 행동을 추출하여 JSON 배열 형태로 출력하세요.

[학생 명단]
${context}

[입력 텍스트]
${text}

[출력 형식]
반드시 다음 구조의 JSON 배열만 출력하세요. 다른 설명은 생략하세요.
[{"번호": "번호", "이름": "이름", "행동": "구체적인 행동 내용"}]
`;

  const payload = {
    contents: [{
      parts: [{ text: prompt }]
    }],
    generationConfig: {
      response_mime_type: "application/json"
    }
  };

  const options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const response = UrlFetchApp.fetch(url, options);
  const result = JSON.parse(response.getContentText());
  
  if (response.getResponseCode() !== 200) {
    throw new Error(`Gemini API Error: ${result.error.message}`);
  }

  // JSON 결과 파싱 (gemini-1.5-flash의 JSON 모드 결과 활용)
  const content = result.candidates[0].content.parts[0].text;
  return JSON.parse(content);
}

/**
 * 분석된 내용을 스프레드시트에 기록 (students_action 시트)
 */
function recordActions(actions) {
  const sheet = SS.getSheetByName(STUDENT_ACTION_SHEET);
  if (!sheet) throw new Error(`${STUDENT_ACTION_SHEET} 시트를 찾을 수 없습니다.`);
  
  // 한국 시간 포맷팅 (yyyy. M. d. 오전/오후 h:mm:ss)
  const now = new Date();
  const timestamp = Utilities.formatDate(now, "GMT+9", "yyyy. M. d. a h:mm:ss")
    .replace("AM", "오전")
    .replace("PM", "오후");

  actions.forEach(item => {
    sheet.appendRow([timestamp, item.번호, item.이름, item.행동]);
  });
}

/**
 * 공통 응답 처리 함수
 */
function createResponse(data, code = 200) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
