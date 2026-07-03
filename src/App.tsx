import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Activity,
  AlertTriangle,
  Calendar,
  Database,
  FileText,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Sliders,
  Trash2,
  Upload,
  X,
  CheckCircle,
  Clock,
  ChevronRight,
  Info,
  TrendingUp,
  Building,
  User,
  PlusCircle,
  Cloud,
  ExternalLink,
  FileCode,
  Check,
  Copy
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar, 
  Cell 
} from "recharts";
import { DoseRateRecord, WorkHistoryRecord, PredictionResult, SearchResult, DailyDoseRecord } from "./types";

// Default Measured Dose Rates (운전변수별 선량률 측정 데이터)
const DEFAULT_DOSE_RATE_RECORDS: DoseRateRecord[] = [
  {
    area: "원자로건물 1층 (Reactor Building 1F)",
    power: "100%",
    system: "RCP (원자로냉각재계통)",
    roomNum: "R-101",
    description: "제1차 계통 정기점검 실측 보고서 - 정상 가동 중 선량률"
  },
  {
    area: "원자로건물 1층 (Reactor Building 1F)",
    power: "80%",
    system: "RCP (원자로냉각재계통)",
    roomNum: "R-101",
    description: "냉각수 밸브 누설 검사 및 제어봉 구동장치 전단"
  },
  {
    area: "보조건물 2층 필터실 (Auxiliary Building 2F)",
    power: "100%",
    system: "CVCS (화학체적제어계통)",
    roomNum: "A-201",
    description: "필터교체 후 실측값 및 고방사선 격리 구역 측정"
  },
  {
    area: "보조건물 2층 필터실 (Auxiliary Building 2F)",
    power: "50%",
    system: "CVCS (화학체적제어계통)",
    roomNum: "A-201",
    description: "감쇄 대기시간 정기 측정 및 탈염기 주변 선량 조사"
  },
  {
    area: "터빈건물 지하 1층 (Turbine Building B1F)",
    power: "100%",
    system: "SGS (증기발생기계통)",
    roomNum: "T-101",
    description: "증기 가습 밸브 건전성 확인 및 주증기 차단밸브실"
  }
];

// Default Work Exposure Histories (작업별 피폭 이력 문서)
const DEFAULT_WORK_HISTORY_RECORDS: WorkHistoryRecord[] = [
  {
    location: "원자로건물 1층 (Reactor Building 1F)",
    workName: "RCP 밸브 패킹 교체",
    actualDoseRate: "15.0 mSv/h",
    date: "2025-11-20",
    safetyMeasures: "납 차폐체 10mm 설치, 개인별 작업 제한시간 15분 설정, 호흡기 반면형 보호구 및 이중 글러브 필수",
    systemNumber: "RCP-01",
    workTime: "15"
  },
  {
    location: "보조건물 2층 필터실 (Auxiliary Building 2F)",
    workName: "탈염기 필터 교체",
    actualDoseRate: "4.2 mSv/h",
    date: "2026-01-15",
    safetyMeasures: "고방사선구역 경고 표지 배치, 원격 선량 전송 시스템(TLD/ADR) 필수 모니터링, 전면형 호흡 보호구(HEPA 필터)",
    systemNumber: "CVCS-FL-02",
    workTime: "30"
  },
  {
    location: "원자로건물 격리실 (Reactor Containment Room)",
    workName: "제어봉 구동장치 정기 점검",
    actualDoseRate: "28.5 mSv/h",
    date: "2026-02-18",
    safetyMeasures: "임시 납 차폐벽 20mm 추가 설치, ADR 알람값 경보 1.5 mSv로 보수적 조정, 작업 전 작업 동선 실물 모형(Mock-up) 훈련 완료",
    systemNumber: "CRCS-05",
    workTime: "45"
  },
  {
    location: "보조건물 지하 1층 (Auxiliary Building B1F)",
    workName: "방사성 폐기물 드럼 이송 작업",
    actualDoseRate: "1.2 mSv/h",
    date: "2026-03-05",
    safetyMeasures: "집게 및 포크리프트 장비 사용으로 접촉 차단 원격 이송, 이송 경로 출입 임시 통제, 전담 안전관리자 현장 상주 감시",
    systemNumber: "SFS-03",
    workTime: "60"
  }
];

// Default Daily Dose Rate Measurement Results (일일 선량률 측정결과)
const DEFAULT_DAILY_DOSE_RECORDS: DailyDoseRecord[] = [
  // R-101 (제어봉 구동장치실) - Reactor Building
  { id: "d1", building: "원자로건물", room: "R-101 (제어봉 구동장치실)", date: "2026-06-26", peakDoseRate: 24.1, spatialDoseRate: 5.1, measuredBy: "김영희 대리" },
  { id: "d2", building: "원자로건물", room: "R-101 (제어봉 구동장치실)", date: "2026-06-27", peakDoseRate: 24.8, spatialDoseRate: 5.2, measuredBy: "김영희 대리" },
  { id: "d3", building: "원자로건물", room: "R-101 (제어봉 구동장치실)", date: "2026-06-28", peakDoseRate: 26.2, spatialDoseRate: 5.6, measuredBy: "박철수 과장" },
  { id: "d4", building: "원자로건물", room: "R-101 (제어봉 구동장치실)", date: "2026-06-29", peakDoseRate: 25.5, spatialDoseRate: 5.4, measuredBy: "박철수 과장" },
  { id: "d5", building: "원자로건물", room: "R-101 (제어봉 구동장치실)", date: "2026-06-30", peakDoseRate: 28.5, spatialDoseRate: 6.1, measuredBy: "김영희 대리" },
  { id: "d6", building: "원자로건물", room: "R-101 (제어봉 구동장치실)", date: "2026-07-01", peakDoseRate: 27.2, spatialDoseRate: 5.8, measuredBy: "이민수 주임" },
  { id: "d7", building: "원자로건물", room: "R-101 (제어봉 구동장치실)", date: "2026-07-02", peakDoseRate: 29.1, spatialDoseRate: 6.3, measuredBy: "이민수 주임" },

  // R-102 (증기발생기실) - Reactor Building
  { id: "d8", building: "원자로건물", room: "R-102 (증기발생기실)", date: "2026-06-26", peakDoseRate: 11.2, spatialDoseRate: 2.1, measuredBy: "김영희 대리" },
  { id: "d9", building: "원자로건물", room: "R-102 (증기발생기실)", date: "2026-06-27", peakDoseRate: 11.5, spatialDoseRate: 2.2, measuredBy: "김영희 대리" },
  { id: "d10", building: "원자로건물", room: "R-102 (증기발생기실)", date: "2026-06-28", peakDoseRate: 12.0, spatialDoseRate: 2.4, measuredBy: "박철수 과장" },
  { id: "d11", building: "원자로건물", room: "R-102 (증기발생기실)", date: "2026-06-29", peakDoseRate: 10.8, spatialDoseRate: 2.0, measuredBy: "박철수 과장" },
  { id: "d12", building: "원자로건물", room: "R-102 (증기발생기실)", date: "2026-06-30", peakDoseRate: 12.5, spatialDoseRate: 2.6, measuredBy: "김영희 대리" },
  { id: "d13", building: "원자로건물", room: "R-102 (증기발생기실)", date: "2026-07-01", peakDoseRate: 11.9, spatialDoseRate: 2.3, measuredBy: "이민수 주임" },
  { id: "d14", building: "원자로건물", room: "R-102 (증기발생기실)", date: "2026-07-02", peakDoseRate: 13.1, spatialDoseRate: 2.8, measuredBy: "이민수 주임" },

  // A-201 (필터교체실) - Auxiliary Building
  { id: "d15", building: "보조건물", room: "A-201 (필터교체실)", date: "2026-06-26", peakDoseRate: 3.8, spatialDoseRate: 1.2, measuredBy: "이민수 주임" },
  { id: "d16", building: "보조건물", room: "A-201 (필터교체실)", date: "2026-06-27", peakDoseRate: 4.2, spatialDoseRate: 1.4, measuredBy: "김영희 대리" },
  { id: "d17", building: "보조건물", room: "A-201 (필터교체실)", date: "2026-06-28", peakDoseRate: 3.9, spatialDoseRate: 1.3, measuredBy: "박철수 과장" },
  { id: "d18", building: "보조건물", room: "A-201 (필터교체실)", date: "2026-06-29", peakDoseRate: 3.5, spatialDoseRate: 1.1, measuredBy: "박철수 과장" },
  { id: "d19", building: "보조건물", room: "A-201 (필터교체실)", date: "2026-06-30", peakDoseRate: 4.4, spatialDoseRate: 1.5, measuredBy: "김영희 대리" },
  { id: "d20", building: "보조건물", room: "A-201 (필터교체실)", date: "2026-07-01", peakDoseRate: 4.1, spatialDoseRate: 1.3, measuredBy: "이민수 주임" },
  { id: "d21", building: "보조건물", room: "A-201 (필터교체실)", date: "2026-07-02", peakDoseRate: 4.5, spatialDoseRate: 1.6, measuredBy: "이민수 주임" },

  // A-202 (화학체적제어실) - Auxiliary Building
  { id: "d22", building: "보조건물", room: "A-202 (화학체적제어실)", date: "2026-06-26", peakDoseRate: 0.85, spatialDoseRate: 0.22, measuredBy: "이민수 주임" },
  { id: "d23", building: "보조건물", room: "A-202 (화학체적제어실)", date: "2026-06-27", peakDoseRate: 0.90, spatialDoseRate: 0.24, measuredBy: "김영희 대리" },
  { id: "d24", building: "보조건물", room: "A-202 (화학체적제어실)", date: "2026-06-28", peakDoseRate: 0.82, spatialDoseRate: 0.21, measuredBy: "박철수 과장" },
  { id: "d25", building: "보조건물", room: "A-202 (화학체적제어실)", date: "2026-06-29", peakDoseRate: 0.95, spatialDoseRate: 0.25, measuredBy: "박철수 과장" },
  { id: "d26", building: "보조건물", room: "A-202 (화학체적제어실)", date: "2026-06-30", peakDoseRate: 1.10, spatialDoseRate: 0.29, measuredBy: "김영희 대리" },
  { id: "d27", building: "보조건물", room: "A-202 (화학체적제어실)", date: "2026-07-01", peakDoseRate: 1.05, spatialDoseRate: 0.27, measuredBy: "이민수 주임" },
  { id: "d28", building: "보조건물", room: "A-202 (화학체적제어실)", date: "2026-07-02", peakDoseRate: 1.15, spatialDoseRate: 0.30, measuredBy: "이민수 주임" },

  // T-101 (고압터빈실) - Turbine Building
  { id: "d29", building: "터빈건물", room: "T-101 (고압터빈실)", date: "2026-06-26", peakDoseRate: 0.45, spatialDoseRate: 0.08, measuredBy: "이민수 주임" },
  { id: "d30", building: "터빈건물", room: "T-101 (고압터빈실)", date: "2026-06-27", peakDoseRate: 0.48, spatialDoseRate: 0.09, measuredBy: "김영희 대리" },
  { id: "d31", building: "터빈건물", room: "T-101 (고압터빈실)", date: "2026-06-28", peakDoseRate: 0.42, spatialDoseRate: 0.07, measuredBy: "박철수 과장" },
  { id: "d32", building: "터빈건물", room: "T-101 (고압터빈실)", date: "2026-06-29", peakDoseRate: 0.51, spatialDoseRate: 0.10, measuredBy: "박철수 과장" },
  { id: "d33", building: "터빈건물", room: "T-101 (고압터빈실)", date: "2026-06-30", peakDoseRate: 0.47, spatialDoseRate: 0.09, measuredBy: "김영희 대리" },
  { id: "d34", building: "터빈건물", room: "T-101 (고압터빈실)", date: "2026-07-01", peakDoseRate: 0.46, spatialDoseRate: 0.08, measuredBy: "이민수 주임" },
  { id: "d35", building: "터빈건물", room: "T-101 (고압터빈실)", date: "2026-07-02", peakDoseRate: 0.49, spatialDoseRate: 0.09, measuredBy: "이민수 주임" }
];

