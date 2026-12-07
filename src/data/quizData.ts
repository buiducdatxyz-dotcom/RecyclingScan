import { QuizQuestion } from '../types';

/**
 * Thuật toán Fisher-Yates xáo trộn các phần tử trong mảng ngẫu nhiên
 */
export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

/**
 * Tạo bộ câu hỏi ngẫu nhiên:
 * 1. Xáo trộn thứ tự các câu hỏi (không lặp lại thứ tự cũ)
 * 2. Xáo trộn các lựa chọn đáp án (A, B, C, D) cho từng câu hỏi (đáp án đúng không nằm cố định ở dòng đầu)
 * 3. Tự động cập nhật vị trí đáp án đúng (answerIndex) tương ứng chính xác 100%
 */
export function generateRandomizedQuiz(questions: QuizQuestion[]): QuizQuestion[] {
  if (!questions || questions.length === 0) return [];

  // 1. Xáo trộn thứ tự các câu hỏi
  const shuffledQuestions = shuffleArray(questions);

  // 2. Xáo trộn thứ tự các lựa chọn đáp án trong mỗi câu hỏi
  return shuffledQuestions.map((q) => {
    const correctOptionText = q.options[q.answerIndex];
    const shuffledOptions = shuffleArray(q.options);
    const newAnswerIndex = shuffledOptions.indexOf(correctOptionText);

    return {
      ...q,
      options: shuffledOptions,
      answerIndex: newAnswerIndex >= 0 ? newAnswerIndex : 0,
    };
  });
}

export const PLASTIC_QUIZ: QuizQuestion[] = [
  {
    id: 'pla-1',
    question: 'Loại nhựa nào phổ biến nhất dùng làm chai nước suối khoáng và có tỷ lệ tái chế cao nhất?',
    options: ['Nhựa 01 - PET', 'Nhựa 03 - PVC', 'Nhựa 06 - PS', 'Nhựa 07 - OTHER'],
    answerIndex: 0,
    explanation: 'PET (Polyethylene Terephthalate) mã 01 là dòng nhựa trong suốt có thể tái sinh thành sợi may mặc và phôi chai mới nhiều lần.'
  },
  {
    id: 'pla-2',
    question: 'Nhựa số 02 (HDPE) thường được ứng dụng để sản xuất sản phẩm nào sau đây?',
    options: ['Can nước giặt, chai dầu gội và nắp chai', 'Túi nilon siêu mỏng đựng rau', 'Hộp xốp đựng cơm nóng', 'Ống nhựa dẫn nước thải'],
    answerIndex: 0,
    explanation: 'HDPE (High-Density Polyethylene) rất bền cơ học, kháng hóa chất tốt nên được dùng cho can nước giặt, chai dầu gội, ống dẫn nước.'
  },
  {
    id: 'pla-3',
    question: 'Tại sao nhựa số 03 (PVC) được coi là một trong những loại nhựa khó tái chế và nguy hại nhất?',
    options: ['Chứa clo và phụ gia độc hại, có thể sinh khí dioxin khi xử lý nhiệt', 'Vì nó có giá quá rẻ', 'Vì nó dễ tan hoàn toàn trong nước', 'Vì màu sắc quá sặc sỡ'],
    answerIndex: 0,
    explanation: 'PVC chứa hàm lượng clo cao; khi nấu chảy hoặc thiêu đốt không đúng cách sẽ sinh ra dioxin cực độc, gây hại nặng nề cho môi trường.'
  },
  {
    id: 'pla-4',
    question: 'Hộp nhựa chịu nhiệt tốt nhất dùng an toàn trong lò vi sóng thường mang mã số nào?',
    options: ['Mã 05 - PP (Polypropylene)', 'Mã 01 - PET', 'Mã 06 - PS', 'Mã 03 - PVC'],
    answerIndex: 0,
    explanation: 'Nhựa PP (số 05) có nhiệt độ nóng chảy cao lên đến trên 130°C, là loại nhựa an toàn nhất khi dùng hâm nóng thức ăn trong lò vi sóng.'
  },
  {
    id: 'pla-5',
    question: 'Hộp xốp đựng cơm và cốc cà phê dùng một lần thường làm từ loại nhựa nào?',
    options: ['Mã 06 - PS (Polystyrene)', 'Mã 02 - HDPE', 'Mã 04 - LDPE', 'Mã 05 - PP'],
    answerIndex: 0,
    explanation: 'Nhựa PS xốp (Expanded Polystyrene) rất giòn, dễ vỡ vụn thành vi nhựa và giải phóng chất styrene độc hại khi tiếp xúc với thức ăn quá nóng hoặc nhiều dầu mỡ.'
  },
  {
    id: 'pla-6',
    question: 'Nhựa tái chế rPET (Recycled PET) sau khi xử lý thường được kéo thành sợi để làm gì?',
    options: ['Áo khoác nỉ mùa đông (Fleece), thảm xe hơi và giày thể thao', 'Bình xịt khí nén kim loại', 'Gạch men lát nền', 'Giấy in văn phòng'],
    answerIndex: 0,
    explanation: 'Khoảng 25 chai nhựa rPET có thể kéo sợi dệt nên một chiếc áo khoác nỉ ấm áp, hoặc làm thảm lót sàn xe hơi và vải giày thể thao thân thiện môi trường.'
  },
  {
    id: 'pla-7',
    question: 'Hành động nào là ĐÚNG NHẤT trước khi bỏ chai nhựa rỗng vào thùng rác tái chế?',
    options: ['Súc sạch cặn nước và dẫm bẹp chai để giảm thể tích', 'Để nguyên nắp vặn chặt và chứa đầy nước bẩn', 'Vứt tàn thuốc và giấy ăn vào trong chai', 'Đập nát chai thành mảnh vụn nhỏ'],
    answerIndex: 0,
    explanation: 'Dẫm bẹp chai giúp tiết kiệm tới 70% không gian chứa rác và súc sạch cặn giúp nguyên liệu không bị nấm mốc ôi thiu trong quá trình lưu kho.'
  },
  {
    id: 'pla-8',
    question: 'Thời gian ước tính để một chai nhựa PET ngoài môi trường tự nhiên có thể phân hủy hoàn toàn là bao lâu?',
    options: ['450 đến 1.000 năm', 'Chỉ 6 tháng', 'Khoảng 5 đến 10 năm', '20 năm'],
    answerIndex: 0,
    explanation: 'Nhựa không tự phân hủy sinh học mà chỉ vỡ vụn thành vi nhựa (microplastics) dưới tác động của nắng gió, tồn tại dai dẳng từ 450 đến 1.000 năm.'
  },
  {
    id: 'pla-9',
    question: 'Nhựa số 07 - OTHER bao gồm những nhóm nào sau đây?',
    options: ['Nhựa tổng hợp hỗn hợp, Polycarbonate (PC) và nhựa sinh học PLA', 'Chỉ gồm duy nhất nhựa PET', 'Kim loại nhôm và thép', 'Chỉ gồm giấy báo cũ'],
    answerIndex: 0,
    explanation: 'Mã số 07 dành cho tất cả các loại nhựa không thuộc từ số 01 đến 06, bao gồm nhựa PC, sợi acrylic, sợi nylon, và cả nhựa sinh học PLA.'
  },
  {
    id: 'pla-10',
    question: 'Nhựa ABS (Acrylonitrile Butadiene Styrene) thường được nhận biết nhiều nhất qua sản phẩm nào?',
    options: ['Gạch đồ chơi LEGO, vỏ mũ bảo hiểm và vỏ máy sấy tóc', 'Túi màng bọc thực phẩm', 'Chai nước khoáng', 'Thùng carton đựng hoa quả'],
    answerIndex: 0,
    explanation: 'Nhựa ABS có độ cứng, khả năng chịu va đập cực cao và bề mặt bóng đẹp, rất nổi tiếng với gạch đồ chơi LEGO và vỏ mũ bảo hiểm cao cấp.'
  }
];

