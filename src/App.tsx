import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  BookOpen,
  Upload,
  GraduationCap,
  Sparkles,
  Library,
  Users,
  User,
  Cpu,
  ShieldCheck,
  Zap,
  BrainCircuit,
  Layout,
  BookMarked,
  Pencil,
  Target,
  FileUp,
  Map,
  Copy,
  Loader2,
  RefreshCw,
  Download,
  Camera,
  Heart,
  Star,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LogOut,
  Save,
  Unlock,
  Settings2,
  Layers,
  ClipboardList,
  FileText,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';
import mammoth from 'mammoth';
import { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun, 
  HeadingLevel, 
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
  VerticalAlign,
  NumberFormat,
  UnderlineType,
  ImageRun
} from 'docx';
import { saveAs } from 'file-saver';

const cn = (...classes: (string | boolean | undefined)[]) => classes.filter(Boolean).join(' ');

interface Lesson {
  id: string;
  subject: string;
  customSubject?: string;
  bookSeries: string;
  customBookSeries?: string;
  grade: string;
  status: 'planned' | 'completed';
  type: 'standard' | 'digital' | 'ai_integration';
  lessonContent?: string;
  lessonContentFile?: string;
  templateFile?: string;
  digitalComponent?: string;
  digitalLevel?: string;
  digitalCode?: string;
  digitalRequirements?: string;
  nonIntegratedLessonFile?: string;
  curriculumDistributionFile?: string;
  lessonTitle?: string;
  author?: string;
  aiIntegrationRequirements?: string;
}

const BOOK_SERIES = ['Kết nối tri thức', 'Cánh diều', 'Chân trời sáng tạo', 'Bộ sách khác'];
const GRADES = Array.from({ length: 12 }, (_, i) => `Lớp ${i + 1}`);
const SUBJECTS = [
  'Toán', 'Ngữ Văn', 'Tiếng Anh', 'Tin học', 'Lịch sử', 'Địa lý', 
  'GDCD', 'Lý', 'Hóa', 'Sinh', 'Âm nhạc', 'Mỹ thuật', 'Thể dục', 'Môn học khác'
];

const DIGITAL_COMPONENTS = [
  "1.1. Duyệt, tìm kiếm và lọc dữ liệu",
  "1.2. Đánh giá dữ liệu",
  "1.3. Quản lý dữ liệu",
  "2.1. Tương tác thông qua công nghệ",
  "2.2. Chia sẻ thông tin",
  "2.3. Tham gia công dân số",
  "2.4. Hợp tác qua công nghệ",
  "2.5. Văn hóa mạng (Netiquette)",
  "2.6. Quản lý danh tính số",
  "3.1. Phát triển nội dung",
  "3.2. Tích hợp và tái cấu trúc",
  "3.3. Bản quyền và giấy phép",
  "3.4. Lập trình",
  "4.1. Bảo vệ thiết bị",
  "4.2. Bảo vệ dữ liệu cá nhân & quyền riêng tư",
  "4.3. Bảo vệ sức khỏe",
  "4.4. Bảo vệ môi trường",
  "5.1. Giải quyết lỗi kỹ thuật",
  "5.2. Xác định nhu cầu và giải pháp",
  "5.3. Sử dụng sáng tạo",
  "5.4. Xác định lỗ hổng năng lực",
  "6.1. Hiểu biết về AI",
  "6.2. Sử dụng công cụ AI",
  "6.3. Đánh giá và Đạo đức AI"
];

const DIGITAL_LEVELS = ["Không chọn", "CB1", "BC1", "TC1", "TC2", "NC1"];

const KHUNG_3439_COMPONENTS = [
  "1.A. Vận hành thiết bị",
  "1.B. Vận hành phần mềm",
  "1.C. Giải quyết lỗi cơ bản",
  "2.A. Tìm kiếm, đánh giá và quản lý thông tin",
  "2.B. Giải quyết vấn đề sử dụng công cụ số",
  "2.C. Sử dụng sáng tạo công cụ số",
  "2.D. Nhận biết khoảng cách năng lực số",
  "3.A. Bảo vệ thiết bị",
  "3.B. Bảo vệ dữ liệu và quyền riêng tư",
  "3.C. Bảo vệ sức khỏe và môi trường",
  "4.A. Phát triển nội dung số",
  "4.B. Tích hợp và tái cấu trúc nội dung số",
  "4.C. Bản quyền và giấy phép",
  "4.D. Lập trình",
  "5.A. Tương tác qua công nghệ số",
  "5.B. Chia sẻ thông tin và nội dung",
  "5.C. Tham gia quản lý công dân số",
  "5.D. Hợp tác qua công nghệ số",
  "5.E. Văn hóa mạng",
  "5.G. Quản lý danh tính số"
];

const KHUNG_3439_CODES = [
  "Không chọn",
  "1.A1.1", "1.A1.2", "1.A1.3", "1.A2.1", "1.A2.2", "1.A2.3", "1.A3.1", "1.A3.2", "1.A3.3",
  "1.B1.1", "1.B1.2", "1.B1.3", "1.B2.1", "1.B2.2", "1.B2.3", "1.B3.1", "1.B3.2", "1.B3.3",
  "1.C1.1", "1.C1.2", "1.C2.1", "1.C2.2", "1.C3.1",
  "2.A1.1", "2.A1.2", "2.A2.1", "2.A2.2", "2.A3.1", "2.A3.2",
  "2.B1.1", "2.B2.1", "2.B3.1",
  "2.C1.1", "2.C2.1", "2.C3.1",
  "2.D1.1", "2.D2.1", "2.D3.1",
  "3.A1.1", "3.A2.1", "3.A3.1",
  "3.B1.1", "3.B2.1", "3.B3.1",
  "3.C1.1", "3.C2.1", "3.C3.1",
  "4.A1.1", "4.A2.1", "4.A3.1",
  "4.B1.1", "4.B2.1", "4.B3.1",
  "4.C1.1", "4.C2.1", "4.C3.1",
  "4.D1.1", "4.D2.1", "4.D3.1",
  "5.A1.1", "5.A2.1", "5.A3.1",
  "5.B1.1", "5.B2.1", "5.B3.1",
  "5.C1.1", "5.C2.1", "5.C3.1",
  "5.D1.1", "5.D2.1", "5.D3.1",
  "5.E1.1", "5.E2.1", "5.E3.1",
  "5.G1.1", "5.G2.1", "5.G3.1"
];

const NLS_CODES = [
  "Không chọn",
  "1.1.CB1a", "1.1.CB1b", "1.1.CB1c", "1.1.CB2a", "1.1.CB2b", "1.1.CB2c", "1.1.CB2d", "1.1.TC1a", "1.1.TC1b", "1.1.TC1c", "1.1.TC1d", "1.1.TC2a", "1.1.TC2b", "1.1.TC2c", "1.1.TC2d", "1.1.NC1a", "1.1.NC1b", "1.1.NC1c", "1.1.NC1d",
  "1.2.CB1a", "1.2.CB2a", "1.2.TC1a", "1.2.TC1b", "1.2.TC2a", "1.2.TC2b", "1.2.NC1a", "1.2.NC1b",
  "1.3.CB1a", "1.3.CB1b", "1.3.CB2a", "1.3.CB2b", "1.3.TC1a", "1.3.TC1b", "1.3.TC2a", "1.3.TC2b", "1.3.NC1a", "1.3.NC1b",
  "2.1.CB1a", "2.1.CB1b", "2.1.CB2a", "2.1.CB2b", "2.1.TC1a", "2.1.TC1b", "2.1.TC2a", "2.1.TC2b", "2.1.NC1a", "2.1.NC1b",
  "2.2.CB1a", "2.2.CB1b", "2.2.CB2a", "2.2.CB2b", "2.2.TC1a", "2.2.TC1b", "2.2.TC1c", "2.2.TC2a", "2.2.TC2b", "2.2.TC2c", "2.2.NC1a", "2.2.NC1b", "2.2.NC1c",
  "2.3.CB1a", "2.3.CB1b", "2.3.CB2a", "2.3.CB2b", "2.3.TC1a", "2.3.TC1b", "2.3.TC2a", "2.3.TC2b", "2.3.NC1a", "2.3.NC1b",
  "2.4.CB1a", "2.4.CB2a", "2.4.TC1a", "2.4.TC2a", "2.4.NC1a",
  "2.5.CB1a", "2.5.CB1b", "2.5.CB1c", "2.5.CB2a", "2.5.CB2b", "2.5.CB2c", "2.5.TC1a", "2.5.TC1b", "2.5.TC1c", "2.5.TC2a", "2.5.TC2b", "2.5.TC2c", "2.5.NC1a", "2.5.NC1b", "2.5.NC1c",
  "2.6.CB1a", "2.6.CB1b", "2.6.CB1c", "2.6.CB2a", "2.6.CB2b", "2.6.CB2c", "2.6.TC1a", "2.6.TC1b", "2.6.TC1c", "2.6.TC2a", "2.6.TC2b", "2.6.TC2c", "2.6.NC1a", "2.6.NC1b", "2.6.NC1c",
  "3.1.CB1a", "3.1.CB1b", "3.1.CB2a", "3.1.CB2b", "3.1.TC1a", "3.1.TC1b", "3.1.TC2a", "3.1.TC2b", "3.1.NC1a", "3.1.NC1b",
  "3.2.CB1a", "3.2.CB2a", "3.2.TC1a", "3.2.TC2a", "3.2.NC1a",
  "3.3.CB1a", "3.3.CB2a", "3.3.TC1a", "3.3.TC2a", "3.3.NC1a",
  "3.4.CB1a", "3.4.CB2a", "3.4.TC1a", "3.4.TC2a", "3.4.NC1a",
  "4.1.CB1a", "4.1.CB1b", "4.1.CB1c", "4.1.CB1d", "4.1.CB2a", "4.1.CB2b", "4.1.CB2c", "4.1.CB2d", "4.1.TC1a", "4.1.TC1b", "4.1.TC1c", "4.1.TC1d", "4.1.TC2a", "4.1.TC2b", "4.1.TC2c", "4.1.TC2d", "4.1.NC1a", "4.1.NC1b", "4.1.NC1c", "4.1.NC1d",
  "4.2.CB1a", "4.2.CB1b", "4.2.CB1c", "4.2.CB2a", "4.2.CB2b", "4.2.CB2c", "4.2.TC1a", "4.2.TC1b", "4.2.TC1c", "4.2.TC2a", "4.2.TC2b", "4.2.TC2c", "4.2.NC1a", "4.2.NC1b", "4.2.NC1c",
  "4.3.CB1a", "4.3.CB1b", "4.3.CB1c", "4.3.CB2a", "4.3.CB2b", "4.3.CB2c", "4.3.TC1a", "4.3.TC1b", "4.3.TC1c", "4.3.TC2a", "4.3.TC2b", "4.3.TC2c", "4.3.NC1a", "4.3.NC1b", "4.3.NC1c",
  "4.4.CB1a", "4.4.CB2a", "4.4.TC1a", "4.4.TC2a", "4.4.NC1a",
  "5.1.CB1a", "5.1.CB1b", "5.1.CB2a", "5.1.CB2b", "5.1.TC1a", "5.1.TC1b", "5.1.TC2a", "5.1.TC2b", "5.1.NC1a", "5.1.NC1b",
  "5.2.CB1a", "5.2.CB1b", "5.2.CB1c", "5.2.CB2a", "5.2.CB2b", "5.2.CB2c", "5.2.TC1a", "5.2.TC1b", "5.2.TC1c", "5.2.TC2a", "5.2.TC2b", "5.2.TC2c", "5.2.NC1a", "5.2.NC1b", "5.2.NC1c",
  "5.3.CB1a", "5.3.CB1b", "5.3.CB2a", "5.3.CB2b", "5.3.TC1a", "5.3.TC1b", "5.3.TC2a", "5.3.TC2b", "5.3.NC1a", "5.3.NC1b",
  "5.4.CB1a", "5.4.CB1b", "5.4.CB2a", "5.4.CB2b", "5.4.TC1a", "5.4.TC1b", "5.4.TC2a", "5.4.TC2b", "5.4.TC2c", "5.4.NC1a", "5.4.NC1b", "5.4.NC1c",
  "6.1.CB2a", "6.1.CB2b", "6.1.TC1a", "6.1.TC1b", "6.1.TC2a", "6.1.TC2b", "6.1.NC1a", "6.1.NC1b",
  "6.2.CB1a", "6.2.CB1b", "6.2.CB1c", "6.2.CB2a", "6.2.CB2b", "6.2.CB2c", "6.2.TC1a", "6.2.TC1b", "6.2.TC1c", "6.2.TC2a", "6.2.TC2b", "6.2.TC2c", "6.2.NC1a", "6.2.NC1b", "6.2.NC1c",
  "6.3.CB1a", "6.3.CB1b", "6.3.CB2a", "6.3.CB2b", "6.3.TC1a", "6.3.TC1b", "6.3.TC2a", "6.3.TC2b", "6.3.NC1a", "6.3.NC1b"
];