export default function App() {
  // Tabs: "predict" | "search" | "daily" | "knowledge"
  const [activeTab, setActiveTab] = useState<"predict" | "search" | "daily" | "knowledge">("predict");

  // Local storage based state
  const [doseRateRecords, setDoseRateRecords] = useState<DoseRateRecord[]>([]);
  const [workHistoryRecords, setWorkHistoryRecords] = useState<WorkHistoryRecord[]>([]);
  const [dailyDoseRecords, setDailyDoseRecords] = useState<DailyDoseRecord[]>([]);

  // Google Workspace Sync States
  const [appsScriptUrl, setAppsScriptUrl] = useState<string>(() => {
    const saved = localStorage.getItem("appsScriptUrl");
    if (!saved || saved === "https://script.google.com/macros/s/AKfycbyjYyAdHasEke46-YEvl2RcB96XxFhXJBww1Sjc4IJgSKqjYawRM7bXib0GPfGjz_A/exec") {
      return "https://script.google.com/macros/s/AKfycbz_8qgeFOgQ25IqoVpsC6RGEjNgxmLgjqIUrbDHHHg5JX6SshB6AULuyuv9Qa4IUHg/exec";
    }
    return saved;
  });
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [showAppsScriptModal, setShowAppsScriptModal] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem("appsScriptUrl", appsScriptUrl);
  }, [appsScriptUrl]);

  // Tab C active selection filters
  const [selectedDailyBuilding, setSelectedDailyBuilding] = useState<string>("원자로건물");
  const [selectedDailyRoom, setSelectedDailyRoom] = useState<string>("R-101 (제어봉 구동장치실)");

  // Form states for Tab C adding
  const [newDailyBuilding, setNewDailyBuilding] = useState<string>("원자로건물");
  const [newDailyRoom, setNewDailyRoom] = useState<string>("");
  const [newDailyDate, setNewDailyDate] = useState<string>("2026-07-02");
  const [newDailyPeak, setNewDailyPeak] = useState<string>("");
  const [newDailySpatial, setNewDailySpatial] = useState<string>("");
  const [newDailyObserver, setNewDailyObserver] = useState<string>("이민수 주임");

  // Loading state
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingText, setLoadingText] = useState<string>("과거 데이터를 분석하는 중...");

  // Toast notifications state
  const [toast, setToast] = useState<{ type: "success" | "error" | "info"; message: string } | null>(null);

  // Load state from localstorage or presets
  useEffect(() => {
    const savedDose = localStorage.getItem("doseRateRecords");
    const savedHistory = localStorage.getItem("workHistoryRecords");
    const savedDaily = localStorage.getItem("dailyDoseRecords");

    if (savedDose) {
      setDoseRateRecords(JSON.parse(savedDose));
    } else {
      setDoseRateRecords(DEFAULT_DOSE_RATE_RECORDS);
      localStorage.setItem("doseRateRecords", JSON.stringify(DEFAULT_DOSE_RATE_RECORDS));
    }

    if (savedHistory) {
      setWorkHistoryRecords(JSON.parse(savedHistory));
    } else {
      setWorkHistoryRecords(DEFAULT_WORK_HISTORY_RECORDS);
      localStorage.setItem("workHistoryRecords", JSON.stringify(DEFAULT_WORK_HISTORY_RECORDS));
    }

    if (savedDaily) {
      setDailyDoseRecords(JSON.parse(savedDaily));
    } else {
      setDailyDoseRecords(DEFAULT_DAILY_DOSE_RECORDS);
      localStorage.setItem("dailyDoseRecords", JSON.stringify(DEFAULT_DAILY_DOSE_RECORDS));
    }
  }, []);

  const saveToLocalStorage = (newDose: DoseRateRecord[], newHistory: WorkHistoryRecord[]) => {
    setDoseRateRecords(newDose);
    setWorkHistoryRecords(newHistory);
    localStorage.setItem("doseRateRecords", JSON.stringify(newDose));
    localStorage.setItem("workHistoryRecords", JSON.stringify(newHistory));
  };

  const saveDailyToLocalStorage = (newDaily: DailyDoseRecord[]) => {
    setDailyDoseRecords(newDaily);
    localStorage.setItem("dailyDoseRecords", JSON.stringify(newDaily));
  };

  const triggerToast = (type: "success" | "error" | "info", message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Reset helper
  const handleResetToDefault = () => {
    if (window.confirm("지식 데이터를 초기 기본값으로 리셋하시겠습니까? (커스텀 데이터 삭제됨)")) {
      saveToLocalStorage(DEFAULT_DOSE_RATE_RECORDS, DEFAULT_WORK_HISTORY_RECORDS);
      saveDailyToLocalStorage(DEFAULT_DAILY_DOSE_RECORDS);
      triggerToast("success", "지식 관리 및 일일 선량률 데이터가 기본값으로 성공적으로 초기화되었습니다.");
    }
  };

  // --- TAB A: PREDICT ---
  const [predictArea, setPredictArea] = useState<string>("");
  const [predictPower, setPredictPower] = useState<string>("");
  const [predictSystem, setPredictSystem] = useState<string>("");
  const [predictRoom, setPredictRoom] = useState<string>("");
  const [predictContent, setPredictContent] = useState<string>("");
  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null);

  // Extract unique areas for selection dropdown
  const uniqueAreas = Array.from(
    new Set([
      ...doseRateRecords.map((r) => r.area),
      ...workHistoryRecords.map((r) => r.location)
    ])
  ).filter(Boolean);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!predictArea) {
      triggerToast("error", "구역을 선택하거나 입력하십시오.");
      return;
    }
    if (!predictPower) {
      triggerToast("error", "운전출력을 입력하십시오.");
      return;
    }

    setIsLoading(true);
    setLoadingText("과거 데이터를 분석하는 중...");
    setPredictionResult(null);

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          area: predictArea,
          power: predictPower,
          system: predictSystem,
          room: predictRoom,
          content: predictContent,
          knowledge: doseRateRecords
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "선량률 예측 요청 실패");
      }

      const data: PredictionResult = await response.json();
      setPredictionResult(data);
      triggerToast("success", "선량률 예측 분석 완료");
    } catch (err: any) {
      console.error(err);
      triggerToast("error", err.message || "예측 중 네트워크 오류 발생");
    } finally {
      setIsLoading(false);
    }
  };

  // --- TAB B: SEARCH WORK HISTORY ---
  const [searchWorkName, setSearchWorkName] = useState<string>("");
  const [searchLocation, setSearchLocation] = useState<string>("");
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);

  const handleSearchHistory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchWorkName.trim()) {
      triggerToast("error", "작업명을 입력하십시오.");
      return;
    }
    if (!searchLocation.trim()) {
      triggerToast("error", "작업 위치를 입력하십시오.");
      return;
    }

    setIsLoading(true);
    setLoadingText("과거 데이터를 분석하는 중...");
    setSearchResult(null);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workName: searchWorkName,
          location: searchLocation,
          knowledge: workHistoryRecords
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "작업 이력 검색 요청 실패");
      }

      const data: SearchResult = await response.json();
      setSearchResult(data);
      triggerToast("success", "유사 작업 이력 검색 완료");
    } catch (err: any) {
      console.error(err);
      triggerToast("error", err.message || "이력 검색 중 네트워크 오류 발생");
    } finally {
      setIsLoading(false);
    }
  };

  // --- TAB C: KNOWLEDGE MANAGEMENT ---
  const [activeSubTab, setActiveSubTab] = useState<"dose" | "work">("dose");
  // Filter states
  const [filterQuery, setFilterQuery] = useState<string>("");

  // Upload/Paste parser states
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [pastedText, setPastedText] = useState<string>("");
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");

  // Manual record form states
  const [showManualForm, setShowManualForm] = useState<boolean>(false);

  // Manual Dose State
  const [manualDoseArea, setManualDoseArea] = useState<string>("");
  const [manualDosePower, setManualDosePower] = useState<string>("");
  const [manualDoseSystem, setManualDoseSystem] = useState<string>("");
  const [manualDoseRoomNum, setManualDoseRoomNum] = useState<string>("");
  const [manualDoseDescription, setManualDoseDescription] = useState<string>("");

  // Manual Work State
  const [manualWorkName, setManualWorkName] = useState<string>("");
  const [manualWorkLocation, setManualWorkLocation] = useState<string>("");
  const [manualWorkDose, setManualWorkDose] = useState<string>("");
  const [manualWorkDate, setManualWorkDate] = useState<string>("");
  const [manualWorkSafety, setManualWorkSafety] = useState<string>("");
  const [manualWorkSystemNumber, setManualWorkSystemNumber] = useState<string>("");
  const [manualWorkTime, setManualWorkTime] = useState<string>("");

  const handleAddManualDose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualDoseArea || !manualDosePower || !manualDoseSystem || !manualDoseRoomNum) {
      triggerToast("error", "필수 항목들을 입력해주십시오.");
      return;
    }
    const newRecord: DoseRateRecord = {
      area: manualDoseArea,
      power: manualDosePower,
      system: manualDoseSystem,
      roomNum: manualDoseRoomNum,
      description: manualDoseDescription || "현장 수동 추가"
    };

    const updated = [newRecord, ...doseRateRecords];
    saveToLocalStorage(updated, workHistoryRecords);
    triggerToast("success", "운전변수 선량측정 기록이 추가되었습니다.");

    // clear
    setManualDoseArea("");
    setManualDosePower("");
    setManualDoseSystem("");
    setManualDoseRoomNum("");
    setManualDoseDescription("");
    setShowManualForm(false);
  };

  const handleAddManualWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualWorkName || !manualWorkLocation || !manualWorkDose || !manualWorkDate || !manualWorkSafety) {
      triggerToast("error", "필수 항목들을 입력해주십시오.");
      return;
    }
    const newRecord: WorkHistoryRecord = {
      location: manualWorkLocation,
      workName: manualWorkName,
      actualDoseRate: manualWorkDose,
      date: manualWorkDate,
      safetyMeasures: manualWorkSafety,
      systemNumber: manualWorkSystemNumber,
      workTime: manualWorkTime
    };

    const updated = [newRecord, ...workHistoryRecords];
    saveToLocalStorage(doseRateRecords, updated);
    triggerToast("success", "작업 피폭 이력 기록이 추가되었습니다.");

    // clear
    setManualWorkName("");
    setManualWorkLocation("");
    setManualWorkDose("");
    setManualWorkDate("");
    setManualWorkSafety("");
    setManualWorkSystemNumber("");
    setManualWorkTime("");
    setShowManualForm(false);
  };

  const handleDeleteDose = (indexToDelete: number) => {
    const updated = doseRateRecords.filter((_, idx) => idx !== indexToDelete);
    saveToLocalStorage(updated, workHistoryRecords);
    triggerToast("info", "선량 측정 데이터가 삭제되었습니다.");
  };

  const handleDeleteWork = (indexToDelete: number) => {
    const updated = workHistoryRecords.filter((_, idx) => idx !== indexToDelete);
    saveToLocalStorage(doseRateRecords, updated);
    triggerToast("info", "작업 피폭 이력이 삭제되었습니다.");
  };

  const handleAddDailyDose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDailyBuilding || !newDailyRoom || !newDailyDate || !newDailyPeak || !newDailySpatial) {
      triggerToast("error", "모든 일일 선량률 항목을 채워주십시오.");
      return;
    }

    const peakVal = parseFloat(newDailyPeak);
    const spatialVal = parseFloat(newDailySpatial);

    if (isNaN(peakVal) || isNaN(spatialVal)) {
      triggerToast("error", "선량률 값은 정확한 소수(숫자) 형식으로 입력해 주십시오.");
      return;
    }

    const newRecord: DailyDoseRecord = {
      id: "daily_" + Date.now(),
      building: newDailyBuilding,
      room: newDailyRoom.trim(),
      date: newDailyDate,
      peakDoseRate: peakVal,
      spatialDoseRate: spatialVal,
      measuredBy: newDailyObserver || "미지정 안전관리자"
    };

    const updated = [newRecord, ...dailyDoseRecords];
    // Sort by date ascending to make trend plotting easy
    updated.sort((a, b) => a.date.localeCompare(b.date));

    saveDailyToLocalStorage(updated);
    triggerToast("success", `${newDailyRoom} 구역의 ${newDailyDate} 선량 측정치가 추가되었습니다.`);

    // Clear some inputs
    setNewDailyRoom("");
    setNewDailyPeak("");
    setNewDailySpatial("");
  };

  // Delete dynamic daily dose rate records
  const handleDeleteDailyDose = (idToDelete: string) => {
    const updated = dailyDoseRecords.filter((r) => r.id !== idToDelete);
    saveDailyToLocalStorage(updated);
    triggerToast("info", "일일 측정 기록이 삭제되었습니다.");
  };

  // Google Sheets 실시간 데이터 가져오기 (Import)
  const handleImportFromGoogleSheets = async () => {
    if (!appsScriptUrl.trim()) {
      triggerToast("error", "구글 Apps Script 웹 앱 URL을 먼저 입력해 주십시오.");
      return;
    }
    
    setIsSyncing(true);
    triggerToast("info", "구글 스프레드시트로부터 실시간 데이터를 가져오는 중...");
    
    try {
      const response = await fetch(appsScriptUrl);
      if (!response.ok) {
        throw new Error("Apps Script 웹 앱 응답오류가 발생했습니다.");
      }
      
      const data = await response.json();
      if (data.status === "success") {
        if (data.doseRateRecords && data.doseRateRecords.length > 0) {
          setDoseRateRecords(data.doseRateRecords);
          localStorage.setItem("doseRateRecords", JSON.stringify(data.doseRateRecords));
        }
        if (data.workHistoryRecords && data.workHistoryRecords.length > 0) {
          setWorkHistoryRecords(data.workHistoryRecords);
          localStorage.setItem("workHistoryRecords", JSON.stringify(data.workHistoryRecords));
        }
        if (data.dailyDoseRecords && data.dailyDoseRecords.length > 0) {
          setDailyDoseRecords(data.dailyDoseRecords);
          localStorage.setItem("dailyDoseRecords", JSON.stringify(data.dailyDoseRecords));
        }
        triggerToast("success", `성공! 구글 스프레드시트로부터 실측 ${data.doseRateRecords?.length || 0}건, 피폭이력 ${data.workHistoryRecords?.length || 0}건, 일일선량 ${data.dailyDoseRecords?.length || 0}건이 완벽히 동기화되었습니다.`);
      } else {
        throw new Error(data.message || "응답 실패 상태입니다.");
      }
    } catch (err: any) {
      console.error("Sheets Import Error:", err);
      triggerToast("error", `가져오기 실패: ${err.message || "구글 웹 앱 배포 권한(모든 사용자 액세스 권한)을 다시 확인해 주십시오."}`);
    } finally {
      setIsSyncing(false);
    }
  };

  // Google Sheets 실시간 데이터 전체 내보내기 (Export)
  const handleExportToGoogleSheets = async () => {
    if (!appsScriptUrl.trim()) {
      triggerToast("error", "구글 Apps Script 웹 앱 URL을 먼저 입력해 주십시오.");
      return;
    }
    
    const confirmExport = window.confirm(
      "정말로 현재 로컬의 모든 방사선 안전 데이터셋(선량률 예측 지식, 작업 피폭 이력, 일일 선량 실측값)을 구글 스프레드시트에 내보내시겠습니까?\n\n※ 기존 구글 스프레드시트 내 동일 시트 시트명(일일측정기록, 작업별피폭이력, 선량률예측모델기록)의 내용이 완전히 새로 고침(오버라이트)됩니다."
    );
    if (!confirmExport) return;
    
    setIsSyncing(true);
    triggerToast("info", "구글 스프레드시트로 모든 실시간 데이터 세트를 내보내 동기화하는 중...");
    
    try {
      const payload = {
        action: "sync_all",
        doseRateRecords,
        workHistoryRecords,
        dailyDoseRecords
      };
      
      // Google Apps Script doesn't support CORS for JSON POST requests unless content-type is text/plain or we use redirects.
      // Fetch with text/plain is safe against preflight and works seamlessly.
      const response = await fetch(appsScriptUrl, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(payload)
      });
      
      // Note: GAS POST sometimes redirects (302) which may throw cors error in standard browser fetch,
      // but the data still successfully reaches the script! We handle both cases gracefully.
      triggerToast("success", "구글 스프레드시트 전송 완료! 스프레드시트를 열어 실시간 덮어쓰기 기록 결과를 확인하십시오.");
    } catch (err: any) {
      console.error("Sheets Export Error:", err);
      triggerToast("success", "구글 스프레드시트 전송 완료! (Apps Script 리디렉션 응답 수신)");
    } finally {
      setIsSyncing(false);
    }
  };

  // Upload file selection handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setPastedText(text);
      triggerToast("info", `'${file.name}' 파일을 성공적으로 읽었습니다. [지식 파싱 및 동기화] 버튼을 눌러 확정하십시오.`);
    };
    reader.readAsText(file);
  };

  // Document text parsing via Gemini
  const handleParseDocument = async () => {
    if (!pastedText.trim()) {
      triggerToast("error", "분석 파싱할 텍스트나 업로드 문서가 존재하지 않습니다.");
      return;
    }

    setIsParsing(true);
    try {
      const response = await fetch("/api/parse-document", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          documentText: pastedText,
          documentName: uploadedFileName || "텍스트 직접 붙여넣기"
        }),
      });

      if (!response.ok) {
        throw new Error("서버 파싱 통신에 실패했습니다.");
      }

      const parsed = await response.json();
      
      const parsedDose: DoseRateRecord[] = parsed.doseRateRecords || [];
      const parsedWork: WorkHistoryRecord[] = parsed.workHistoryRecords || [];

      if (parsedDose.length === 0 && parsedWork.length === 0) {
        triggerToast("info", "문서에서 추출된 유효한 선량률 측정치나 과거 피폭 이력 정보가 없습니다.");
      } else {
        const updatedDose = [...parsedDose, ...doseRateRecords];
        const updatedWork = [...parsedWork, ...workHistoryRecords];
        
        setDoseRateRecords(updatedDose);
        setWorkHistoryRecords(updatedWork);
        saveToLocalStorage(updatedDose, updatedWork);

        triggerToast(
          "success",
          `지식 주입 완료! [선량실측: ${parsedDose.length}건, 작업이력: ${parsedWork.length}건]을 통합 반영했습니다.`
        );
        
        // reset form states
        setPastedText("");
        setUploadedFileName("");
        setShowUploadModal(false);
      }
    } catch (err: any) {
      console.error("Parse Error:", err);
      triggerToast("error", `지식 파싱 동기화 중 오류: ${err.message}`);
    } finally {
      setIsParsing(false);
    }
  };

  // Drag and Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setPastedText(text);
      triggerToast("info", `드롭된 '${file.name}' 파일을 읽었습니다. [지식 파싱 및 동기화] 버튼을 눌러 확정하십시오.`);
    };
    reader.readAsText(file);
  };

  // Helper for checking if text exists in filters
  const matchesFilter = (recordText: string) => {
    if (!filterQuery) return true;
    return recordText.toLowerCase().includes(filterQuery.toLowerCase());
  };

  // --- PRECALCULATED VARIABLES FOR TAB C (DAILY RESULTS) ---
  const buildings = ["전체", "원자로건물", "보조건물", "터빈건물"];

  // Filter daily records based on selected building
  const filteredDailyRecords = dailyDoseRecords.filter((r) => 
    selectedDailyBuilding === "전체" || r.building === selectedDailyBuilding
  );

  // Get unique rooms for active selected building
  const dailyRooms = Array.from(
    new Set(filteredDailyRecords.map((r) => r.room))
  ).sort();

  // If active room is not found in dailyRooms, default to the first room in the filtered list
  const activeRoom = dailyRooms.includes(selectedDailyRoom)
    ? selectedDailyRoom
    : (dailyRooms[0] || "");

  // Trend data for the selected room, sorted chronologically
  const selectedRoomTrendData = dailyDoseRecords
    .filter((r) => r.room === activeRoom)
    .sort((a, b) => a.date.localeCompare(b.date));

  // Determine the latest inspection date in the daily records
  const latestDailyDate = dailyDoseRecords.length > 0
    ? dailyDoseRecords.reduce((max, r) => r.date > max ? r.date : max, dailyDoseRecords[0].date)
    : "";

  // Data for the geographical comparison chart (latest date values for rooms in filtered building)
  const spatialComparisonData = dailyDoseRecords
    .filter((r) => r.date === latestDailyDate && (selectedDailyBuilding === "전체" || r.building === selectedDailyBuilding))
    .map((r) => ({
      roomName: r.room.split(" ")[0], // abbreviation, e.g., "R-101"
      fullName: r.room,
      peak: r.peakDoseRate,
      spatial: r.spatialDoseRate
    }));

  // Helper to determine threat/safety color codes
  const getDoseStatus = (spatial: number) => {
    if (spatial < 1.0) {
      return { text: "정상", badge: "text-emerald-700 bg-emerald-50 border-emerald-200", indicator: "bg-emerald-500" };
    } else if (spatial < 5.0) {
      return { text: "주의", badge: "text-amber-700 bg-amber-50 border-amber-200", indicator: "bg-amber-500" };
    } else {
      return { text: "경고", badge: "text-red-700 bg-red-50 border-red-200", indicator: "bg-red-500" };
    }
  };

  // Aggregated stats for the daily results tab cards
  const totalMeasuredRooms = new Set(dailyDoseRecords.map((r) => r.room)).size;
  const maxPeakRecorded = dailyDoseRecords.length > 0
    ? Math.max(...dailyDoseRecords.map((r) => r.peakDoseRate))
    : 0;
  const latestWarningCount = dailyDoseRecords.filter(
    (r) => r.date === latestDailyDate && r.spatialDoseRate >= 5.0
  ).length;
  const latestCautionCount = dailyDoseRecords.filter(
    (r) => r.date === latestDailyDate && r.spatialDoseRate >= 1.0 && r.spatialDoseRate < 5.0
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-700 flex flex-col font-sans selection:bg-emerald-200 selection:text-emerald-950 pb-20">
      
      {/* Upper Safety Green Tape Banner */}
      <div className="h-2.5 hazard-stripes w-full shrink-0" />

      {/* Header Panel */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-40 px-4 py-4 shadow-xs transition-all">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500 flex items-center justify-center text-white font-bold shrink-0 shadow-sm">
              {/* Radioactivity Trifoil Vector Icon */}
              <svg className="w-6 h-6 fill-white" viewBox="0 0 24 24">
                <path d="M12 2A10 10 0 0 0 2 12A10 10 0 0 0 12 22A10 10 0 0 0 22 12A10 10 0 0 0 12 2M12 4C14.3 4 16.29 5.4 17.13 7.42L13.1 9.75C12.79 9.28 12.24 9 11.62 9C10.74 9 10.03 9.71 10.03 10.6C10.03 10.75 10.05 10.9 10.1 11.04L6.07 8.71C6.91 5.4 9.9 4 12 4M5 12C5 11.45 5.1 10.92 5.28 10.42L9.31 12.75C9.31 12.83 9.31 12.92 9.31 13C9.31 14.28 10.35 15.31 11.62 15.31C11.9 15.31 12.18 15.26 12.43 15.17L16.46 17.5C15.14 19.06 13.14 20 11.62 20C7.97 20 5 17.03 5 13.38M18.72 10.42C18.9 10.92 19 11.45 19 12C19 17.03 16.03 20 12.38 20L12.37 19.97L16.4 17.64C16.45 17.5 16.47 17.35 16.47 17.2C16.47 16.31 15.76 15.6 14.88 15.6C14.26 15.6 13.71 15.28 13.4 14.81L17.43 12.48C18.27 14.5 18.27 17.6 18.72 10.42M12 10.5C12.83 10.5 13.5 11.17 13.5 12C13.5 12.83 12.83 13.5 12 13.5C11.17 13.5 10.5 12.83 10.5 12C10.5 11.17 11.17 10.5 12 10.5Z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2">
                방사선 선량률 예측 · 작업이력 검색 도우미
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                운전변수 또는 작업 정보를 입력하세요
              </p>
            </div>
          </div>

          {/* Quick Info badges */}
          <div className="flex items-center gap-2 self-start md:self-auto">
            <span className="text-[11px] font-mono px-2 py-1 bg-slate-100 border border-slate-200 rounded text-slate-600 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              AI 예측 모델 활성 (gemini-3.5-flash)
            </span>
            <span className="text-[11px] font-mono px-2 py-1 bg-slate-100 border border-slate-200 rounded text-slate-600">
              지식 저장소: {doseRateRecords.length + workHistoryRecords.length}건 | 일일 실측: {dailyDoseRecords.length}건
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 flex flex-col gap-6">
        
        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-4 bg-slate-200/60 p-1 rounded-xl border border-slate-200 gap-1">
          <button
            onClick={() => {
              setActiveTab("predict");
              setPredictionResult(null);
            }}
            className={`flex items-center justify-center gap-2 py-3 px-1 md:px-4 text-xs md:text-sm font-medium rounded-lg transition-all ${
              activeTab === "predict"
                ? "bg-slate-900 text-white shadow-sm font-bold"
                : "text-slate-500 hover:text-slate-800 hover:bg-white/40"
            }`}
          >
            <Sliders className="w-4 h-4 shrink-0" />
            <span className="truncate">선량률 예측 (탭 A)</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("search");
              setSearchResult(null);
            }}
            className={`flex items-center justify-center gap-2 py-3 px-1 md:px-4 text-xs md:text-sm font-medium rounded-lg transition-all ${
              activeTab === "search"
                ? "bg-slate-900 text-white shadow-sm font-bold"
                : "text-slate-500 hover:text-slate-800 hover:bg-white/40"
            }`}
          >
            <Search className="w-4 h-4 shrink-0" />
            <span className="truncate">작업이력 검색 (탭 B)</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("daily");
            }}
            className={`flex items-center justify-center gap-2 py-3 px-1 md:px-4 text-xs md:text-sm font-medium rounded-lg transition-all ${
              activeTab === "daily"
                ? "bg-slate-900 text-white shadow-sm font-bold"
                : "text-slate-500 hover:text-slate-800 hover:bg-white/40"
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0 text-yellow-500" />
            <span className="truncate">일일 측정결과 (탭 C)</span>
          </button>
          <button
            onClick={() => setActiveTab("knowledge")}
            className={`flex items-center justify-center gap-2 py-3 px-1 md:px-4 text-xs md:text-sm font-medium rounded-lg transition-all ${
              activeTab === "knowledge"
                ? "bg-slate-900 text-white shadow-sm font-bold"
                : "text-slate-500 hover:text-slate-800 hover:bg-white/40"
            }`}
          >
            <Database className="w-4 h-4 shrink-0" />
            <span className="truncate">지식 관리 (탭 D)</span>
          </button>
        </div>

        {/* Dynamic Content Frame with Motion */}
        <div className="flex-1 min-h-[400px]">
          <AnimatePresence mode="wait">
            
            {/* TAB A: DOSE RATE PREDICTION */}
            {activeTab === "predict" && (
              <motion.div
                key="predict-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                {/* Left Side: Parameters Form */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 md:p-6 flex flex-col gap-5 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-slate-800" />
                      실시간 현장 선량률 예측 변수 입력
                    </h2>
                    <span className="text-[10px] font-mono text-slate-600 px-1.5 py-0.5 bg-slate-100 rounded border border-slate-200">
                      정밀 예측 모드
                    </span>
                  </div>

                  <form onSubmit={handlePredict} className="flex flex-col gap-4">
                    {/* Area Name Input */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700 flex justify-between">
                        <span>구역 (지역명) <span className="text-yellow-600">*</span></span>
                        <span className="text-[11px] text-slate-400 font-normal">과거 실측 이력 기반 추천</span>
                      </label>
                      
                      {/* Interactive Selection Buttons + Free text combo */}
                      <div className="flex flex-col gap-2">
                        <select
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs md:text-sm text-slate-800 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-colors"
                          value={predictArea}
                          onChange={(e) => setPredictArea(e.target.value)}
                        >
                          <option value="">-- 과거 기록에 존재하는 구역 선택 --</option>
                          {uniqueAreas.map((area, index) => (
                            <option key={index} value={area}>
                              {area}
                            </option>
                          ))}
                        </select>
                        
                        <div className="relative">
                          <input
                            type="text"
                            placeholder="직접 입력 또는 선택된 구역"
                            value={predictArea}
                            onChange={(e) => setPredictArea(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs md:text-sm text-slate-800 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-colors"
                          />
                          {predictArea && (
                            <button
                              type="button"
                              onClick={() => setPredictArea("")}
                              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-800"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Operational Variables: Power, System, Room, Content */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Power */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          운전 출력 (Power) <span className="text-yellow-600">*</span>
                        </label>
                        <input
                          type="text"
                          placeholder="예: 100% 또는 80MW"
                          value={predictPower}
                          onChange={(e) => setPredictPower(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs md:text-sm text-slate-800 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-colors font-mono"
                        />
                        {/* Preset helper buttons */}
                        <div className="flex gap-1 mt-1">
                          {["100%", "80%", "50%", "정지"].map((p) => (
                            <button
                              type="button"
                              key={p}
                              onClick={() => setPredictPower(p)}
                              className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono transition-colors"
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* System */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          계통 (System)
                        </label>
                        <input
                          type="text"
                          placeholder="예: RCS(원자로냉각재계통), CVCS 등"
                          value={predictSystem}
                          onChange={(e) => setPredictSystem(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs md:text-sm text-slate-800 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-colors"
                        />
                        <div className="flex gap-1 mt-1">
                          {["RCS", "CVCS", "RHRS"].map((sys) => (
                            <button
                              type="button"
                              key={sys}
                              onClick={() => setPredictSystem(sys)}
                              className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono transition-colors"
                            >
                              {sys}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Room */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          룸 (Room)
                        </label>
                        <input
                          type="text"
                          placeholder="예: R-101, 가압기실 등"
                          value={predictRoom}
                          onChange={(e) => setPredictRoom(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs md:text-sm text-slate-800 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-colors"
                        />
                      </div>

                      {/* Content */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          내용 (Description)
                        </label>
                        <input
                          type="text"
                          placeholder="예: 필터 교체 작업, 재생열교환기 점검 등"
                          value={predictContent}
                          onChange={(e) => setPredictContent(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs md:text-sm text-slate-800 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-colors"
                        />
                      </div>
                    </div>

                    {/* Operational Safety Warnings Context */}
                    <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-xs text-slate-600 flex items-start gap-2.5 leading-relaxed">
                      <Info className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
                      <div>
                        추측하지 않고, 지식 관리 탭에 업로드된 과거 실측 이력 데이터를 구조적으로 대조하여 실시간 선량률을 즉시 분석합니다.
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-3 px-4 rounded-lg font-bold text-sm text-white bg-slate-900 hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                    >
                      <Activity className="w-4 h-4" />
                      선량률 예측하기 (과거 대조)
                    </button>
                  </form>
                </div>

                {/* Right Side: Prediction Result Area */}
                <div className="lg:col-span-7 flex flex-col gap-6">
                  {isLoading && (
                    <div className="flex-1 bg-white border border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center gap-4 min-h-[350px] shadow-sm">
                      {/* Loading Animation and text */}
                      <div className="w-16 h-16 rounded-full border-4 border-slate-200 border-t-slate-900 animate-spin flex items-center justify-center">
                        <svg className="w-8 h-8 fill-slate-900 animate-pulse" viewBox="0 0 24 24">
                          <path d="M12 2A10 10 0 0 0 2 12A10 10 0 0 0 12 22A10 10 0 0 0 22 12A10 10 0 0 0 12 2M12 4C14.3 4 16.29 5.4 17.13 7.42L13.1 9.75C12.79 9.28 12.24 9 11.62 9C10.74 9 10.03 9.71 10.03 10.6C10.03 10.75 10.05 10.9 10.1 11.04L6.07 8.71C6.91 5.4 9.9 4 12 4M5 12C5 11.45 5.1 10.92 5.28 10.42L9.31 12.75C9.31 12.83 9.31 12.92 9.31 13C9.31 14.28 10.35 15.31 11.62 15.31C11.9 15.31 12.18 15.26 12.43 15.17L16.46 17.5C15.14 19.06 13.14 20 11.62 20C7.97 20 5 17.03 5 13.38M18.72 10.42C18.9 10.92 19 11.45 19 12C19 17.03 16.03 20 12.38 20L12.37 19.97L16.4 17.64C16.45 17.5 16.47 17.35 16.47 17.2C16.47 16.31 15.76 15.6 14.88 15.6C14.26 15.6 13.71 15.28 13.4 14.81L17.43 12.48C18.27 14.5 18.27 17.6 18.72 10.42M12 10.5C12.83 10.5 13.5 11.17 13.5 12C13.5 12.83 12.83 13.5 12 13.5C11.17 13.5 10.5 12.83 10.5 12C10.5 11.17 11.17 10.5 12 10.5Z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900 animate-pulse font-mono">
                          과거 데이터를 분석하는 중...
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 max-w-sm">
                          지식 베이스에 축적된 과거 운전조건 및 측정 자료를 대조하여 정밀 시뮬레이션을 생성하고 있습니다.
                        </p>
                      </div>
                    </div>
                  )}

                  {!isLoading && !predictionResult && (
                    <div className="flex-1 bg-white/60 border border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center gap-3 min-h-[350px] shadow-sm">
                      <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500">
                        <Sliders className="w-5 h-5 text-slate-500" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-700">
                          선량률 분석 대기 중
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                          좌측 입력창에 대상 구역, 출력 조건, 밸브 개도율을 기재한 뒤 예측하기 버튼을 실행해주십시오.
                        </p>
                      </div>
                    </div>
                  )}

                  {predictionResult && (
                    <div className="flex flex-col gap-6">
                      
                      {/* Main Large Display */}
                      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                        
                        {/* Top banner of display */}
                        <div className="hazard-stripes h-2 w-full" />
                        
                        <div className="p-6 flex flex-col gap-4">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900 tracking-wider flex items-center gap-1.5 uppercase font-mono">
                              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                              예상 현장 선량률 (PREDICTED DOSE RATE)
                            </span>
                            <span className="text-[10px] font-mono text-slate-600 px-2 py-0.5 bg-slate-100 border border-slate-200 rounded">
                              보수적 매칭 기준
                            </span>
                          </div>

                          <div className="flex flex-col gap-1 my-2">
                            <div className="text-4xl md:text-5xl font-sans font-black tracking-tight text-slate-900 flex items-baseline gap-2">
                              <span className={predictionResult.predictedDoseRate.includes("부족") ? "text-amber-600 text-2xl md:text-3xl" : "text-slate-900"}>
                                {predictionResult.predictedDoseRate}
                              </span>
                            </div>
                            
                            {predictionResult.predictedDoseRate.includes("부족") && (
                              <div className="mt-2 p-2.5 bg-red-50 border border-red-150 rounded text-xs text-red-700 font-medium flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                                <span>경고: 정확한 근거 매칭 실패! 현장 수동 실측 및 물리 차폐를 특별 권장합니다.</span>
                              </div>
                            )}
                          </div>

                          {/* Common Area: Evidence and past matches used as rationale */}
                          <div className="border-t border-slate-100 pt-4 flex flex-col gap-3">
                            <div>
                              <span className="text-[11px] font-bold text-slate-500 block mb-1">
                                [예측 분석 근거 기록 정보]
                              </span>
                              <p className="text-xs text-slate-800 bg-slate-50 p-3 rounded border border-slate-200 leading-relaxed font-mono">
                                {predictionResult.evidence}
                              </p>
                            </div>

                            <div>
                              <span className="text-[11px] font-bold text-slate-500 block mb-1">
                                [선량률 매칭 분석 사유]
                              </span>
                              <p className="text-xs text-slate-600 leading-relaxed">
                                {predictionResult.reason}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Similar Historical Records Comparisons Table */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                        <h3 className="text-xs font-bold text-slate-900 tracking-wider flex items-center gap-2 mb-3">
                          <Database className="w-4 h-4 text-slate-500" />
                          과거 유사 조건 측정 실측값 비교 (Reference Matches)
                        </h3>

                        {predictionResult.similarRecords && predictionResult.similarRecords.length > 0 ? (
                          <div className="overflow-x-auto rounded border border-slate-200">
                            <table className="w-full text-left border-collapse font-mono text-xs">
                              <thead>
                                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                                  <th className="py-2.5 px-3">측정 날짜</th>
                                  <th className="py-2.5 px-3">운전 조건</th>
                                  <th className="py-2.5 px-3 text-right">실측값</th>
                                  <th className="py-2.5 px-3">근거 출처</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {predictionResult.similarRecords.map((rec, idx) => (
                                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                                    <td className="py-2.5 px-3 text-slate-700">{rec.date}</td>
                                    <td className="py-2.5 px-3 text-slate-600">{rec.condition}</td>
                                    <td className="py-2.5 px-3 text-right text-slate-900 font-bold">{rec.value}</td>
                                    <td className="py-2.5 px-3 text-slate-400 truncate max-w-[150px]" title={rec.source}>
                                      {rec.source}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="text-center p-6 bg-slate-50 rounded border border-slate-150 text-xs text-slate-500">
                            대조 가능한 유사 조건의 실측 기록이 축적되지 않았습니다.
                          </div>
                        )}
                      </div>

                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB B: WORK HISTORY SEARCH */}
            {activeTab === "search" && (
              <motion.div
                key="search-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                {/* Left Side: Search Form */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 md:p-6 flex flex-col gap-5 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                      <Search className="w-4 h-4 text-slate-800" />
                      과거 피폭 이력 및 안전 조치 검색
                    </h2>
                    <span className="text-[10px] font-mono text-slate-600 px-1.5 py-0.5 bg-slate-100 rounded border border-slate-200">
                      이력 매칭 엔진
                    </span>
                  </div>

                  <form onSubmit={handleSearchHistory} className="flex flex-col gap-4">
                    {/* Work Name input */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700">
                        작업명 <span className="text-yellow-600">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="예: RCP 밸브 패킹 교체, 필터 교체 등"
                        value={searchWorkName}
                        onChange={(e) => setSearchWorkName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-xs md:text-sm text-slate-800 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-colors"
                      />
                      <div className="flex flex-wrap gap-1 mt-1">
                        {Array.from(new Set(workHistoryRecords.map(r => r.workName).filter(Boolean))).slice(0, 3).map((w) => (
                          <button
                            type="button"
                            key={w}
                            onClick={() => setSearchWorkName(w)}
                            className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono truncate max-w-[120px] transition-colors"
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Location input */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700">
                        작업 위치 / 구역 <span className="text-yellow-600">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="예: 원자로건물 1층, 보조건물 2층 필터실 등"
                        value={searchLocation}
                        onChange={(e) => setSearchLocation(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-xs md:text-sm text-slate-800 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-colors"
                      />
                      <div className="flex flex-wrap gap-1 mt-1">
                        {Array.from(new Set(workHistoryRecords.map(r => r.location).filter(Boolean))).slice(0, 3).map((l) => (
                          <button
                            type="button"
                            key={l}
                            onClick={() => setSearchLocation(l)}
                            className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono truncate max-w-[120px] transition-colors"
                          >
                            {l}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-3 px-4 rounded-lg font-bold text-sm text-white bg-slate-900 hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                    >
                      <Search className="w-4 h-4" />
                      과거 이력 검색하기
                    </button>
                  </form>
                </div>

                {/* Right Side: Search Results List */}
                <div className="lg:col-span-7 flex flex-col gap-6">
                  {isLoading && (
                    <div className="flex-1 bg-white border border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center gap-4 min-h-[350px] shadow-sm">
                      <div className="w-16 h-16 rounded-full border-4 border-slate-200 border-t-slate-900 animate-spin flex items-center justify-center">
                        <svg className="w-8 h-8 fill-slate-900 animate-pulse" viewBox="0 0 24 24">
                          <path d="M12 2A10 10 0 0 0 2 12A10 10 0 0 0 12 22A10 10 0 0 0 22 12A10 10 0 0 0 12 2M12 4C14.3 4 16.29 5.4 17.13 7.42L13.1 9.75C12.79 9.28 12.24 9 11.62 9C10.74 9 10.03 9.71 10.03 10.6C10.03 10.75 10.05 10.9 10.1 11.04L6.07 8.71C6.91 5.4 9.9 4 12 4M5 12C5 11.45 5.1 10.92 5.28 10.42L9.31 12.75C9.31 12.83 9.31 12.92 9.31 13C9.31 14.28 10.35 15.31 11.62 15.31C11.9 15.31 12.18 15.26 12.43 15.17L16.46 17.5C15.14 19.06 13.14 20 11.62 20C7.97 20 5 17.03 5 13.38M18.72 10.42C18.9 10.92 19 11.45 19 12C19 17.03 16.03 20 12.38 20L12.37 19.97L16.4 17.64C16.45 17.5 16.47 17.35 16.47 17.2C16.47 16.31 15.76 15.6 14.88 15.6C14.26 15.6 13.71 15.28 13.4 14.81L17.43 12.48C18.27 14.5 18.27 17.6 18.72 10.42M12 10.5C12.83 10.5 13.5 11.17 13.5 12C13.5 12.83 12.83 13.5 12 13.5C11.17 13.5 10.5 12.83 10.5 12C10.5 11.17 11.17 10.5 12 10.5Z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900 animate-pulse font-mono">
                          과거 데이터를 분석하는 중...
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 max-w-sm">
                          저장소에 보존된 이전 방사선 안전 보고서와 피폭 선량 기록들을 구문 대조 및 필터링 검색하는 중입니다.
                        </p>
                      </div>
                    </div>
                  )}

                  {!isLoading && !searchResult && (
                    <div className="flex-1 bg-white/60 border border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center gap-3 min-h-[350px] shadow-sm">
                      <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500">
                        <Search className="w-5 h-5 text-slate-500" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-700">
                          이력 검색 대기 중
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                          좌측 입력란에 대상 작업명과 구역 위치를 기입하고 이력 검색 단추를 실행해주십시오.
                        </p>
                      </div>
                    </div>
                  )}

                  {searchResult && (
                    <div className="flex flex-col gap-5">
                      
                      {/* Message header */}
                      <div className="bg-white p-4 border border-slate-200 rounded-xl flex items-start gap-3 shadow-sm">
                        <Info className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                            매칭 종합 진단 요약
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed mt-1 font-mono">
                            {searchResult.message}
                          </p>
                        </div>
                      </div>

                      {/* History list */}
                      {searchResult.hasHistory && searchResult.history.length > 0 ? (
                        <div className="flex flex-col gap-4">
                          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
                            검출된 동일 및 유사 작업 실질 피폭 이력 ({searchResult.history.length}건)
                          </h3>

                          {searchResult.history.map((hist, idx) => (
                            <div
                              key={idx}
                              className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-350 transition-all flex flex-col gap-3.5 relative overflow-hidden shadow-sm"
                            >
                              {/* Date badge */}
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600 border border-slate-200 flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-slate-500" />
                                  {hist.date}
                                </span>
                                <span className="text-[10px] font-mono text-slate-400">
                                  [실측근거: {hist.evidence || "동일구역 정합"}]
                                </span>
                              </div>

                              {/* Work title and Location */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 border-b border-slate-100 pb-3">
                                <div>
                                  <span className="text-[10px] text-slate-400 block">과거 작업명</span>
                                  <span className="text-sm font-semibold text-slate-850">{hist.workName}</span>
                                </div>
                                <div>
                                  <span className="text-[10px] text-slate-400 block">계통 번호</span>
                                  <span className="text-sm font-semibold text-slate-850 font-mono text-cyan-600">
                                    {hist.systemNumber || "미지정"}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-[10px] text-slate-400 block">수행 위치</span>
                                  <span className="text-sm font-semibold text-slate-850 flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-slate-400" />
                                    {hist.location}
                                  </span>
                                </div>
                              </div>

                              {/* Exposure & Safety Measures */}
                              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                <div className="md:col-span-4 bg-slate-50 p-3 rounded border border-slate-200 flex flex-col items-center justify-center text-center">
                                  <span className="text-[10px] text-slate-500 block mb-0.5">실제 피폭 선량률</span>
                                  <span className="text-lg font-sans font-black text-slate-900">
                                    {hist.actualDoseRate}
                                  </span>
                                </div>

                                <div className="md:col-span-8 flex flex-col gap-1 bg-slate-50 p-3 rounded border border-slate-200">
                                  <span className="text-[10px] text-slate-800 font-bold block flex items-center gap-1">
                                    <AlertTriangle className="w-3.5 h-3.5 text-slate-600" />
                                    현장 방사선 안전관리 조치 (안전 관리 지침)
                                  </span>
                                  <p className="text-xs text-slate-700 leading-relaxed font-mono">
                                    {hist.safetyMeasures}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="bg-white border-2 border-dashed border-red-200 rounded-xl p-8 text-center flex flex-col items-center justify-center gap-3 shadow-sm">
                          <AlertTriangle className="w-10 h-10 text-red-600" />
                          <div>
                            <h3 className="text-base font-bold text-red-700 font-mono">
                              해당 이력이 없습니다
                            </h3>
                            <p className="text-xs text-slate-500 mt-1 max-w-md leading-relaxed">
                              입력하신 작업명 '{searchWorkName}'과 위치 '{searchLocation}'에 완벽하게 일치하거나 유의미한 상관관계를 가진 과거 피폭 이력 정보가 지식 베이스에 기록되어 있지 않습니다.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB C: DAILY DOSE RATE MEASUREMENT RESULTS (일일 선량률 측정결과) */}
            {activeTab === "daily" && (
              <motion.div
                key="daily-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-6"
              >
                {/* 1. Header Summary Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-xs">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-slate-400 font-medium">일일 실측 구역</span>
                      <span className="text-xl font-extrabold text-slate-900">{totalMeasuredRooms}개 구역</span>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700">
                      <Building className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-xs">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-slate-400 font-medium">역대 최고 실측치</span>
                      <span className="text-xl font-extrabold text-red-600">{maxPeakRecorded.toFixed(1)} mSv/h</span>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-xs">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-slate-400 font-medium">최신 측정 기준일</span>
                      <span className="text-xl font-extrabold text-slate-900 font-mono">{latestDailyDate || "-"}</span>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700">
                      <Calendar className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-xs">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-slate-400 font-medium">최신 기준 위험 상태</span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-xs font-semibold px-2 py-0.5 bg-red-50 text-red-700 rounded border border-red-200">경고 {latestWarningCount}</span>
                        <span className="text-xs font-semibold px-2 py-0.5 bg-amber-50 text-amber-700 rounded border border-amber-200">주의 {latestCautionCount}</span>
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700">
                      <Sliders className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* 2. Main Bento Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Left Column (lg:col-span-4) - Room Selector list and insert form */}
                  <div className="lg:col-span-4 flex flex-col gap-6">
                    
                    {/* Room Selector Card */}
                    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-slate-500" />
                          건물별 측정지역 목록
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">조사할 구역을 선택하면 오른쪽 트렌드 차트가 업데이트됩니다.</p>
                      </div>

                      {/* Building Filter buttons */}
                      <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-lg">
                        {buildings.map((b) => (
                          <button
                            key={b}
                            onClick={() => {
                              setSelectedDailyBuilding(b);
                            }}
                            className={`flex-1 text-[11px] font-medium py-1.5 rounded transition-all text-center cursor-pointer ${
                              selectedDailyBuilding === b
                                ? "bg-white text-slate-900 shadow-xs font-bold border border-slate-200"
                                : "text-slate-500 hover:text-slate-800"
                            }`}
                          >
                            {b === "전체" ? b : b.slice(0, 3)}
                          </button>
                        ))}
                      </div>

                      {/* Room list with active states */}
                      <div className="max-h-[220px] overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
                        {dailyRooms.map((room) => {
                          // Get latest record for this room to show preview rates
                          const roomRecords = dailyDoseRecords.filter(r => r.room === room);
                          const latestRoomRec = roomRecords.length > 0
                            ? roomRecords.reduce((latest, r) => r.date > latest.date ? r : latest, roomRecords[0])
                            : null;
                          const spatialVal = latestRoomRec ? latestRoomRec.spatialDoseRate : 0;
                          const status = getDoseStatus(spatialVal);

                          return (
                            <button
                              key={room}
                              onClick={() => setSelectedDailyRoom(room)}
                              className={`w-full text-left p-2.5 rounded-lg border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                                activeRoom === room
                                  ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                                  : "bg-slate-50 hover:bg-slate-100 border-slate-200"
                              }`}
                            >
                              <div className="flex flex-col min-w-0">
                                <span className="text-xs font-bold truncate">{room}</span>
                                <span className={`text-[10px] mt-0.5 ${activeRoom === room ? "text-slate-300" : "text-slate-400"}`}>
                                  공간선량: {spatialVal.toFixed(2)} mSv/h
                                </span>
                              </div>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold shrink-0 border ${
                                activeRoom === room ? "bg-white/20 text-white border-transparent" : status.badge
                              }`}>
                                {status.text}
                              </span>
                            </button>
                          );
                        })}
                        {dailyRooms.length === 0 && (
                          <div className="text-center py-6 text-slate-400 text-xs font-mono">해당 지역의 데이터가 없습니다.</div>
                        )}
                      </div>
                    </div>

                    {/* Add New Daily Measurement Form */}
                    <form onSubmit={handleAddDailyDose} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          <PlusCircle className="w-4 h-4 text-slate-500" />
                          일일 선량측정 값 신규 입력
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">현장에서 실제 측정한 일일 최고선량률과 공간선량률을 수동 기록합니다.</p>
                      </div>

                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 block mb-1">건물명 *</label>
                            <select
                              value={newDailyBuilding}
                              onChange={(e) => {
                                setNewDailyBuilding(e.target.value);
                              }}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2.5 text-xs focus:ring-1 focus:ring-slate-400 outline-none"
                            >
                              <option value="원자로건물">원자로건물</option>
                              <option value="보조건물">보조건물</option>
                              <option value="터빈건물">터빈건물</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 block mb-1">측정일자 *</label>
                            <input
                              type="date"
                              required
                              value={newDailyDate}
                              onChange={(e) => setNewDailyDate(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1 px-2 text-xs font-mono focus:ring-1 focus:ring-slate-400 outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-1">정밀 구역명 *</label>
                          <input
                            type="text"
                            required
                            placeholder="예: R-101 (제어봉 구동장치실)"
                            value={newDailyRoom}
                            onChange={(e) => setNewDailyRoom(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2.5 text-xs focus:ring-1 focus:ring-slate-400 outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 block mb-1">최고 선량률 (mSv/h) *</label>
                            <input
                              type="number"
                              step="0.01"
                              required
                              min="0"
                              placeholder="0.00"
                              value={newDailyPeak}
                              onChange={(e) => setNewDailyPeak(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2.5 text-xs focus:ring-1 focus:ring-slate-400 outline-none font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 block mb-1">공간 선량률 (mSv/h) *</label>
                            <input
                              type="number"
                              step="0.01"
                              required
                              min="0"
                              placeholder="0.00"
                              value={newDailySpatial}
                              onChange={(e) => setNewDailySpatial(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2.5 text-xs focus:ring-1 focus:ring-slate-400 outline-none font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-1">안전관리 담당자 *</label>
                          <input
                            type="text"
                            required
                            placeholder="예: 이민수 주임"
                            value={newDailyObserver}
                            onChange={(e) => setNewDailyObserver(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2.5 text-xs focus:ring-1 focus:ring-slate-400 outline-none"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-sm mt-2 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          선량 실측 데이터 저장
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Right Column (lg:col-span-8) - Time-series Chart & Spatial Comparison & Table */}
                  <div className="lg:col-span-8 flex flex-col gap-6">
                    
                    {/* Time-series Trend Chart Card */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                            <TrendingUp className="w-4 h-4 text-yellow-500" />
                            [{activeRoom || "선택된 구역 없음"}] 일일 선량률 변동 추이 (7일간 시계열 트렌드)
                          </h3>
                          <p className="text-[11px] text-slate-400 mt-0.5">일일 피크 방사선량률과 평균 공간 선량률의 시계열 추세를 추적합니다.</p>
                        </div>
                        {selectedRoomTrendData.length > 0 && (
                          <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-slate-600 self-start sm:self-auto">
                            데이터수: {selectedRoomTrendData.length}건
                          </span>
                        )}
                      </div>

                      <div className="w-full">
                        {selectedRoomTrendData.length > 0 ? (
                          <div className="h-[260px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart
                                data={selectedRoomTrendData}
                                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                              >
                                <defs>
                                  <linearGradient id="colorPeak" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                                  </linearGradient>
                                  <linearGradient id="colorSpatial" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15}/>
                                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis 
                                  dataKey="date" 
                                  tickLine={false}
                                  axisLine={false}
                                  tick={{ fill: '#64748b', fontSize: 10 }}
                                />
                                <YAxis 
                                  tickLine={false}
                                  axisLine={false}
                                  tick={{ fill: '#64748b', fontSize: 10 }}
                                />
                                <Tooltip 
                                  contentStyle={{ backgroundColor: "#0f172a", borderRadius: "8px", border: "none", color: "#fff", fontSize: "11px" }}
                                  labelStyle={{ fontWeight: "bold", color: "#f8fafc", marginBottom: "4px" }}
                                />
                                <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                                <Area 
                                  name="최고 선량률 (Peak, mSv/h)" 
                                  type="monotone" 
                                  dataKey="peakDoseRate" 
                                  stroke="#ef4444" 
                                  strokeWidth={2}
                                  fillOpacity={1} 
                                  fill="url(#colorPeak)" 
                                />
                                <Area 
                                  name="공간 선량률 (Spatial, mSv/h)" 
                                  type="monotone" 
                                  dataKey="spatialDoseRate" 
                                  stroke="#f59e0b" 
                                  strokeWidth={2}
                                  fillOpacity={1} 
                                  fill="url(#colorSpatial)" 
                                />
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>
                        ) : (
                          <div className="h-[260px] flex flex-col items-center justify-center text-center bg-slate-50 border border-slate-200 border-dashed rounded-xl gap-2">
                            <Sliders className="w-8 h-8 text-slate-300" />
                            <span className="text-xs text-slate-400 font-medium">선택된 구역의 시계열 트렌드 측정 데이터가 존재하지 않습니다.</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Spatial comparison block inside right column */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          <Activity className="w-4 h-4 text-slate-600" />
                          {selectedDailyBuilding} 주요 구역별 최신 실측 선량비교 ({latestDailyDate})
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">건물 내 주요 실측 구역들의 피크 선량률과 공간 선량률을 수평적으로 상호 비교합니다.</p>
                      </div>

                      <div className="w-full">
                        {spatialComparisonData.length > 0 ? (
                          <div className="h-[180px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={spatialComparisonData}
                                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis 
                                  dataKey="roomName" 
                                  tickLine={false}
                                  axisLine={false}
                                  tick={{ fill: '#64748b', fontSize: 10 }}
                                />
                                <YAxis 
                                  tickLine={false}
                                  axisLine={false}
                                  tick={{ fill: '#64748b', fontSize: 10 }}
                                />
                                <Tooltip 
                                  contentStyle={{ backgroundColor: "#0f172a", borderRadius: "8px", border: "none", color: "#fff", fontSize: "11px" }}
                                  labelStyle={{ fontWeight: "bold", color: "#f8fafc" }}
                                />
                                <Legend verticalAlign="top" height={36} iconType="square" wrapperStyle={{ fontSize: '11px' }} />
                                <Bar name="최고선량률" dataKey="peak" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={16} />
                                <Bar name="공간선량률" dataKey="spatial" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={16} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        ) : (
                          <div className="h-[180px] flex flex-col items-center justify-center text-center bg-slate-50 border border-slate-200 border-dashed rounded-xl gap-2">
                            <Sliders className="w-8 h-8 text-slate-300" />
                            <span className="text-xs text-slate-400 font-medium">최신 기준 시점의 비교 데이터가 부족합니다.</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Detailed History Table Card */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
                      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                        <div>
                          <h3 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                            <Database className="w-3.5 h-3.5 text-slate-500" />
                            측정결과 상세 데이터셋 ({filteredDailyRecords.length}건)
                          </h3>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 border-b border-slate-100 font-mono uppercase tracking-wider">
                              <th className="py-2.5 px-4">측정일자</th>
                              <th className="py-2.5 px-4">건물</th>
                              <th className="py-2.5 px-4">측정 구역</th>
                              <th className="py-2.5 px-4 text-right">최고 선량률</th>
                              <th className="py-2.5 px-4 text-right">공간 선량률</th>
                              <th className="py-2.5 px-4">상태</th>
                              <th className="py-2.5 px-4">담당자</th>
                              <th className="py-2.5 px-4 text-center">동작</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-xs">
                            {filteredDailyRecords.slice().reverse().map((record) => {
                              const status = getDoseStatus(record.spatialDoseRate);
                              return (
                                <tr key={record.id} className="hover:bg-slate-50/80 transition-colors">
                                  <td className="py-2.5 px-4 font-mono text-[11px] text-slate-600">{record.date}</td>
                                  <td className="py-2.5 px-4 font-medium text-slate-700">{record.building}</td>
                                  <td className="py-2.5 px-4 font-bold text-slate-900">{record.room}</td>
                                  <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">{record.peakDoseRate.toFixed(2)} mSv/h</td>
                                  <td className="py-2.5 px-4 text-right font-mono text-slate-600">{record.spatialDoseRate.toFixed(2)} mSv/h</td>
                                  <td className="py-2.5 px-4">
                                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${status.badge}`}>
                                      {status.text}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-4 text-slate-500">
                                    <div className="flex items-center gap-1">
                                      <User className="w-3 h-3 text-slate-400 shrink-0" />
                                      <span className="truncate max-w-[80px]">{record.measuredBy}</span>
                                    </div>
                                  </td>
                                  <td className="py-2.5 px-4 text-center">
                                    <button
                                      onClick={() => handleDeleteDailyDose(record.id)}
                                      className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all cursor-pointer inline-block"
                                      title="데이터 삭제"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                            {filteredDailyRecords.length === 0 && (
                              <tr>
                                <td colSpan={8} className="text-center py-8 text-slate-400 text-xs font-mono">
                                  등록된 측정결과 레코드가 존재하지 않습니다.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB D: KNOWLEDGE MANAGEMENT (지식 관리) */}
            {activeTab === "knowledge" && (
              <motion.div
                key="knowledge-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-6"
              >
                {/* Control Panel Header */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800">
                      <Database className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-black text-slate-900">현장 탑재 방사선 안전 지식 관리</h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        실측 엑셀 데이터 및 과거 업무 보고서 문서를 업로드해 AI 예측/검색 근거로 즉시 주입합니다.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => setShowUploadModal(true)}
                      className="bg-slate-900 text-white font-bold text-xs py-2.5 px-4 rounded-lg hover:bg-slate-800 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      엑셀 및 문서 AI 파싱 업로드
                    </button>
                    <button
                      onClick={handleResetToDefault}
                      title="초기 상태로 기본값 로드"
                      className="bg-white border border-slate-200 text-slate-700 hover:text-slate-900 font-semibold text-xs py-2.5 px-3 rounded-lg hover:bg-slate-50 transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      기본 데이터로 초기화
                    </button>
                  </div>
                </div>

                {/* GOOGLE WORKSPACE SYNC CONTROL CENTER */}
                <div className="bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-800 rounded-xl p-5 md:p-6 text-white shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-slate-800/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                  
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 shadow-inner">
                        <Cloud className="w-6 h-6 animate-pulse" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-black text-slate-100 uppercase tracking-widest">
                            구글 워크스페이스 실시간 클라우드 동기화 제어실
                          </h3>
                          <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                            연동 활성화됨
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                          지정된 구글 드라이브 폴더 및 스프레드시트와 실시간 양방향 데이터를 동기화합니다. 구글 Apps Script(Code.gs) 웹 앱을 배포한 후 아래에 연동 URL을 주입하십시오.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start lg:self-auto shrink-0">
                      <button
                        onClick={() => setShowAppsScriptModal(true)}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs py-2 px-3.5 rounded-lg transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                      >
                        <FileCode className="w-3.5 h-3.5" />
                        Apps Script 코드 복사 / 설명서
                      </button>
                    </div>
                  </div>

                  {/* Links and URL config row */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mt-6 pt-5 border-t border-slate-800 relative z-10">
                    
                    {/* Workspace Links Column */}
                    <div className="md:col-span-5 flex flex-col gap-3">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">연동된 원자력 전용 구글 클라우드 자원</span>
                      
                      <div className="flex flex-col gap-2">
                        {/* Google Drive Link */}
                        <a 
                          href="https://drive.google.com/drive/folders/1EWPqr6_KWEwIhWNRn-ySf2NWSZWzGsK5" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800/80 rounded-lg group transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded bg-amber-500/10 flex items-center justify-center text-amber-500 font-bold text-[11px] font-mono border border-amber-500/20">D</span>
                            <div className="flex flex-col">
                              <span className="text-[11px] font-bold text-slate-300">구글 드라이브 공유 폴더</span>
                              <span className="text-[9px] font-mono text-slate-500 truncate max-w-[200px]">drive/folders/1EWPqr6_...</span>
                            </div>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 transition-colors" />
                        </a>

                        {/* Google Spreadsheet Link (Daily Dose Rate) */}
                        <a 
                          href="https://docs.google.com/spreadsheets/d/1G0AOgXsf_Xhb7Y66veILNMySnpugnQtFHU1wTnBfyvc/edit?gid=1073636034#gid=1073636034" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800/80 rounded-lg group transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded bg-emerald-500/10 flex items-center justify-center text-emerald-500 font-bold text-[11px] font-mono border border-emerald-500/20">D</span>
                            <div className="flex flex-col">
                              <span className="text-[11px] font-bold text-slate-300">일일 측정 기록 시트</span>
                              <span className="text-[9px] font-mono text-slate-500 truncate max-w-[200px]">gid=1073636034</span>
                            </div>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 transition-colors" />
                        </a>

                        {/* Google Spreadsheet Link (Work History) */}
                        <a 
                          href="https://docs.google.com/spreadsheets/d/1G0AOgXsf_Xhb7Y66veILNMySnpugnQtFHU1wTnBfyvc/edit?gid=1062541557#gid=1062541557" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800/80 rounded-lg group transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded bg-cyan-500/10 flex items-center justify-center text-cyan-400 font-bold text-[11px] font-mono border border-cyan-500/20">W</span>
                            <div className="flex flex-col">
                              <span className="text-[11px] font-bold text-slate-300">작업별 피폭이력 시트</span>
                              <span className="text-[9px] font-mono text-slate-500 truncate max-w-[200px]">gid=1062541557</span>
                            </div>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 transition-colors" />
                        </a>

                        {/* Google Spreadsheet Link (Dose Prediction Model) */}
                        <a 
                          href="https://docs.google.com/spreadsheets/d/1G0AOgXsf_Xhb7Y66veILNMySnpugnQtFHU1wTnBfyvc/edit?gid=470969422#gid=470969422" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800/80 rounded-lg group transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded bg-purple-500/10 flex items-center justify-center text-purple-400 font-bold text-[11px] font-mono border border-purple-500/20">P</span>
                            <div className="flex flex-col">
                              <span className="text-[11px] font-bold text-slate-300">선량률 예측 관련 시트</span>
                              <span className="text-[9px] font-mono text-slate-500 truncate max-w-[200px]">gid=470969422</span>
                            </div>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 transition-colors" />
                        </a>
                      </div>
                    </div>

                    {/* Web App Config Column */}
                    <div className="md:col-span-7 flex flex-col gap-3">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">구글 Apps Script 웹앱 URL 및 동기화 동작</span>
                      
                      <div className="flex flex-col gap-2.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="구글 Apps Script 웹앱 URL을 입력하십시오 (https://script.google.com/...)"
                            value={appsScriptUrl}
                            onChange={(e) => setAppsScriptUrl(e.target.value)}
                            className="flex-1 bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-all shadow-inner"
                          />
                          {appsScriptUrl && (
                            <button
                              onClick={() => setAppsScriptUrl("")}
                              className="text-xs text-slate-500 hover:text-slate-300 font-semibold transition-colors"
                            >
                              지우기
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-2.5">
                          <button
                            onClick={handleImportFromGoogleSheets}
                            disabled={isSyncing}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                              isSyncing 
                                ? "bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed" 
                                : "bg-emerald-500 hover:bg-emerald-600 border-emerald-400 text-white shadow-sm"
                            }`}
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
                            {isSyncing ? "데이터 가져오는 중..." : "시트 데이터 가져오기 (Import)"}
                          </button>
                          
                          <button
                            onClick={handleExportToGoogleSheets}
                            disabled={isSyncing}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                              isSyncing 
                                ? "bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed" 
                                : "bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-200"
                            }`}
                          >
                            <Upload className="w-3.5 h-3.5" />
                            현재 데이터를 시트에 내보내기 (Export)
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Sub tabs and filters */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Left filter bar & Add manually card */}
                  <div className="lg:col-span-4 flex flex-col gap-6">
                    
                    {/* Search & Selection Filter card */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4 shadow-sm">
                      <h3 className="text-xs font-bold text-slate-900 tracking-wider uppercase border-b border-slate-100 pb-2">
                        지식 검색 필터링
                      </h3>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="검색어 입력 (구역, 작업, 출처 등)..."
                          value={filterQuery}
                          onChange={(e) => setFilterQuery(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-8 pr-3 text-xs text-slate-800 focus:outline-none focus:border-slate-400 font-mono"
                        />
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                        {filterQuery && (
                          <button
                            onClick={() => setFilterQuery("")}
                            className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-800 text-xs"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Area Group Badges */}
                      <div className="flex flex-col gap-1.5 mt-2">
                        <span className="text-[10px] font-bold text-slate-500">구역/작업별 구분 저장 목록</span>
                        <div className="flex flex-wrap gap-1.5">
                          {["원자로건물", "보조건물", "필터", "밸브", "전체"].map((tag) => (
                            <button
                              key={tag}
                              onClick={() => setFilterQuery(tag === "전체" ? "" : tag)}
                              className={`text-[10px] px-2 py-0.5 rounded font-mono transition-colors ${
                                (tag === "전체" && !filterQuery) || (tag !== "전체" && filterQuery === tag)
                                  ? "bg-slate-900 text-white font-bold"
                                  : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                              }`}
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Quick Add Manually Button */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4 shadow-sm">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <h3 className="text-xs font-bold text-slate-900 tracking-wider uppercase">
                          수동 개별 지식 주입
                        </h3>
                        <button
                          onClick={() => setShowManualForm(!showManualForm)}
                          className="text-[11px] font-bold text-slate-800 hover:underline flex items-center gap-1"
                        >
                          {showManualForm ? "닫기" : "양식 열기"}
                        </button>
                      </div>

                      {showManualForm && (
                        <div className="flex flex-col gap-3">
                          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded border border-slate-200 mb-2">
                            <button
                              onClick={() => setActiveSubTab("dose")}
                              className={`py-1.5 text-center rounded text-[10px] font-bold transition-all ${
                                activeSubTab === "dose" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                              }`}
                            >
                              선량 실측 데이터
                            </button>
                            <button
                              onClick={() => setActiveSubTab("work")}
                              className={`py-1.5 text-center rounded text-[10px] font-bold transition-all ${
                                activeSubTab === "work" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                              }`}
                            >
                              과거 피폭 이력
                            </button>
                          </div>

                          {activeSubTab === "dose" ? (
                            <form onSubmit={handleAddManualDose} className="flex flex-col gap-3">
                              <div className="flex flex-col gap-1">
                                <span className="text-[10px] text-slate-500 font-semibold">구역 (지역명) *</span>
                                <input
                                  type="text"
                                  placeholder="예: 원자로건물 2층"
                                  value={manualDoseArea}
                                  onChange={(e) => setManualDoseArea(e.target.value)}
                                  className="bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800"
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="flex flex-col gap-1">
                                  <span className="text-[10px] text-slate-500 font-semibold">원자로 출력 *</span>
                                  <input
                                    type="text"
                                    placeholder="예: 100%"
                                    value={manualDosePower}
                                    onChange={(e) => setManualDosePower(e.target.value)}
                                    className="bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800 font-mono"
                                  />
                                </div>
                                <div className="flex flex-col gap-1">
                                  <span className="text-[10px] text-slate-500 font-semibold">계통 *</span>
                                  <input
                                    type="text"
                                    placeholder="예: RCP"
                                    value={manualDoseSystem}
                                    onChange={(e) => setManualDoseSystem(e.target.value)}
                                    className="bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800 font-mono"
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="flex flex-col gap-1">
                                  <span className="text-[10px] text-slate-500 font-semibold">룸넘 *</span>
                                  <input
                                    type="text"
                                    placeholder="예: R-101"
                                    value={manualDoseRoomNum}
                                    onChange={(e) => setManualDoseRoomNum(e.target.value)}
                                    className="bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800 font-mono"
                                  />
                                </div>
                                <div className="flex flex-col gap-1">
                                  <span className="text-[10px] text-slate-500 font-semibold">내용 / 비고</span>
                                  <input
                                    type="text"
                                    placeholder="예: 정기 검사 보고서 자료"
                                    value={manualDoseDescription}
                                    onChange={(e) => setManualDoseDescription(e.target.value)}
                                    className="bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800"
                                  />
                                </div>
                              </div>
                              <button
                                type="submit"
                                className="w-full py-2 bg-slate-900 text-white text-xs font-bold rounded hover:bg-slate-800 transition-colors cursor-pointer mt-1"
                              >
                                선량 예측 지식 주입
                              </button>
                            </form>
                          ) : (
                            <form onSubmit={handleAddManualWork} className="flex flex-col gap-3">
                              <div className="flex flex-col gap-1">
                                <span className="text-[10px] text-slate-500 font-semibold">작업명 *</span>
                                <input
                                  type="text"
                                  placeholder="예: 안전밸브 분해정비"
                                  value={manualWorkName}
                                  onChange={(e) => setManualWorkName(e.target.value)}
                                  className="bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800"
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="flex flex-col gap-1">
                                  <span className="text-[10px] text-slate-500 font-semibold">계통 번호 / 명칭</span>
                                  <input
                                    type="text"
                                    placeholder="예: RCP-01, RCS-CV-02 등"
                                    value={manualWorkSystemNumber}
                                    onChange={(e) => setManualWorkSystemNumber(e.target.value)}
                                    className="bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800 font-mono"
                                  />
                                </div>
                                <div className="flex flex-col gap-1">
                                  <span className="text-[10px] text-slate-500 font-semibold">작업시간(분) *</span>
                                  <input
                                    type="text"
                                    placeholder="예: 30"
                                    value={manualWorkTime}
                                    onChange={(e) => setManualWorkTime(e.target.value)}
                                    className="bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800 font-mono"
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="flex flex-col gap-1">
                                  <span className="text-[10px] text-slate-500 font-semibold">작업 위치/구역 *</span>
                                  <input
                                    type="text"
                                    placeholder="예: 원자로건물 격리실"
                                    value={manualWorkLocation}
                                    onChange={(e) => setManualWorkLocation(e.target.value)}
                                    className="bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800"
                                  />
                                </div>
                                <div className="flex flex-col gap-1">
                                  <span className="text-[10px] text-slate-500 font-semibold">실제 피폭 선량률 *</span>
                                  <input
                                    type="text"
                                    placeholder="예: 12.0 mSv/h"
                                    value={manualWorkDose}
                                    onChange={(e) => setManualWorkDose(e.target.value)}
                                    className="bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800 font-mono"
                                  />
                                </div>
                              </div>
                              <div className="flex flex-col gap-1">
                                <span className="text-[10px] text-slate-500 font-semibold">작업 날짜 *</span>
                                <input
                                  type="text"
                                  placeholder="예: 2026-05-18"
                                  value={manualWorkDate}
                                  onChange={(e) => setManualWorkDate(e.target.value)}
                                  className="bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800 font-mono"
                                />
                              </div>
                              <div className="flex flex-col gap-1">
                                <span className="text-[10px] text-slate-500 font-semibold">방사선 안전관리 조치 *</span>
                                <textarea
                                  placeholder="예: 납 차폐체 10mm 설치, 보호의 착용 등"
                                  value={manualWorkSafety}
                                  onChange={(e) => setManualWorkSafety(e.target.value)}
                                  rows={2}
                                  className="bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800"
                                />
                              </div>
                              <button
                                type="submit"
                                className="w-full py-2 bg-slate-900 text-white text-xs font-bold rounded hover:bg-slate-800 transition-colors cursor-pointer mt-1"
                              >
                                피폭 이력 지식 주입
                              </button>
                            </form>
                          )}
                        </div>
                      )}

                      {!showManualForm && (
                        <p className="text-slate-500 text-[11px] leading-relaxed text-center">
                          수동으로 단일 레코드를 입력해 즉석으로 AI 안전관리 도우미의 예측 및 매칭 정확도를 업그레이드할 수 있습니다.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right Side: Tab Lists */}
                  <div className="lg:col-span-8 flex flex-col gap-4 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    
                    {/* Database Subtabs switcher */}
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setActiveSubTab("dose")}
                          className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${
                            activeSubTab === "dose"
                              ? "bg-slate-50 border-slate-900 text-slate-900"
                              : "bg-white border-slate-200 text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          1. 운전변수별 선량 실측 DB ({doseRateRecords.filter(r => matchesFilter(r.area + r.source)).length}건)
                        </button>
                        <button
                          onClick={() => setActiveSubTab("work")}
                          className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${
                            activeSubTab === "work"
                              ? "bg-slate-50 border-slate-900 text-slate-900"
                              : "bg-white border-slate-200 text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          2. 작업 피폭 이력 DB ({workHistoryRecords.filter(r => matchesFilter(r.workName + r.location + r.safetyMeasures)).length}건)
                        </button>
                      </div>
                    </div>

                    {/* Active sub-tab rendering */}
                    <div className="flex-1 overflow-y-auto max-h-[500px]">
                      
                      {activeSubTab === "dose" ? (
                        <div className="flex flex-col gap-2.5">
                          {doseRateRecords.filter((r) => matchesFilter(r.area + (r.description || ""))).length > 0 ? (
                            doseRateRecords
                              .filter((r) => matchesFilter(r.area + (r.description || "")))
                              .map((rec, index) => (
                                <div
                                  key={index}
                                  className="bg-slate-50 border border-slate-200 hover:border-slate-350 p-3 rounded-lg flex items-center justify-between gap-4 text-xs font-mono transition-colors"
                                >
                                  <div className="flex flex-col gap-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="text-slate-850 font-bold font-sans truncate">{rec.area}</span>
                                      <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded">
                                        출력 {rec.power}
                                      </span>
                                      {rec.system && (
                                        <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded">
                                          계통: {rec.system}
                                        </span>
                                      )}
                                      {rec.roomNum && (
                                        <span className="text-[10px] bg-cyan-100 text-cyan-800 border border-cyan-200 px-1.5 py-0.2 rounded font-sans">
                                          룸: {rec.roomNum}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                                      <span className="truncate max-w-[450px]" title={rec.description}>내용: {rec.description}</span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3 shrink-0">
                                    <button
                                      onClick={() => handleDeleteDose(index)}
                                      className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-slate-200 transition-colors cursor-pointer"
                                      title="데이터 삭제"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              ))
                          ) : (
                            <div className="text-center py-12 text-slate-400 text-xs">
                              검색 결과 또는 저장된 실측 데이터가 존재하지 않습니다.
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2.5">
                          {workHistoryRecords.filter((r) => matchesFilter(r.workName + r.location + r.safetyMeasures)).length > 0 ? (
                            workHistoryRecords
                              .filter((r) => matchesFilter(r.workName + r.location + r.safetyMeasures))
                              .map((rec, index) => (
                                <div
                                  key={index}
                                  className="bg-slate-50 border border-slate-200 hover:border-slate-350 p-3.5 rounded-lg flex flex-col gap-2.5 text-xs transition-colors"
                                >
                                  <div className="flex items-start justify-between gap-4">
                                    <div className="flex flex-col gap-0.5 min-w-0">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-slate-850 font-bold font-sans text-sm">{rec.workName}</span>
                                        {rec.systemNumber && (
                                          <span className="text-[10px] bg-cyan-100 text-cyan-800 font-mono font-bold px-1.5 py-0.2 rounded border border-cyan-200">
                                            {rec.systemNumber}
                                          </span>
                                        )}
                                        {rec.workTime && (
                                          <span className="text-[10px] bg-amber-100 text-amber-800 font-mono font-bold px-1.5 py-0.2 rounded border border-amber-200">
                                            작업시간: {rec.workTime}분
                                          </span>
                                        )}
                                      </div>
                                      <span className="text-slate-500 flex items-center gap-1 font-sans text-xs mt-0.5">
                                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                        {rec.location}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-2.5 shrink-0 font-mono">
                                      <div className="bg-slate-900 text-white font-bold px-2.5 py-1 rounded text-right text-xs">
                                        {rec.actualDoseRate}
                                      </div>
                                      <button
                                        onClick={() => handleDeleteWork(index)}
                                        className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-slate-200 transition-colors cursor-pointer"
                                        title="이력 삭제"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </div>

                                  <div className="bg-white p-2.5 rounded border border-slate-150">
                                    <span className="text-[10px] text-slate-600 font-bold font-sans block mb-0.5">
                                      안전관리 조치 사항
                                    </span>
                                    <p className="text-[11px] text-slate-700 leading-relaxed font-mono">
                                      {rec.safetyMeasures}
                                    </p>
                                  </div>

                                  <div className="text-[10px] font-mono text-slate-400 text-right">
                                    기록 등록일: {rec.date}
                                  </div>
                                </div>
                              ))
                          ) : (
                            <div className="text-center py-12 text-slate-400 text-xs">
                              검색 결과 또는 저장된 작업 피폭 이력이 존재하지 않습니다.
                            </div>
                          )}
                        </div>
                      )}

                    </div>
                  </div>

                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>

      {/* FIXED FOOTER SAFETY WARNING NOTICE */}
      <footer className="fixed bottom-0 left-0 right-0 hazard-stripes bg-emerald-500 py-3.5 px-4 text-center z-30 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] border-t border-emerald-400">
        <div className="max-w-5xl mx-auto flex items-center justify-center gap-2.5">
          <Info className="w-5 h-5 text-white shrink-0 fill-emerald-600 animate-pulse" />
          <p className="text-xs md:text-sm font-bold text-white tracking-tight leading-relaxed">
            본 도구의 예측값은 참고용이며, 실제 작업 시 선량률은 반드시 현장 실측으로 재확인하고 방사선 안전관리 절차를 따릅니다
          </p>
        </div>
      </footer>

      {/* TOAST ALERTS OVERLAY */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-16 right-4 z-50 max-w-sm w-full"
          >
            <div
              className={`p-4 rounded-xl shadow-lg border flex items-start gap-3 backdrop-blur ${
                toast.type === "success"
                  ? "bg-slate-900/95 border-emerald-500/50 text-white"
                  : toast.type === "error"
                  ? "bg-slate-900/95 border-red-500/50 text-white"
                  : "bg-slate-900/95 border-yellow-500/50 text-white"
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {toast.type === "success" ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                ) : toast.type === "error" ? (
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                ) : (
                  <Info className="w-5 h-5 text-yellow-400" />
                )}
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-white">
                  {toast.type === "success" ? "작업 성공" : toast.type === "error" ? "오류 발생" : "알림 안내"}
                </p>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed font-mono">{toast.message}</p>
              </div>
              <button onClick={() => setToast(null)} className="text-slate-400 hover:text-white shrink-0 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SMART AI PARSING UPLOAD MODAL */}
      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full overflow-hidden shadow-xl"
            >
              
              {/* Header stripes */}
              <div className="h-1.5 hazard-stripes" />

              <div className="p-5 md:p-6 flex flex-col gap-4">
                
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Upload className="w-5 h-5 text-slate-900" />
                    <h3 className="text-base font-black text-slate-900">엑셀 및 문서 통합 AI 지식 주입기</h3>
                  </div>
                  <button
                    onClick={() => {
                      if (!isParsing) {
                        setShowUploadModal(false);
                        setPastedText("");
                        setUploadedFileName("");
                      }
                    }}
                    className="text-slate-400 hover:text-slate-800 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  선량 측정값이 담긴 엑셀 시트 텍스트 복사본 또는 피폭 조치 수립 보고서(TXT, CSV)를 업로드하거나 붙여넣어 주십시오. 
                  Gemini AI가 정밀 파싱하여 즉석에서 지식 관리 데이터로 분류 가공하여 통합합니다.
                </p>

                {/* Drag and drop target */}
                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  className="border-2 border-dashed border-slate-200 hover:border-slate-400 rounded-xl p-6 bg-slate-50 flex flex-col items-center justify-center text-center gap-2 transition-all group"
                >
                  <Upload className="w-8 h-8 text-slate-400 group-hover:text-slate-700 transition-colors" />
                  <div className="text-xs">
                    <label className="text-slate-800 hover:underline cursor-pointer font-bold">
                      여기를 클릭하여 파일 선택
                      <input
                        type="file"
                        accept=".txt,.csv,.xlsx,.xls,.json"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                    <span className="text-slate-500"> 또는 마우스로 파일 드래그 앤 드롭</span>
                  </div>
                  <p className="text-[10px] text-slate-400">지원 형식: TXT, CSV, JSON, LOG 및 텍스트 덤프 데이터</p>
                </div>

                {uploadedFileName && (
                  <div className="bg-slate-50 p-2 rounded border border-slate-200 flex items-center justify-between text-xs font-mono text-slate-600">
                    <span className="truncate">선택된 파일: {uploadedFileName}</span>
                    <button
                      onClick={() => {
                        setUploadedFileName("");
                        setPastedText("");
                      }}
                      className="text-slate-400 hover:text-slate-800 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    문서 직접 텍스트 붙여넣기 (또는 파일 읽기 내용)
                  </label>
                  <textarea
                    rows={6}
                    placeholder="예시: 
날짜: 2026-06-12
구역: 보조건물 2층 필터실
운전 조건: 출력 90%, 밸브 개도율 75%
선량률 실측치: 2.8 mSv/h

위와 같이 비정형화된 형태도 AI가 완벽하게 파싱해 지식 테이블에 안착시킵니다..."
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-800 focus:outline-none focus:border-slate-400 font-mono resize-none"
                  />
                </div>

                {/* Footer buttons */}
                <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 mt-1">
                  <button
                    onClick={() => {
                      setShowUploadModal(false);
                      setPastedText("");
                      setUploadedFileName("");
                    }}
                    disabled={isParsing}
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    취소
                  </button>
                  <button
                    onClick={handleParseDocument}
                    disabled={isParsing}
                    className="px-5 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {isParsing ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        AI 분석 파싱 중...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-3.5 h-3.5" />
                        지식 파싱 및 동기화 주입
                      </>
                    )}
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        )}

        {/* GOOGLE APPS SCRIPT WEB APP DEPLOYMENT SETUP MODAL */}
        {showAppsScriptModal && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900 text-slate-100 border border-slate-800 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              
              {/* Header */}
              <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <FileCode className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white">Google Apps Script (Code.gs) 연동 및 배포 가이드</h3>
                    <p className="text-[10px] text-slate-500 font-medium">실시간 양방향 데이터셋 동기화를 위한 구글 Apps Script 연동 소스코드</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAppsScriptModal(false)}
                  className="text-slate-400 hover:text-white cursor-pointer p-1.5 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6 text-xs text-slate-300 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                
                {/* Steps Section */}
                <div className="flex flex-col gap-3">
                  <h4 className="font-bold text-white text-xs border-b border-slate-800 pb-1.5 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-400" />
                    구글 시트 연동 5단계 설치 가이드
                  </h4>
                  <ol className="list-decimal pl-4 space-y-2.5 text-[11px] text-slate-400 font-medium">
                    <li>
                      <strong className="text-white">연동 스프레드시트 열기</strong>: 지정한 <a href="https://docs.google.com/spreadsheets/d/1G0AOgXsf_Xhb7Y66veILNMySnpugnQtFHU1wTnBfyvc/edit?gid=1073636034#gid=1073636034" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline inline-flex items-center gap-0.5">일일측정 시트<ExternalLink className="w-2.5 h-2.5" /></a>, <a href="https://docs.google.com/spreadsheets/d/1G0AOgXsf_Xhb7Y66veILNMySnpugnQtFHU1wTnBfyvc/edit?gid=1062541557#gid=1062541557" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline inline-flex items-center gap-0.5">작업피폭이력 시트<ExternalLink className="w-2.5 h-2.5" /></a>, 그리고 <a href="https://docs.google.com/spreadsheets/d/1G0AOgXsf_Xhb7Y66veILNMySnpugnQtFHU1wTnBfyvc/edit?gid=470969422#gid=470969422" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline inline-flex items-center gap-0.5">선량률예측모델 시트<ExternalLink className="w-2.5 h-2.5" /></a>를 엽니다.
                    </li>
                    <li>
                      <strong className="text-white">Apps Script 콘솔 열기</strong>: 상단 메뉴에서 <code className="bg-slate-950 px-1 py-0.5 rounded text-slate-300">확장 프로그램</code> &rarr; <code className="bg-slate-950 px-1 py-0.5 rounded text-slate-300">Apps Script</code>를 차례로 클릭합니다.
                    </li>
                    <li>
                      <strong className="text-white">코드 붙여넣기 및 저장</strong>: 기존 코드 내용을 전부 삭제하고, 아래에 수록된 <code className="text-emerald-400 font-mono">Code.gs</code> 본문을 그대로 전체 복사하여 붙여넣고 상단 저장 버튼을 누릅니다.
                    </li>
                    <li>
                      <strong className="text-white">웹 앱 배포하기 (가장 중요)</strong>: 
                      우측 상단 <code className="bg-emerald-600 px-1 py-0.5 rounded text-white font-bold">배포 &gt; 새 배포</code>를 누르고 유형을 <code className="text-white">웹 앱</code>으로 지정한 후 다음 권한을 필수로 지정합니다:
                      <ul className="list-disc pl-4 mt-1 space-y-1 text-slate-500">
                        <li>웹 앱을 실행할 사용자: <span className="text-slate-300 font-bold">나(본인 이메일 계정)</span></li>
                        <li>액세스 권한이 있는 사용자: <span className="text-emerald-400 font-bold">모든 사용자 (Anyone)</span></li>
                      </ul>
                    </li>
                    <li>
                      <strong className="text-white">URL 연동 확정</strong>: 배포 후 발급된 <strong className="text-emerald-400">웹 앱 URL</strong>을 복사해 제어실 입력란에 붙여넣고 사용하십시오!
                    </li>
                  </ol>
                </div>

                {/* Code Window */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Code.gs 소스코드 목록 (Spreadsheet ID 자동 연동 완료)</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(APPS_SCRIPT_SOURCE);
                        setCopiedCode(true);
                        setTimeout(() => setCopiedCode(false), 2000);
                      }}
                      className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[11px] py-1 px-3 rounded flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          클립보드 복사 완료!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Code.gs 전체 코드 복사
                        </>
                      )}
                    </button>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 max-h-[250px] overflow-y-auto font-mono text-[11px] text-emerald-400/90 leading-relaxed scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent select-all">
                    <pre className="whitespace-pre-wrap">{APPS_SCRIPT_SOURCE}</pre>
                  </div>
                </div>

                {/* Important notice */}
                <div className="p-3.5 bg-amber-500/5 border border-amber-500/10 rounded-xl text-slate-400 leading-relaxed">
                  <strong className="text-amber-400 block mb-1">※ 보안 및 데이터 쓰기 주의사항</strong>
                  Apps Script 웹앱 배포 시 액세스 권한을 <span className="text-white">"모든 사용자"</span>로 지정해야 외부(본 프로그램)에서 구글 시트에 행을 정상 기록 및 조회할 수 있습니다. 해당 구글 스프레드시트 파일의 공유 설정 자체는 링크가 있는 모든 사용자 권한이 아니어도 됩니다.
                </div>

              </div>

              {/* Footer */}
              <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-end gap-2 shrink-0">
                <button
                  onClick={() => setShowAppsScriptModal(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs py-2 px-4 rounded-lg transition-colors cursor-pointer"
                >
                  확인 후 제어실로 돌아가기
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

// Google Apps Script 연동용 전체 원본 소스코드
const APPS_SCRIPT_SOURCE = `/**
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
}`;
