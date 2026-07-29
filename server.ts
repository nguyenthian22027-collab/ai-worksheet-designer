import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import mammoth from "mammoth";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  HeadingLevel
} from "docx";

const app = express();
const PORT = 3000;

// Set up larger limits for base64 file payloads
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// --- API Endpoints ---

// 1. Healthcheck
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. Parse uploaded DOCX to text & html
app.post("/api/parse-docx", async (req, res) => {
  try {
    const { fileData } = req.body;
    if (!fileData) {
      return res.status(400).json({ error: "Thiếu dữ liệu tệp (base64 string)." });
    }

    const buffer = Buffer.from(fileData, "base64");
    
    // Extract raw text
    const textResult = await mammoth.extractRawText({ buffer });
    // Extract HTML representation for better structures
    const htmlResult = await mammoth.convertToHtml({ buffer });

    res.json({
      text: textResult.value,
      html: htmlResult.value,
      messages: textResult.messages
    });
  } catch (error: any) {
    console.error("Error parsing DOCX:", error);
    res.status(500).json({ error: `Không thể đọc file DOCX: ${error.message || error}` });
  }
});

// 3. AI Generate/Re-format Worksheet using Gemini
app.post("/api/generate-worksheet", async (req, res) => {
  try {
    const { content, template, promptCustom, userApiKey } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: "Nội dung phiếu học tập không được để trống." });
    }

    const apiKeyToUse = (userApiKey && userApiKey.trim()) || process.env.GEMINI_API_KEY;
    if (!apiKeyToUse) {
      return res.status(400).json({
        error: "Không tìm thấy Gemini API Key. Vui lòng cấu hình trong Secrets hoặc điền vào ô cấu hình khóa học tập."
      });
    }

    const ai = new GoogleGenAI({
      apiKey: apiKeyToUse,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });

    // Custom instructions based on templates
    let templateGuide = "";
    if (template === "primary") {
      templateGuide = `
      - Đối tượng: Tiểu học (Lớp 1-5).
      - Ngôn từ: Gần gũi, ấm áp, dễ hiểu, dùng ngôn ngữ khuyến khích, có phần khen ngợi vui tươi.
      - Thêm yếu tố kẻ ô ly nhãn vở cho học sinh tập viết (hasGrid: true).
      - Dòng kẻ chấm (blankLines) vừa phải (3-4 dòng) để các em không nản lòng.
      - Nội dung nên có tính gợi mở cao.
      `;
    } else if (template === "secondary") {
      templateGuide = `
      - Đối tượng: THCS (Lớp 6-9).
      - Ngôn từ: Chân thực, khơi gợi tư duy khoa học và thực tế.
      - Sử dụng kết hợp trắc nghiệm khách quan định hướng rõ ràng và câu hỏi tự luận ngắn hướng dẫn chi tiết.
      - Thêm dòng kẻ chấm (blankLines: 4-6 dòng) thích hợp cho câu trả lời tự luận.
      `;
    } else {
      templateGuide = `
      - Đối tượng: THPT (Lớp 10-12).
      - Ngôn từ: Học thuật, chuyên nghiệp, nghiêm túc và sắc sảo.
      - Các câu hỏi phải nâng cao tính nghị luận, suy lý logic, tính thực tiễn công nghệ hay giải đề sâu.
      - Bản điểm phân bố rõ ràng, có hướng dẫn chấm điểm rành mạch.
      - Số dòng chấm tự luận dài hơn (6-8 dòng).
      `;
    }

    const systemInstruction = `
    Bạn là một Chuyên gia thiết kế Phiếu học tập giáo dục xuất sắc tại Việt Nam.
    Nhiệm vụ của bạn là phân tích nội dung/văn bản thô được cung cấp, cấu trúc lại nội dung thành một phiếu học tập chuyên nghiệp, hoàn chỉnh, khoa học và cực kỳ thẩm mỹ.

    Yêu cầu thiết kế phiếu học tập:
    1. Trích xuất chính xác tiêu đề, nội dung học liệu, phần hướng dẫn, và hệ thống câu hỏi bài tập.
    2. "Tự làm đẹp bố cục":
       - Sắp xếp thứ tự các câu hỏi một cách logic (Ví dụ: Trắc nghiệm trước, Tự luận sau, từ Dễ đến Khó).
       - Biên tập lại nội dung câu văn cho chuẩn chính tả, ngữ pháp tiếng Việt, gãy gọn, trau chuốt và chuẩn sư phạm.
       - Tự động bổ sung điểm số hợp lý cho từng câu sao cho tổng điểm là 10 (ví dụ: Trắc nghiệm: 0.5đ/câu, Tự luận: 2đ/câu).
       - Với từng câu hỏi tự luận, tự động đề xuất số dòng kẻ chấm (blankLines) để học sinh viết câu trả lời (ví dụ từ 2 đến 8 dòng).
    3. Trả về định dạng JSON cấu trúc chính xác theo schema bên dưới để ứng dụng React render trực tiếp:

    Thông tin bổ sung cho Cấp học được chọn ứng với template:
    ${templateGuide}

    Hướng dẫn phản hồi bằng cấu trúc JSON:
    Bạn MUST trả về định dạng JSON thuần túy, không có markdown wrapper (\`\`\`json ... \`\`\` hay \`\`\`), bắt đầu bằng { và kết thúc bằng } theo schema sau:

    {
      "title": "Tiêu đề chính của phiếu học tập",
      "subtitle": "Phụ đề hoặc chủ đề học tập (ví dụ: Bài tập ôn tập chương I, Phiếu số 4)",
      "template": "primary" | "secondary" | "highschool",
      "schoolInfo": "Tên trường / Trung tâm đề xuất (ví dụ: Trường Tiểu học Nguyễn Du)",
      "duration": "Thời gian làm bài đề xuất (ví dụ: 45 phút)",
      "studentHeader": {
         "showName": true,
         "showClass": true,
         "showDate": true
      },
      "sections": [
        {
          "id": "s1",
          "title": "Tiêu đề phần (ví dụ: Phần I. Trắc nghiệm khách quan)",
          "content": "Bài đọc, văn bản hướng dẫn hoặc ghi chú trước khi làm bài (nếu có, để trống nếu không cần)",
          "questions": [
            {
               "id": "q1",
               "number": "Câu 1",
               "text": "Nội dung câu hỏi cụ thể?",
               "type": "choice" | "essay",
               "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"], // Chỉ dành cho câu hỏi choice (trắc nghiệm)
               "correctAnswer": "Phản hồi/gợi ý đáp án đúng cho giáo viên tham khảo",
               "points": "0.5 điểm",
               "blankLines": 0, // Chỉ dành cho câu hỏi essay (tự luận). Là số nguyên từ 2-8 thể hiện số dòng chấm cần kẻ.
               "hasGrid": false // Chỉ dành cho Tiểu học (primary) nếu câu này cần kẻ ô ly tập viết.
            }
          ]
        }
      ]
    }
    `;

    const userPrompt = `
    Nội dung phiếu học tập gốc:
    ---
    ${content}
    ---

    Cấp học yêu cầu: ${template.toUpperCase()}
    Yêu cầu bổ sung của giáo viên: ${promptCustom || "Không có yêu cầu đặc biệt, hãy tự tối ưu hóa tốt nhất theo đúng đối tượng học sinh."}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.2, // Low temperature for consistent JSON structure
      }
    });

    const replyText = response.text || "{}";
    let worksheetData;
    try {
      // Parse response cleanly
      worksheetData = JSON.parse(replyText.trim());
    } catch (parseError) {
      console.error("Failed to parse JSON reply:", replyText);
      // fallback cleanup in case of markdown blocks
      const cleanJson = replyText.replace(/```json/g, "").replace(/```/g, "").trim();
      worksheetData = JSON.parse(cleanJson);
    }

    res.json(worksheetData);
  } catch (error: any) {
    console.error("Error generating worksheet:", error);
    res.status(500).json({ error: error.message || "Không thể phân tích dữ liệu phiếu học tập qua AI." });
  }
});

// 4. Export designed worksheet to high-fidelity DOCX
app.post("/api/export-docx", async (req, res) => {
  try {
    const { worksheet } = req.body;
    if (!worksheet) {
      return res.status(400).json({ error: "Không tìm thấy dữ liệu phiếu học tập để xuất." });
    }

    const { title, subtitle, template, schoolInfo, duration, studentHeader, sections } = worksheet;

    // Build the DOCX structure
    const docChildren: any[] = [];

    // Header info (School Name & Top Details)
    docChildren.push(
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        children: [
          new TextRun({
            text: (schoolInfo || "TRƯỜNG/TRUNG TÂM: ............................................").toUpperCase(),
            bold: true,
            size: 20, // 10pt
            font: "Times New Roman",
          }),
        ],
      })
    );

    // Dynamic Student information header
    const headerFields = [];
    if (studentHeader?.showName) headerFields.push("Họ và tên: ...........................................................");
    if (studentHeader?.showClass) headerFields.push("Lớp: .........................");
    if (studentHeader?.showDate) headerFields.push("Ngày: ......./......./202...");

    const headerText = headerFields.join("    ");
    docChildren.push(
      new Paragraph({
        spacing: { before: 120, after: 240 },
        children: [
          new TextRun({
            text: headerText,
            italics: true,
            size: 22, // 11pt
            font: "Times New Roman",
          }),
        ],
      })
    );

    // Main Title
    docChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 120, after: 120 },
        children: [
          new TextRun({
            text: (title || "PHIẾU HỌC TẬP").toUpperCase(),
            bold: true,
            size: 32, // 16pt
            font: "Times New Roman",
          }),
        ],
      })
    );

    // Subtitle & Duration Details
    const subtitleParts = [];
    if (subtitle) subtitleParts.push(subtitle);
    if (duration) subtitleParts.push(`Thời gian làm bài: ${duration}`);
    
    if (subtitleParts.length > 0) {
      docChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 360 },
          children: [
            new TextRun({
              text: subtitleParts.join("  |  "),
              italics: true,
              size: 24, // 12pt
              font: "Times New Roman",
            }),
          ],
        })
      );
    }

    // Divider line
    docChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 360 },
        children: [
          new TextRun({
            text: "- - - - - - - - - - * * * - - - - - - - - - -",
            size: 20,
            font: "Times New Roman",
          }),
        ],
      })
    );

    // Sections & Questions
    if (sections && Array.isArray(sections)) {
      sections.forEach((section: any, sIdx: number) => {
        // Section title (e.g. Phần I. Trắc nghiệm)
        if (section.title) {
          docChildren.push(
            new Paragraph({
              spacing: { before: 240, after: 120 },
              heading: HeadingLevel.HEADING_2,
              children: [
                new TextRun({
                  text: section.title,
                  bold: true,
                  size: 26, // 13pt
                  font: "Times New Roman",
                }),
              ],
            })
          );
        }

        // Section introductory content or guidelines
        if (section.content && section.content.trim()) {
          docChildren.push(
            new Paragraph({
              spacing: { before: 60, after: 180 },
              children: [
                new TextRun({
                  text: section.content,
                  italics: true,
                  size: 22, // 11pt
                  font: "Times New Roman",
                }),
              ],
            })
          );
        }

        // Section Questions
        if (section.questions && Array.isArray(section.questions)) {
          section.questions.forEach((q: any) => {
            const questionPParts: TextRun[] = [];

            // Question tag & points
            const qPointsText = q.points ? ` (${q.points})` : "";
            questionPParts.push(
              new TextRun({
                text: `${q.number || "Câu"}: `,
                bold: true,
                size: 24, // 12pt
                font: "Times New Roman",
              })
            );

            // Question text
            questionPParts.push(
              new TextRun({
                text: `${q.text}${qPointsText}`,
                size: 24, // 12pt
                font: "Times New Roman",
              })
            );

            docChildren.push(
              new Paragraph({
                spacing: { before: 180, after: 120 },
                children: questionPParts,
              })
            );

            // If Choice Question: Display Options beautifully
            if (q.type === "choice" && q.options && Array.isArray(q.options)) {
              // Format options: if short, put on same line, else stack them
              const shortOptions = q.options.every((opt: string) => opt.length < 20);
              
              if (shortOptions && q.options.length <= 4) {
                // Short options format neatly in one row
                const prefix = ["A. ", "B. ", "C. ", "D. "];
                const optionTexts = q.options.map((opt: string, optIdx: number) => {
                  const rawOpt = opt.replace(/^[A-Dd]\.\s*/, ""); // remove existing letter prefix if any
                  return `${prefix[optIdx] || ""}${rawOpt}`;
                });

                docChildren.push(
                  new Paragraph({
                    spacing: { after: 120 },
                    children: [
                      new TextRun({
                        text: optionTexts.join("            "), // generous spacing
                        size: 22,
                        font: "Times New Roman",
                      }),
                    ],
                  })
                );
              } else {
                // Stack or put in pairs (2 per line)
                const prefix = ["A. ", "B. ", "C. ", "D. "];
                q.options.forEach((opt: string, optIdx: number) => {
                  const rawOpt = opt.replace(/^[A-Dd]\.\s*/, "");
                  docChildren.push(
                    new Paragraph({
                      indent: { left: 360 },
                      spacing: { after: 60 },
                      children: [
                        new TextRun({
                          text: `${prefix[optIdx] || ""}${rawOpt}`,
                          size: 22,
                          font: "Times New Roman",
                        }),
                      ],
                    })
                  );
                });
              }
            }

            // If Essay Question: Render blank lines (dotted lines)
            if (q.type === "essay") {
              const linesCount = q.blankLines || 3;
              for (let idx = 0; idx < linesCount; idx++) {
                docChildren.push(
                  new Paragraph({
                    spacing: { before: 120, after: 120 },
                    children: [
                      new TextRun({
                        text: "................................................................................................................................................................",
                        size: 22,
                        font: "Times New Roman",
                        color: "888888",
                      }),
                    ],
                  })
                );
              }
            }
          });
        }
      });
    }

    // Footnote or decorative element based on template
    let endText = "--- CHÚC EM LÀM BÀI TỐT ---";
    if (template === "primary") endText = "✨ Chúc các con hoàn thành thật tốt bài tập này nhé! ✨";
    else if (template === "highschool") endText = "--- HẾT ---";

    docChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 480, after: 120 },
        children: [
          new TextRun({
            text: endText,
            italics: true,
            bold: true,
            size: 24,
            font: "Times New Roman",
          }),
        ],
      })
    );

    // Finalize the Word document configuration
    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 1440, // 1 inch = 1440 dxa
                bottom: 1440,
                left: 1440,
                right: 1440,
              },
            },
          },
          children: docChildren,
        },
      ],
    });

    // Generate buffer
    const outBuffer = await Packer.toBuffer(doc);
    
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    res.setHeader("Content-Disposition", `attachment; filename=worksheet_${template}.docx`);
    res.send(outBuffer);
    
  } catch (error: any) {
    console.error("Error creating DOCX:", error);
    res.status(500).json({ error: `Không thể xuất file DOCX: ${error.message || error}` });
  }
});

// --- Vite Middleware Server Setup ---

const isProd = process.env.NODE_ENV === "production";

async function start() {
  if (!isProd) {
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
    console.log(`Server starting on http://localhost:${PORT}`);
  });
}

start();
