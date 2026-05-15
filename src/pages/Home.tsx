import { useRef, useState } from 'react';
import { UserProfile } from '../types';
import { motion } from 'motion/react';
import { AlertTriangle, Camera, CheckCircle2, FileText, FileUp, Image, Layers, ListChecks, Scan, ShieldAlert, Sparkles } from 'lucide-react';
import { Logo } from '../components/Logo';

interface HomeProps {
  user: UserProfile | null;
}

export default function Home({ user }: HomeProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [scanMode, setScanMode] = useState<'idle' | 'scanning' | 'extracting'>('idle');
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<{
    productName: string;
    summary: string;
    checklist: string[];
    warnings: string[];
    template: string;
    visualHints: string[];
    specs: string[];
    specsDetailed: string[];
    usage: string[];
    maintenance: string[];
    troubleshooting: string[];
    detailedNotes: string[];
    circuitType: string;
    circuitSummary: string;
    circuitHowItWorks: string[];
  } | null>(null);
  const renderCircuitPreview = (type?: string) => {
    const normalized = (type || '').toLowerCase();
    if (normalized.includes('voltage')) {
      return (
        <svg viewBox="0 0 200 120" className="w-full h-28">
          <rect x="10" y="10" width="180" height="100" rx="12" fill="#fff" stroke="#2b0f18" strokeWidth="4" />
          <line x1="30" y1="30" x2="170" y2="30" stroke="#ff6f85" strokeWidth="4" />
          <rect x="60" y="40" width="16" height="30" rx="3" fill="#ff9aa6" stroke="#2b0f18" strokeWidth="3" />
          <rect x="124" y="40" width="16" height="30" rx="3" fill="#ff9aa6" stroke="#2b0f18" strokeWidth="3" />
          <circle cx="100" cy="85" r="6" fill="#2b0f18" />
          <text x="92" y="104" fontSize="10" fill="#2b0f18">Vout</text>
        </svg>
      );
    }
    if (normalized.includes('op-amp')) {
      return (
        <svg viewBox="0 0 200 120" className="w-full h-28">
          <rect x="10" y="10" width="180" height="100" rx="12" fill="#fff" stroke="#2b0f18" strokeWidth="4" />
          <polygon points="70,30 150,60 70,90" fill="#ff9aa6" stroke="#2b0f18" strokeWidth="4" />
          <text x="60" y="55" fontSize="12" fill="#2b0f18">+</text>
          <text x="60" y="80" fontSize="12" fill="#2b0f18">-</text>
          <line x1="30" y1="55" x2="70" y2="55" stroke="#ff6f85" strokeWidth="4" />
          <line x1="30" y1="80" x2="70" y2="80" stroke="#ff6f85" strokeWidth="4" />
          <line x1="150" y1="60" x2="170" y2="60" stroke="#ff6f85" strokeWidth="4" />
        </svg>
      );
    }
    if (normalized.includes('led')) {
      return (
        <svg viewBox="0 0 200 120" className="w-full h-28">
          <rect x="10" y="10" width="180" height="100" rx="12" fill="#fff" stroke="#2b0f18" strokeWidth="4" />
          <line x1="30" y1="60" x2="80" y2="60" stroke="#ff6f85" strokeWidth="4" />
          <polygon points="80,45 80,75 120,60" fill="#ff9aa6" stroke="#2b0f18" strokeWidth="3" />
          <line x1="120" y1="60" x2="160" y2="60" stroke="#ff6f85" strokeWidth="4" />
          <text x="85" y="95" fontSize="10" fill="#2b0f18">LED</text>
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 200 120" className="w-full h-28">
        <rect x="10" y="10" width="180" height="100" rx="12" fill="#fff" stroke="#2b0f18" strokeWidth="4" />
        <rect x="50" y="40" width="100" height="40" rx="8" fill="#ff9aa6" stroke="#2b0f18" strokeWidth="4" />
        <text x="70" y="66" fontSize="12" fill="#2b0f18">Circuit</text>
      </svg>
    );
  };
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);

  const analyzeManual = async (file: File, dataUrl: string) => {
    setAnalysisLoading(true);
    setAnalysisError(null);
    try {
      const response = await fetch('/api/manual-bite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          dataUrl,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Manual Bite 분석 실패');
      }

      const result = await response.json();
      setAnalysis(result);
      setScanMode('idle');
    } catch (error: any) {
      setAnalysisError(error.message || '분석 중 오류가 발생했어요');
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleFilePick = (file: File | null) => {
    if (!file) return;
    setSelectedFile(file);
    setScanMode('extracting');
    setAnalysis(null);
    if (file.type.startsWith('image/')) {
      const preview = URL.createObjectURL(file);
      setPreviewUrl(preview);
    } else {
      setPreviewUrl(null);
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        analyzeManual(file, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    handleFilePick(file);
  };

  const resetUpload = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setScanMode('idle');
    setAnalysis(null);
    setAnalysisError(null);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-6xl mx-auto px-4 pb-20"
    >
      <header className="py-16 space-y-10">
        <div className="flex flex-col items-center text-center gap-6">
          <motion.div 
            animate={{ rotate: [0, 8, -8, 0] }}
            transition={{ repeat: Infinity, duration: 5 }}
            className="mx-auto flex items-center justify-center"
          >
            <Logo size={110} />
          </motion.div>
          <div className="space-y-3">
            <p className="text-4xl sm:text-6xl font-black tracking-[0.18em] text-minion-blue uppercase">Manual Bite</p>
            <h1 className="text-2xl sm:text-3xl font-black text-minion-dark uppercase tracking-tight">
              사용설명서를
              <span className="text-minion-blue"> 한입에 요약</span>
            </h1>
            <p className="text-lg text-gray-500 font-bold max-w-xl mx-auto">
              스캔하거나 업로드하면 핵심 체크리스트, 제품별 템플릿, 꼭 알아야 할 주의사항만 빠르게 정리해요.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase">
            <Sparkles className="w-4 h-4" />
            <span>이미지/데이터시트 업로드 지원</span>
          </div>
        </div>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 mb-16">
        <div className="minion-card p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl sm:text-3xl font-black text-minion-dark uppercase">입력 방식</h2>
            <div className="minion-badge">Multi</div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl border-4 border-minion-dark bg-white space-y-3">
              <div className="w-12 h-12 rounded-full bg-minion-yellow border-4 border-minion-dark flex items-center justify-center">
                <Camera className="w-5 h-5 text-minion-dark" />
              </div>
              <div>
                <h3 className="text-lg font-black text-minion-dark">카메라 스캔</h3>
                <p className="text-sm text-gray-500 font-bold">실시간 촬영으로 빠르게 요약</p>
              </div>
              <button
                onClick={() => {
                  setScanMode('scanning');
                  cameraInputRef.current?.click();
                }}
                className="minion-button-blue w-full !py-2"
              >
                스캔 켜기
              </button>
            </div>
            <div className="p-5 rounded-2xl border-4 border-minion-dark bg-white space-y-3">
              <div className="w-12 h-12 rounded-full bg-minion-yellow border-4 border-minion-dark flex items-center justify-center">
                <Image className="w-5 h-5 text-minion-dark" />
              </div>
              <div>
                <h3 className="text-lg font-black text-minion-dark">이미지 업로드</h3>
                <p className="text-sm text-gray-500 font-bold">갤러리/캡처도 지원</p>
              </div>
              <button
                onClick={() => imageInputRef.current?.click()}
                className="minion-button-blue w-full !py-2"
              >
                사진 올리기
              </button>
            </div>
            <div className="p-5 rounded-2xl border-4 border-minion-dark bg-white space-y-3 sm:col-span-2">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-full bg-minion-yellow border-4 border-minion-dark flex items-center justify-center">
                  <FileText className="w-5 h-5 text-minion-dark" />
                </div>
                <div className="minion-badge">PDF</div>
              </div>
              <div>
                <h3 className="text-lg font-black text-minion-dark">데이터시트/PDF 업로드</h3>
                <p className="text-sm text-gray-500 font-bold">제품 스펙과 안전 정보를 자동 추출</p>
              </div>
              <button
                onClick={() => pdfInputRef.current?.click()}
                className="minion-button-yellow w-full !py-2"
              >
                데이터시트 올리기
              </button>
            </div>
          </div>

          <div className="rounded-[1.5rem] border-4 border-minion-dark bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-minion-dark uppercase">업로드 상태</h3>
              {selectedFile ? (
                <button onClick={resetUpload} className="text-xs font-black text-minion-blue uppercase">
                  초기화
                </button>
              ) : null}
            </div>
            <div className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-minion-dark/40 p-4 bg-minion-light">
              {previewUrl ? (
                <img src={previewUrl} alt="preview" className="w-16 h-16 rounded-xl object-cover border-2 border-minion-dark" />
              ) : (
                <div className="w-16 h-16 rounded-xl border-2 border-minion-dark/40 bg-white flex items-center justify-center">
                  <FileUp className="w-6 h-6 text-minion-blue" />
                </div>
              )}
              <div>
                <p className="text-sm font-black text-minion-dark">
                  {selectedFile ? selectedFile.name : '파일을 올려주세요'}
                </p>
                <p className="text-xs font-bold text-gray-500">
                  {selectedFile ? `${Math.round(selectedFile.size / 1024)}KB` : 'JPG, PNG, PDF 지원'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className={`rounded-xl border-2 border-minion-dark p-3 ${scanMode === 'scanning' ? 'bg-minion-yellow' : 'bg-white'}`}>
                <p className="text-xs font-black uppercase text-minion-dark">스캔 대기</p>
                <p className="text-[11px] font-bold text-gray-500">카메라 입력 감지</p>
              </div>
              <div className={`rounded-xl border-2 border-minion-dark p-3 ${scanMode === 'extracting' ? 'bg-minion-yellow' : 'bg-white'}`}>
                <p className="text-xs font-black uppercase text-minion-dark">텍스트 추출</p>
                <p className="text-[11px] font-bold text-gray-500">OCR 분석 진행</p>
              </div>
              <div className={`rounded-xl border-2 border-minion-dark p-3 ${scanMode === 'idle' ? 'bg-minion-yellow' : 'bg-white'}`}>
                <p className="text-xs font-black uppercase text-minion-dark">요약 준비</p>
                <p className="text-[11px] font-bold text-gray-500">핵심 정리 대기</p>
              </div>
            </div>
            {analysisLoading ? (
              <div className="flex items-center gap-2 text-sm font-bold text-minion-blue">
                <Sparkles className="w-4 h-4" />
                요약을 만들고 있어요...
              </div>
            ) : null}
            {analysisError ? (
              <p className="text-sm font-bold text-red-500">{analysisError}</p>
            ) : null}
          </div>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={handleInputChange}
            className="hidden"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleInputChange}
            className="hidden"
          />
          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf"
            onChange={handleInputChange}
            className="hidden"
          />
        </div>

        <div className="minion-card p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl sm:text-3xl font-black text-minion-dark uppercase">요약 미리보기</h2>
            <div className="minion-badge">Core</div>
          </div>
          <div className="space-y-4">
            <div className="p-4 rounded-2xl border-4 border-minion-dark bg-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-minion-blue font-black uppercase text-sm">
                  <Sparkles className="w-4 h-4" />
                  제품 요약
                </div>
                {analysis?.template ? <span className="minion-badge">{analysis.template}</span> : null}
              </div>
              <p className="mt-2 text-lg font-black text-minion-dark">
                {analysis?.productName || 'Manual Bite 결과'}
              </p>
              <p className="mt-2 text-sm font-bold text-gray-600">
                {analysis?.summary || '버튼 몇 개만 기억하면 바로 사용할 수 있어요.'}
              </p>
            </div>
            <div className="p-4 rounded-2xl border-4 border-minion-dark bg-white">
              <div className="flex items-center gap-2 text-minion-blue font-black uppercase text-sm">
                <ListChecks className="w-4 h-4" />
                체크리스트
              </div>
              <ul className="mt-3 space-y-2 text-sm font-bold text-gray-600">
                {(analysis?.checklist?.length ? analysis.checklist : [
                  '전원 케이블 완전히 연결',
                  '처음 사용 전 10분 예열',
                  '물탱크 최대선까지만 채우기',
                ]).map((item, index) => (
                  <li key={`${item}-${index}`} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-minion-blue mt-0.5" />{item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-2xl border-4 border-minion-dark bg-yellow-50">
              <div className="flex items-center gap-2 text-minion-dark font-black uppercase text-sm">
                <AlertTriangle className="w-4 h-4" />
                꼭 주의!
              </div>
              <div className="mt-2 space-y-2 text-sm font-bold text-gray-600">
                {(analysis?.warnings?.length ? analysis.warnings : [
                  '가열 중 뚜껑을 열지 말 것',
                  '전원 차단 후 최소 3분 대기',
                ]).map((item, index) => (
                  <p key={`${item}-${index}`} className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-minion-dark mt-0.5" />{item}
                  </p>
                ))}
              </div>
            </div>
            <div className="p-4 rounded-2xl border-4 border-minion-dark bg-white space-y-4">
              <div className="flex items-center gap-2 text-minion-blue font-black uppercase text-sm">
                <Layers className="w-4 h-4" />
                데이터시트 상세
              </div>
              <div className="grid grid-cols-1 gap-3 text-sm font-bold text-gray-600">
                <div>
                  <p className="text-xs font-black uppercase text-minion-dark">핵심 스펙</p>
                  <ul className="mt-2 space-y-1">
                    {(analysis?.specsDetailed?.length ? analysis.specsDetailed : analysis?.specs?.length ? analysis.specs : ['전압/전류/온도 범위를 확인하세요.']).map((item, index) => (
                      <li key={`spec-${index}`}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-black uppercase text-minion-dark">사용/동작</p>
                  <ul className="mt-2 space-y-1">
                    {(analysis?.usage?.length ? analysis.usage : ['동작 조건과 권장 회로를 확인하세요.']).map((item, index) => (
                      <li key={`use-${index}`}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-black uppercase text-minion-dark">유지보수</p>
                  <ul className="mt-2 space-y-1">
                    {(analysis?.maintenance?.length ? analysis.maintenance : ['정기 점검 항목을 기록하세요.']).map((item, index) => (
                      <li key={`maint-${index}`}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-black uppercase text-minion-dark">문제 해결</p>
                  <ul className="mt-2 space-y-1">
                    {(analysis?.troubleshooting?.length ? analysis.troubleshooting : ['이상 증상과 대응 방법을 정리하세요.']).map((item, index) => (
                      <li key={`trouble-${index}`}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-black uppercase text-minion-dark">추가 상세</p>
                  <ul className="mt-2 space-y-1">
                    {(analysis?.detailedNotes?.length ? analysis.detailedNotes : ['필수 참고 표/도면/조건을 요약합니다.']).map((item, index) => (
                      <li key={`detail-${index}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="minion-card p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl sm:text-3xl font-black text-minion-dark uppercase">그림 요약</h2>
            <div className="minion-badge">Visual</div>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div className="rounded-2xl border-4 border-minion-dark bg-white p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-minion-dark uppercase">회로 미리보기</h3>
                <span className="minion-badge">{analysis?.circuitType || '기본'}</span>
              </div>
              <div className="w-full rounded-xl bg-minion-light border-2 border-dashed border-minion-dark flex items-center justify-center">
                {renderCircuitPreview(analysis?.circuitType)}
              </div>
              <p className="text-xs font-bold text-gray-500">
                {analysis?.circuitSummary || '데이터시트에 기반한 대표 회로 흐름을 표시합니다.'}
              </p>
            </div>
            <div className="rounded-2xl border-4 border-minion-dark bg-white p-4 space-y-3">
              <div className="flex items-center gap-2 text-minion-blue font-black uppercase text-sm">
                <ShieldAlert className="w-4 h-4" />
                회로 동작 요약
              </div>
              <ul className="text-xs font-bold text-gray-600 space-y-2">
                {(analysis?.circuitHowItWorks?.length ? analysis.circuitHowItWorks : [
                  '입력 신호가 조건 범위를 만족하면 동작이 시작됩니다.',
                  '출력은 데이터시트 권장 전원/부하 기준으로 계산합니다.',
                ]).map((item, index) => (
                  <li key={`circuit-${index}`}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border-4 border-minion-dark bg-white p-4 space-y-3">
              <div className="flex items-center gap-2 text-minion-blue font-black uppercase text-sm">
                <FileText className="w-4 h-4" />
                시각 요약 포인트
              </div>
              <ul className="text-xs font-bold text-gray-600 space-y-2">
                {(analysis?.visualHints?.length ? analysis.visualHints : [
                  '전원/신호/접지 흐름을 순서대로 표시',
                  '필수 보호 소자 위치 강조',
                ]).map((item, index) => (
                  <li key={`visual-${index}`}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="minion-card p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl sm:text-3xl font-black text-minion-dark uppercase">Manual Bite Flow</h2>
            <div className="minion-badge">3-STEP</div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-2xl border-4 border-minion-dark bg-white">
              <div className="w-10 h-10 rounded-full bg-minion-yellow border-4 border-minion-dark flex items-center justify-center font-black">1</div>
              <div>
                <p className="text-sm font-black text-minion-dark uppercase">스캔/업로드</p>
                <p className="text-xs font-bold text-gray-500">사진, PDF, 데이터시트 모두 지원</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-2xl border-4 border-minion-dark bg-white">
              <div className="w-10 h-10 rounded-full bg-minion-yellow border-4 border-minion-dark flex items-center justify-center font-black">2</div>
              <div>
                <p className="text-sm font-black text-minion-dark uppercase">핵심 요약</p>
                <p className="text-xs font-bold text-gray-500">체크리스트 + 제품별 템플릿 자동 생성</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-2xl border-4 border-minion-dark bg-white">
              <div className="w-10 h-10 rounded-full bg-minion-yellow border-4 border-minion-dark flex items-center justify-center font-black">3</div>
              <div>
                <p className="text-sm font-black text-minion-dark uppercase">주의사항 강조</p>
                <p className="text-xs font-bold text-gray-500">놓치기 쉬운 경고를 최상단에 배치</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
