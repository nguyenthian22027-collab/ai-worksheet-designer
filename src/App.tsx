import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Upload, 
  FileText, 
  Download, 
  Printer, 
  Eye, 
  EyeOff, 
  Plus, 
  Trash2, 
  Edit3, 
  Layers, 
  Settings, 
  HelpCircle, 
  Check, 
  ArrowRight, 
  School, 
  Award, 
  BookOpen, 
  Smile, 
  Info,
  ChevronDown,
  RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { mockWorksheets, Worksheet, Question, WorksheetSection } from "./mockData";

export default function App() {
  // State managers
  const [worksheet, setWorksheet] = useState<Worksheet>(mockWorksheets.primary);
  const [template, setTemplate] = useState<'primary' | 'secondary' | 'highschool'>('primary');
  
  // Input builders
  const [rawInput, setRawInput] = useState<string>("");
  const [promptCustom, setPromptCustom] = useState<string>("");
  const [userApiKey, setUserApiKey] = useState<string>(() => {
    return localStorage.getItem("gemini_worksheet_user_key") || "";
  });
  
  // File details
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  
  // AI Progress states
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStepText, setGenerationStepText] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Editor interactive states
  const [showAnswers, setShowAnswers] = useState<boolean>(false);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showGuide, setShowGuide] = useState<boolean>(false);
  
  // Editing state for fields
  const [editingField, setEditingField] = useState<{ sectionId?: string; questionId?: string; fieldName: string } | null>(null);
  const [editingValue, setEditingValue] = useState<string>("");

  // Auto-save user API key
  useEffect(() => {
    localStorage.setItem("gemini_worksheet_user_key", userApiKey);
  }, [userApiKey]);

  // Loading templates automatically when switched via buttons
  const handleTemplateSwitch = (targetTemplate: 'primary' | 'secondary' | 'highschool') => {
    setTemplate(targetTemplate);
    setWorksheet(mockWorksheets[targetTemplate]);
  };

  // Drag and drop or click upload of .docx
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDocxUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processDocxFile(file);
  };

  const processDocxFile = async (file: File) => {
    setIsUploading(true);
    setErrorMessage("");
    setUploadedFileName(file.name);
    
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const base64String = (event.target?.result as string).split(',')[1];
          
          const response = await fetch("/api/parse-docx", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileData: base64String })
          });
          
          if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || "Không thể phân tích dữ liệu tệp.");
          }
          
          const data = await response.json();
          if (data.text) {
            setRawInput(data.text);
            // Quick friendly notification
            confetti({
              particleCount: 40,
              spread: 60,
              origin: { y: 0.8 }
            });
          }
        } catch (err: any) {
          setErrorMessage(`Lỗi phân tích file Word: ${err.message || err}`);
        } finally {
          setIsUploading(false);
        }
      };

      reader.onerror = () => {
        setErrorMessage("Lỗi trong quá trình đọc file.");
        setIsUploading(false);
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      setErrorMessage(`Lỗi đọc file: ${err.message || err}`);
      setIsUploading(false);
    }
  };

  // Running AI generation steps with beautiful, supportive notifications
  const runGeneration = async () => {
    if (!rawInput.trim()) {
      setErrorMessage("Vui lòng nhập nội dung đề bài thô hoặc tải lên file DOCX trước.");
      return;
    }

    setIsGenerating(true);
    setErrorMessage("");

    const steps = [
      "AI đang khởi tạo mô hình Gemini...",
      "Đang đọc và sơ đồ hóa dữ liệu học liệu...",
      "Đang tối ưu cấu trúc sư phạm Tiếng Việt...",
      "Đang thiết lập điểm số hài hòa (Tổng điểm 10)...",
      "Đang làm đẹp bố cục & thêm dòng kẻ chấm học sinh...",
      "Đang hoàn tất kết xuất JSON mỹ thuật học đường..."
    ];

    let currentStep = 0;
    setGenerationStepText(steps[0]);

    const stepInterval = setInterval(() => {
      if (currentStep < steps.length - 1) {
        currentStep++;
        setGenerationStepText(steps[currentStep]);
      }
    }, 2200);

    try {
      const response = await fetch("/api/generate-worksheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: rawInput,
          template,
          promptCustom,
          userApiKey
        })
      });

      clearInterval(stepInterval);

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Gặp lỗi khi tạo nội dung với AI.");
      }

      const worksheetData = await response.json();
      
      if (worksheetData && worksheetData.title) {
        setWorksheet(worksheetData);
        // Delight with confetti
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
      } else {
        throw new Error("Không nhận được dữ liệu cấu trúc hợp lệ từ mô hình AI.");
      }
    } catch (err: any) {
      console.error(err);
      // Give a highly descriptive error
      setErrorMessage(
        err.message?.includes("Gemini API Key") 
          ? "LỖI API KEY: Vui lòng điền đúng Gemini API Key ở ô Cài đặt phía góc trái để hệ thống liên hệ AI."
          : `Lỗi thiết kế AI: ${err.message || err}`
      );
    } finally {
      setIsGenerating(false);
      clearInterval(stepInterval);
    }
  };

  // Word export trigger
  const handleExportDocx = async () => {
    try {
      const response = await fetch("/api/export-docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ worksheet })
      });

      if (!response.ok) {
        throw new Error("Không thể tạo file Word từ hệ thống.");
      }

      // Read as blob and save
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Phieu_Hoc_Tap_${template}_${Date.now()}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setErrorMessage(`Lỗi tải xuống Word: ${err.message || err}`);
    }
  };

  // PDF direct printing trigger
  const handlePrint = () => {
    window.print();
  };

  // WYSIWYG update handlers
  const updateWorksheetField = (field: string, val: string) => {
    setWorksheet(prev => ({
      ...prev,
      [field]: val
    }));
  };

  const updateStudentHeaderField = (field: 'showName' | 'showClass' | 'showDate', val: boolean) => {
    setWorksheet(prev => ({
      ...prev,
      studentHeader: {
        ...prev.studentHeader,
        [field]: val
      }
    }));
  };

  const saveInlineEdit = () => {
    if (!editingField) return;

    const { sectionId, questionId, fieldName } = editingField;

    setWorksheet(prev => {
      const updatedSections = prev.sections.map(sec => {
        if (sectionId && sec.id !== sectionId) return sec;

        if (questionId) {
          const updatedQs = sec.questions.map(q => {
            if (q.id !== questionId) return q;

            // Update specific question field
            if (fieldName === "text") return { ...q, text: editingValue };
            if (fieldName === "points") return { ...q, points: editingValue };
            if (fieldName === "correctAnswer") return { ...q, correctAnswer: editingValue };
            if (fieldName === "blankLines") return { ...q, blankLines: Math.max(1, parseInt(editingValue) || 1) };
            if (fieldName.startsWith("option-")) {
              const optIndex = parseInt(fieldName.split("-")[1]);
              const newOpts = [...(q.options || [])];
              newOpts[optIndex] = editingValue;
              return { ...q, options: newOpts };
            }
            return q;
          });
          return { ...sec, questions: updatedQs };
        }

        // Section fields
        if (fieldName === "title") return { ...sec, title: editingValue };
        if (fieldName === "content") return { ...sec, content: editingValue };
        
        return sec;
      });

      return { ...prev, sections: updatedSections };
    });

    setEditingField(null);
  };

  const startInlineEdit = (sectionId: string | undefined, questionId: string | undefined, fieldName: string, currentValue: string) => {
    setEditingField({ sectionId, questionId, fieldName });
    setEditingValue(currentValue);
  };

  // Quick manual question modifier
  const deleteQuestion = (sectionId: string, questionId: string) => {
    setWorksheet(prev => ({
      ...prev,
      sections: prev.sections.map(sec => {
        if (sec.id === sectionId) {
          return {
            ...sec,
            questions: sec.questions.filter(q => q.id !== questionId)
          };
        }
        return sec;
      })
    }));
  };

  const addBlankQuestion = (sectionId: string, type: 'choice' | 'essay') => {
    const newId = `new-q-${Date.now()}`;
    const nextNum = Math.max(0, ...worksheet.sections.flatMap(s => s.questions.map(q => {
      const match = q.number.match(/\d+/);
      return match ? parseInt(match[0]) : 0;
    }))) + 1;

    const newQ: Question = {
      id: newId,
      number: `Câu ${nextNum}`,
      text: "Nhấp đúp chuột vào đây để nhập nội dung câu hỏi mới mới của bạn.",
      type,
      options: type === "choice" ? ["Lựa chọn A", "Lựa chọn B", "Lựa chọn C", "Lựa chọn D"] : undefined,
      correctAnswer: "Gợi ý đáp án chấm bài.",
      points: "1.0 điểm",
      blankLines: type === "essay" ? 4 : 0,
      hasGrid: type === "essay" && template === "primary"
    };

    setWorksheet(prev => ({
      ...prev,
      sections: prev.sections.map(sec => {
        if (sec.id === sectionId) {
          return {
            ...sec,
            questions: [...sec.questions, newQ]
          };
        }
        return sec;
      })
    }));
    
    // Auto-focus the newly created question
    setSelectedQuestionId(newId);
  };

  // Templates specifications visual helpers
  const getTemplateContainerClass = () => {
    if (template === "primary") {
      return "font-quicksand bg-[#fdfbf7] p-8 md:p-12 border-4 border-dashed border-[#e9d5a1] rounded-3xl text-[#2d3748] shadow-lg relative print:border-none print:shadow-none print:bg-white";
    }
    if (template === "secondary") {
      return "font-sans bg-white p-8 md:p-12 border-2 border-slate-300 rounded-xl text-slate-800 shadow-md relative print:border-none print:shadow-none";
    }
    return "font-sans bg-white p-8 md:p-12 border border-black rounded-sm text-black shadow-lg relative print:shadow-none";
  };

  return (
    <div id="app" className="min-h-screen bg-slate-50 flex flex-col antialiased">
      
      {/* Top Banner & Header */}
      <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-40 transition-all shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-amber-500 text-white p-2.5 rounded-xl shadow-md flex items-center justify-center">
              <Sparkles className="h-6 w-6 stroke-[2]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-1.5 leading-none">
                AI Worksheet Designer
                <span className="bg-amber-100 text-amber-800 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-md">PRO</span>
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Thiết kế & Làm đẹp Phiếu học tập thông minh sử dụng Gemini AI
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowGuide(!showGuide)}
              className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <HelpCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Hướng dẫn soạn thảo</span>
            </button>
            
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`px-3 py-2 text-sm font-medium rounded-lg flex items-center gap-1.5 transition-colors ${
                showSettings || !userApiKey 
                  ? "bg-amber-100 text-amber-900" 
                  : "text-slate-600 hover:text-slate-800 hover:bg-slate-100"
              }`}
            >
              <Settings className="h-4 w-4" />
              <span>Khóa API</span>
              {!userApiKey && (
                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-2 sm:px-4 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Input & Generation Settings */}
        <section className="no-print lg:col-span-4 flex flex-col space-y-6">
          
          {/* API Key Modal Panel inside workspace */}
          <AnimatePresence>
            {(showSettings || !userApiKey) && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4 rounded-2xl shadow-xl overflow-hidden"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="bg-amber-500 p-1.5 rounded-lg text-slate-950">
                      <Settings className="h-4 w-4" />
                    </div>
                    <h3 className="font-semibold text-sm">Cấu hình Khóa API Gemini</h3>
                  </div>
                  {userApiKey && (
                    <button 
                      onClick={() => setShowSettings(false)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Đóng
                    </button>
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  Hệ thống có cấu hình API Key mặc định của nhà phát triển. Tuy nhiên, để đảm bảo số lượt gọi không bị gián đoạn, 
                  bạn nên điền API Key dự phòng của mình tại đây.
                </p>
                
                <div className="mt-3 flex gap-2">
                  <input
                    type="password"
                    placeholder="Dán Gemini API Key của bạn tại đây..."
                    value={userApiKey}
                    onChange={(e) => setUserApiKey(e.target.value)}
                    className="flex-1 bg-slate-800 border border-slate-750 text-white px-3 py-1.5 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 placeholder:text-slate-500"
                  />
                  {userApiKey && (
                    <span className="p-1.5 bg-green-500 rounded-lg text-slate-900 flex items-center justify-center">
                      <Check className="h-4 w-4 stroke-[3]" />
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Trạng thái: {userApiKey ? "Đã nhập khóa riêng" : "Dùng Khóa Server"}</span>
                  <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-amber-400 hover:underline">Lấy khoá miễn phí →</a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick Guide Popup */}
          {showGuide && (
            <div className="bg-amber-50 border border-amber-200 text-slate-800 p-4 rounded-xl shadow-inner relative">
              <button 
                onClick={() => setShowGuide(false)}
                className="absolute top-2 right-2 text-slate-400 hover:text-slate-700 font-bold"
              >
                ✕
              </button>
              <h4 className="font-bold text-xs text-amber-900 flex items-center gap-1">
                <Info className="h-4 w-4" /> Hướng dẫn biên tập siêu tốc
              </h4>
              <ul className="text-xs text-slate-600 mt-2 list-disc pl-4 space-y-1">
                <li><strong>Cách 1:</strong> Bạn kéo thả hoặc nhấn Upload tệp Word <strong>(.docx)</strong> cũ sẵn có của bạn hệ thống sẽ tự động quét lấy nội dung.</li>
                <li><strong>Cách 2:</strong> Viết ý tưởng phác thảo thô (ví dụ: "Toán lớp 1, 5 câu đố cộng trong phạm vi 10, cấp tiểu học").</li>
                <li>Hệ thống AI sẽ tự động định hình trắc nghiệm, tạo dòng chấm tự luận, chia điểm đều 10đ và làm đẹp bố cục tương thích!</li>
              </ul>
            </div>
          )}

          {/* Core Input Block */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <FileText className="h-4.5 w-4.5 text-amber-500" />
                Bước 1: Nạp nội dung Phiếu
              </label>
              
              <button 
                onClick={() => setRawInput("")}
                className="text-xs text-slate-500 hover:text-red-500 transition-colors"
                title="Xoá nội dung hiện tại"
              >
                Xóa tất cả
              </button>
            </div>

            {/* Drag & Drop Word Document Component */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 hover:border-amber-500/50 hover:bg-slate-50 bg-slate-50/50 rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center group"
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleDocxUpload}
                accept=".docx"
                className="hidden" 
              />
              <div className="p-2.5 bg-white shadow-sm border border-slate-100 rounded-lg text-slate-500 group-hover:text-amber-600 transition-colors">
                {isUploading ? (
                  <RefreshCw className="h-5 w-5 animate-spin text-amber-600" />
                ) : (
                  <Upload className="h-5 w-5" />
                )}
              </div>
              
              <p className="text-xs font-semibold text-slate-700 mt-2">
                NHẤP ĐỂ TẢI FILE WORD (.DOCX)
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Hoặc kéo thả file trực tiếp vào đây để trích xuất chữ
              </p>

              {uploadedFileName && (
                <div className="mt-2 bg-amber-50 border border-amber-200 rounded-md py-1 px-2.5 max-w-full text-ellipsis overflow-hidden whitespace-nowrap text-[10px] text-amber-800 font-medium">
                  📁 {uploadedFileName}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-500 block">Hoặc soạn thảo/dán nội dung nháp:</span>
              <textarea
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                rows={5}
                placeholder="Ví dụ dán: 
Đề thi học kỳ toán lớp 3.
Câu 1: 5 * 6 bằng bao nhiêu? 
Câu 2: Viết câu kể lại chuyến đi công viên của em..."
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 rounded-xl p-3 text-xs focus:outline-none transition-all placeholder:text-slate-400 font-sans leading-relaxed"
              />
            </div>

            {/* Template Choosing Block */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-slate-600" />
                Bước 2: Chọn template Cấp học
              </label>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: 'primary', label: "Tiểu Học", desc: "Cute, Kẻ Ô Ly", icon: Smile },
                  { key: 'secondary', label: "THCS", desc: "Hiện đại", icon: BookOpen },
                  { key: 'highschool', label: "THPT", desc: "Học thuật", icon: Award }
                ].map((item) => {
                  const IconComp = item.icon;
                  const isActive = template === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleTemplateSwitch(item.key as any)}
                      className={`text-left p-2.5 rounded-xl border transition-all ${
                        isActive 
                          ? "border-amber-500 bg-amber-500/5 text-amber-950 ring-2 ring-amber-500/20" 
                          : "border-slate-200 hover:border-slate-350 bg-white hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <IconComp className={`h-4.5 w-4.5 mb-1 ${isActive ? "text-amber-600" : "text-slate-400"}`} />
                      <div className="text-xs font-bold leading-tight">{item.label}</div>
                      <div className="text-[9px] text-slate-400 font-medium mt-0.5">{item.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Instruction Block */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-900">
                  Bước 3: Ghi chú, yêu cầu tùy chỉnh cho AI
                </label>
                <span className="text-[10px] text-slate-400">Không bắt buộc</span>
              </div>
              <input
                type="text"
                value={promptCustom}
                onChange={(e) => setPromptCustom(e.target.value)}
                placeholder="Ví dụ: Thêm 2 câu hỏi, Dịch sang Song Ngữ Anh-Việt..."
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 rounded-xl px-3 py-2 text-xs focus:outline-none transition-all placeholder:text-slate-400"
              />
            </div>

            {/* Submit Trigger Action */}
            <button
              onClick={runGeneration}
              disabled={isGenerating || isUploading}
              className="w-full relative overflow-hidden bg-slate-950 text-white hover:bg-slate-900 disabled:bg-slate-300 font-medium py-3 px-4 rounded-xl text-xs transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin text-amber-400" />
                  <span className="animate-pulse">{generationStepText}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-400 fill-amber-400" />
                  <span className="font-bold tracking-wide">TỰ ĐỘNG THIẾT KẾ BẰNG AI ✨</span>
                </>
              )}
            </button>

            {errorMessage && (
              <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-3 text-xs leading-relaxed font-medium">
                ⚠️ {errorMessage}
              </div>
            )}
          </div>

          {/* Quick Manual Items Editor Controller */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-900 flex items-center justify-between uppercase tracking-wider">
              <span>Danh sách câu hỏi ({worksheet.sections.reduce((acc, s) => acc + s.questions.length, 0)})</span>
              <span className="bg-slate-100 text-slate-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Chỉnh sửa</span>
            </h3>

            {worksheet.sections.map((sec) => (
              <div key={sec.id} className="space-y-2">
                <div className="text-[11px] font-bold text-slate-500 border-b border-slate-100 pb-1 flex justify-between items-center">
                  <span className="truncate max-w-[200px]">{sec.title || "Chưa đặt tên phần"}</span>
                  <div className="flex gap-1.5">
                    <button 
                      onClick={() => addBlankQuestion(sec.id, 'choice')}
                      className="text-[9px] bg-sky-50 text-sky-700 hover:bg-sky-100 px-1.5 py-0.5 rounded font-bold transition-colors"
                    >
                      + Trắc nghiệm
                    </button>
                    <button 
                      onClick={() => addBlankQuestion(sec.id, 'essay')}
                      className="text-[9px] bg-purple-50 text-purple-700 hover:bg-purple-100 px-1.5 py-0.5 rounded font-bold transition-colors"
                    >
                      + Tự luận
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {sec.questions.map((q) => (
                    <div 
                      key={q.id} 
                      className={`group p-2 rounded-lg border text-xs flex justify-between items-center transition-all ${
                        selectedQuestionId === q.id 
                          ? "border-amber-400 bg-amber-50" 
                          : "border-slate-100 hover:border-slate-200 bg-slate-50/50"
                      }`}
                    >
                      <button
                        onClick={() => setSelectedQuestionId(q.id)}
                        className="flex-1 text-left mr-2 min-w-0"
                      >
                        <div className="font-bold text-slate-800 text-[11px]">
                          {q.number || "Câu X"} <span className="text-amber-700 font-medium text-[9px]">({q.type === 'choice' ? 'Trắc nghiệm' : 'Tự luận'} - {q.points || "0đ"})</span>
                        </div>
                        <div className="text-[10px] text-slate-500 truncate mt-0.5">
                          {q.text}
                        </div>
                      </button>

                      <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            setSelectedQuestionId(q.id);
                            // Scroll to target item
                            const element = document.getElementById(`preview-q-${q.id}`);
                            if (element) {
                              element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                              element.classList.add('ring-4', 'ring-amber-500/20');
                              setTimeout(() => element.classList.remove('ring-4', 'ring-amber-500/20'), 3000);
                            }
                          }}
                          className="p-1 hover:text-amber-600 rounded text-slate-400"
                          title="Lướt xem nhanh"
                        >
                          <Eye className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => deleteQuestion(sec.id, q.id)}
                          className="p-1 hover:text-red-600 rounded text-slate-400"
                          title="Xóa câu hỏi này"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {sec.questions.length === 0 && (
                    <div className="text-[10px] text-slate-400 py-1 italic">Phần này đang trống. Nhấp nút trên để thêm câu hỏi!</div>
                  )}
                </div>
              </div>
            ))}
          </div>

        </section>

        {/* RIGHT COLUMN: Live Designer Preview Sheet */}
        <section className="lg:col-span-8 flex flex-col space-y-4">
          
          {/* Main Action Bar for Preview Panel */}
          <div className="no-print bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            {/* View/Answer Switchers */}
            <div className="flex flex-wrap items-center gap-4">
              
              <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-xl">
                {[
                  { key: 'primary', label: "Mẫu Tiểu Học" },
                  { key: 'secondary', label: "Mẫu THCS" },
                  { key: 'highschool', label: "Mẫu THPT" }
                ].map((btn) => (
                  <button
                    key={btn.key}
                    onClick={() => handleTemplateSwitch(btn.key as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      template === btn.key 
                        ? "bg-white text-slate-900 shadow-sm" 
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              {/* Toggle to watch guidelines */}
              <label className="flex items-center space-x-2 border-l border-slate-200 pl-4 py-1.5 cursor-pointer user-select-none">
                <input
                  type="checkbox"
                  checked={showAnswers}
                  onChange={(e) => setShowAnswers(e.target.checked)}
                  className="rounded border-slate-300 text-amber-500 focus:ring-amber-500 h-4 w-4"
                />
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  {showAnswers ? (
                    <>
                      <Eye className="h-4 w-4 text-emerald-600" />
                      Ẩn ĐÁP ÁN gợi ý
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-4 w-4 text-slate-500" />
                      Hiện ĐÁP ÁN gợi ý
                    </>
                  )}
                </span>
              </label>

            </div>

            {/* Downloader commands */}
            <div className="flex items-center space-x-2 sm:self-center">
              <button
                onClick={handlePrint}
                className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-3 py-2 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center space-x-1.5 cursor-pointer"
                title="In ngay bằng máy in hoặc lưu thành file PDF gốc"
              >
                <Printer className="h-4 w-4 text-slate-600" />
                <span>In Phiếu / PDF 📌</span>
              </button>

              <button
                onClick={handleExportDocx}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center space-x-1.5 cursor-pointer"
                title="Tải tệp tin Word (.docx) chuẩn cấu trúc"
              >
                <Download className="h-4 w-4 text-emerald-100" />
                <span>Tải Word (.docx)</span>
              </button>
            </div>
            
          </div>

          {/* Interactive Editable Sheet Frame (designed as realistic A4 page bounds) */}
          <div className="w-full relative shadow-md rounded-2xl bg-slate-200/50 p-2 sm:p-5 overflow-auto max-h-[820px] print:max-h-full print:p-0 print:bg-white print:shadow-none">

            {/* Helpful WYSIWYG Hint banner */}
            <div className="no-print mb-3 text-center bg-amber-50/70 border border-amber-200/50 rounded-xl py-2 px-3 text-[11px] text-amber-800 flex items-center justify-center gap-1.5">
              <Edit3 className="h-3.5 w-3.5" /> 
              <span>Mẹo giáo viên: <strong>Nhấp đôi chuột (Double click)</strong> vào bất kỳ văn bản nào trên phiếu học tập dưới đây để sửa chữ trực tiếp!</span>
            </div>

            {/* Printable Area block */}
            <div className={`print-area ${getTemplateContainerClass()}`}>
              
              {/* Primary Background Decorations */}
              {template === "primary" && (
                <div className="absolute top-4 right-4 no-print flex space-x-1 text-[#f3cc6d]">
                  <Smile className="h-6 w-6 stroke-[1.8] fill-amber-100" />
                  <Sparkles className="h-6 w-6 fill-amber-100" />
                </div>
              )}

              {/* Top Meta info */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-100 pb-4 mb-6">
                <div className="w-full sm:w-2/3">
                  {editingField?.fieldName === "schoolInfo" ? (
                    <input
                      type="text"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      onBlur={saveInlineEdit}
                      onKeyDown={(e) => e.key === 'Enter' && saveInlineEdit()}
                      className="w-full border-b border-amber-500 font-bold bg-white text-xs p-1 focus:outline-none"
                      autoFocus
                    />
                  ) : (
                    <div 
                      onDoubleClick={() => startInlineEdit(undefined, undefined, "schoolInfo", worksheet.schoolInfo)}
                      className="text-xs font-bold text-slate-500 uppercase tracking-wide cursor-pointer hover:bg-slate-100/50 px-1 rounded transition-colors"
                      title="Kích đúp để chỉnh sửa thông tin trường học"
                    >
                      🔍 {worksheet.schoolInfo || "TRƯỜNG/TRUNG TÂM GIÁO DỤC"}
                    </div>
                  )}
                </div>

                <div className="w-full sm:w-1/3 text-right">
                  {editingField?.fieldName === "duration" ? (
                    <input
                      type="text"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      onBlur={saveInlineEdit}
                      onKeyDown={(e) => e.key === 'Enter' && saveInlineEdit()}
                      className="w-full border-b border-amber-500 text-xs p-1 bg-white focus:outline-none"
                      autoFocus
                    />
                  ) : (
                    <div 
                      onDoubleClick={() => startInlineEdit(undefined, undefined, "duration", worksheet.duration)}
                      className="text-xs font-medium text-slate-400 italic cursor-pointer hover:bg-slate-100/50 px-1 rounded transition-colors"
                      title="Kích đúp sửa thời gian làm bài"
                    >
                      ⏱️ {worksheet.duration || "Thời gian làm bài: ..."}
                    </div>
                  )}
                </div>
              </div>

              {/* Student Header details */}
              <div className="no-print mb-4 flex items-center gap-4 bg-slate-50/70 p-2.5 rounded-xl border border-slate-200">
                <span className="text-[11px] font-bold text-slate-600 uppercase">Tùy chỉnh ô học sinh:</span>
                <div className="flex gap-4">
                  {[
                    { key: 'showName', label: "Họ tên" },
                    { key: 'showClass', label: "Lớp" },
                    { key: 'showDate', label: "Ngày làm" }
                  ].map((field) => (
                    <label key={field.key} className="flex items-center text-xs font-semibold text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={(worksheet.studentHeader as any)[field.key]}
                        onChange={(e) => updateStudentHeaderField(field.key as any, e.target.checked)}
                        className="rounded border-slate-300 text-amber-500 h-3.5 w-3.5 mr-1"
                      />
                      {field.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Rendered Name/Class block styled tailored to current template */}
              <div className={`mb-6 p-4 rounded-xl print:m-0 print:p-0 ${
                template === "primary" 
                  ? "bg-[#fffceb] border border-dashed border-[#e3d09a]" 
                  : template === "secondary" 
                  ? "bg-slate-50/50 border border-slate-200"
                  : "border-2 border-black"
              }`}>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  
                  {worksheet.studentHeader.showName && (
                    <div className="md:col-span-6 text-xs sm:text-sm font-medium text-slate-700">
                      Họ và tên: <span className="border-b border-dotted border-slate-400 w-3/4 inline-block">&nbsp;</span>
                    </div>
                  )}

                  {worksheet.studentHeader.showClass && (
                    <div className="md:col-span-3 text-xs sm:text-sm font-medium text-slate-700">
                      Lớp: <span className="border-b border-dotted border-slate-400 w-1/2 inline-block">&nbsp;</span>
                    </div>
                  )}

                  {worksheet.studentHeader.showDate && (
                    <div className="md:col-span-3 text-xs sm:text-sm font-medium text-slate-700">
                      Ngày: <span className="border-b border-dotted border-slate-400 w-1/2 inline-block">&nbsp;</span>
                    </div>
                  )}

                </div>

                {/* Grade and Teacher remark box for THPT */}
                {template === "highschool" && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-12 border border-black text-center text-xs divide-y md:divide-y-0 md:divide-x divide-black">
                    <div className="md:col-span-4 p-2 font-bold uppercase py-4">
                      ĐIỂM SỐ
                      <div className="h-6">&nbsp;</div>
                    </div>
                    <div className="md:col-span-8 p-2 font-bold uppercase py-4">
                      LỜI PHÊ CỦA THẦY/CÔ GIÁO
                      <div className="h-6">&nbsp;</div>
                    </div>
                  </div>
                )}
              </div>

              {/* SHEET TITLE */}
              <div className="text-center mb-8">
                {editingField?.fieldName === "title" ? (
                  <textarea
                    value={editingValue}
                    onChange={(e) => setEditingValue(e.target.value)}
                    onBlur={saveInlineEdit}
                    className="w-full text-center font-bold text-2xl border-b border-amber-500 bg-white p-2 focus:outline-none"
                    rows={2}
                    autoFocus
                  />
                ) : (
                  <h2 
                    onDoubleClick={() => startInlineEdit(undefined, undefined, "title", worksheet.title)}
                    className={`text-xl sm:text-2xl font-black cursor-pointer hover:bg-slate-100/50 p-1.5 rounded transition-all leading-tight ${
                      template === "primary" ? "text-amber-800 uppercase font-quicksand" : "text-slate-900"
                    }`}
                    title="Kéo kích đúp sửa tiêu đề"
                  >
                    {worksheet.title || "TIÊU ĐỀ PHIẾU HỌC TẬP"}
                  </h2>
                )}

                {/* SHEET SUBTITLE */}
                {editingField?.fieldName === "subtitle" ? (
                  <input
                    type="text"
                    value={editingValue}
                    onChange={(e) => setEditingValue(e.target.value)}
                    onBlur={saveInlineEdit}
                    onKeyDown={(e) => e.key === 'Enter' && saveInlineEdit()}
                    className="w-full text-center text-sm border-b border-amber-500 bg-white p-1 focus:outline-none mt-2"
                    autoFocus
                  />
                ) : (
                  <p 
                    onDoubleClick={() => startInlineEdit(undefined, undefined, "subtitle", worksheet.subtitle)}
                    className="text-xs sm:text-sm text-slate-500 italic mt-1.5 cursor-pointer hover:bg-slate-100/50 p-1 rounded inline-block"
                    title="Kịch đúp sửa phụ đề"
                  >
                    {worksheet.subtitle || "Phụ đề học tập cụ thể tại đây"}
                  </p>
                )}
              </div>

              {/* SECTIONS LIST */}
              <div className="space-y-8">
                {worksheet.sections.map((sec) => (
                  <div key={sec.id} className="space-y-4">
                    
                    {/* Section Title Header */}
                    <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                      {editingField?.sectionId === sec.id && editingField?.fieldName === "title" ? (
                        <input
                          type="text"
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          onBlur={saveInlineEdit}
                          onKeyDown={(e) => e.key === 'Enter' && saveInlineEdit()}
                          className="w-full font-bold text-sm sm:text-base border-b border-amber-500 bg-white p-1 focus:outline-none"
                          autoFocus
                        />
                      ) : (
                        <h3 
                          onDoubleClick={() => startInlineEdit(sec.id, undefined, "title", sec.title)}
                          className={`text-sm sm:text-base font-bold cursor-pointer hover:bg-slate-100/50 px-1 py-0.5 rounded transition-colors ${
                            template === "primary" ? "text-emerald-700" : "text-slate-900"
                          }`}
                          title="Sửa đề mục"
                        >
                          {sec.title || "Tên danh mục mới"}
                        </h3>
                      )}
                    </div>

                    {/* Section Description Content (e.g. read instructions) */}
                    {sec.content && (
                      <div className="text-xs sm:text-sm text-slate-600 bg-slate-50/50 p-3 rounded-lg border border-slate-100 italic leading-relaxed">
                        {editingField?.sectionId === sec.id && editingField?.fieldName === "content" ? (
                          <textarea
                            value={editingValue}
                            onChange={(e) => setEditingValue(e.target.value)}
                            onBlur={saveInlineEdit}
                            className="w-full text-xs sm:text-sm border-b border-amber-500 bg-white p-1 focus:outline-none"
                            rows={3}
                            autoFocus
                          />
                        ) : (
                          <p 
                            onDoubleClick={() => startInlineEdit(sec.id, undefined, "content", sec.content || "")}
                            className="cursor-pointer hover:bg-slate-100/50 px-1 rounded transition-colors"
                            title="Sửa hướng dẫn đọc thiếc"
                          >
                            {sec.content}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Section Questions Stack */}
                    <div className="space-y-5">
                      {sec.questions.map((q) => (
                        <div 
                          key={q.id} 
                          id={`preview-q-${q.id}`} 
                          className={`print-avoid-break p-3 rounded-xl transition-all relative ${
                            selectedQuestionId === q.id 
                              ? "bg-amber-50/50 border border-amber-300 ring-4 ring-amber-500/5" 
                              : "hover:bg-slate-50/40 border border-transparent"
                          }`}
                        >
                          {/* Question Number and points and content */}
                          <div className="flex flex-col sm:flex-row sm:items-start gap-1 justify-between mb-2">
                            <div className="flex-1">
                              <span className="font-bold text-xs sm:text-sm text-slate-800 inline-block mr-1">
                                {q.number}:
                              </span>
                              
                              {/* Edit question text */}
                              {editingField?.questionId === q.id && editingField?.fieldName === "text" ? (
                                <textarea
                                  value={editingValue}
                                  onChange={(e) => setEditingValue(e.target.value)}
                                  onBlur={saveInlineEdit}
                                  className="w-full border-b border-amber-500 font-medium text-xs sm:text-sm bg-white p-1 focus:outline-none"
                                  rows={2}
                                  autoFocus
                                />
                              ) : (
                                <span 
                                  onDoubleClick={() => startInlineEdit(sec.id, q.id, "text", q.text)}
                                  className="text-xs sm:text-sm text-slate-800 font-medium cursor-pointer hover:bg-slate-100/50 px-1 rounded transition-colors"
                                  title="Đúp để sửa câu hỏi"
                                >
                                  {q.text}
                                </span>
                              )}
                            </div>

                            {/* Question Point Indicator Tag */}
                            <div className="flex items-center gap-1.5 self-start">
                              {editingField?.questionId === q.id && editingField?.fieldName === "points" ? (
                                <input
                                  type="text"
                                  value={editingValue}
                                  onChange={(e) => setEditingValue(e.target.value)}
                                  onBlur={saveInlineEdit}
                                  className="border-b border-amber-500 text-[10px] bg-white p-0.5 text-right w-16 focus:outline-none"
                                  autoFocus
                                />
                              ) : (
                                <span 
                                  onDoubleClick={() => startInlineEdit(sec.id, q.id, "points", q.points || "")}
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full cursor-pointer hover:bg-slate-100 ${
                                    template === "primary" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"
                                  }`}
                                  title="Đúp để sửa điểm số"
                                >
                                  {q.points || "0 điểm"}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* CHOICE (Multiple choice rendering options) */}
                          {q.type === "choice" && q.options && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-4 mt-2 mb-1.5">
                              {q.options.map((opt, optIdx) => {
                                const letters = ['A', 'B', 'C', 'D'];
                                return (
                                  <div key={optIdx} className="flex items-center space-x-2 text-xs sm:text-sm">
                                    <span className="font-bold text-slate-500">{letters[optIdx]}.</span>
                                    
                                    {editingField?.questionId === q.id && editingField?.fieldName === `option-${optIdx}` ? (
                                      <input
                                        type="text"
                                        value={editingValue}
                                        onChange={(e) => setEditingValue(e.target.value)}
                                        onBlur={saveInlineEdit}
                                        className="border-b border-amber-500 bg-white p-0.5 focus:outline-none flex-1 text-xs sm:text-sm font-sans"
                                        autoFocus
                                      />
                                    ) : (
                                      <span 
                                        onDoubleClick={() => startInlineEdit(sec.id, q.id, `option-${optIdx}`, opt)}
                                        className="text-slate-700 cursor-pointer hover:bg-slate-100/50 px-1 rounded transition-colors flex-1"
                                        title="Sửa đáp án lựa chọn"
                                      >
                                        {opt.replace(/^[A-Dd]\.\s*/, "")}
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* ESSAY (Written response rendering options - lines/grid) */}
                          {q.type === "essay" && (
                            <div className="mt-3 pl-2 pr-2">
                              {q.hasGrid && template === "primary" ? (
                                /* Notebook realistic Grid layout */
                                <div className="notebook-grid h-28 my-2 w-full shadow-inner relative" title="Kẻ ô ly học sinh làm bài">
                                  <div className="absolute top-2 right-2 text-[8px] no-print text-[#b4cbe4] pointer-events-none uppercase font-bold">Kẻ Ô Ly Học Sinh</div>
                                </div>
                              ) : (
                                /* Classic dotted lines matching blankLines count */
                                <div className="space-y-3.5 my-3">
                                  {Array.from({ length: q.blankLines || 3 }).map((_, lIdx) => (
                                    <div 
                                      key={lIdx} 
                                      className="border-b border-dashed border-slate-300 w-full h-1"
                                    />
                                  ))}
                                  
                                  {/* Quick indicator of essay dotted lines count */}
                                  <div className="no-print mt-1 cursor-pointer flex justify-end">
                                    {editingField?.questionId === q.id && editingField?.fieldName === "blankLines" ? (
                                      <div className="text-[10px] text-slate-400 font-medium">
                                        Số dòng kẻ: 
                                        <input
                                          type="number"
                                          value={editingValue}
                                          onChange={(e) => setEditingValue(e.target.value)}
                                          onBlur={saveInlineEdit}
                                          className="ml-1 w-10 text-center border bg-white rounded focus:outline-none"
                                          autoFocus
                                        />
                                      </div>
                                    ) : (
                                      <span 
                                        onClick={() => startInlineEdit(sec.id, q.id, "blankLines", String(q.blankLines || 3))}
                                        className="text-[9px] text-[#2c7df7] hover:underline flex items-center gap-1 font-bold"
                                        title="Chỉnh sửa số dòng kẻ chấm của câu tự luận này"
                                      >
                                        ✏️ Dòng kẻ chấm học sinh: {q.blankLines || 3} dòng
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Answer Reference Guidelines (Visible only when showAnswers true) */}
                          {showAnswers && q.correctAnswer && (
                            <div className="mt-3.5 bg-emerald-50 border border-emerald-200/50 rounded-xl p-3 text-xs text-emerald-800">
                              <div className="font-bold mb-1 flex items-center gap-1.5">
                                <span className="bg-emerald-100 text-emerald-800 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded">HƯỚNG DẪN CHẤM:</span>
                              </div>
                              
                              {editingField?.questionId === q.id && editingField?.fieldName === "correctAnswer" ? (
                                <textarea
                                  value={editingValue}
                                  onChange={(e) => setEditingValue(e.target.value)}
                                  onBlur={saveInlineEdit}
                                  className="w-full border-b border-amber-500 bg-white p-1 focus:outline-none"
                                  rows={2}
                                  autoFocus
                                />
                              ) : (
                                <p 
                                  onDoubleClick={() => startInlineEdit(sec.id, q.id, "correctAnswer", q.correctAnswer || "")}
                                  className="cursor-pointer hover:bg-emerald-100/50 p-1 rounded transition-colors"
                                  title="Đúp để sửa hướng dẫn chấm"
                                >
                                  {q.correctAnswer}
                                </p>
                              )}
                            </div>
                          )}

                        </div>
                      ))}
                    </div>

                  </div>
                ))}
              </div>

              {/* SHEET FOOTER */}
              <div className="mt-12 pt-6 border-t border-dashed border-slate-200 text-center text-xs text-slate-400 font-medium">
                {template === "primary" ? (
                  <span className="text-emerald-700 font-bold font-quicksand flex items-center justify-center gap-1 text-sm bg-emerald-50 max-w-sm mx-auto p-2 rounded-xl border border-emerald-250 border-dotted print:border-none print:bg-transparent">
                    ✨ Chúc các con hoàn thành thật tốt bài tập này nhé! ✨
                  </span>
                ) : template === "secondary" ? (
                  <span className="text-slate-500 italic block">--- CHÚC EM LÀM BÀI TỐT ---</span>
                ) : (
                  <span className="text-slate-900 font-bold tracking-wider block">--- HẾT ---</span>
                )}
              </div>

            </div>

          </div>

        </section>

      </main>

      {/* Real-time system footer details */}
      <footer className="no-print bg-slate-900 text-slate-400 text-xs py-4 border-t border-slate-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div>
            © 2026 <strong>AI Worksheet Designer</strong>. Đồng hành cùng giáo dục Việt Nam.
          </div>
          <div className="flex gap-4 text-[11px] text-slate-500 font-semibold">
            <span>Phiên bản 1.2.0</span>
            <span>•</span>
            <span className="text-amber-500">Mẫu thiết kế thông minh</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