export const METAL_QUIZ: QuizQuestion[] = [
  {
    id: 'met-1',
    question: 'Vỏ lon nước ngọt nhôm sau khi đưa vào nhà máy tái chế mất khoảng bao lâu để quay lại kệ hàng dưới dạng lon mới?',
    options: ['Khoảng 60 ngày', 'Khoảng 2 năm', 'Chỉ 1 tuần', 'Hơn 10 năm'],
    answerIndex: 0,
    explanation: 'Nhôm có chu trình tái chế khép kín thần tốc: từ lúc thu gom đến khi đúc lại thành lon mới chỉ mất chừng 60 ngày!'
  },
  {
    id: 'met-2',
    question: 'Tái chế nhôm (mã 41 ALU) giúp tiết kiệm bao nhiêu phần trăm năng lượng so với sản xuất từ quặng bauxite nguyên sinh?',
    options: ['Tiết kiệm tới 95% năng lượng', 'Chỉ khoảng 10%', 'Tiết kiệm 30%', 'Không tiết kiệm được năng lượng'],
    answerIndex: 0,
    explanation: 'Luyện nhôm nguyên sinh từ quặng bauxite tiêu tốn lượng điện khổng lồ. Tái chế nhôm tiết kiệm tới 95% năng lượng và giảm 95% phát thải khí nhà kính.'
  },
  {
    id: 'met-3',
    question: 'Mã số tái chế quốc tế của Sắt và Thép (Steel) là gì?',
    options: ['40 FE', '41 ALU', '20 PAP', '01 PET'],
    answerIndex: 0,
    explanation: 'Mã 40 FE (từ chữ cái Ferrum) đại diện cho sắt và thép, như hộp sữa đặc, đồ hộp cá ngừ, nắp chai bia kim loại.'
  },
  {
    id: 'met-4',
    question: 'Thiết bị nào thường được nhà máy tái chế dùng để tự động tách riêng sắt thép ra khỏi hỗn hợp phế liệu?',
    options: ['Nam châm điện công nghiệp cực mạnh', 'Lưới lọc nước', 'Quạt gió thổi nhẹ', 'Đèn chiếu tia tử ngoại UV'],
    answerIndex: 0,
    explanation: 'Sắt thép có tính nhiễm từ mạnh, nên nam châm điện dễ dàng hút tách riêng kim loại chứa sắt khỏi băng chuyền phế liệu.'
  },
  {
    id: 'met-5',
    question: 'Công nghệ nào dùng để tách lon nhôm (kim loại không nhiễm từ) khỏi dòng rác tái chế?',
    options: ['Máy phân loại dòng điện xoáy (Eddy Current Separator)', 'Dùng nam châm vĩnh cửu', 'Thả nổi trên mặt nước', 'Dùng búa đập thủ công'],
    answerIndex: 0,
    explanation: 'Máy dòng điện xoáy tạo từ trường biến thiên làm xuất hiện lực đẩy lăng lon nhôm văng xa khỏi băng chuyền phân loại.'
  },
  {
    id: 'met-6',
    question: 'Trước khi vứt bình xịt khí nén (bình xịt tóc, bình xịt côn trùng), bạn PHẢI lưu ý điều gì?',
    options: ['Xịt hết sạch ga và khí bên trong, không đập dẹp hay châm lửa', 'Đập dẹp ngay bằng búa khi bình còn căng', 'Cho vào lò lửa để đốt', 'Đổ nước sôi vào bình'],
    answerIndex: 0,
    explanation: 'Bình xịt khí nén còn ga khi bị máy ép nén có thể phát nổ dữ dội và gây hỏa hoạn nghiêm trọng tại xưởng tái chế.'
  },
  {
    id: 'met-7',
    question: 'Kim loại (nhôm, thép) có giới hạn số lần nung chảy tái chế không?',
    options: ['Tái chế vô hạn lần mà không suy giảm phẩm chất kim loại', 'Tối đa 3 lần', 'Chỉ 1 lần duy nhất', 'Sau 5 lần sẽ bị biến thành nhựa'],
    answerIndex: 0,
    explanation: 'Cấu trúc nguyên tử kim loại không bị phá hủy khi nung chảy, cho phép tái chế tuần hoàn vô hạn lần mà vẫn giữ nguyên độ bền.'
  },
  {
    id: 'met-8',
    question: 'Đồ hộp thịt cá đóng hộp (mã 40 FE) cần được làm sạch như thế nào trước khi phân loại?',
    options: ['Tráng rửa sạch dầu mỡ thừa và cặn thức ăn', 'Để nguyên thức ăn ôi thiu rồi đậy nắp', 'Ngâm thuốc tẩy nguyên chất', 'Sơn lại màu sắc khác'],
    answerIndex: 0,
    explanation: 'Rửa sạch cặn dầu mỡ giúp tránh thu hút gián chuột và ngăn chặn việc làm bẩn các nguyên liệu khô khác trong thùng tái chế.'
  },
  {
    id: 'met-9',
    question: 'Một tấn thép tái chế giúp tiết kiệm được bao nhiêu kg quặng sắt trong tự nhiên?',
    options: ['Khoảng 1.100 kg quặng sắt và 630 kg than cốc', 'Chỉ 10 kg', 'Khoảng 50 kg', 'Không tiết kiệm được tài nguyên'],
    answerIndex: 0,
    explanation: 'Mỗi tấn thép phế liệu tái chế thay thế trực tiếp hơn 1 tấn quặng sắt tự nhiên và hàng trăm kg than cốc luyện kim.'
  },
  {
    id: 'met-10',
    question: 'Hành động dẫm bẹp vỏ lon nhôm trước khi cho vào túi phế liệu đem lại lợi ích lớn nhất nào?',
    options: ['Giảm thể tích lưu trữ và tối ưu hóa chi phí vận chuyển', 'Làm lon nặng hơn', 'Làm nhôm biến chất thành vàng', 'Giúp lon không bị nước ngấm vào'],
    answerIndex: 0,
    explanation: 'Lon dẹp chiếm ít thể tích hơn tới 80%, giúp xe gom chở được nhiều phế liệu hơn và giảm lượng phát thải xăng dầu vận chuyển.'
  }
];

