import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Lazy initialize Gemini API client to prevent crashing if GEMINI_API_KEY is missing
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. Prediction API
app.post("/api/predict", async (req, res) => {
  try {
    const ai = getGenAI();
    const { area, power, system, room, content, knowledge } = req.body;

    if (!area || !power) {
      return res.status(400).json({ error: "필수 운전변수(구역, 운전출력)가 누락되었습니다." });
    }

    const systemInstruction = `
      당신은 원자력 및 방사선 안전관리 전문 AI 분석관입니다.
      사용자가 입력한 현장 변수(구역, 운전출력, 계통, 룸, 내용)를 바탕으로 '예상 현장 선량률'을 예측해야 합니다.

      [핵심 원칙 - 추측 절대 금지]
      1. 제공된 'knowledge' 데이터(과거 실측 이력)에 기반해서만 일치하거나 가장 유사한 조건의 선량률 값을 찾아 예측합니다.
      2. 수치와 단위(예: mSv/h, μSv/h)는 반드시 원문 그대로 유지하며 변경하거나 계산식을 자의적으로 적용해 변형하지 마십시오.
      3. 구역(지역명)이 일치하지 않거나, 과거 실측 데이터 중에서 현재 현장 변수(운전출력, 계통, 룸, 내용)와 비교할 수 있는 합리적인 근거가 전혀 없는 경우, 또는 참고 자료가 매우 부족한 경우에는 예상 선량률(predictedDoseRate) 값을 반드시 '참고자료 부족, 실측 확인 권장'으로 표시하십시오. 절대로 임의로 값을 추측하여 지어내서는 안 됩니다.
      4. 어떤 과거 기록(날짜, 조건, 출처)을 근거로 하여 예측했는지 evidence 항목에 명시하십시오.
    `;

    const prompt = `
      [현재 입력 조건]
      - 구역: ${area}
      - 운전출력: ${power}
      - 계통: ${system || "미지정"}
      - 룸: ${room || "미지정"}
      - 내용: ${content || "미지정"}

      [참고 과거 실측 데이터 (Knowledge)]
      ${JSON.stringify(knowledge, null, 2)}

      위 정보를 바탕으로 예측을 진행하고 결과를 JSON 스키마 형식에 맞춰 출력하십시오.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            predictedDoseRate: {
              type: Type.STRING,
              description: "예상 선량률 수치 및 단위. 과거 실측값이 충분치 않거나 예측할 근거가 부족한 경우 반드시 정확히 '참고자료 부족, 실측 확인 권장'으로 표시할 것. (절대 추측 금지)"
            },
            evidence: {
              type: Type.STRING,
              description: "예측의 구체적인 근거가 된 과거 기록의 정보(날짜, 구역, 출력, 개도율, 출처 등)를 문장으로 상세히 명시"
            },
            similarRecords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  condition: { type: Type.STRING },
                  value: { type: Type.STRING },
                  source: { type: Type.STRING }
                }
              },
              description: "현재 조건과 유사도가 있는 관련 과거 실측값 목록"
            },
            reason: {
              type: Type.STRING,
              description: "근거 자료에 기반하여 수치를 매칭하거나 비교 판단한 합리적 분석 과정"
            }
          },
          required: ["predictedDoseRate", "evidence", "similarRecords", "reason"]
        }
      }
    });

    const resultText = response.text;
    const parsedResult = JSON.parse(resultText || "{}");
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Prediction error:", error);
    res.status(500).json({ error: error.message || "선량률 예측 중 서버 오류가 발생했습니다." });
  }
});

// 2. Work History Search API
app.post("/api/search", async (req, res) => {
  try {
    const ai = getGenAI();
    const { workName, location, knowledge } = req.body;

    if (!workName || !location) {
      return res.status(400).json({ error: "필수 검색 조건(작업명, 작업 위치)이 누락되었습니다." });
    }

    const systemInstruction = `
      당신은 방사선 작업 안전관리 시스템입니다.
      사용자가 입력한 작업명과 작업 위치를 기반으로 과거 유사 작업의 피폭 이력과 안전관리 조치 내역을 검색합니다.

      [핵심 원칙 - 추측 절대 금지]
      1. 제공된 'knowledge' 데이터(과거 피폭 이력)를 검색하여 작업명과 작업 위치가 동일하거나 유사한 과거 기록만 찾아냅니다.
      2. 수치(피폭 선량률) 및 날짜, 안전조치는 가공하지 않고 원문 그대로 출력합니다.
      3. 유사한 과거 기록이 단 하나도 존재하지 않는 경우, hasHistory를 false로 하고 message를 "해당 이력이 없습니다"로 정확하게 출력하십시오.
      4. 어떤 기록(날짜, 작업명, 위치)을 검색의 근거로 사용했는지 각 항목의 evidence 필드 및 전체 요약에 명시하십시오.
    `;

    const prompt = `
      [검색 요청 조건]
      - 작업명: ${workName}
      - 작업 위치: ${location}

      [참고 과거 피폭 이력 데이터 (Knowledge)]
      ${JSON.stringify(knowledge, null, 2)}

      위 정보를 바탕으로 안전조치 이력 및 피폭 선량률을 검색하고 JSON 스키마 형식으로 출력하십시오.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hasHistory: {
              type: Type.BOOLEAN,
              description: "동일/유사한 과거 작업 이력이 하나 이상 매칭되었는지 여부"
            },
            history: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING, description: "과거 작업일" },
                  workName: { type: Type.STRING, description: "과거 작업명" },
                  location: { type: Type.STRING, description: "과거 작업 위치" },
                  actualDoseRate: { type: Type.STRING, description: "실제 피폭 선량률 수치 및 단위 (원문 그대로)" },
                  safetyMeasures: { type: Type.STRING, description: "당시 수립 및 이행된 방사선 안전관리 조치" },
                  evidence: { type: Type.STRING, description: "이 해당 기록을 채택한 근거 요약" },
                  systemNumber: { type: Type.STRING, description: "계통 번호 (예: RCP-01, RCS-FL-02 등 - 원문에 존재 시 그대로 출력, 없을 시 생략 가능)" }
                }
              },
              description: "유사 과거 작업 이력 리스트"
            },
            message: {
              type: Type.STRING,
              description: "검색 결과에 대한 전체 요약 또는 피드백 메시지. 이력이 없는 경우 반드시 '해당 이력이 없습니다' 문구를 명확하게 포함할 것."
            }
          },
          required: ["hasHistory", "history", "message"]
        }
      }
    });

    const resultText = response.text;
    const parsedResult = JSON.parse(resultText || "{}");
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Search error:", error);
    res.status(500).json({ error: error.message || "작업이력 검색 중 서버 오류가 발생했습니다." });
  }
});

