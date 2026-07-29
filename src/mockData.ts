export interface Question {
  id: string;
  number: string;
  text: string;
  type: 'choice' | 'essay';
  options?: string[];
  correctAnswer?: string;
  points?: string;
  blankLines?: number;
  hasGrid?: boolean;
}

export interface WorksheetSection {
  id: string;
  title: string;
  content?: string;
  questions: Question[];
}

export interface Worksheet {
  title: string;
  subtitle: string;
  template: 'primary' | 'secondary' | 'highschool';
  schoolInfo: string;
  duration: string;
  studentHeader: {
    showName: boolean;
    showClass: boolean;
    showDate: boolean;
  };
  sections: WorksheetSection[];
}

export const mockWorksheets: Record<'primary' | 'secondary' | 'highschool', Worksheet> = {
  primary: {
    title: "PHIẾU ÔN TẬP TOÁN & TIẾNG VIỆT - KỲ II",
    subtitle: "Chủ đề: Hành trình Khám phá Thiên tài nhỏ",
    template: "primary",
    schoolInfo: "TRƯỜNG TIỂU HỌC NGUYỄN DU - QUẬN 1",
    duration: "40 phút làm bài",
    studentHeader: {
      showName: true,
      showClass: true,
      showDate: true
    },
    sections: [
      {
        id: "sec-p1",
        title: "Phần I. Trắc nghiệm vui học (4.0 điểm)",
        content: "Em hãy chọn câu trả lời đúng nhất bằng cách khoanh tròn vào chữ cái đứng trước đáp án đúng nhé!",
        questions: [
          {
            id: "pq1",
            number: "Câu 1",
            text: "Trong phép toán nhân: 7 x 8 = 56, số 56 được gọi là gì hả các em?",
            type: "choice",
            options: ["Thừa số", "Số hạng", "Tích số", "Thương số"],
            correctAnswer: "Tích số (7 và 8 là thừa số, 56 là tích)",
            points: "1.0 điểm"
          },
          {
            id: "pq2",
            number: "Câu 2",
            text: "Có 5 hộp bút chì, mỗi hộp có 6 bút. Hỏi có tất cả bao nhiêu bút chì?",
            type: "choice",
            options: ["11 chiếc", "30 chiếc", "25 chiếc", "35 chiếc"],
            correctAnswer: "30 chiếc (Phép tính: 5 x 6 = 30)",
            points: "1.0 điểm"
          },
          {
            id: "pq3",
            number: "Câu 3",
            text: "Từ nào sau đây viết SAI chính tả?",
            type: "choice",
            options: ["Xinh xắn", "Sạch sẽ", "Trong xáng", "Siêng năng"],
            correctAnswer: "Trong xáng (Viết đúng phải là: Trong sáng)",
            points: "1.0 điểm"
          },
          {
            id: "pq4",
            number: "Câu 4",
            text: "Bộ phận trả lời cho câu hỏi 'Thế nào?' trong câu: 'Chú thỏ trắng chạy rất nhanh.' là:",
            type: "choice",
            options: ["Chú thỏ trắng", "Chạy rất nhanh", "Rất nhanh", "Chạy"],
            correctAnswer: "Rất nhanh / Chạy rất nhanh (Mô tả đặc điểm hoạt động của thỏ)",
            points: "1.0 điểm"
          }
        ]
      },
      {
        id: "sec-p2",
        title: "Phần II. Tự luận & Luyện viết (6.0 điểm)",
        content: "Hãy đọc kỹ yêu cầu và viết thật nắn nót, sạch đẹp vào phần ô ly dưới đây nhé!",
        questions: [
          {
            id: "pq5",
            number: "Câu 5",
            text: "Đặt 1 câu nói về tình yêu thương gia đình của em và viết thật nắn nót.",
            type: "essay",
            correctAnswer: "Gợi ý: Học sinh tự viết câu có ý nghĩa tình cảm chân thành (Ví dụ: Em rất yêu thương bố mẹ và gia đình của em). Chấm điểm chữ viết chuẩn, đều nét.",
            points: "3.0 điểm",
            blankLines: 4,
            hasGrid: true
          },
          {
            id: "pq6",
            number: "Câu 6",
            text: "Tính nhanh: 236 + 189 + 164 + 111",
            type: "essay",
            correctAnswer: "Nhóm số tròn trăm: (236 + 164) + (189 + 111) = 400 + 300 = 700.",
            points: "3.0 điểm",
            blankLines: 4,
            hasGrid: true
          }
        ]
      }
    ]
  },
  secondary: {
    title: "PHIẾU BÀI TẬP ÔN TẬP: LỰC VÀ CHUYỂN ĐỘNG",
    subtitle: "Môn: Vật lý 8 (Bộ sách Kết nối tri thức)",
    template: "secondary",
    schoolInfo: "TRƯỜNG THCS CHU VĂN AN - HÀ NỘI",
    duration: "45 phút",
    studentHeader: {
      showName: true,
      showClass: true,
      showDate: true
    },
    sections: [
      {
        id: "sec-s1",
        title: "Phần I. Câu hỏi trắc nghiệm (3.0 điểm)",
        content: "Chọn phương án trả lời đúng duy nhất cho các câu hỏi sau:",
        questions: [
          {
            id: "sq1",
            number: "Câu 1",
            text: "Khi có lực tác dụng vào một vật, vật đó có thể thay đổi trạng thái như thế nào?",
            type: "choice",
            options: [
              "Vật chỉ có thể bị biến dạng",
              "Vật chỉ có thể thay đổi vận tốc",
              "Vật vừa bị biến dạng vừa biến đổi chuyển động",
              "Hình dạng và vận tốc vật không thay đổi"
            ],
            correctAnswer: "Vật vừa bị biến dạng vừa biến đổi chuyển động",
            points: "1.0 điểm"
          },
          {
            id: "sq2",
            number: "Câu 2",
            text: "Một người đi xe máy với vận tốc 36 km/h. Vận tốc này tương đương với giá trị nào sau đây?",
            type: "choice",
            options: ["10 m/s", "360 m/s", "5 m/s", "12 m/s"],
            correctAnswer: "10 m/s (Nhân với 1000m / 3600s hoặc chia 3.6)",
            points: "1.0 điểm"
          },
          {
            id: "sq3",
            number: "Câu 3",
            text: "Đại lượng nào sau đây đặc trưng cho mức độ quán tính của một vật?",
            type: "choice",
            options: ["Vận tốc", "Khối lượng", "Thể tích", "Trọng lượng"],
            correctAnswer: "Khối lượng (Vật có khối lượng càng lớn thì quán tính càng lớn)",
            points: "1.0 điểm"
          }
        ]
      },
      {
        id: "sec-s2",
        title: "Phần II. Câu hỏi lý thuyết và bài tập tự luận (7.0 điểm)",
        content: "Trình bày chi tiết lời giải và luận điểm của bạn cho từng bài toán cụ thể.",
        questions: [
          {
            id: "sq4",
            number: "Câu 4",
            text: "Giải thích hiện tượng: Tại sao khi xe buýt phanh đột ngột thì hành khách lại bị ngã về phía trước?",
            type: "essay",
            correctAnswer: "Do hiện tượng quán tính. Hành khách đang di chuyển cùng tốc độ với xe buýt. Khi xe phanh đột ngột, chân hành khách dừng lại theo xe nhưng thân người trên vẫn duy trì vận tốc cũ theo quán tính dẫn đến việc bị ngả về phía trước.",
            points: "3.0 điểm",
            blankLines: 4,
            hasGrid: false
          },
          {
            id: "sq5",
            number: "Câu 5",
            text: "Một vật chuyển động thẳng đều đi được quãng đường s = 1.2 km trong thời gian 2 phút. Tính tốc độ của vật ra đơn vị m/s và km/h.",
            type: "essay",
            correctAnswer: "Đổi: s = 1.2 km = 1200 m; t = 2 phút = 120 giây.\nTốc độ (v) = s/t = 1200 / 120 = 10 m/s.\nĐổi m/s ra km/h: 10 * 3.6 = 36 km/h.",
            points: "4.0 điểm",
            blankLines: 5,
            hasGrid: false
          }
        ]
      }
    ]
  },
  highschool: {
    title: "KHẢO SÁT CHẤT LƯỢNG HỌC TẬP KHỐI 12 - CHỦ ĐỀ SÓNG CƠ",
    subtitle: "Môn thi: Vật lý | Kỳ thi đánh giá năng lực Trung học Phổ thông",
    template: "highschool",
    schoolInfo: "LỚP CHUYÊN VẬT LÝ - TRƯỜNG THPT CHUYÊN LÊ HỒNG PHONG",
    duration: "45 phút (Không kể thời gian phát đề)",
    studentHeader: {
      showName: true,
      showClass: true,
      showDate: true
    },
    sections: [
      {
        id: "sec-h1",
        title: "Phần I. Câu hỏi trắc nghiệm khách quan (4.0 điểm)",
        content: "Thí sinh trả lời bằng cách chọn phương án đúng nhất ứng với mỗi câu hỏi.",
        questions: [
          {
            id: "hq1",
            number: "Câu 1",
            text: "Một sóng cơ hình sin truyền dọc theo trục Ox có bước sóng lamda. Khoảng cách giữa hai điểm gần nhau nhất trên cùng một phương truyền sóng dao động ngược pha là:",
            type: "choice",
            options: ["lamda / 4", "lamda / 2", "lamda", "2 * lamda"],
            correctAnswer: "lamda / 2 (Dao động ngược pha gần nhất cách nhau nửa bước sóng)",
            points: "1.0 điểm"
          },
          {
            id: "hq2",
            number: "Câu 2",
            text: "Khi một sóng cơ truyền từ môi trường không khí vào môi trường nước thì đại lượng nào sau đây không thay đổi?",
            type: "choice",
            options: ["Tần số sóng", "Vận tốc truyền sóng", "Bước sóng", "Biên độ sóng"],
            correctAnswer: "Tần số sóng (Tần số phụ thuộc nguồn sóng chứ không thay đổi qua các môi trường)",
            points: "1.0 điểm"
          }
        ]
      },
      {
        id: "sec-h2",
        title: "Phần II. Giải quyết bài toán năng lực tự luận (6.0 điểm)",
        content: "Trình bày cụ thể các bước biến đổi, sơ đồ và lập luận toán học chứng minh luận cứ khoa học.",
        questions: [
          {
            id: "hq3",
            number: "Câu 3",
            text: "Trong thí nghiệm giao thoa sóng nước với hai nguồn s1, s2 dao động cùng pha, có tần số f = 20 Hz. Một điểm M nằm trên mặt nước cách hai nguồn những khoảng d1 = 19 cm, d2 = 21 cm thì cực đại giao thoa. Giữa M và đường trung trực có 1 đường cực đại khác. Tính tốc độ truyền sóng trên mặt nước.",
            type: "essay",
            correctAnswer: "Điểm M dao động với biên độ cực đại nên: d2 - d1 = k * lamda.\nGiữa M và đường trung trực có 1 cực đại nữa => M nằm ở cực đại thứ 2 (k = 2).\n21 - 19 = 2 * lamda <=> 2 = 2 * lamda => lamda = 1 cm.\nTốc độ truyền sóng v = lamda * f = 1 * 20 = 20 cm/s.",
            points: "3.0 điểm",
            blankLines: 6,
            hasGrid: false
          },
          {
            id: "hq4",
            number: "Câu 4",
            text: "Sóng âm truyền trong không khí với vận tốc v1 = 340 m/s, truyền vào thanh thép với vận tốc v2 = 5000 m/s. Một người gõ búa vào một đầu ống thép dài L, người kia ở đầu kia nghe thấy 2 âm cách nhau 0.5s. Hãy tính chiều dài L của ống thép.",
            type: "essay",
            correctAnswer: "Thời gian âm truyền trong không khí: t1 = L / v1\nThời gian âm truyền trong thép: t2 = L / v2\nt1 - t2 = L/v1 - L/v2 = 0.5\nL * (1/340 - 1/5000) = 0.5\nL * (0.002941 - 0.0002) = 0.5 <=> L * 0.002741 = 0.5 => L = 182.4 m.",
            points: "3.0 điểm",
            blankLines: 6,
            hasGrid: false
          }
        ]
      }
    ]
  }
};