export const PAPER_QUIZ: QuizQuestion[] = [
  {
    id: 'pap-1',
    question: 'Mỗi tấn giấy tái chế thu gom giúp cứu sống được khoảng bao nhiêu cây xanh trưởng thành?',
    options: ['Khoảng 17 cây xanh trưởng thành', 'Chỉ 1 cây', 'Hơn 1.000 cây', 'Không liên quan đến cây xanh'],
    answerIndex: 0,
    explanation: 'Cứ 1 tấn giấy tái chế giúp giữ lại 17 cây xanh cổ thụ trong rừng tự nhiên và tiết kiệm hơn 26.000 lít nước sạch sản xuất.'
  },
  {
    id: 'pap-2',
    question: 'Mã số tái chế 20 PAP đại diện cho loại bao bì giấy nào sau đây?',
    options: ['Thùng giấy bìa carton lượn sóng (Corrugated board)', 'Giấy in báo mỏng', 'Giấy in văn phòng A4', 'Hộp kem đánh răng bóng'],
    answerIndex: 0,
    explanation: 'Mã 20 PAP là carton lượn sóng (thùng hàng đóng gói Shopee, Tiki, hàng điện tử) có cấu trúc sóng rỗng chịu va đập.'
  },
  {
    id: 'pap-3',
    question: 'Tại sao hộp bánh pizza bị dính đầy dầu mỡ phô mai KHÔNG nên cho vào thùng tái chế giấy thông thường?',
    options: ['Dầu mỡ không hòa tan trong nước, làm hỏng khả năng liên kết của bột giấy tái chế', 'Vì hộp pizza làm từ kim loại', 'Vì giấy dính mỡ sẽ tự phát nổ', 'Hoàn toàn tái chế bình thường được'],
    answerIndex: 0,
    explanation: 'Trong khâu đánh bột bằng nước ấm, dầu mỡ bám dính vào sợi cellulose khiến chúng không thể liên kết lại, làm hỏng cả mẻ giấy hàng tấn.'
  },
  {
    id: 'pap-4',
    question: 'Hóa đơn in nhiệt tại siêu thị hoặc cây ATM có tái chế chung với giấy báo được không?',
    options: ['Không nên, vì chứa hóa chất Bisphenol A (BPA) phủ nhiệt độc hại', 'Được, đây là giấy cao cấp nhất', 'Được, vì giấy rất trắng', 'Chỉ tái chế được khi ngâm nước đá'],
    answerIndex: 0,
    explanation: 'Giấy in nhiệt không dùng mực thông thường mà phủ chất nhạy nhiệt BPA/BPS, sẽ gây nhiễm độc cho các sản phẩm giấy tái sinh tiếp theo.'
  },
  {
    id: 'pap-5',
    question: 'Sợi cellulose trong giấy có thể tái chế quay vòng tối đa khoảng bao nhiêu lần trước khi bị đứt gãy quá ngắn?',
    options: ['Khoảng 5 đến 7 lần', 'Chỉ duy nhất 1 lần', 'Vô hạn lần', 'Hơn 100 lần'],
    answerIndex: 0,
    explanation: 'Mỗi lần nghiền và tái chế, sợi cellulose bị bào mòn ngắn dần. Sau khoảng 5 - 7 chu kỳ, sợi quá ngắn và chuyển sang làm khay trứng hoặc phân hủy mùn vi sinh.'
  },
  {
    id: 'pap-6',
    question: 'Khay đựng trứng màu nâu xám và lõi cuộn giấy vệ sinh thường được làm từ loại nguyên liệu nào?',
    options: ['Bột giấy tái chế nén từ giấy báo và bìa vụn cũ', 'Gỗ nguyên khối tiện tròn', 'Nhựa nung chảy ép khuôn', 'Bột đá vôi nhân tạo'],
    answerIndex: 0,
    explanation: 'Khay trứng và lõi giấy vệ sinh là điểm đến lý tưởng cho những sợi giấy tái chế cuối vòng đời nhờ khả năng định hình xốp chống va đập.'
  },
  {
    id: 'pap-7',
    question: 'Mã 21 PAP và 22 PAP lần lượt đại diện cho loại giấy nào?',
    options: ['21 PAP: Bìa cứng không sóng; 22 PAP: Giấy in báo và giấy văn phòng', '21 PAP: Vải bông; 22 PAP: Lon nhôm', '21 PAP: Nhựa chai nước; 22 PAP: Gỗ ép', '21 PAP: Thủy tinh; 22 PAP: Sắt vụn'],
    answerIndex: 0,
    explanation: '21 PAP là bìa cứng phẳng (hộp ngũ cốc, hộp bánh quy), còn 22 PAP là giấy in báo, tạp chí và giấy văn phòng thông dụng.'
  },
  {
    id: 'pap-8',
    question: 'Trước khi gửi thùng carton đi tái chế, người tiêu dùng nên làm thao tác nào để hỗ trợ xưởng tái chế?',
    options: ['Bóc gỡ băng keo nhựa dán ngoài và tháo ghim bấm kim loại', 'Đổ nước vào cho thùng ướt sũng', 'Vẽ kín mực lên bề mặt thùng', 'Đốt cháy các mép bìa'],
    answerIndex: 0,
    explanation: 'Băng dính nhựa và đinh bấm kim loại là dị vật gây tắc nghẽn máy nghiền bột giấy, việc gỡ bỏ trước giúp nâng cao chất lượng giấy thu hồi.'
  },
  {
    id: 'pap-9',
    question: 'Khăn giấy ăn đã qua sử dụng và tã lót trẻ em nên xử lý như thế nào?',
    options: ['Bỏ vào thùng rác thông thường (rác không tái chế), không bỏ vào thùng giấy', 'Gom chung vào bao giấy tái chế cao cấp', 'Rửa sạch bằng xà phòng để phơi khô', 'Đem nung trong lò vi sóng'],
    answerIndex: 0,
    explanation: 'Khăn giấy ăn bẩn và tã lót chứa nhiều chất thải hữu cơ, vi khuẩn và sợi giấy quá vụn mủn, không thể đưa vào chuỗi tái chế bột giấy.'
  },
  {
    id: 'pap-10',
    question: 'So với sản xuất giấy mới từ gỗ rừng nguyên sinh, quy trình tái chế giấy tiết kiệm bao nhiêu nước?',
    options: ['Tiết kiệm khoảng 60% - 70% lượng nước sạch', 'Chỉ tiết kiệm 5% nước', 'Tốn nước gấp 10 lần', 'Không cần dùng đến nước'],
    answerIndex: 0,
    explanation: 'Tái sinh giấy cũ không cần công đoạn nấu bột gỗ hóa chất cực kỳ tốn nước, giúp tiết kiệm tới gần 70% lượng nước sạch quý giá.'
  }
];