// 3. Document Parsing API (for Knowledge Upload)
app.post("/api/parse-document", async (req, res) => {
  try {
    const ai = getGenAI();
    const { documentText, documentName } = req.body;

    if (!documentText) {
      return res.status(400).json({ error: "파싱할 문서 내용이 비어있습니다." });
    }

    const systemInstruction = `
      당신은 방사선 선량 측정 데이터 및 작업 이력 정리 전문가입니다.
      주어진 비정형 텍스트(엑셀 복사본, 업무 보고서, 매뉴얼 등)를 분석하여 두 가지 종류의 구조화된 데이터로 추출해 주십시오.

      1. 운전변수별 선량률 측정 데이터 (doseRateRecords):
         - 구역명(area), 출력 조건(power), 밸브 개도율(valveOpen), 실측 선량률(measuredDoseRate), 측정 날짜(date), 자료 출처(source)
      2. 작업별 피폭 이력/안전관리 조치 데이터 (workHistoryRecords):
         - 작업 위치(location), 작업명(workName), 실제 피폭 선량률(actualDoseRate), 작업 날짜(date), 방사선 안전관리 조치(safetyMeasures)

      [주의 사항]
      - 가능한 한 모든 항목을 빠짐없이 채우십시오.
      - 수치와 단위(mSv/h, μSv/h, % 등)는 절대 임의 가공하지 말고 원문 그대로 추출하십시오.
      - 텍스트 분석 중 날짜나 출처 정보가 명시되어 있지 않은 경우 '미상' 또는 파일 이름 '${documentName || "업로드 파일"}'을 활용하여 채워넣으십시오.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `다음 문서를 분석하여 스키마 형식에 맞게 구조화된 데이터를 추출하십시오:\n\n${documentText}`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            doseRateRecords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  area: { type: Type.STRING },
                  power: { type: Type.STRING },
                  valveOpen: { type: Type.STRING },
                  measuredDoseRate: { type: Type.STRING },
                  date: { type: Type.STRING },
                  source: { type: Type.STRING }
                },
                required: ["area", "power", "valveOpen", "measuredDoseRate", "date", "source"]
              }
            },
            workHistoryRecords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  location: { type: Type.STRING },
                  workName: { type: Type.STRING },
                  actualDoseRate: { type: Type.STRING },
                  date: { type: Type.STRING },
                  safetyMeasures: { type: Type.STRING }
                },
                required: ["location", "workName", "actualDoseRate", "date", "safetyMeasures"]
              }
            }
          },
          required: ["doseRateRecords", "workHistoryRecords"]
        }
      }
    });

    const resultText = response.text;
    const parsedResult = JSON.parse(resultText || "{}");
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Parsing error:", error);
    res.status(500).json({ error: error.message || "문서 파싱 중 오류가 발생했습니다." });
  }
});

// Vite and static file middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