export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activationCode, setActivationCode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [activeType, setActiveType] = useState<'standard' | 'digital' | 'ai_integration'>('standard');
  const [isGenerating, setIsGenerating] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string>(`https://api.dicebear.com/7.x/avataaars/svg?seed=teacher`);
  const [generatedResult, setGeneratedResult] = useState<string | null>(null);
  const [isEditingResult, setIsEditingResult] = useState(false);
  const [digitalFramework, setDigitalFramework] = useState<'digcomp' | '3439'>('digcomp');
  const [isManualDigital, setIsManualDigital] = useState(false);
  const [show3439Picker, setShow3439Picker] = useState(false);
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [isPPCTMode, setIsPPCTMode] = useState(false);
  const [fileContent, setFileContent] = useState<string>('');
  const [uploadedImages, setUploadedImages] = useState<Record<string, string>>({});
  const [newLesson, setNewLesson] = useState<Partial<Lesson>>({
    subject: SUBJECTS[0],
    customSubject: '',
    bookSeries: BOOK_SERIES[0],
    customBookSeries: '',
    grade: GRADES[0],
    status: 'planned',
    lessonContent: '',
    lessonContentFile: '',
    templateFile: '',
    digitalComponent: DIGITAL_COMPONENTS[0],
    digitalLevel: DIGITAL_LEVELS[0],
    digitalCode: NLS_CODES[0],
    digitalRequirements: '',
    nonIntegratedLessonFile: '',
    curriculumDistributionFile: '',
    lessonTitle: '',
    author: '',
    aiIntegrationRequirements: '',
  });

  const [supportInfo, setSupportInfo] = useState({
    name: 'Gia Huy Master AI',
    address: 'Giảng viên',
    phone: '0984780782'
  });
  const [supportUnlockPassword, setSupportUnlockPassword] = useState('');
  const [isSupportUnlocked, setIsSupportUnlocked] = useState(false);
  const [showSupportPasswordInput, setShowSupportPasswordInput] = useState(false);
  const [supportPasswordError, setSupportPasswordError] = useState('');

  const [greetingInfo, setGreetingInfo] = useState({
    title: 'Thầy Gia Huy chào mừng bạn đến với AI soạn giảng thông minh!',
    subtitle: 'Hôm nay chúng ta sẽ cùng nhau tạo nên những bài giảng thật tuyệt vời nhé!'
  });
  const [greetingUnlockPassword, setGreetingUnlockPassword] = useState('');
  const [isGreetingUnlocked, setIsGreetingUnlocked] = useState(false);
  const [showGreetingPasswordInput, setShowGreetingPasswordInput] = useState(false);
  const [greetingPasswordError, setGreetingPasswordError] = useState('');

  useEffect(() => {
    const savedCode = localStorage.getItem('activationCode');
    if (savedCode === 'GiaHuy@2026') {
      setCurrentUser('Thành viên');
      setIsLoggedIn(true);
      const savedLessons = localStorage.getItem(`lessons_GiaHuy@2026`);
      if (savedLessons) {
        setLessons(JSON.parse(savedLessons));
      }
      const savedAvatar = localStorage.getItem(`avatar_GiaHuy@2026`);
      if (savedAvatar) {
        setAvatarUrl(savedAvatar);
      } else {
        setAvatarUrl(`https://api.dicebear.com/7.x/avataaars/svg?seed=teacher`);
      }
    }
    const savedSupport = localStorage.getItem('supportInfo');
    if (savedSupport) {
      setSupportInfo(JSON.parse(savedSupport));
    }
    const savedGreeting = localStorage.getItem('greetingInfo');
    if (savedGreeting) {
      setGreetingInfo(JSON.parse(savedGreeting));
    }
  }, []);

  const saveLesson = (lesson: Lesson) => {
    const newLessons = [lesson, ...lessons];
    setLessons(newLessons);
    if (isLoggedIn) {
      localStorage.setItem(`lessons_GiaHuy@2026`, JSON.stringify(newLessons));
    }
  };

  const handleActivation = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (activationCode === 'GiaHuy@2026') {
      setIsLoggedIn(true);
      setCurrentUser('Thành viên');
      localStorage.setItem('activationCode', 'GiaHuy@2026');
      const savedLessons = localStorage.getItem(`lessons_GiaHuy@2026`);
      if (savedLessons) {
        setLessons(JSON.parse(savedLessons));
      }
      const savedAvatar = localStorage.getItem(`avatar_GiaHuy@2026`);
      if (savedAvatar) {
        setAvatarUrl(savedAvatar);
      }
    } else {
      setLoginError('Mã kích hoạt không chính xác!');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setLessons([]);
    setActivationCode('');
    localStorage.removeItem('activationCode');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: keyof Lesson | 'avatarUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (field === 'avatarUrl') {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const newAvatar = event.target.result as string;
          setAvatarUrl(newAvatar);
          if (isLoggedIn) {
            localStorage.setItem(`avatar_GiaHuy@2026`, newAvatar);
          }
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    setNewLesson({ ...newLesson, [field]: file.name });

    if (field === 'nonIntegratedLessonFile' || field === 'lessonContentFile') {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        try {
          let imageCounter = 0;
          const currentImages: Record<string, string> = {};
          
          const result = await mammoth.convertToHtml(
            { arrayBuffer },
            { 
              convertImage: mammoth.images.imgElement((element) => {
                return element.read("base64").then((imageBuffer) => {
                  imageCounter++;
                  const id = `IMG_${imageCounter}`;
                  const dataUri = `data:${element.contentType};base64,${imageBuffer}`;
                  currentImages[id] = dataUri;
                  return {
                    src: `{{${id}}}`
                  };
                });
              })
            }
          );
          
          setUploadedImages(currentImages);
          setFileContent(result.value);
        } catch (err) {
          console.error("Error reading file:", err);
        }
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const generateLessonPlan = async () => {
    const hasContent = fileContent || newLesson.lessonContent;
    if (!newLesson.subject || (!newLesson.lessonTitle && !hasContent)) {
      alert("Vui lòng nhập Tên bài dạy hoặc tải file lên!");
      return;
    }
    
    setIsGenerating(true);
    setGeneratedResult(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const fileSubject = newLesson.subject === 'Môn học khác' && newLesson.customSubject ? newLesson.customSubject : newLesson.subject;
      const fileBookSeries = newLesson.bookSeries === 'Bộ sách khác' && newLesson.customBookSeries ? newLesson.customBookSeries : newLesson.bookSeries;
      const isStandardBook = newLesson.bookSeries !== 'Bộ sách khác';
      const hasContent = fileContent || newLesson.lessonContent;
      
      let systemInstruction = `
        BẠN LÀ MỘT TRÌNH BIÊN TẬP KẾ HOẠCH BÀI DẠY (GIÁO ÁN) CHUYÊN NGHIỆP, AM HIỂU S U SẮC CHƯƠNG TRÌNH GIÁO DỤC PHỔ THÔNG (GDPT) 2018 CỦA VIỆT NAM VÀ CÔNG VĂN 5512/BGDĐT-GDTrH.
        
        NHIỆM VỤ:
        1. Tạo một kế hoạch bài dạy chuẩn mực, đúng định hướng phát triển năng lực và phẩm chất.
        
        2. NẾU NGƯỜI DÙNG TẢI FILE "PHÂN PHỐI CHƯƠNG TRÌNH" (PPCT MODE: ${isPPCTMode}):
           - Bạn phải đọc danh mục các bài học từ file PPCT.
           - Với mỗi bài học, bạn hãy sử dụng kiến thức chuyên môn và tra cứu (nếu cần) để cung cấp nội dung bài dạy đúng chuẩn theo sách giáo khoa "${fileBookSeries}" hiện hành.
           - Đảm bảo nội dung kiến thức, năng lực và phẩm chất bám sát yêu cầu cần đạt của Bộ Giáo dục.
        
        3. NẾU NGƯỜI DÙNG KHÔNG TẢI FILE (CHỈ CUNG CẤP TÊN BÀI): 
           - Bạn phải đóng vai trò là chuyên gia giáo dục để biên soạn toàn bộ nội dung giáo án cho bài "${newLesson.lessonTitle}" (Môn: ${fileSubject}, Lớp: ${newLesson.grade}, Bộ sách: ${fileBookSeries}).
           - Bạn CẦN TỰ TRA CỨU nội dung từ các nguồn học liệu chính thống để đảm bảo các hoạt động học tập (Mở đầu, Hình thành kiến thức, Luyện tập, Vận dụng) bám sát văn bản cốt lõi của bài học đó.
           - Cấu trúc PHẢI tuân thủ nghiêm ngặt Phụ lục IV Công văn 5512/BGDĐT-GDTrH (Mục tiêu, Thiết bị, Tiến trình 4 hoạt động 4 bước sư phạm).

        3. TÍCH HỢP NĂNG LỰC SỐ (TRỌNG T M):
           - Khung năng lực áp dụng: ${digitalFramework === 'digcomp' ? 'Khung DigComp 2.2' : 'Khung 3439/QĐ-BGDĐT'}.
           - Thành phần: "${newLesson.digitalComponent}".
           - Mã YCCĐ: "${newLesson.digitalCode}".
           - Bạn PHẢI chèn các tình huống sử dụng công nghệ, thiết bị số, phần mềm hoặc các hoạt động đáp ứng đúng Mã YCCĐ trên vào các hoạt động dạy học.
           - Nội dung tích hợp Năng lực số mới thêm vào PHẢI được bao quanh bởi ký hiệu "==" (Ví dụ: ==GV hướng dẫn HS sử dụng phần mềm [Mã ${newLesson.digitalCode}]==) để hiển thị nổi bật.

        4. NẾU NGƯỜI DÙNG TẢI FILE:
           - Giữ nguyên cấu trúc bảng/cột gốc của người dùng.
           - Chỉ can thiệp để làm sâu sắc thêm nội dung chuyên môn và chèn tích hợp năng lực số vào vị trí phù hợp nhất bằng mã ==[Nội dung]==.
        
        5. ĐỊNH DẠNG ĐẦU RA: Mã HTML sạch, trình bày khoa học, chuyên nghiệp như một bản in.
      `;

      const prompt = `
        Tạo kế hoạch bài dạy cho:
        - Tên bài: ${newLesson.lessonTitle || 'Tự động nhận diện từ nội dung file'}
        - Tác giả: ${newLesson.author}
        - Môn: ${fileSubject}
        - Lớp: ${newLesson.grade}
        - Bộ sách: ${fileBookSeries}
        - Năng lực số cần tích hợp: ${newLesson.digitalComponent}
        - Mức độ: ${newLesson.digitalLevel}
        - Mã NLS: ${newLesson.digitalCode}
        - Ý tưởng NLS cụ thể của GV: ${newLesson.digitalRequirements}
        - Yêu cầu tích hợp AI: ${newLesson.aiIntegrationRequirements}
        
        ${hasContent ? `NỘI DUNG GỐC (DẠNG HTML): \n${fileContent || newLesson.lessonContent}` : 'Hãy tìm nội dung bài học này từ bộ sách chuẩn và soạn kế hoạch bài dạy.'}
      `;

      let response;
      try {
        response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: prompt,
          config: {
            systemInstruction,
            tools: isStandardBook && !hasContent ? [{ googleSearch: {} }] : undefined,
          }
        });
      } catch (toolError) {
        console.warn("Retrying without tools due to error:", toolError);
        response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: prompt,
          config: {
            systemInstruction,
          }
        });
      }

      const result = response.text || "";
      const cleanHtml = result.replace(/^```html\n?|```$/g, '').trim();
      setGeneratedResult(cleanHtml);
      
      const lesson: Lesson = {
        id: Math.random().toString(36).substr(2, 9),
        subject: newLesson.subject!,
        bookSeries: newLesson.bookSeries!,
        grade: newLesson.grade!,
        status: 'completed',
        type: activeType,
        lessonContent: response.text || "Không có kết quả trả về.",
      };
      saveLesson(lesson);
      
      // Scroll to result
      setTimeout(() => {
        const resultElement = document.getElementById('generation-result');
        if (resultElement) {
          resultElement.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);

    } catch (error: any) {
      console.error("Error generating lesson plan:", error);
      let errorMessage = "Đã có lỗi xảy ra trong quá trình tạo kế hoạch bài dạy. Vui lòng thử lại.";
      
      if (error.message?.includes("API key")) {
        errorMessage = "Lỗi API Key: Vui lòng kiểm tra lại cấu hình khóa API Gemini.";
      } else if (error.message?.includes("Safety")) {
        errorMessage = "Nội dung bị chặn do vi phạm chính sách an toàn của AI. Vui lòng điều chỉnh lại yêu cầu.";
      } else if (error.message?.includes("fetch") || error.message?.includes("network")) {
        errorMessage = "Lỗi kết nối: Không thể gọi đến API Gemini. Vui lòng kiểm tra mạng và thử lại.";
      } else if (error.message) {
        errorMessage = `Lỗi hệ thống: ${error.message}. Vui lòng thử lại sau.`;
      }
      
      setGeneratedResult(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (generatedResult) {
      navigator.clipboard.writeText(generatedResult);
    }
  };

  const downloadAsWord = async () => {
    if (!generatedResult) return;

    const parser = new DOMParser();
    const docHtml = parser.parseFromString(generatedResult, 'text/html');

    const getStyles = (node: Node, currentStyles: any = {}): any => {
      const newStyles = { ...currentStyles };
      if (node.nodeName === 'STRONG' || node.nodeName === 'B') newStyles.bold = true;
      if (node.nodeName === 'EM' || node.nodeName === 'I') newStyles.italics = true;
      if (node.nodeName === 'U') newStyles.underline = { type: UnderlineType.SINGLE };
      
      if (node instanceof HTMLElement) {
        if (node.style.fontWeight === 'bold' || node.style.fontWeight === '700') newStyles.bold = true;
        if (node.style.fontStyle === 'italic') newStyles.italics = true;
        if (node.style.textDecoration === 'underline' || node.style.textDecorationLine === 'underline') newStyles.underline = { type: UnderlineType.SINGLE };
        if (node.style.color) newStyles.color = node.style.color;
      }
      return newStyles;
    };

    const getInlineElements = (node: Node, currentStyles: any = {}): (TextRun | ImageRun)[] => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent || '';
        const parts = text.split(/(==.*?==)/g);
        return parts.map(part => {
          if (part.startsWith('==') && part.endsWith('==')) {
            return new TextRun({
              text: part.slice(2, -2),
              italics: true,
              color: "FF0000",
              ...currentStyles
            });
          }
          return new TextRun({ text: part, ...currentStyles });
        });
      }

      const newStyles = getStyles(node, currentStyles);
      const inlines: (TextRun | ImageRun)[] = [];
      
      if (node.nodeName === 'BR') {
        inlines.push(new TextRun({ break: 1 }));
      } else if (node.nodeName === 'IMG') {
        const src = (node as HTMLImageElement).getAttribute('src') || '';
        const match = src.match(/{{(IMG_\d+)}}/);
        if (match) {
          const id = match[1];
          const dataUri = uploadedImages[id];
          if (dataUri) {
            try {
              const base64 = dataUri.split(',')[1];
              const binaryString = atob(base64);
              const bytes = new Uint8Array(binaryString.length);
              for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
              }
              inlines.push(new ImageRun({
                data: bytes,
                transformation: {
                  width: 300,
                  height: 200,
                },
                type: "png" as any, // Trying to bypass strict union if necessary, or detect from dataUri
              }));
            } catch (e) {
              console.error("Error processing image for Word:", e);
            }
          }
        }
      } else {
        node.childNodes.forEach(child => {
          // Process inline-like nodes and images
          if (child.nodeType === Node.TEXT_NODE || ['SPAN', 'STRONG', 'B', 'EM', 'I', 'U', 'A', 'BR', 'IMG'].includes(child.nodeName)) {
            inlines.push(...getInlineElements(child, newStyles));
          }
        });
      }
      return inlines;
    };

    const getBlockElements = (node: Node, currentStyles: any = {}): (Paragraph | Table)[] => {
      const blocks: (Paragraph | Table)[] = [];
      const newStyles = getStyles(node, currentStyles);

      if (node.nodeName === 'TABLE') {
        const rows: TableRow[] = [];
        const trs = (node as HTMLElement).querySelectorAll('tr');
        trs.forEach((tr) => {
          const cells: TableCell[] = [];
          const tds = tr.querySelectorAll('td, th');
          tds.forEach(td => {
            const cellBlocks: (Paragraph | Table)[] = [];
            td.childNodes.forEach(child => {
              cellBlocks.push(...getBlockElements(child, newStyles));
            });
            cells.push(new TableCell({
              width: { size: 100 / tds.length, type: WidthType.PERCENTAGE },
              children: cellBlocks.length > 0 ? cellBlocks : [new Paragraph("")],
              shading: td.nodeName === 'TH' ? { fill: "F2F2F2" } : undefined,
              verticalAlign: VerticalAlign.CENTER,
              borders: {
                top: { style: BorderStyle.SINGLE, size: 1 },
                bottom: { style: BorderStyle.SINGLE, size: 1 },
                left: { style: BorderStyle.SINGLE, size: 1 },
                right: { style: BorderStyle.SINGLE, size: 1 },
              }
            }));
          });
          rows.push(new TableRow({ children: cells }));
        });
        blocks.push(new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: rows,
          borders: {
            top: { style: BorderStyle.SINGLE, size: 1 },
            bottom: { style: BorderStyle.SINGLE, size: 1 },
            left: { style: BorderStyle.SINGLE, size: 1 },
            right: { style: BorderStyle.SINGLE, size: 1 },
            insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
            insideVertical: { style: BorderStyle.SINGLE, size: 1 },
          }
        }));
      } else if (node.nodeName === 'UL' || node.nodeName === 'OL') {
        node.childNodes.forEach(child => {
          if (child.nodeName === 'LI') {
            const liInlines: TextRun[] = [];
            child.childNodes.forEach(c => {
              if (c.nodeType === Node.TEXT_NODE || ['SPAN', 'STRONG', 'B', 'EM', 'I', 'U', 'A', 'BR'].includes(c.nodeName)) {
                liInlines.push(...getInlineElements(c, newStyles));
              } else {
                // If LI contains a block, we might need to handle it, but usually LI just has text
                // For simplicity, we'll just take the text content if it's a block
                liInlines.push(new TextRun(c.textContent || ''));
              }
            });
            blocks.push(new Paragraph({
              children: liInlines.length > 0 ? liInlines : [new TextRun("")],
              bullet: node.nodeName === 'UL' ? { level: 0 } : undefined,
              numbering: node.nodeName === 'OL' ? { reference: "main-numbering", level: 0 } : undefined,
              spacing: { before: 80, after: 80 },
            }));
          }
        });
      } else if (node.nodeName.match(/^H[1-6]$/)) {
        blocks.push(new Paragraph({
          children: getInlineElements(node, newStyles),
          heading: HeadingLevel[`HEADING_${node.nodeName.charAt(1)}` as keyof typeof HeadingLevel],
          spacing: { before: 240, after: 120 },
        }));
      } else if (node.nodeName === 'P' || node.nodeName === 'DIV') {
        // Check if it has block children
        const hasBlockChildren = Array.from(node.childNodes).some(child => 
          ['P', 'DIV', 'TABLE', 'UL', 'OL', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6'].includes(child.nodeName)
        );

        if (hasBlockChildren) {
          node.childNodes.forEach(child => {
            blocks.push(...getBlockElements(child, newStyles));
          });
        } else {
          const isCenter = (node as HTMLElement).style?.textAlign === 'center' || (node as HTMLElement).getAttribute?.('align') === 'center';
          blocks.push(new Paragraph({
            children: getInlineElements(node, newStyles),
            alignment: isCenter ? AlignmentType.CENTER : undefined,
            spacing: { before: 120, after: 120 },
          }));
        }
      } else if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
        blocks.push(new Paragraph({ children: getInlineElements(node, newStyles) }));
      } else if (['SPAN', 'STRONG', 'B', 'EM', 'I', 'U', 'A', 'BR'].includes(node.nodeName)) {
        // This shouldn't happen at top level if structure is clean, but just in case
        blocks.push(new Paragraph({ children: getInlineElements(node, newStyles) }));
      }

      return blocks;
    };

    const allBlocks: (Paragraph | Table)[] = [];
    docHtml.body.childNodes.forEach(node => {
      allBlocks.push(...getBlockElements(node));
    });

    const doc = new Document({
      styles: {
        default: {
          document: {
            run: {
              size: 28, // 14pt (size in half-points)
              font: "Times New Roman",
            },
          },
        },
      },
      numbering: {
        config: [
          {
            reference: "main-numbering",
            levels: [
              {
                level: 0,
                format: NumberFormat.DECIMAL,
                text: "%1.",
                alignment: AlignmentType.START,
                style: {
                  paragraph: {
                    indent: { left: 720, hanging: 360 },
                  },
                },
              },
            ],
          },
        ],
      },
      sections: [{
        properties: {
          page: {
            margin: {
              top: 1440,
              right: 1440,
              bottom: 1440,
              left: 1440,
            },
          },
        },
        children: allBlocks
      }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `GiaoAn_TichHop_${newLesson.subject}_${newLesson.grade}.docx`);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#f0f7ff] flex items-center justify-center p-4 relative overflow-hidden font-sans">
        {/* Decorative Floating Elements */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <motion.div 
            animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-20 left-[10%] text-blue-200 opacity-40"
          >
            <Sparkles size={40} />
          </motion.div>
          <motion.div 
            animate={{ y: [0, 20, 0], rotate: [0, -15, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-40 right-[15%] text-purple-200 opacity-40"
          >
            <Star size={32} />
          </motion.div>
          <motion.div 
            animate={{ y: [0, -15, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-40 left-[5%] text-pink-200 opacity-40"
          >
            <Heart size={36} />
          </motion.div>
          <motion.div 
            animate={{ y: [0, 25, 0], rotate: [0, 20, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-20 right-[10%] text-emerald-200 opacity-40"
          >
            <GraduationCap size={44} />
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-[2.5rem] p-10 shadow-2xl shadow-blue-200/50 border border-white/50 relative z-10"
        >
          <div className="text-center mb-10">
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-700 rounded-3xl flex items-center justify-center shadow-xl shadow-blue-200 mx-auto mb-6"
            >
              <GraduationCap className="text-white w-10 h-10" />
            </motion.div>
            <h1 className="text-3xl font-black text-[#eb1313] tracking-tight mb-2 uppercase">SOẠN KẾ HOẠCH BÀI DẠY TÍCH HỢP NĂNG LỰC SỐ</h1>
            <p className="text-blue-600 font-bold text-lg mb-4">Thầy Gia Huy chào mừng bạn đến với AI soạn giảng thông minh</p>
            <p className="text-slate-500 font-medium">Nhập mã kích hoạt để truy cập hệ thống</p>
          </div>

          <form onSubmit={handleActivation} className="space-y-8">
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="activationCode" className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Mã kích hoạt</label>
                <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                    <ShieldCheck size={20} />
                  </div>
                  <input 
                    type="text"
                    name="activationCode"
                    id="activationCode"
                    value={activationCode}
                    onChange={(e) => setActivationCode(e.target.value)}
                    placeholder="Nhập mã kích hoạt..."
                    className="w-full pl-14 pr-5 py-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-blue-400 outline-none transition-all font-bold text-slate-700"
                  />
                </div>
                {loginError && (
                  <motion.p 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-xs text-pink-500 font-bold ml-2"
                  >
                    {loginError}
                  </motion.p>
                )}
              </div>
            </div>

            <button 
              type="submit"
              className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl font-black text-xl shadow-xl shadow-blue-200 hover:shadow-blue-300 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group"
            >
              VÀO HỆ THỐNG
              <ArrowRight size={24} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f7ff] text-[#1e293b] font-sans">
      {/* Decorative Floating Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <motion.div 
          animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-[10%] text-blue-200 opacity-40"
        >
          <Sparkles size={40} />
        </motion.div>
        <motion.div 
          animate={{ y: [0, 20, 0], rotate: [0, -15, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-40 right-[15%] text-purple-200 opacity-40"
        >
          <Star size={32} />
        </motion.div>
        <motion.div 
          animate={{ y: [0, -15, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-40 left-[5%] text-pink-200 opacity-40"
        >
          <Heart size={36} />
        </motion.div>
        <motion.div 
          animate={{ y: [0, 25, 0], rotate: [0, 20, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-20 right-[10%] text-emerald-200 opacity-40"
        >
          <GraduationCap size={44} />
        </motion.div>
      </div>

      {/* Sticky Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-3">
              <motion.div 
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="w-10 h-10 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200"
              >
                <GraduationCap className="text-white w-6 h-6" />
              </motion.div>
              <span className="font-black text-lg tracking-tight text-slate-800 hidden md:block">
                SOẠN KẾ HOẠCH BÀI DẠY TÍCH HỢP NĂNG LỰC SỐ
              </span>
            </div>
            
            <div className="flex items-center bg-slate-100 p-1 rounded-xl">
              <button 
                onClick={() => setActiveType('standard')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                  activeType === 'standard' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Layout size={14} className={activeType === 'standard' ? 'text-blue-500' : ''} />
                Tạo bài soạn
              </button>
              <button 
                onClick={() => setActiveType('digital')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                  activeType === 'digital' 
                    ? 'bg-white text-purple-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Sparkles size={14} className={activeType === 'digital' ? 'text-purple-500' : ''} />
                Tích hợp số
              </button>
              <button 
                onClick={() => setActiveType('ai_integration')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                  activeType === 'ai_integration' 
                    ? 'bg-white text-emerald-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <BrainCircuit size={14} className={activeType === 'ai_integration' ? 'text-emerald-500' : ''} />
                Tích hợp AI
              </button>
            </div>

            <div className="flex items-center gap-3 md:gap-4 shrink-0">
              <div className="flex flex-col items-end max-w-[120px] md:max-w-[200px]">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:inline">Tài khoản</span>
                <span className="text-xs md:text-sm font-bold text-slate-700 truncate w-full text-right" title={currentUser || 'Khách'}>
                  {currentUser ? currentUser.split('@')[0] : 'Khách'}
                </span>
              </div>
              <label className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden cursor-pointer hover:opacity-80 transition-opacity relative group shrink-0">
                <img src={avatarUrl} alt="Avatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera size={14} className="text-white" />
                </div>
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'avatarUrl')}
                />
              </label>
              <button 
                onClick={handleLogout}
                className="p-2.5 bg-slate-100 text-slate-500 hover:bg-pink-50 hover:text-pink-600 rounded-xl transition-all"
                title="Đăng xuất"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-4 md:p-8 lg:p-12 relative z-10">
        {/* Cute Welcome Banner */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 backdrop-blur-sm border border-white/50 rounded-[2rem] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative group/greeting"
        >
          <div className="flex items-center gap-4 w-full">
            <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-3xl shrink-0">
              👋
            </div>
            <div className="w-full">
              {isGreetingUnlocked ? (
                <>
                  <input 
                    value={greetingInfo.title} 
                    onChange={e => setGreetingInfo({...greetingInfo, title: e.target.value})} 
                    className="w-full font-black text-slate-800 bg-white/70 border-b border-blue-200 px-2 py-1 rounded-t text-xl outline-none focus:border-blue-500 mb-1"
                  />
                  <input 
                    value={greetingInfo.subtitle} 
                    onChange={e => setGreetingInfo({...greetingInfo, subtitle: e.target.value})} 
                    className="w-full text-sm text-slate-600 font-medium bg-white/50 border-b border-blue-200 px-2 py-1 rounded-b outline-none focus:border-blue-500"
                  />
                </>
              ) : (
                <>
                  <h2 className="text-xl font-black text-slate-800">{greetingInfo.title}</h2>
                  <p className="text-sm text-slate-500 font-medium">{greetingInfo.subtitle}</p>
                </>
              )}
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <div className="px-4 py-2 bg-white/60 rounded-full text-xs font-black text-blue-600 border border-blue-100">
              #GiaoVienThongThai
            </div>
            <div className="px-4 py-2 bg-white/60 rounded-full text-xs font-black text-purple-600 border border-purple-100">
              #AISoanGiang
            </div>
          </div>

          <div className="absolute top-4 right-4 flex items-center gap-2">
            {isGreetingUnlocked ? (
              <button 
                onClick={() => {
                  setIsGreetingUnlocked(false);
                  localStorage.setItem('greetingInfo', JSON.stringify(greetingInfo));
                }} 
                className="text-emerald-600 hover:text-emerald-700 bg-emerald-100/50 hover:bg-emerald-100 p-1.5 rounded-lg font-bold text-xs flex items-center gap-1 transition-colors"
                title="Lưu lời chào"
              >
                <Save size={14} /> Lưu
              </button>
            ) : (
              <button 
                onClick={() => { setShowGreetingPasswordInput(!showGreetingPasswordInput); setGreetingPasswordError(''); }} 
                className="text-slate-300 hover:text-blue-500 p-1.5 rounded-lg transition-colors cursor-pointer opacity-0 group-hover/greeting:opacity-100"
                title="Sửa lời chào mừng"
              >
                <Lock size={14} />
              </button>
            )}
          </div>

          {showGreetingPasswordInput && !isGreetingUnlocked && (
            <div className="absolute top-12 right-4 bg-white p-3 rounded-xl shadow-xl shadow-blue-900/10 border border-slate-100 flex flex-col gap-2 z-20 w-56">
              <div className="flex items-center gap-2">
                <input 
                  type="password" 
                  value={greetingUnlockPassword}
                  onChange={e => setGreetingUnlockPassword(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      if (greetingUnlockPassword === '289020') {
                        setIsGreetingUnlocked(true);
                        setShowGreetingPasswordInput(false);
                        setGreetingUnlockPassword('');
                        setGreetingPasswordError('');
                      } else {
                        setGreetingPasswordError('Mật khẩu sai!');
                      }
                    }
                  }}
                  className="w-full text-xs font-bold px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-400 focus:bg-white transition-colors"
                  placeholder="Nhập mật khẩu..."
                />
                <button 
                  onClick={() => {
                    if(greetingUnlockPassword === '289020') {
                      setIsGreetingUnlocked(true);
                      setShowGreetingPasswordInput(false);
                      setGreetingUnlockPassword('');
                      setGreetingPasswordError('');
                    } else {
                      setGreetingPasswordError('Mật khẩu sai!');
                    }
                  }} 
                  className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors"
                >
                  <Unlock size={14} />
                </button>
              </div>
              {greetingPasswordError && (
                <span className="text-[10px] text-pink-500 font-bold px-1">{greetingPasswordError}</span>
              )}
            </div>
          )}
        </motion.div>

        <header className="mb-12 text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 leading-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-700 to-purple-600">
              {activeType === 'standard' ? 'Soạn kế hoạch bài dạy chuẩn GDPT 2018' : 'Tạo bài giảng tích hợp năng lực số'}
            </h1>
            <p className="text-lg text-slate-500 font-medium">
              Sử dụng trí tuệ nhân tạo để tối ưu hóa quy trình soạn giảng, tiết kiệm 80% thời gian chuẩn bị bài.
            </p>
          </motion.div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Form */}
          <div className="lg:col-span-8 space-y-8">
            <section className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/50 border border-slate-100">
              <div className="flex items-center gap-4 mb-10">
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-100"
                >
                  <BookMarked className="text-white w-8 h-8" />
                </motion.div>
                <div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">Thông tin bài dạy</h3>
                  <p className="text-sm text-slate-400 font-medium">Cung cấp các thông tin cơ bản để AI hiểu bài dạy của bạn</p>
                </div>
              </div>

          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="group md:col-span-2">
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 group-focus-within:text-blue-500 transition-colors">
                  <div className="p-2 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-sm">
                    <Pencil size={14} className="text-blue-600" />
                  </div>
                  Tên bài dạy
                </label>
                <input 
                  type="text"
                  value={newLesson.lessonTitle}
                  onChange={(e) => setNewLesson({...newLesson, lessonTitle: e.target.value})}
                  placeholder="Ví dụ: VĂN BẢN 2: CHOÁNG NGỢP VÀ ĐAU ĐỚN..."
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 focus:border-blue-400 focus:bg-white outline-none transition-all bg-gray-50/50 font-bold text-gray-700"
                />
                <p className="text-[10px] text-slate-400 mt-2 ml-1">
                  💡 <span className="font-black text-blue-500 italic">Mẹo:</span> Chỉ cần nhập tên bài, AI sẽ tự soạn nội dung chuẩn CV 5512 nếu không có file đính kèm.
                </p>
              </div>
              <div className="group md:col-span-2">
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 group-focus-within:text-indigo-500 transition-colors">
                  <div className="p-2 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl shadow-sm">
                    <User size={14} className="text-indigo-600" />
                  </div>
                  Tên tác giả
                </label>
                <input 
                  type="text"
                  value={newLesson.author}
                  onChange={(e) => setNewLesson({...newLesson, author: e.target.value})}
                  placeholder="Ví dụ: Lâm Lê"
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 focus:border-blue-400 focus:bg-white outline-none transition-all bg-gray-50/50 font-bold text-gray-700"
                />
              </div>
              <div className="group">
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 group-focus-within:text-emerald-500 transition-colors">
                  <div className="p-2 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl shadow-sm">
                    <BookOpen size={14} className="text-emerald-600" />
                  </div>
                  Môn học
                </label>
                <select 
                  value={newLesson.subject}
                  onChange={(e) => setNewLesson({...newLesson, subject: e.target.value})}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 focus:border-blue-400 focus:bg-white outline-none transition-all bg-gray-50/50 font-bold text-gray-700"
                >
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                {newLesson.subject === 'Môn học khác' && (
                  <input
                    type="text"
                    value={newLesson.customSubject || ''}
                    onChange={(e) => setNewLesson({...newLesson, customSubject: e.target.value})}
                    placeholder="Nhập tên môn học..."
                    className="w-full mt-3 px-5 py-4 rounded-2xl border-2 border-emerald-100 focus:border-emerald-400 focus:bg-white outline-none transition-all bg-emerald-50/20 text-sm font-bold text-gray-700"
                  />
                )}
              </div>
              <div className="group">
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 group-focus-within:text-purple-500 transition-colors">
                  <div className="p-2 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl shadow-sm">
                    <Users size={14} className="text-purple-600" />
                  </div>
                  Lớp
                </label>
                <select 
                  value={newLesson.grade}
                  onChange={(e) => setNewLesson({...newLesson, grade: e.target.value})}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 focus:border-purple-400 focus:bg-white outline-none transition-all bg-gray-50/50 font-bold text-gray-700"
                >
                  {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div className="group">
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 group-focus-within:text-amber-500 transition-colors">
                  <div className="p-2 bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl shadow-sm">
                    <Library size={14} className="text-amber-600" />
                  </div>
                  Bộ sách
                </label>
                <select 
                  value={newLesson.bookSeries}
                  onChange={(e) => setNewLesson({...newLesson, bookSeries: e.target.value})}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 focus:border-amber-400 focus:bg-white outline-none transition-all bg-gray-50/50 font-bold text-gray-700"
                >
                  {BOOK_SERIES.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
                {newLesson.bookSeries === 'Bộ sách khác' && (
                  <input
                    type="text"
                    value={newLesson.customBookSeries || ''}
                    onChange={(e) => setNewLesson({...newLesson, customBookSeries: e.target.value})}
                    placeholder="Nhập tên bộ sách hoặc sách tham khảo..."
                    className="w-full mt-3 px-5 py-4 rounded-2xl border-2 border-amber-100 focus:border-amber-400 focus:bg-white outline-none transition-all bg-amber-50/20 text-sm font-bold text-gray-700"
                  />
                )}
              </div>
            </div>

            <div className="pt-10 border-t border-slate-100">
              <AnimatePresence mode="wait">
                {activeType === 'standard' ? (
                  <motion.div 
                    key="standard-fields"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-8"
                  >
                    {newLesson.bookSeries === 'Bộ sách khác' && (
                      <div className="bg-blue-50/30 p-6 rounded-3xl border border-blue-100">
                        <label className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-widest mb-4">
                          <div className="p-1.5 bg-blue-100 rounded-lg">
                            <Pencil size={14} className="text-blue-600" />
                          </div>
                          Nội dung bài học
                        </label>
                        <div className="space-y-4">
                          <textarea 
                            value={newLesson.lessonContent}
                            onChange={(e) => setNewLesson({...newLesson, lessonContent: e.target.value})}
                            placeholder="Nhập nội dung bài học, yêu cầu cần đạt hoặc dán văn bản từ sách giáo khoa..."
                            className="w-full px-5 py-4 rounded-2xl border-2 border-white focus:border-blue-400 outline-none transition-all h-40 resize-none text-sm font-medium shadow-inner bg-white"
                          />
                          <div className="relative">
                            <label className="flex items-center justify-center w-full h-24 border-2 border-dashed border-blue-200 rounded-2xl cursor-pointer hover:bg-white hover:border-blue-400 transition-all group bg-blue-50/50">
                              <div className="flex flex-col items-center gap-2">
                                <FileUp size={24} className="text-blue-400 group-hover:scale-110 transition-transform" />
                                <span className="text-xs text-blue-600 font-bold">
                                  {newLesson.lessonContentFile ? newLesson.lessonContentFile : 'Tải tệp nội dung bài học lên'}
                                </span>
                              </div>
                              <input 
                                type="file" 
                                className="hidden" 
                                onChange={(e) => handleFileUpload(e, 'lessonContentFile')}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="bg-indigo-50/30 p-6 rounded-3xl border border-indigo-100">
                      <label className="flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-4">
                        <div className="p-2 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl shadow-sm">
                          <Layout size={14} className="text-indigo-600" />
                        </div>
                        Tải lên mẫu kế hoạch bài dạy
                      </label>
                      <label className="flex items-center justify-center w-full h-24 border-2 border-dashed border-indigo-200 rounded-2xl cursor-pointer hover:bg-white hover:border-indigo-400 transition-all group bg-indigo-50/50">
                        <div className="flex flex-col items-center gap-2">
                          <Upload size={24} className="text-indigo-400 group-hover:scale-110 transition-transform" />
                          <span className="text-xs text-indigo-600 font-bold">
                            {newLesson.templateFile ? newLesson.templateFile : 'Chọn file mẫu kế hoạch bài dạy của bạn'}
                          </span>
                        </div>
                        <input 
                          type="file" 
                          className="hidden" 
                          onChange={(e) => handleFileUpload(e, 'templateFile')}
                        />
                      </label>
                    </div>

                    <button 
                      onClick={generateLessonPlan}
                      disabled={isGenerating}
                      className={`w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl font-black text-lg hover:shadow-2xl hover:shadow-blue-200 transition-all active:scale-[0.98] flex items-center justify-center gap-3 mt-6 group ${isGenerating ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {isGenerating ? (
                        <Loader2 size={24} className="animate-spin" />
                      ) : (
                        <Zap size={24} className="group-hover:animate-pulse" />
                      )}
                      {isGenerating ? 'ĐANG TÌM KIẾM & SOẠN KẾ HOẠCH BÀI DẠY...' : (newLesson.bookSeries !== 'Bộ sách khác' && !fileContent && !newLesson.lessonContent ? 'TRA CỨU & TẠO KẾ HOẠCH BÀI DẠY CHUẨN' : 'TẠO BÀI SOẠN NGAY')}
                    </button>
                  </motion.div>
                ) : activeType === 'digital' ? (
                  <motion.div 
                    key="digital-fields"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-8"
                  >
                    <div className="space-y-6">
                      <div className="bg-slate-100/50 p-6 rounded-3xl border border-slate-200">
                        <label className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">
                          <Settings2 size={14} />
                          Cấu hình Khung năng lực số
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Chọn mẫu nhanh</span>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => {
                                  setDigitalFramework('digcomp');
                                  setIsManualDigital(false);
                                  setNewLesson({...newLesson, digitalComponent: DIGITAL_COMPONENTS[0], digitalCode: NLS_CODES[0], digitalLevel: DIGITAL_LEVELS[0]});
                                }}
                                className={cn(
                                  "flex-1 py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border",
                                  digitalFramework === 'digcomp' && !isManualDigital ? "bg-purple-600 text-white border-purple-600 shadow-lg shadow-purple-100" : "bg-white text-slate-400 border-slate-200 hover:border-purple-200"
                                )}
                              >
                                DigComp 2.2
                              </button>
                              <button 
                                onClick={() => {
                                  setDigitalFramework('3439');
                                  setIsManualDigital(false);
                                  setNewLesson({...newLesson, digitalComponent: KHUNG_3439_COMPONENTS[0], digitalCode: KHUNG_3439_CODES[0], digitalLevel: DIGITAL_LEVELS[0]});
                                }}
                                className={cn(
                                  "flex-1 py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border",
                                  digitalFramework === '3439' && !isManualDigital ? "bg-orange-600 text-white border-orange-600 shadow-lg shadow-orange-100" : "bg-white text-slate-400 border-slate-200 hover:border-orange-200"
                                )}
                              >
                                Khung 3439 (VN)
                              </button>
                              <button 
                                onClick={() => setIsManualDigital(true)}
                                className={cn(
                                  "flex-1 py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border",
                                  isManualDigital ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-100" : "bg-white text-slate-400 border-slate-200 hover:border-blue-200"
                                )}
                              >
                                Tự nhập tay
                              </button>
                            </div>
                          </div>
                          {isManualDigital && (
                            <div className="space-y-2">
                              <span className="text-[10px] font-bold text-blue-500 uppercase">Tên khung năng lực khách</span>
                              <input 
                                type="text"
                                placeholder="VD: Khung năng lực số UNESCO..."
                                className="w-full px-5 py-3 rounded-xl border-2 border-blue-100 outline-none focus:border-blue-400 text-sm font-bold text-slate-700 bg-white"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className={cn(
                          "p-6 rounded-3xl border transition-colors md:col-span-2",
                          isManualDigital ? "bg-blue-50/30 border-blue-100" : (digitalFramework === 'digcomp' ? "bg-purple-50/30 border-purple-100" : "bg-orange-50/30 border-orange-100")
                        )}>
                          <div className="flex items-center justify-between mb-4">
                            <label className={cn(
                              "flex items-center gap-2 text-[10px] font-black uppercase tracking-widest",
                              isManualDigital ? "text-blue-600" : (digitalFramework === 'digcomp' ? "text-purple-600" : "text-orange-600")
                            )}>
                              <div className={cn(
                                "p-2 rounded-xl shadow-sm",
                                isManualDigital ? "bg-blue-100" : (digitalFramework === 'digcomp' ? "bg-purple-100" : "bg-orange-100")
                              )}>
                                <Cpu size={14} />
                              </div>
                              Chọn Thành phần & Mã YCCĐ Năng lực số
                            </label>
                            {!isManualDigital && digitalFramework === '3439' && (
                              <button 
                                onClick={() => setShow3439Picker(!show3439Picker)}
                                className="text-[10px] font-black text-orange-600 bg-orange-100 px-3 py-1.5 rounded-lg hover:bg-orange-200 transition-colors uppercase"
                              >
                                {show3439Picker ? 'Đóng bảng chọn' : 'Mở bảng chọn trực quan'}
                              </button>
                            )}
                          </div>

                          {isManualDigital ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="relative">
                                <span className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Tự nhập Thành phần</span>
                                <input 
                                  list="comp-list"
                                  value={newLesson.digitalComponent || ''}
                                  onChange={(e) => setNewLesson({...newLesson, digitalComponent: e.target.value})}
                                  placeholder="VD: 1.A. Vận hành thiết bị..."
                                  className="w-full px-5 py-4 rounded-2xl border-2 border-white focus:border-blue-400 outline-none transition-all bg-white text-sm font-bold text-gray-700 shadow-sm"
                                />
                                <datalist id="comp-list">
                                  {(digitalFramework === 'digcomp' ? DIGITAL_COMPONENTS : KHUNG_3439_COMPONENTS).map(c => <option key={c} value={c} />)}
                                </datalist>
                              </div>
                              <div className="relative">
                                <span className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Tự nhập Mã YCCĐ</span>
                                <input 
                                  list="code-list"
                                  value={newLesson.digitalCode || ''}
                                  onChange={(e) => setNewLesson({...newLesson, digitalCode: e.target.value})}
                                  placeholder="VD: 1.A1.1..."
                                  className="w-full px-5 py-4 rounded-2xl border-2 border-white focus:border-blue-400 outline-none transition-all bg-white text-sm font-bold text-gray-700 shadow-sm"
                                />
                                <datalist id="code-list">
                                  {(digitalFramework === 'digcomp' ? NLS_CODES : KHUNG_3439_CODES).map(code => <option key={code} value={code} />)}
                                </datalist>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-6">
                              {digitalFramework === '3439' && show3439Picker ? (
                                <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-orange-100 shadow-inner max-h-[500px] overflow-y-auto custom-scrollbar">
                                  <div className="grid grid-cols-1 gap-6">
                                    {[1, 2, 3, 4, 5].map(group => (
                                      <div key={group} className="space-y-3">
                                        <div className="flex items-center gap-2 border-b border-orange-100 pb-2">
                                          <div className="w-6 h-6 rounded-full bg-orange-600 text-white flex items-center justify-center text-xs font-black">
                                            {group}
                                          </div>
                                          <span className="text-xs font-black text-orange-900 uppercase">Lĩnh vực {group}</span>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                          {KHUNG_3439_COMPONENTS.filter(c => c.startsWith(`${group}.`)).map(comp => {
                                            const prefix = comp.split('.').slice(0, 2).join('.');
                                            const relatedCodes = KHUNG_3439_CODES.filter(code => code.startsWith(prefix));
                                            
                                            return (
                                              <div key={comp} className="space-y-2">
                                                <button
                                                  onClick={() => {
                                                    setNewLesson({
                                                      ...newLesson, 
                                                      digitalComponent: comp,
                                                      digitalCode: relatedCodes[0] || KHUNG_3439_CODES[0]
                                                    });
                                                  }}
                                                  className={cn(
                                                    "w-full text-left p-3 rounded-xl border text-[11px] font-bold transition-all",
                                                    newLesson.digitalComponent === comp 
                                                      ? "bg-orange-600 text-white border-orange-600 shadow-md scale-[1.02]" 
                                                      : "bg-white text-slate-600 border-orange-100 hover:border-orange-300 hover:bg-orange-50"
                                                  )}
                                                >
                                                  {comp}
                                                </button>
                                                {newLesson.digitalComponent === comp && (
                                                  <div className="flex flex-wrap gap-1.5 p-2 bg-orange-50 rounded-lg border border-orange-100 animate-in fade-in slide-in-from-top-2">
                                                    {relatedCodes.map(code => (
                                                      <button
                                                        key={code}
                                                        onClick={() => setNewLesson({...newLesson, digitalCode: code})}
                                                        className={cn(
                                                          "px-2 py-1 rounded-md text-[9px] font-black transition-all border",
                                                          newLesson.digitalCode === code
                                                            ? "bg-orange-900 text-white border-orange-900 shadow-sm"
                                                            : "bg-white text-orange-600 border-orange-200 hover:border-orange-400"
                                                        )}
                                                      >
                                                        {code}
                                                      </button>
                                                    ))}
                                                  </div>
                                                )}
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="space-y-2 text-left">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase ml-2">Thành phần</span>
                                    <select 
                                      value={newLesson.digitalComponent}
                                      onChange={(e) => setNewLesson({...newLesson, digitalComponent: e.target.value})}
                                      className={cn(
                                        "w-full px-5 py-4 rounded-2xl border-2 border-white outline-none transition-all bg-white text-sm font-bold text-gray-700 shadow-sm",
                                        digitalFramework === 'digcomp' ? "focus:border-purple-400" : "focus:border-orange-400"
                                      )}
                                    >
                                      {(digitalFramework === 'digcomp' ? DIGITAL_COMPONENTS : KHUNG_3439_COMPONENTS).map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                  </div>

                                  <div className="space-y-2 text-left">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase ml-2">Mã YCCĐ</span>
                                    <select 
                                      value={newLesson.digitalCode}
                                      onChange={(e) => setNewLesson({...newLesson, digitalCode: e.target.value})}
                                      className={cn(
                                        "w-full px-5 py-4 rounded-2xl border-2 border-white outline-none transition-all bg-white text-sm font-bold text-gray-700 shadow-sm",
                                        digitalFramework === 'digcomp' ? "focus:border-purple-400" : "focus:border-blue-400"
                                      )}
                                    >
                                      {(digitalFramework === 'digcomp' ? NLS_CODES : KHUNG_3439_CODES).map(code => <option key={code} value={code}>{code}</option>)}
                                    </select>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="bg-emerald-50/30 p-6 rounded-3xl border border-emerald-100">
                          <label className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-4">
                            <div className="p-2 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl shadow-sm">
                              <ShieldCheck size={14} className="text-emerald-600" />
                            </div>
                            Mức độ tích hợp
                          </label>
                          {isManualDigital ? (
                            <div className="relative">
                              <input 
                                list="level-list"
                                value={newLesson.digitalLevel || ''}
                                onChange={(e) => setNewLesson({...newLesson, digitalLevel: e.target.value})}
                                placeholder="Tự nhập (VD: CB1, Level 2...)"
                                className="w-full px-5 py-4 rounded-2xl border-2 border-white focus:border-emerald-400 outline-none transition-all bg-white text-sm font-bold text-gray-700 shadow-sm"
                              />
                              <datalist id="level-list">
                                {DIGITAL_LEVELS.map(l => <option key={l} value={l} />)}
                              </datalist>
                            </div>
                          ) : (
                            <select 
                              value={newLesson.digitalLevel}
                              onChange={(e) => setNewLesson({...newLesson, digitalLevel: e.target.value})}
                              className="w-full px-5 py-4 rounded-2xl border-2 border-white focus:border-emerald-400 outline-none transition-all bg-white text-sm font-bold text-gray-700 shadow-sm"
                            >
                              {DIGITAL_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                            </select>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="bg-pink-50/30 p-6 rounded-3xl border border-pink-100 mt-6">
                      <label className="flex items-center gap-2 text-[10px] font-black text-pink-600 uppercase tracking-widest mb-4">
                        <div className="p-2 bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl shadow-sm">
                          <Target size={14} className="text-pink-600" />
                        </div>
                        Nội dung yêu cầu
                      </label>
                      <textarea 
                        value={newLesson.digitalRequirements}
                        onChange={(e) => setNewLesson({...newLesson, digitalRequirements: e.target.value})}
                        placeholder="Nhập hoặc dán nội dung yêu cầu cụ thể về năng lực số tích hợp trong bài này..."
                        className="w-full px-5 py-4 rounded-2xl border-2 border-white focus:border-pink-400 outline-none transition-all h-32 resize-none text-sm font-medium shadow-inner bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-6 mt-6">
                      <div className="bg-[#FFF9F5] p-10 rounded-[48px] border border-orange-100/50 relative overflow-hidden shadow-sm">
                        <div className="absolute -right-12 -top-12 w-48 h-48 bg-orange-100/30 rounded-full blur-3xl" />
                        
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-12">
                          <div className="flex items-center gap-4">
                            <div className="p-4 bg-gradient-to-br from-orange-500 to-orange-600 rounded-[24px] shadow-xl shadow-orange-200">
                              <FileUp size={24} className="text-white" />
                            </div>
                            <div>
                              <h2 className="text-[14px] font-black text-orange-600 uppercase tracking-[0.2em] leading-tight">Nguồn học liệu &</h2>
                              <h2 className="text-[14px] font-black text-orange-600 uppercase tracking-[0.2em] leading-tight">Nội dung gốc</h2>
                            </div>
                          </div>
                          
                          <div className="flex bg-[#EEF2F6] p-1.5 rounded-[24px] border border-slate-200/50 shadow-inner">
                            <button 
                              onClick={() => { setIsBatchMode(false); setIsPPCTMode(false); }}
                              className={cn(
                                "flex items-center gap-2 px-6 py-3 rounded-[18px] text-[11px] font-black uppercase tracking-widest transition-all duration-300",
                                !isBatchMode && !isPPCTMode ? "bg-white text-orange-600 shadow-md" : "text-slate-400 hover:text-slate-500"
                              )}
                            >
                              <FileText size={16} className={cn(!isBatchMode && !isPPCTMode ? "text-orange-500" : "text-slate-300")} />
                              Từng bài
                            </button>
                            <button 
                              onClick={() => { setIsBatchMode(true); setIsPPCTMode(false); }}
                              className={cn(
                                "flex items-center gap-2 px-6 py-3 rounded-[18px] text-[11px] font-black uppercase tracking-widest transition-all duration-300",
                                isBatchMode && !isPPCTMode ? "bg-white text-orange-600 shadow-md" : "text-slate-400 hover:text-slate-500"
                              )}
                            >
                              <Layers size={16} className={cn(isBatchMode && !isPPCTMode ? "text-orange-500" : "text-slate-300")} />
                              Hàng loạt
                            </button>
                            <button 
                              onClick={() => { setIsBatchMode(false); setIsPPCTMode(true); }}
                              className={cn(
                                "flex items-center gap-2 px-6 py-3 rounded-[18px] text-[11px] font-black uppercase tracking-widest transition-all duration-300",
                                isPPCTMode ? "bg-white text-orange-600 shadow-md" : "text-slate-400 hover:text-slate-500"
                              )}
                            >
                              <ClipboardList size={16} className={cn(isPPCTMode ? "text-orange-500" : "text-slate-300")} />
                              Phân phối CT (PPCT)
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                          <div className="lg:col-span-7 space-y-6">
                            <div className="text-center md:text-left">
                              <h3 className="text-[15px] font-black text-slate-800 uppercase tracking-tight mb-2">
                                {isPPCTMode ? "Tải lên file Phân phối chương trình (Excel/PDF)" : (isBatchMode ? "Tải lên tệp giáo án gộp (Cả kỳ/Cả năm)" : "Tải lên giáo án mẫu (Nếu có)")}
                              </h3>
                              <p className="text-[13px] text-slate-400 leading-relaxed italic">
                                {isPPCTMode 
                                  ? "AI sẽ đọc danh mục bài học từ file này và tự động soạn bài dựa trên chuẩn GDPT 2018." 
                                  : "AI sẽ giữ nguyên định dạng bảng biểu và tích hợp năng lực số vào đúng vị trí."}
                              </p>
                            </div>
                            
                            <label className="flex items-center justify-center w-full h-48 border-2 border-dashed border-orange-100 rounded-[40px] cursor-pointer hover:bg-white hover:border-orange-400 transition-all duration-500 group bg-white/40 shadow-[inset_0px_4px_20px_rgba(255,200,150,0.05)]">
                              <div className="flex flex-col items-center gap-4">
                                <div className="p-5 bg-white rounded-[24px] shadow-lg group-hover:scale-110 transition-transform duration-500">
                                  <Upload size={32} className="text-orange-500" />
                                </div>
                                <span className="text-[12px] text-orange-600 font-black uppercase tracking-[0.2em] text-center px-6">
                                  {isPPCTMode 
                                    ? (newLesson.curriculumDistributionFile || 'CHỌN FILE PH N PHỐI CHƯƠNG TRÌNH')
                                    : (newLesson.nonIntegratedLessonFile || 'CHỌN FILE GIÁO ÁN GỐC')}
                                </span>
                              </div>
                              <input 
                                type="file" 
                                className="hidden" 
                                onChange={(e) => handleFileUpload(e, isPPCTMode ? 'curriculumDistributionFile' : 'nonIntegratedLessonFile')}
                              />
                            </label>
                          </div>

                          <div className="lg:col-span-5 bg-white/80 backdrop-blur-xl p-10 rounded-[40px] border border-white shadow-xl shadow-orange-100/20 flex flex-col justify-center">
                            <div className="space-y-6">
                              <div className="flex items-center gap-3 text-blue-600">
                                <Search size={22} strokeWidth={2.5} />
                                <span className="text-[13px] font-black uppercase tracking-[0.15em]">Nguồn dữ liệu AI</span>
                              </div>
                              <ul className="space-y-4">
                                {[
                                  { icon: <CheckCircle2 size={16} />, text: "Kho học liệu số Bộ GD&ĐT" },
                                  { icon: <CheckCircle2 size={16} />, text: "Cổng thông tin Chương trình GDPT 2018" },
                                  { icon: <CheckCircle2 size={16} />, text: "Sách giáo khoa chính bản" }
                                ].map((item, idx) => (
                                  <li key={idx} className="flex items-center gap-3 text-[12px] font-bold text-slate-600">
                                    <div className="p-1.5 bg-blue-50 rounded-full text-blue-500">
                                      {item.icon}
                                    </div>
                                    {item.text}
                                  </li>
                                ))}
                              </ul>
                              <div className="p-4 bg-blue-50 rounded-[20px] border border-blue-100">
                                <p className="text-[11px] text-blue-700 font-bold leading-relaxed italic">
                                  "Hệ thống tự động sử dụng AI để tra cứu nội dung từ các nguồn học liệu chính thống khi không có file đính kèm."
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {fileContent && (
                          <div className="mt-8 p-6 bg-white/80 backdrop-blur-sm rounded-[32px] border border-orange-100 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-orange-400" />
                            <div className="flex items-center justify-between mb-3">
                              <p className="text-[11px] text-orange-600 font-black uppercase tracking-widest">Nội dung tệp đã tải:</p>
                              <span className="text-[10px] text-slate-400 font-bold bg-slate-100 px-2 py-0.5 rounded-full">~{fileContent.length.toLocaleString()} ký tự</span>
                            </div>
                            <div className="text-[12px] text-slate-600 line-clamp-2 leading-relaxed" dangerouslySetInnerHTML={{ 
                              __html: fileContent.substring(0, 500) + '...' 
                            }} />
                            {Object.keys(uploadedImages).length > 0 && (
                              <p className="text-[10px] text-blue-500 font-bold mt-2 flex items-center gap-1">
                                <CheckCircle2 size={12} />
                                ✓ Phát hiện {Object.keys(uploadedImages).length} hình ảnh sẵn sàng tích hợp.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>


                    <button 
                      onClick={generateLessonPlan}
                      disabled={isGenerating}
                      className={`w-full py-5 bg-gradient-to-r from-purple-600 to-fuchsia-700 text-white rounded-2xl font-black text-lg hover:shadow-2xl hover:shadow-purple-200 transition-all active:scale-[0.98] flex items-center justify-center gap-3 mt-6 group ${isGenerating ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {isGenerating ? (
                        <Loader2 size={24} className="animate-spin" />
                      ) : (
                        <BrainCircuit size={24} className="group-hover:animate-bounce" />
                      )}
                      {isGenerating ? 'ĐANG TÍCH HỢP NĂNG LỰC SỐ...' : (newLesson.bookSeries !== 'Bộ sách khác' && !fileContent && !newLesson.lessonContent ? 'TRA CỨU & TÍCH HỢP SỐ' : 'TÍCH HỢP NĂNG LỰC SỐ')}
                    </button>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="ai-integration-fields"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-8"
                  >
                    <div className="bg-emerald-50/30 p-6 rounded-3xl border border-emerald-100">
                      <label className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-4">
                        <div className="p-2 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl shadow-sm">
                          <BrainCircuit size={14} className="text-emerald-600" />
                        </div>
                        Yêu cầu tích hợp AI
                      </label>
                      <textarea 
                        value={newLesson.aiIntegrationRequirements}
                        onChange={(e) => setNewLesson({...newLesson, aiIntegrationRequirements: e.target.value})}
                        placeholder="Ví dụ: Tạo kịch bản AI cho hoạt động mở đầu với nhân vật đồng hành, hoặc hướng dẫn học sinh tạo sản phẩm AI minh họa bài học phù hợp với lứa tuổi..."
                        className="w-full px-5 py-4 rounded-2xl border-2 border-white focus:border-emerald-400 outline-none transition-all h-32 resize-none text-sm font-medium shadow-inner bg-white"
                      />
                    </div>

                    <div className="bg-blue-50/30 p-6 rounded-3xl border border-blue-100">
                      <label className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-widest mb-4">
                        <div className="p-2 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-sm">
                          <FileUp size={14} className="text-blue-600" />
                        </div>
                        Tải giáo án gốc (Giữ nguyên khung 3-4 cột)
                      </label>
                      <label className="flex items-center justify-center w-full h-24 border-2 border-dashed border-blue-200 rounded-2xl cursor-pointer hover:bg-white hover:border-blue-400 transition-all group bg-blue-50/50">
                        <div className="flex flex-col items-center gap-2">
                          <Upload size={24} className="text-blue-400 group-hover:scale-110 transition-transform" />
                          <span className="text-[10px] text-blue-600 font-bold truncate max-w-[200px]">
                            {newLesson.nonIntegratedLessonFile ? newLesson.nonIntegratedLessonFile : 'Chọn file kế hoạch bài dạy (Word)'}
                          </span>
                        </div>
                        <input 
                          type="file" 
                          className="hidden" 
                          onChange={(e) => handleFileUpload(e, 'nonIntegratedLessonFile')}
                        />
                      </label>
                    </div>

                    <button 
                      onClick={generateLessonPlan}
                      disabled={isGenerating}
                      className={`w-full py-5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-2xl font-black text-lg hover:shadow-2xl hover:shadow-emerald-200 transition-all active:scale-[0.98] flex items-center justify-center gap-3 mt-6 group ${isGenerating ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {isGenerating ? (
                        <Loader2 size={24} className="animate-spin" />
                      ) : (
                        <BrainCircuit size={24} className="group-hover:animate-bounce" />
                      )}
                      {isGenerating ? 'ĐANG PHÂN TÍCH & TÍCH HỢP AI...' : 'TÍCH HỢP KẾ HOẠCH BÀI DẠY AI'}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>
      </div>

      {/* Right Column: Tips & Info */}
      <div className="lg:col-span-4 space-y-8">
        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 border border-white/50 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-amber-500/20 transition-colors" />
          <h4 className="font-black text-slate-800 mb-6 flex items-center gap-2 relative z-10">
            <div className="p-2 bg-amber-100 rounded-lg shadow-sm">
              <Zap size={20} className="text-amber-600" />
            </div>
            Hướng dẫn nhanh
          </h4>
          <div className="space-y-6 relative z-10">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-lg shadow-blue-100">1</div>
              <p className="text-sm text-slate-600 leading-relaxed font-bold">Nhập đầy đủ <b>Tên bài dạy</b> và <b>Tên tác giả</b>. Mục tiêu bài học sẽ tự động được bổ sung Năng lực số tương ứng.</p>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-lg shadow-purple-100">2</div>
              <p className="text-sm text-slate-600 leading-relaxed font-bold">Tải lên file Word để giữ nguyên 100% template gốc (3 cột, 4 cột...). AI sẽ tự động "nhìn" khung và chèn nội dung số vào đúng vị trí.</p>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-lg shadow-emerald-100">3</div>
              <p className="text-sm text-slate-600 leading-relaxed font-bold">Nếu không có file gốc, hãy nhập nội dung chính vào ô "Nội dung bài học".</p>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-pink-500 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-lg shadow-pink-100">4</div>
              <p className="text-sm text-slate-600 leading-relaxed font-bold">Sử dụng <b>Tích hợp AI</b> để tạo kịch bản giảng dạy có ứng dụng trí tuệ nhân tạo.</p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-blue-200 relative overflow-hidden"
        >
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
          <h4 className="font-black mb-4 flex items-center gap-2">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <Sparkles size={20} className="text-white" />
            </div>
            Tính năng mới
          </h4>
          <p className="text-sm opacity-90 leading-relaxed mb-6 font-bold">
            Hệ thống đã cập nhật khung năng lực số mới nhất và tính năng <b>Tích hợp kế hoạch bài dạy AI</b>. Hãy thử ngay để tạo ra những bài giảng hiện đại và lôi cuốn hơn.
          </p>
          <button className="w-full py-4 bg-white text-blue-700 hover:bg-blue-50 rounded-2xl font-black text-sm transition-all shadow-lg shadow-blue-900/20">
            Tìm hiểu thêm
          </button>
        </motion.div>
      </div>
    </div>

    {/* Cute Footer */}
    <footer className="mt-20 pb-12 text-center relative z-10">
      <div className="flex items-center justify-center gap-2 mb-4">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <GraduationCap className="text-white w-5 h-5" />
        </div>
        <span className="font-black text-slate-800 tracking-tight">SOẠN KẾ HOẠCH BÀI DẠY TÍCH HỢP NĂNG LỰC SỐ</span>
      </div>
      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Đồng hành cùng giáo viên Việt Nam</p>
      <div className="flex items-center justify-center gap-4 text-slate-300">
        <Heart size={16} className="text-pink-400 fill-pink-400" />
        <Star size={16} className="text-amber-400 fill-amber-400" />
        <Sparkles size={16} className="text-purple-400 fill-purple-400" />
      </div>
    </footer>

        {/* Results Section */}
        <AnimatePresence>
          {isGenerating && !generatedResult && (
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-12"
            >
              <div className="bg-white rounded-[2.5rem] p-12 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col items-center justify-center gap-6 text-center">
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <BrainCircuit size={32} className="text-blue-600 animate-pulse" />
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-800 mb-2">Đang soạn kế hoạch bài dạy thông minh...</h3>
                  <p className="text-slate-400 font-medium max-w-md">
                    Hệ thống AI đang phân tích yêu cầu và xây dựng kế hoạch bài dạy tối ưu cho bạn. Vui lòng đợi trong giây lát.
                  </p>
                </div>
                <div className="w-full max-w-sm h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 15, ease: "linear" }}
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-600"
                  />
                </div>
              </div>
            </motion.section>
          )}

          {generatedResult && (
            <motion.section 
              id="generation-result"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-12"
            >
              <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
                <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <motion.div 
                      whileHover={{ scale: 1.1, rotate: 10 }}
                      className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-100"
                    >
                      <ShieldCheck className="text-white w-7 h-7" />
                    </motion.div>
                    <div>
                      <h3 className="text-xl font-black text-slate-800 tracking-tight">Xem trước kế hoạch bài dạy</h3>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                        {activeType === 'digital' && fileContent ? 'Đã tích hợp năng lực số vào mẫu của bạn' : 'Đã tích hợp năng lực số'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={downloadAsWord}
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl hover:shadow-xl hover:shadow-blue-200 transition-all flex items-center gap-2 text-sm font-black uppercase tracking-wider"
                    >
                      <Download size={20} />
                      Tải xuống (.docx)
                    </button>
                    <button 
                      onClick={copyToClipboard}
                      className="p-3 bg-white border-2 border-slate-100 rounded-xl hover:border-blue-400 hover:text-blue-600 transition-all flex items-center gap-2 text-sm font-bold text-slate-500"
                      title="Sao chép"
                    >
                      <Copy size={18} />
                    </button>
                    <button 
                      onClick={() => setIsEditingResult(!isEditingResult)}
                      className={cn(
                        "p-3 border-2 rounded-xl transition-all flex items-center gap-2 text-sm font-bold",
                        isEditingResult 
                          ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100" 
                          : "bg-white border-slate-100 text-slate-500 hover:border-blue-400 hover:text-blue-600"
                      )}
                      title={isEditingResult ? "Xong" : "Chỉnh sửa"}
                    >
                      {isEditingResult ? <Save size={18} /> : <Pencil size={18} />}
                    </button>
                    <button 
                      onClick={generateLessonPlan}
                      className="p-3 bg-white border-2 border-slate-100 rounded-xl hover:border-purple-400 hover:text-purple-600 transition-all flex items-center gap-2 text-sm font-bold text-slate-500"
                    >
                      <RefreshCw size={18} />
                    </button>
                  </div>
                </div>
                
                <div className="p-8 md:p-16 bg-white min-h-[800px]">
                  {isEditingResult ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between bg-blue-50 p-4 rounded-2xl border border-blue-100">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-600 rounded-lg text-white">
                            <Pencil size={16} />
                          </div>
                          <span className="text-sm font-bold text-blue-800">Chế độ chỉnh sửa trực tiếp</span>
                        </div>
                        <button 
                          onClick={() => setIsEditingResult(false)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-blue-700 transition-colors"
                        >
                          Xong & Xem kết quả
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase italic">
                        Lưu ý: Giữ nguyên các thẻ &lt;table&gt;, &lt;tr&gt;, &lt;td&gt; để bảo toàn cấu trúc cột. 
                        Các mã ==[Nội dung]== sẽ được tô đỏ khi xuất file.
                        Dấu {"{{IMG_N}}"} là vị trí hình ảnh gốc.
                      </p>
                      <textarea 
                        value={generatedResult || ''}
                        onChange={(e) => setGeneratedResult(e.target.value)}
                        className="w-full h-[800px] p-8 border-2 border-slate-100 rounded-3xl outline-none focus:border-blue-400 font-mono text-sm leading-relaxed bg-slate-50 shadow-inner resize-none"
                      />
                    </div>
                  ) : (
                    <div className="max-w-none prose prose-slate prose-headings:text-slate-900 prose-p:text-slate-700 prose-table:border prose-table:border-slate-200 prose-th:bg-slate-50 prose-th:p-3 prose-td:p-3 prose-td:border prose-td:border-slate-200">
                      <div 
                        dangerouslySetInnerHTML={{ 
                          __html: (generatedResult || '').replace(/==(.*?)==/g, '<span class="text-red-600 italic font-bold">$1</span>') 
                            .replace(/src="{{(IMG_\d+)}}"/g, (match, id) => `src="${uploadedImages[id]}"`)
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
        {/* History Section */}
        {lessons.length > 0 && (
          <section className="mb-20">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
                <RefreshCw className="text-indigo-600 w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-gray-800">Lịch sử soạn kế hoạch bài dạy</h3>
                <p className="text-sm text-gray-400 font-medium">Các bài soạn bạn đã tạo gần đây</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lessons.map((lesson) => (
                <div 
                  key={lesson.id}
                  className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${lesson.type === 'digital' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                      {lesson.type === 'digital' ? <Sparkles size={20} /> : <Layout size={20} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800">{lesson.subject} - {lesson.grade}</h4>
                      <p className="text-xs text-gray-400 font-medium">{lesson.bookSeries}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setGeneratedResult(lesson.lessonContent || null);
                      setTimeout(() => {
                        document.getElementById('generation-result')?.scrollIntoView({ behavior: 'smooth' });
                      }, 100);
                    }}
                    className="p-2 bg-gray-50 text-gray-400 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-all"
                  >
                    <BookOpen size={18} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 mt-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-50/50 -z-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 select-none md:grid-cols-2 gap-8 items-center border-b border-slate-200 pb-8 mb-8">
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <GraduationCap className="text-blue-600 w-8 h-8" />
                <span className="font-black text-xl text-slate-800 tracking-tight">SOẠN KẾ HOẠCH BÀI DẠY TÍCH HỢP NĂNG LỰC SỐ</span>
              </div>
              <p className="text-slate-500 font-medium text-sm">Hệ thống hỗ trợ giảng dạy thông minh bằng Trí tuệ Nhân tạo.</p>
            </div>
            
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-3xl p-6 shadow-sm relative group">
              <div className="absolute top-4 right-4 flex items-center gap-2">
                {isSupportUnlocked ? (
                  <button 
                    onClick={() => {
                      setIsSupportUnlocked(false);
                      localStorage.setItem('supportInfo', JSON.stringify(supportInfo));
                    }} 
                    className="text-emerald-600 hover:text-emerald-700 bg-emerald-100/50 hover:bg-emerald-100 p-1.5 rounded-lg font-bold text-xs flex items-center gap-1 transition-colors"
                  >
                    <Save size={14} /> Lưu
                  </button>
                ) : (
                  <button 
                    onClick={() => { setShowSupportPasswordInput(!showSupportPasswordInput); setSupportPasswordError(''); }} 
                    className="text-slate-300 hover:text-blue-500 p-1.5 rounded-lg transition-colors cursor-pointer"
                    title="Chỉnh sửa thông tin liên hệ"
                  >
                    <Lock size={14} />
                  </button>
                )}
              </div>

              {showSupportPasswordInput && !isSupportUnlocked && (
                <div className="absolute top-12 right-4 bg-white p-3 rounded-xl shadow-xl shadow-blue-900/10 border border-slate-100 flex flex-col gap-2 z-10 w-56">
                  <div className="flex items-center gap-2">
                    <input 
                      type="password" 
                      value={supportUnlockPassword}
                      onChange={e => setSupportUnlockPassword(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          if (supportUnlockPassword === '289020') {
                            setIsSupportUnlocked(true);
                            setShowSupportPasswordInput(false);
                            setSupportUnlockPassword('');
                            setSupportPasswordError('');
                          } else {
                            setSupportPasswordError('Mật khẩu sai!');
                          }
                        }
                      }}
                      className="w-full text-xs font-bold px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-blue-400 focus:bg-white transition-colors"
                      placeholder="Nhập khóa để sửa..."
                    />
                    <button 
                      onClick={() => {
                        if(supportUnlockPassword === '289020') {
                          setIsSupportUnlocked(true);
                          setShowSupportPasswordInput(false);
                          setSupportUnlockPassword('');
                          setSupportPasswordError('');
                        } else {
                          setSupportPasswordError('Mật khẩu sai!');
                        }
                      }} 
                      className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors"
                    >
                      <Unlock size={14} />
                    </button>
                  </div>
                  {supportPasswordError && (
                    <span className="text-[10px] text-pink-500 font-bold px-1">{supportPasswordError}</span>
                  )}
                </div>
              )}

              <h4 className="text-xs font-black text-blue-800 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Heart size={14} className="text-pink-500" />
                HỖ TRỢ TRỰC TUYẾN
              </h4>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2 text-slate-700 font-medium">
                  <span className="whitespace-nowrap">Nếu gặp vướng mắc xin liên hệ:</span> 
                  {isSupportUnlocked ? (
                    <input 
                      value={supportInfo.name} 
                      onChange={e => setSupportInfo({...supportInfo, name: e.target.value})} 
                      className="flex-1 font-bold text-blue-700 bg-white border border-blue-200 px-2 py-1 rounded text-sm outline-none focus:border-blue-500"
                    />
                  ) : (
                    <strong className="text-blue-700 font-bold">{supportInfo.name}</strong>
                  )}
                </div>
                <div className="flex items-center gap-2 text-slate-700 font-medium">
                  <span className="whitespace-nowrap">Địa chỉ:</span> 
                  {isSupportUnlocked ? (
                    <input 
                      value={supportInfo.address} 
                      onChange={e => setSupportInfo({...supportInfo, address: e.target.value})} 
                      className="flex-1 font-bold text-slate-800 bg-white border border-slate-200 px-2 py-1 rounded text-sm outline-none focus:border-slate-400"
                    />
                  ) : (
                    <strong className="text-slate-800 font-bold">{supportInfo.address}</strong>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-blue-200/50">
                  <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                  </div>
                  {isSupportUnlocked ? (
                    <input 
                      value={supportInfo.phone} 
                      onChange={e => setSupportInfo({...supportInfo, phone: e.target.value})} 
                      className="w-full text-lg text-blue-700 font-black tracking-wider bg-white border border-blue-200 px-2 py-1 rounded outline-none focus:border-blue-500"
                    />
                  ) : (
                    <strong className="text-lg text-blue-700 font-black tracking-wider">{supportInfo.phone}</strong>
                  )}
                </div>
                <div className="mt-4">
                  <a 
                    href="https://zalo.me/g/zzmdix791" 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-200"
                  >
                    <Users size={18} />
                    Tham gia nhóm Zalo
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-center">
            <p className="text-slate-400 text-sm font-medium">
              © 2026 Hệ thống hỗ trợ giảng dạy thông minh. Tất cả quyền được bảo lưu.
            </p>
            <div className="flex items-center justify-center gap-6">
              <a href="#" className="text-xs font-bold text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest">Điều khoản</a>
              <a href="#" className="text-xs font-bold text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest">Bảo mật</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