export const FABRIC_QUIZ: QuizQuestion[] = [
  {
    id: 'fab-1',
    question: 'Mã số tái chế quốc tế của Vải sợi bông tự nhiên (Cotton) là mã nào?',
    options: ['60 TEX', '61 TEX', '01 PET', '20 PAP'],
    answerIndex: 0,
    explanation: 'Mã 60 TEX đại diện cho sợi bông tự nhiên (Cotton), loại sợi có khả năng phân hủy sinh học và tái sinh thành sợi may mặc.'
  },
  {
    id: 'fab-2',
    question: 'Mã số 61 TEX đại diện cho loại sợi dệt tự nhiên nào sau đây?',
    options: ['Sợi đay và sợi gai dầu (Jute / Hemp)', 'Lông cừu nhân tạo', 'Tơ tằm cao cấp', 'Sợi cước câu cá'],
    answerIndex: 0,
    explanation: 'Mã 61 TEX dành cho sợi đay, sợi gai dầu (Jute) - thường dùng làm bao tải đựng cà phê, dây thừng sinh thái và vải bố thô.'
  },
  {
    id: 'fab-3',
    question: 'Quá trình xé nhỏ quần áo cũ thành các búi xơ tơ nguyên thủy trong công nghiệp gọi là gì?',
    options: ['Quy trình xé sợi cơ học (Garnetting)', 'Nung chảy hóa lỏng', 'Đốt cháy chậm', 'Đóng băng siêu lạnh'],
    answerIndex: 0,
    explanation: 'Máy xé sợi garnetting với các răng thép quay tốc độ cao xé tơi vải cũ thành các xơ bông để chuẩn bị kéo sợi hoặc dập nệm.'
  },
  {
    id: 'fab-4',
    question: 'Vải sợi bông cotton 100% khi vùi vào đất tự nhiên mất khoảng bao lâu để phân hủy sinh học?',
    options: ['Khoảng 5 đến 12 tháng', 'Hơn 500 năm', 'Chỉ sau 2 ngày', 'Không bao giờ phân hủy'],
    answerIndex: 0,
    explanation: 'Sợi bông là cellulose thực vật nguyên chất nên vi sinh vật đất có thể phân hủy hoàn toàn trong vòng từ 5 tháng đến 1 năm.'
  },
  {
    id: 'fab-5',
    question: 'Quần áo làm từ sợi tổng hợp Polyester hoặc Nylon khi giặt thường thải ra môi trường chất gì?',
    options: ['Hàng triệu sợi vi nhựa (Microfibers)', 'Bột gỗ tự nhiên', 'Kim loại nặng vàng bạc', 'Khí oxy tinh khiết'],
    answerIndex: 0,
    explanation: 'Mỗi mẻ giặt đồ poly thải ra hàng trăm nghìn sợi vi nhựa siêu nhỏ, len lỏi qua hệ thống cống thoát nước ra sông biển và vào chuỗi thức ăn.'
  },
  {
    id: 'fab-6',
    question: 'Vải quần jean denim cũ sau khi thu gom tái chế thường được ứng dụng sáng tạo làm sản phẩm gì?',
    options: ['Tấm bông sợi bảo ôn cách âm, cách nhiệt chống cháy cho các công trình xanh', 'Thìa dĩa ăn cơm dùng một lần', 'Vỏ điện thoại kim loại', 'Kính chắn gió ô tô'],
    answerIndex: 0,
    explanation: 'Sợi denim bền chắc được xử lý chống cháy và ép thành các tấm bông cách âm cao cấp trong vách nhà hát và xe hơi.'
  },
  {
    id: 'fab-7',
    question: 'Để sản xuất được 1 kg bông cotton nguyên sinh mới phục vụ may mặc, cần tiêu tốn bao nhiêu lít nước?',
    options: ['Khoảng 10.000 đến 20.000 lít nước ngọt tưới tiêu', 'Chỉ 1 lít nước', 'Khoảng 50 lít', 'Không tốn nước'],
    answerIndex: 0,
    explanation: 'Cây bông cần lượng nước tưới khổng lồ (tới 20.000L cho 1kg), do đó việc kéo dài vòng đời quần áo cũ có ý nghĩa sống còn với nguồn nước sạch.'
  },
  {
    id: 'fab-8',
    question: 'Trước khi đem quần áo cũ rách đi quyên góp hoặc tái chế, thao tác nào sau đây là văn minh nhất?',
    options: ['Giặt sạch sẽ, phơi khô ráo và gấp gọn gàng', 'Để nguyên đồ ẩm ướt mốc meo bỏ vào túi kín', 'Cắt nát vụn quần áo ra từng mảnh', 'Đổ nước tẩy màu lên vải'],
    answerIndex: 0,
    explanation: 'Quần áo ẩm ướt khi cho vào bao tải sẽ sinh nấm mốc cực nhanh làm hỏng mục toàn bộ số vải quyên góp còn lại.'
  },
  {
    id: 'fab-9',
    question: 'Thuật ngữ "Fast Fashion" (Thời trang nhanh) gây ra tác động tiêu cực lớn nhất nào cho hành tinh?',
    options: ['Tạo ra hàng núi rác thải dệt may tồn đọng và ô nhiễm nguồn nước do thuốc nhuộm độc hại', 'Làm quần áo trở nên quá đắt đỏ', 'Làm cạn kiệt nguồn kim loại', 'Tăng diện tích rừng tự nhiên'],
    answerIndex: 0,
    explanation: 'Thời trang nhanh khuyến khích mua sắm rồi vứt bỏ chỉ sau vài lần mặc, biến dệt may thành ngành công nghiệp gây ô nhiễm hàng đầu thế giới.'
  },
  {
    id: 'fab-10',
    question: 'Khi quần áo cũ bị rách thủng không còn mặc được nữa, cách tận dụng tại gia đình nào là thân thiện nhất?',
    options: ['Tận dụng làm giẻ lau sàn, bọc lót đồ sứ dễ vỡ hoặc may túi đựng đồ mini', 'Vứt bừa bãi ra cống rãnh thoát nước', 'Đốt ngoài trời tạo khói đen', 'Chôn sâu xuống gốc cây cảnh'],
    answerIndex: 0,
    explanation: 'Tái sử dụng (Upcycle) đồ may mặc cũ làm giẻ lau nhà hoặc túi vải tái chế giúp kéo dài vòng đời vật dụng thêm nhiều tháng năm.'
  }
];

export const GLASS_QUIZ: QuizQuestion[] = [
  {
    id: 'gla-1',
    question: 'Thủy tinh có thể được nấu chảy và tái chế lại bao nhiêu lần trong vòng đời của nó?',
    options: ['Vô hạn lần mà không hề suy giảm chất lượng hay độ trong suốt', 'Tối đa 5 lần', 'Chỉ đúng 1 lần', 'Khoảng 10 lần'],
    answerIndex: 0,
    explanation: 'Thủy tinh là vật liệu thần kỳ có cấu trúc tinh khiết, nung chảy tái sinh 100% vô hạn lần mà không bao giờ mất đi cơ tính hay độ trong.'
  },
  {
    id: 'gla-2',
    question: 'Mã số tái chế 70 GL đại diện cho loại thủy tinh màu nào?',
    options: ['Thủy tinh không màu (Trong suốt / Clear glass)', 'Thủy tinh màu xanh lá cây', 'Thủy tinh màu nâu hổ phách', 'Gương tráng bạc'],
    answerIndex: 0,
    explanation: 'Mã 70 GL dành cho chai lọ thủy tinh trong suốt không màu (như chai nước ngọt, lọ mứt, hũ yến sào).'
  },
  {
    id: 'gla-3',
    question: 'Chai bia màu nâu hổ phách thường mang mã số tái chế quốc tế nào?',
    options: ['72 GL (Nâu / Hổ phách)', '70 GL', '71 GL', '40 FE'],
    answerIndex: 0,
    explanation: 'Mã 72 GL là thủy tinh màu nâu sẫm, giúp cản tia cực tím UV để bảo quản men bia và dược phẩm không bị biến chất.'
  },
  {
    id: 'gla-4',
    question: 'Mã số tái chế 71 GL dùng cho chai thủy tinh màu gì?',
    options: ['Thủy tinh màu xanh lá cây (Green glass)', 'Thủy tinh màu đỏ ruby', 'Thủy tinh màu trắng sữa', 'Thủy tinh màu tím'],
    answerIndex: 0,
    explanation: 'Mã 71 GL đại diện cho thủy tinh màu xanh lục (thường thấy ở chai rượu vang, chai nước khoáng có ga Perrier).'
  },
  {
    id: 'gla-5',
    question: 'Vụn thủy tinh đã được đập nhỏ và làm sạch để đưa vào lò nấu tái chế được gọi là gì trong thuật ngữ ngành?',
    options: ['Cullet (Mảnh thủy tinh vụn chuẩn)', 'Flakes', 'Pellets', 'Cellulose'],
    answerIndex: 0,
    explanation: 'Cullet là tên gọi chuyên môn của mảnh thủy tinh vụn. Cứ tăng thêm 10% lượng cullet trong mẻ nấu giúp tiết kiệm được 3% năng lượng lò nung.'
  },
  {
    id: 'gla-6',
    question: 'Tại sao gương soi, kính cửa sổ vỡ hoặc bát đĩa sứ chịu nhiệt KHÔNG ĐƯỢC bỏ chung với chai lọ thủy tinh 70 GL?',
    options: ['Vì có nhiệt độ nóng chảy khác biệt và chứa lớp tráng phủ kim loại làm nổ lò nung', 'Vì màu sắc quá đẹp', 'Vì gương rẻ tiền hơn', 'Vì chai lọ sợ bị vỡ'],
    answerIndex: 0,
    explanation: 'Kính cửa sổ, kính ô tô và đồ gốm sứ Pyrex có nhiệt độ nóng chảy cao hơn chai lọ thông thường, khi lẫn vào sẽ tạo sạn bọt khí làm nứt vỡ chai mới.'
  },
  {
    id: 'gla-7',
    question: 'Thời gian ước tính để một chai thủy tinh vứt ngoài biển tự nhiên có thể phân hủy sinh học hoàn toàn là bao lâu?',
    options: ['Hơn 1.000.000 năm (gần như không phân hủy sinh học)', 'Khoảng 5 năm', 'Sau 50 ngày', 'Chỉ 1 năm'],
    answerIndex: 0,
    explanation: 'Thủy tinh làm từ silicat cát thạch anh trơ với axit và vi sinh vật, có thể tồn tại nguyên vẹn hàng triệu năm trong lòng đất hoặc đáy đại dương.'
  },
  {
    id: 'gla-8',
    question: 'Mỗi tấn thủy tinh tái chế giúp nhân loại tránh phải khai thác bao nhiêu tài nguyên tự nhiên?',
    options: ['Khoảng 1,2 tấn nguyên liệu gồm cát thạch anh, đá vôi và tro soda', 'Chỉ 10 kg cát', 'Khoảng 100 kg', 'Không tiết kiệm được gì'],
    answerIndex: 0,
    explanation: 'Tái chế thủy tinh bảo vệ tài nguyên bờ biển và lòng sông trước nạn khai thác cát thạch anh ồ ạt gây sạt lở.'
  },
  {
    id: 'gla-9',
    question: 'Trước khi bỏ chai lọ thủy tinh vào thùng tái chế, điều nào sau đây là CẦN THIẾT?',
    options: ['Trút hết chất lỏng thừa, tháo nắp kim loại/nút bần và súc qua nước', 'Đập nát vụn chai thành mảnh sắc nhọn nguy hiểm', 'Quét sơn đen lên chai', 'Bịt chặt kín nắp và để thức ăn thừa bên trong'],
    answerIndex: 0,
    explanation: 'Tháo nắp nhôm/nắp nhựa để tái chế đúng luồng riêng và giữ nguyên vẹn vỏ chai giúp công nhân thu gom không bị đứt tay chấn thương.'
  },
  {
    id: 'gla-10',
    question: 'Thủy tinh bọt (Foam glass) sản xuất từ thủy tinh tái chế có ứng dụng gì nổi bật trong ngành xây dựng hiện đại?',
    options: ['Làm vật liệu cách âm, cách nhiệt siêu nhẹ và chống cháy cho các tòa nhà', 'Làm kính áp tròng cận thị', 'Làm vải may quần áo mùa hè', 'Làm chất đốt lò sưởi'],
    answerIndex: 0,
    explanation: 'Bột thủy tinh nung phồng tạo thành các bóng khí khép kín, tạo ra khối đá bọt siêu nhẹ chống thấm nước, cách nhiệt hoàn hảo cho các công trình cao tầng.'
  }
];

export const COMPOSITE_QUIZ: QuizQuestion[] = [
  {
    id: 'com-1',
    question: 'Vỏ hộp sữa tươi tiệt trùng Tetra Pak (mã 84 C/PAP) có cấu tạo bao nhiêu lớp vật liệu?',
    options: ['6 lớp vật liệu siêu mỏng kết hợp (Giấy, Nhựa PE và Lá nhôm)', 'Chỉ 1 lớp nhựa duy nhất', '2 lớp gồm giấy và nến sáp', 'Hoàn toàn bằng kim loại đúc'],
    answerIndex: 0,
    explanation: 'Vỏ hộp Tetra Pak có cấu trúc 6 lớp: khoảng 75% giấy cứng, 20% nhựa màng PE chống thấm và 5% lá nhôm ngăn ánh sáng và vi khuẩn.'
  },
  {
    id: 'com-2',
    question: 'Ký hiệu "C/" ở đầu các mã tái chế (như C/PAP, C/LDPE) mang ý nghĩa gì?',
    options: ['Composite (Vật liệu hỗn hợp / Đa lớp ghép nhiều thành phần)', 'Carbon', 'Clean (Sạch sẽ)', 'Cold (Lạnh)'],
    answerIndex: 0,
    explanation: 'Chữ C viết tắt của Composite, chỉ các loại bao bì kết hợp từ 2 loại chất liệu trở lên không thể bóc tách thủ công dễ dàng.'
  },
  {
    id: 'com-3',
    question: 'Hợp chất còn lại sau khi nhà máy ngâm nước bóc tách lớp bột giấy khỏi vỏ hộp sữa được gọi là gì?',
    options: ['Hợp chất Nhôm - Nhựa (PolyAl)', 'Bột đá vôi', 'Thạch cao', 'Sợi bông thủy tinh'],
    answerIndex: 0,
    explanation: 'PolyAl (Polyethylene và Aluminium) là hỗn hợp nhôm nhựa chống thấm, được sấy khô để ép nhiệt thành tấm lợp nhà sinh thái.'
  },
  {
    id: 'com-4',
    question: 'Khoảng bao nhiêu vỏ hộp sữa giấy 84 C/PAP tái chế đủ ép thành một tấm lợp sinh thái lợp mái nhà dân?',
    options: ['Khoảng 8.000 vỏ hộp sữa', 'Chỉ 5 vỏ hộp', 'Hơn 10 triệu vỏ hộp', 'Không thể làm tấm lợp'],
    answerIndex: 0,
    explanation: 'Với khoảng 8.000 hộp sữa ép nhiệt công nghiệp, ta có 1 tấm lợp cách âm cách nhiệt chống rỉ sét bền bỉ hơn 20 năm.'
  },
  {
    id: 'com-5',
    question: 'Câu khẩu hiệu "thần chú" 3 bước xử lý vỏ hộp sữa sau khi uống xong được các tổ chức môi trường khuyến khích là gì?',
    options: ['Bóc tai - Gập dẹp - Cắm ống hút vào trong (để khô ráo)', 'Vứt ngay vào cống rãnh', 'Đổ thêm nước ngọt vào bên trong', 'Cắt nát vụn thành dải mỏng'],
    answerIndex: 0,
    explanation: 'Bóc 4 góc tai, dẫm dẹp giảm 85% diện tích thùng chứa và cắm ống hút vào trong giúp ống hút nhựa nhỏ không bị rơi vãi thành rác đại dương.'
  },
  {
    id: 'com-6',
    question: 'Mã số 90 C/LDPE thường xuất hiện trên bao bì của sản phẩm tiêu dùng nào?',
    options: ['Tuýp kem đánh răng và túi đựng cà phê tráng nhôm', 'Chai nước khoáng tinh khiết', 'Báo giấy in tin tức', 'Khăn mặt bông'],
    answerIndex: 0,
    explanation: 'Mã 90 C/LDPE là sự kết hợp giữa màng nhựa LDPE dẻo và lớp màng nhôm bảo quản, rất phổ biến ở tuýp kem đánh răng và gói cà phê hòa tan.'
  },
  {
    id: 'com-7',
    question: 'Thiết bị nào trong nhà máy tái chế dùng áp lực dòng nước xoáy để tách rời bột giấy khỏi màng nhôm vỏ hộp?',
    options: ['Máy đánh bột thủy lực (Hydrapulper)', 'Lò nướng nhiệt độ cao', 'Máy cưa đĩa kim cương', 'Máy lọc từ tính'],
    answerIndex: 0,
    explanation: 'Hydrapulper hoạt động như một chiếc máy xay sinh tố khổng lồ, dùng lực xoáy nước tách 100% sợi giấy ra khỏi màng nhôm nhựa trong 15 phút.'
  },
  {
    id: 'com-8',
    question: 'Mã 81 C/PAP đại diện cho vật liệu kết hợp giữa những thành phần nào?',
    options: ['Giấy kết hợp với chất dẻo Nhựa (Paper and Plastic)', 'Kim loại nhôm và thép', 'Thủy tinh và sợi bông', 'Gỗ và cao su'],
    answerIndex: 0,
    explanation: 'Mã 81 C/PAP là giấy phủ màng nhựa (như cốc giấy dùng một lần đựng trà sữa, có tráng lớp màng PE mỏng chống thấm nước).'
  },
  {
    id: 'com-9',
    question: 'Tại sao ly giấy uống trà sữa/cà phê mang đi (take-away) KHÔNG NÊN vứt chung vào thùng giấy báo thông thường?',
    options: ['Bên trong lòng ly có tráng lớp màng nhựa PE mỏng chống tràn nước, cần quy trình tách bóc chuyên dụng', 'Vì ly làm bằng kim loại sắt', 'Vì ly giấy không thể bị phân hủy', 'Vì ly đựng được nước nóng'],
    answerIndex: 0,
    explanation: 'Lớp màng PE tráng trong cốc giấy ngăn nước ngấm vào giấy, khiến cốc không thể phân rã trong các bể đánh bột giấy báo thông thường.'
  },
  {
    id: 'com-10',
    question: 'Nhờ có lớp lá nhôm 5% trong vỏ hộp composite tiệt trùng, thực phẩm (sữa, nước ép) có thể bảo quản ra sao?',
    options: ['Giữ vô trùng ở nhiệt độ phòng tới 6 tháng mà không cần chất bảo quản hay tủ lạnh', 'Chỉ bảo quản được trong 2 tiếng', 'Bắt buộc phải ướp đá liên tục', 'Không có tác dụng bảo quản'],
    answerIndex: 0,
    explanation: 'Lớp lá nhôm mỏng hơn sợi tóc tạo rào cản tuyệt đối chống oxy hóa và ánh nắng, giúp sữa tươi nguyên chất giữ trọn dinh dưỡng suốt nửa năm mà không cần tủ lạnh.'
  }
];

export const WOOD_QUIZ: QuizQuestion[] = [
  {
    id: 'woo-1',
    question: 'Mã số tái chế quốc tế 50 FOR đại diện cho nhóm vật liệu nào sau đây?',
    options: ['Gỗ tự nhiên (Natural Wood)', 'Thép xây dựng', 'Vải len cừu', 'Nhựa đường'],
    answerIndex: 0,
    explanation: 'Mã 50 FOR (từ Forest) đại diện cho gỗ tự nhiên, như pallet gỗ kho bãi, thùng kiện hàng bằng gỗ thông, bàn ghế gỗ cũ.'
  },
  {
    id: 'woo-2',
    question: 'Mã số tái chế 51 FOR đại diện cho loại nguyên liệu lâm sản sinh học độc đáo nào?',
    options: ['Gỗ sồi bần (Cork - Nút chai rượu vang)', 'Giấy in văn phòng', 'Dầu thực vật', 'Than đá'],
    answerIndex: 0,
    explanation: 'Mã 51 FOR dành cho nút bần (Cork), sản xuất từ lớp vỏ ngoài của cây sồi bần quý giá vùng Địa Trung Hải.'
  },
  {
    id: 'woo-3',
    question: 'Điều kỳ diệu và thân thiện nhất với môi trường khi thu hoạch vỏ sồi bần (Cork mã 51) là gì?',
    options: ['Người ta chỉ bóc tách lớp vỏ ngoài mà không cần đốn hạ cây sồi, cây vẫn sống và tái sinh vỏ mới', 'Phải đốn hạ toàn bộ khu rừng', 'Phải đốt sạch cành lá', 'Làm từ dầu mỏ hóa thạch'],
    answerIndex: 0,
    explanation: 'Cây sồi bần có thể sống hơn 200 năm. Cứ sau 9 năm, người ta bóc lớp vỏ một lần và cây tiếp tục quang hợp hấp thụ CO2 từ bầu khí quyển.'
  },
  {
    id: 'woo-4',
    question: 'Gỗ phế liệu và dăm gỗ vụn từ xưởng mộc thường được ép lại thành sản phẩm ván công nghiệp nào?',
    options: ['Ván dăm ép MDF, HDF và ván Okal đóng bàn ghế nội thất', 'Chai đựng nước ngọt', 'Khung kính cửa sổ nhôm', 'Bao bì ni lông'],
    answerIndex: 0,
    explanation: 'Mùn cưa và dăm gỗ vụn được sấy khô, trộn keo sinh học rồi ép nhiệt thành các tấm ván MDF đóng đồ nội thất trang nhã.'
  },
  {
    id: 'woo-5',
    question: 'Viên nén mùn cưa sinh học (Wood Pellets) sản xuất từ gỗ vụn tái chế được dùng để làm gì?',
    options: ['Nhiên liệu sinh khối xanh thay thế than đá trong lò hơi và sưởi ấm gia đình', 'Làm đồ chơi xếp hình', 'Làm thức ăn chăn nuôi', 'Làm gạch lát vỉa hè'],
    answerIndex: 0,
    explanation: 'Viên gỗ nén là nhiên liệu sinh khối tái tạo (Biomass) có nhiệt trị cao, cháy kiệt và phát thải ít khí sulfur hơn than đá rất nhiều.'
  },
  {
    id: 'woo-6',
    question: 'Hành động nào là NGUY HIỂM CẤN TRÁNH TUYỆT ĐỐI khi xử lý gỗ phế liệu đã qua xử lý hóa chất công nghiệp?',
    options: ['Đốt gỗ đã ngâm hóa chất chống mối mọt trong lò sưởi gia đình hoặc nướng thức ăn', 'Đem nghiền mùn ủ gốc cây', 'Lau sạch bụi gỗ', 'Đóng kệ hoa'],
    answerIndex: 0,
    explanation: 'Gỗ công nghiệp ngâm tẩm hóa chất bảo quản (như asen, crom) khi đốt sẽ giải phóng khí cực độc vào không khí, gây nguy cơ ngộ độc cấp tính.'
  },
  {
    id: 'woo-7',
    question: 'Tại sao việc tái sử dụng pallet gỗ cũ đóng kệ sách, bàn cà phê (Upcycling) lại giúp giảm biến đổi khí hậu?',
    options: ['Giúp lưu giữ lượng carbon cố định trong thớ gỗ thêm nhiều năm, tránh phân rã sinh CO2', 'Vì pallet gỗ có thể biến thành quặng vàng', 'Vì pallet gỗ làm nước bớt mặn', 'Không có tác dụng bảo vệ môi trường'],
    answerIndex: 0,
    explanation: 'Cây cối hấp thụ khí CO2 và lưu giữ trong thớ gỗ. Kéo dài tuổi thọ của đồ gỗ giúp khóa chặt lượng carbon này, ngăn chúng thải ngược vào khí quyển.'
  },
  {
    id: 'woo-8',
    question: 'Nút bần chai rượu vang (51 FOR) sau khi dùng xong có thể tái chế làm đồ thủ công nào?',
    options: ['Miếng lót cốc ly chống trơn, bảng ghim ghi chú và thảm yoga sinh thái', 'Chai đựng bia chịu áp', 'Gương soi mặt', 'Dây điện thoại'],
    answerIndex: 0,
    explanation: 'Nút bần mềm mại, kháng khuẩn, cách nhiệt tuyệt vời nên được tái chế thành bảng ghim giấy note và các tấm lót cốc handmade phong cách mộc mạc.'
  },
  {
    id: 'woo-9',
    question: 'Trước khi cho các thanh pallet gỗ cũ vào máy băm dăm gỗ tái sinh, khâu xử lý kỹ thuật nào là bắt buộc?',
    options: ['Dùng máy dò và nhổ sạch đinh sắt, ốc vít kim loại găm trong gỗ', 'Ngâm gỗ trong nước biển 1 tuần', 'Sơn lại màu xanh lá cây', 'Phơi dưới trời mưa'],
    answerIndex: 0,
    explanation: 'Đinh sắt găm trong gỗ sẽ làm gãy mẻ lưỡi dao máy băm công nghiệp và gây cháy nổ do tia lửa điện bắn ra.'
  },
  {
    id: 'woo-10',
    question: 'Gỗ tự nhiên không qua xử lý hóa chất khi chôn xuống đất ẩm sẽ phân hủy thành chất gì có ích cho thiên nhiên?',
    options: ['Mùn hữu cơ phì nhiêu (Humus) cải tạo độ màu mỡ cho đất trồng cây', 'Kim loại nặng thủy ngân', 'Chất dẻo nhân tạo', 'Đá vôi cứng'],
    answerIndex: 0,
    explanation: 'Nấm và vi sinh vật đất biến cellulose gỗ thành lớp mùn giàu dinh dưỡng, giữ ẩm cho đất và cung cấp khoáng chất nuôi dưỡng thảm thực vật mới.'
  }
];

export const CATEGORY_QUIZ_MAP: Record<string, QuizQuestion[]> = {
  'cat-plastic': PLASTIC_QUIZ,
  'cat-metal': METAL_QUIZ,
  'cat-paper': PAPER_QUIZ,
  'cat-fabric': FABRIC_QUIZ,
  'cat-glass': GLASS_QUIZ,
  'cat-composite': COMPOSITE_QUIZ,
  'cat-wood': WOOD_QUIZ
};

export const CATEGORY_BADGES: Record<string, { id: string; title: string; icon: string; description: string }> = {
  'cat-plastic': {
    id: 'badge-plastic-master',
    title: 'Chuyên gia Tuần hoàn Nhựa',
    icon: '🏆',
    description: 'Xuất sắc chinh phục 10/10 câu hỏi chuyên sâu về hệ thống mã tái chế hạt nhựa và công nghệ rPET!'
  },
  'cat-metal': {
    id: 'badge-metal-master',
    title: 'Huy hiệu Luyện kim Xanh',
    icon: '🥇',
    description: 'Am tường tuyệt đối về chu trình tái chế lon nhôm 60 ngày và công nghệ tách dòng xoáy kim loại!'
  },
  'cat-paper': {
    id: 'badge-paper-master',
    title: 'Đại sứ Rừng Xanh & Giấy',
    icon: '🌲',
    description: 'Nắm vững bí quyết phân loại carton sóng, tẩy mực và bảo vệ 17 cây xanh trên mỗi tấn giấy!'
  },
  'cat-fabric': {
    id: 'badge-fabric-master',
    title: 'Bậc thầy Thời trang Bền vững',
    icon: '🧵',
    description: 'Chuyên gia phân loại sợi dệt may tự nhiên và ngăn chặn vi nhựa đại dương từ giặt giũ!'
  },
  'cat-glass': {
    id: 'badge-glass-master',
    title: 'Huy hiệu Thủy tinh Vĩnh cửu',
    icon: '💎',
    description: 'Thấu hiểu quy trình nung chảy vô hạn lần và phân màu quang học chai lọ thủy tinh quốc tế!'
  },
  'cat-composite': {
    id: 'badge-composite-master',
    title: 'Kỹ sư Tuần hoàn Composite',
    icon: '📦',
    description: 'Làm chủ công nghệ thủy lực bóc tách 6 lớp Tetra Pak và ứng dụng tấm lợp sinh thái PolyAl!'
  },
  'cat-wood': {
    id: 'badge-wood-master',
    title: 'Hiệp sĩ Sinh học & Lâm sản',
    icon: '🪵',
    description: 'Nắm rõ nghệ thuật thu hoạch sồi bần không đốn cây và chuyển hóa sinh khối năng lượng xanh!'
  }
};
