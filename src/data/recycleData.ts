import { RecycleCodeItem, MaterialCategory, HistoryItem } from '../types';
import { CATEGORY_QUIZ_MAP, CATEGORY_BADGES } from './quizData';

const euPackagingCodes = {
  title: 'EUR-Lex · Quyết định 97/129/EC',
  url: 'https://eur-lex.europa.eu/eli/dec/1997/129/oj/eng'
};

const ADDITIONAL_GLASS_CODES: RecycleCodeItem[] = Array.from({ length: 7 }, (_, index) => {
  const number = String(index + 73);
  const extensions = ['jpg', 'jpg', 'png', 'webp', 'jpg', 'jpg', 'jpg'];
  return {
    id: `gl-${number}`,
    code: 'GL',
    number,
    name: `GL ${number} (Thủy tinh)`,
    fullName: `Thủy tinh - mã ${number}`,
    category: 'glass',
    categoryName: 'Thủy tinh',
    description: 'Ký hiệu thủy tinh trong thư viện ứng dụng. Hãy kiểm tra hướng dẫn phân loại tại địa phương nếu bao bì có nhiều thành phần hoặc lớp phủ.',
    recyclability: 'Tùy địa phương',
    commonItems: ['Chai và lọ thủy tinh'],
    imageUrl: `/symbols/${number}-GL.${extensions[index]}`
  };
});

export const RECYCLE_CODES: RecycleCodeItem[] = [
  {
    id: 'mobius-00',
    code: 'Möbius',
    number: '00',
    name: 'Vòng Möbius',
    fullName: 'Biểu tượng tái chế chung',
    category: 'general',
    categoryName: 'Ký hiệu chung',
    description: 'Ba mũi tên nối đuôi nhau thành tam giác. Hình có thể dùng để công bố khả năng tái chế. Biểu tượng trống không cho biết vật liệu hay tỷ lệ tái chế. 00 là tên nhãn trong app, không in trên ký hiệu. Hãy xem chỉ dẫn trên bao bì và quy định thu gom địa phương.',
    recyclability: 'Tùy địa phương',
    commonItems: ['Bao bì có hình ba mũi tên, không kèm số hoặc chữ'],
    imageUrl: '/symbols/00-mobius.jpg',
    sources: [{ title: 'Bộ Môi trường Canada · Ý nghĩa của vòng Möbius', url: 'https://www.canada.ca/en/environment-climate-change/services/canadian-environmental-protection-act-registry/consultation-rules-recycling-composting-plastics-labelling.html' }]
  },
  // 1. NHÓM NHỰA (PLASTICS)
  {
    id: 'pet-01',
    code: 'PET',
    number: '01',
    name: 'PET (Polyethylene Terephthalate)',
    fullName: 'Nhựa Polyethylene Terephthalate',
    category: 'plastic',
    categoryName: 'Nhựa',
    description: 'Loại nhựa phổ biến nhất cho chai nước giải khát, dầu ăn. An toàn cho lần dùng đầu, khả năng tái chế rất cao.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Chai nước khoáng', 'Chai nước có ga', 'Hộp đựng hoa quả'],
    imageUrl: '/symbols/01-PET.jpg'
  },
  {
    id: 'hdpe-02',
    code: 'HDPE',
    number: '02',
    name: 'HDPE / PE-HD (High-Density Polyethylene)',
    fullName: 'Nhựa mật độ cao Polyethylene',
    category: 'plastic',
    categoryName: 'Nhựa',
    description: 'Nhựa dày dặn, chống ẩm và hóa chất tốt, dùng cho bình sữa, can dầu gội, bình nước giặt gia dụng.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Bình sữa chua', 'Chai dầu gội', 'Bình nước giặt', 'Ống dẫn nước'],
    imageUrl: '/symbols/02-PEHD.jpg'
  },
  {
    id: 'pvc-03',
    code: 'PVC',
    number: '03',
    name: 'PVC (Polyvinyl Chloride)',
    fullName: 'Nhựa Polyvinyl Chloride',
    category: 'plastic',
    categoryName: 'Nhựa',
    description: 'Chứa clo, khó tái chế cơ học, thường dùng trong ống nước xây dựng, áo mưa, màng bọc dây cáp điện.',
    recyclability: 'Khó tái chế',
    commonItems: ['Ống nước nhựa', 'Rèm nhà tắm', 'Màng bọc cáp điện'],
    imageUrl: '/symbols/03-PVC.jpg'
  },
  {
    id: 'ldpe-04',
    code: 'LDPE',
    number: '04',
    name: 'LDPE / PE-LD (Low-Density Polyethylene)',
    fullName: 'Nhựa mật độ thấp Polyethylene',
    category: 'plastic',
    categoryName: 'Nhựa',
    description: 'Mềm dẻo, dai, bền bỉ, dùng phổ biến cho màng bọc bọt khí, túi siêu thị mỏng và màng bảo vệ thực phẩm.',
    recyclability: 'Tùy địa phương',
    commonItems: ['Túi nilon siêu thị', 'Màng bọc thực phẩm', 'Chai ép nước sốt'],
    imageUrl: '/symbols/04-PE-LD.jpg'
  },
  {
    id: 'pp-05',
    code: 'PP',
    number: '05',
    name: 'PP (Polypropylene)',
    fullName: 'Nhựa Polypropylene',
    category: 'plastic',
    categoryName: 'Nhựa',
    description: 'Chịu nhiệt tốt (lên đến 130°C), an toàn với thực phẩm, dùng cho hộp đựng cơm vi sóng, nắp chai nước, ly trà sữa.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Hộp thực phẩm lò vi sóng', 'Nắp chai nước', 'Ly trà sữa cứng'],
    imageUrl: '/symbols/05-PP.jpg'
  },
  {
    id: 'ps-06',
    code: 'PS',
    number: '06',
    name: 'PS (Polystyrene)',
    fullName: 'Nhựa Polystyrene',
    category: 'plastic',
    categoryName: 'Nhựa',
    description: 'Xốp giòn nhẹ, giữ nhiệt nhưng khó phân hủy và khó thu gom tái chế ở quy mô gia đình.',
    recyclability: 'Khó tái chế',
    commonItems: ['Hộp xốp đựng cơm', 'Dao muỗng dùng 1 lần', 'Hộp sữa chua giòn'],
    imageUrl: '/symbols/06-PS.jpg'
  },
  {
    id: 'other-07',
    code: 'OTHER',
    number: '07',
    name: 'OTHER / 07 O (Nhựa khác & Tổng hợp)',
    fullName: 'Nhựa tổng hợp và chất dẻo khác',
    category: 'plastic',
    categoryName: 'Nhựa',
    description: 'Bao gồm Polycarbonate (PC), Acrylic, sợi thủy tinh hoặc hỗn hợp nhiều loại nhựa khó bóc tách.',
    recyclability: 'Khó tái chế',
    commonItems: ['Bình nước thể thao PC', 'Ốp lưng điện thoại', 'Kính bảo hộ'],
  },
  {
    id: 'abs',
    code: 'ABS',
    number: 'ABS',
    name: 'ABS (Acrylonitrile Butadiene Styrene)',
    fullName: 'Nhựa nhiệt dẻo kỹ thuật ABS',
    category: 'plastic',
    categoryName: 'Nhựa',
    description: 'Nhựa kỹ thuật cứng cáp, chịu lực va đập cao và bền nhiệt, phổ biến trong đồ chơi Lego, vỏ thiết bị điện tử, mũ bảo hiểm.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Khối ghép đồ chơi Lego', 'Vỏ máy in, laptop', 'Mũ bảo hiểm', 'Linh kiện ô tô'],
    imageUrl: '/symbols/ABS.jpg'
  },
  {
    id: 'pa',
    code: 'PA',
    number: 'PA',
    name: 'PA (Polyamide / Nylon)',
    fullName: 'Nhựa Polyamide (Sợi Nylon)',
    category: 'plastic',
    categoryName: 'Nhựa',
    description: 'Chất dẻo dẻo dai, chống mài mòn và chịu ma sát vượt trội, dùng sản xuất sợi nylon, dây đai an toàn, bánh răng cơ khí.',
    recyclability: 'Tùy địa phương',
    commonItems: ['Dây cước câu cá', 'Bánh răng máy móc', 'Dây rút nhựa', 'Sợi dệt nylon'],
    imageUrl: '/symbols/PA.jpg'
  },

  // 2. NHÓM KIM LOẠI (METALS)
  {
    id: 'fe-40',
    code: 'FE',
    number: '40',
    name: 'FE (Steel / Iron)',
    fullName: 'Kim loại Sắt / Thép tráng thiếc',
    category: 'metal',
    categoryName: 'Kim loại',
    description: 'Vỏ hộp sữa đặc, đồ hộp cá thịt tráng thiếc. Có từ tính dễ tách lọc tự động bằng nam châm và tái chế 100%.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Hộp sữa đặc', 'Hộp cá ngừ hộp', 'Nắp chai bia'],
    imageUrl: '/symbols/40-FE.jpg'
  },
  {
    id: 'alu-41',
    code: 'ALU',
    number: '41',
    name: 'ALU (Aluminium)',
    fullName: 'Kim loại Nhôm',
    category: 'metal',
    categoryName: 'Kim loại',
    description: 'Kim loại có thể tái chế vô hạn lần mà không suy hao chất lượng, tiết kiệm 95% năng lượng so với sản xuất nhôm mới.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Vỏ lon nước ngọt', 'Giấy bạc nướng', 'Nắp kim loại'],
    imageUrl: '/symbols/41-ALU.jpg'
  },

  // 3. NHÓM GIẤY & CARTON (PAPER)
  {
    id: 'pap-20',
    code: 'PAP',
    number: '20',
    name: 'PAP (Corrugated Fibreboard)',
    fullName: 'Bìa carton gợn sóng',
    category: 'paper',
    categoryName: 'Giấy & Bìa',
    description: 'Bìa thùng đóng gói giao hàng trực tuyến, dễ ép kiện thu gom và tái sinh thành bột giấy chất lượng cao.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Thùng carton giao hàng', 'Hộp đựng giày', 'Bìa lót hàng'],
    imageUrl: '/symbols/20-PAP.jpg'
  },
  {
    id: 'pap-21',
    code: 'PAP',
    number: '21',
    name: 'PAP (Non-Corrugated Fibreboard)',
    fullName: 'Bìa cứng / Giấy carton phẳng',
    category: 'paper',
    categoryName: 'Giấy & Bìa',
    description: 'Bìa carton phẳng mỏng không sóng, dùng làm hộp ngũ cốc, hộp bánh kẹo, vỏ hộp mỹ phẩm, bìa hồ sơ.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Hộp bánh kẹo', 'Hộp ngũ cốc ăn sáng', 'Bìa kẹp hồ sơ', 'Hộp đựng mỹ phẩm'],
    imageUrl: '/symbols/21-PAP.jpg'
  },
  {
    id: 'pap-22',
    code: 'PAP',
    number: '22',
    name: 'PAP (Paper)',
    fullName: 'Giấy in, sách báo & tạp chí',
    category: 'paper',
    categoryName: 'Giấy & Bìa',
    description: 'Giấy văn phòng, giấy báo, tạp chí, sách vở học sinh. Thu gom khô ráo để tái sinh thành giấy in mới hoặc khăn giấy.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Báo cũ', 'Giấy in A4 văn phòng', 'Sách vở cũ', 'Tờ rơi tài liệu'],
    imageUrl: '/symbols/22-PAP.jpg'
  },
  {
    id: 'pap-23',
    code: 'PAP',
    number: '23',
    name: '23 PAP',
    fullName: 'Giấy và bìa mang ký hiệu 23 PAP',
    category: 'paper',
    categoryName: 'Giấy & Bìa',
    description: 'App xếp 23 PAP vào nhóm Giấy & Bìa dựa trên chữ PAP và nhãn của bộ dữ liệu GanNhan. Phụ lục II của Quyết định 97/129/EC để trống số 23, nên app không suy ra loại giấy cụ thể từ số này. Kiểm tra lớp phủ và hướng dẫn thu gom trên bao bì trước khi phân loại.',
    recyclability: 'Tùy địa phương',
    commonItems: ['Bao bì in ký hiệu 23 PAP'],
    imageUrl: '/symbols/23-PAP.webp',
    sources: [euPackagingCodes]
  },

  // 4. NHÓM VẢI & DỆT MAY (FABRICS)
  {
    id: 'tex-60',
    code: 'TEX',
    number: '60',
    name: 'TEX (Cotton Textiles)',
    fullName: 'Vải sợi bông tự nhiên (Cotton)',
    category: 'fabric',
    categoryName: 'Vải',
    description: 'Vải sợi bông 100% tự nhiên từ quần áo cũ, ga trải giường. Dễ phân tách tái sinh thành sợi kéo mới hoặc giẻ lau công nghiệp.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Áo thun cotton', 'Khăn mặt', 'Túi vải tote', 'Quần jeans cotton'],
    imageUrl: '/symbols/60-TEX.jpg'
  },
  {
    id: 'tex-61',
    code: 'TEX',
    number: '61',
    name: 'TEX (Jute / Flax)',
    fullName: 'Vải sợi đay & Sợi gai tự nhiên',
    category: 'fabric',
    categoryName: 'Vải',
    description: 'Sợi thực vật tự nhiên có độ bền kéo cao, dùng cho bao tải nông sản, thảm đay, dây thừng sinh học thân thiện môi trường.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Bao tải đay', 'Túi vải đay vintage', 'Thảm cói đay', 'Dây thừng gai'],
    imageUrl: '/symbols/61-TEX.jpg'
  },

  // 5. NHÓM THỦY TINH (GLASS)
  {
    id: 'gl-70',
    code: 'GL',
    number: '70',
    name: 'GL (Colorless / Mixed Glass)',
    fullName: 'Thủy tinh không màu & hỗn hợp',
    category: 'glass',
    categoryName: 'Thủy tinh',
    description: 'Chai lọ thủy tinh trong suốt đựng thực phẩm, mứt, nước ngọt, có thể tái sinh vô hạn lần mà không suy giảm phẩm chất.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Hũ thủy tinh mứt', 'Chai nước tinh khiết', 'Bình đựng sốt cà chua'],
    imageUrl: '/symbols/70-GL.jpg'
  },
  {
    id: 'gl-71',
    code: 'GL',
    number: '71',
    name: 'GL (Green Glass)',
    fullName: 'Thủy tinh màu xanh lá',
    category: 'glass',
    categoryName: 'Thủy tinh',
    description: 'Thủy tinh nhuộm màu xanh giúp ngăn tia sáng làm hỏng chất lượng đồ uống, tái chế theo luồng lò nung riêng.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Chai vang trắng', 'Chai bia xanh lá', 'Chai nước có ga xanh'],
    imageUrl: '/symbols/71-GL.jpg'
  },
  {
    id: 'gl-72',
    code: 'GL',
    number: '72',
    name: 'GL (Brown / Amber Glass)',
    fullName: 'Thủy tinh màu nâu / Hổ phách',
    category: 'glass',
    categoryName: 'Thủy tinh',
    description: 'Thủy tinh màu hổ phách/nâu có khả năng lọc tia tử ngoại (UV) tốt nhất, dùng cho chai bia, chai siro và dược phẩm.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Chai bia nâu', 'Chai siro thuốc', 'Lọ thủy tinh tinh dầu'],
    imageUrl: '/symbols/72-GL.jpg'
  },
  ...ADDITIONAL_GLASS_CODES,

  // 6. NHÓM GỖ & LÂM SẢN TỰ NHIÊN (WOOD / CORK)
  {
    id: 'for-50',
    code: 'FOR',
    number: '50',
    name: 'FOR (Wood)',
    fullName: 'Gỗ tự nhiên (Natural Wood)',
    category: 'wood',
    categoryName: 'Gỗ & Tự nhiên',
    description: 'Gỗ tự nhiên làm pallet hàng, hộp quà gỗ, thìa dĩa gỗ ăn uống. Dễ tái sử dụng đóng đồ đạc hoặc nghiền làm mùn sinh học, viên nén đốt.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Pallet gỗ kho bãi', 'Hộp rượu bằng gỗ', 'Dao muỗng thìa gỗ', 'Thùng gỗ kiện hàng'],
    imageUrl: '/symbols/50-FOR.jpg'
  },
  {
    id: 'for-51',
    code: 'FOR',
    number: '51',
    name: 'FOR (Cork)',
    fullName: 'Gỗ bần tự nhiên (Cork)',
    category: 'wood',
    categoryName: 'Gỗ & Tự nhiên',
    description: 'Vỏ bần tự nhiên đàn hồi, không thấm nước, 100% phân hủy sinh học. Dễ tái chế nghiền thành tấm lót cách âm, vật liệu sàn.',
    recyclability: 'Dễ tái chế',
    commonItems: ['Nút bần chai rượu vang', 'Tấm lót ly gỗ bần', 'Bảng ghim văn phòng', 'Đế giày bần'],
    imageUrl: '/symbols/51-FOR.jpg'
  },

  // 7. NHÓM VẬT LIỆU PHỨC HỢP / TỔNG HỢP (COMPOSITES)
  {
    id: 'comp-80',
    code: 'C/PAP',
    number: '80',
    name: '80 C/PAP (Paper & Miscellaneous Metals)',
    fullName: 'Vật liệu tổng hợp: Giấy & Kim loại',
    category: 'composite',
    categoryName: 'Vật liệu tổng hợp',
    description: 'Giấy kết hợp với các kim loại mỏng để gia cố độ bền cơ học và chống ẩm môi trường, đòi hỏi công nghệ tách lớp chuyên dụng.',
    recyclability: 'Khó tái chế',
    commonItems: ['Bao bì giấy tráng kim loại', 'Hộp thư bưu kiện chống ẩm', 'Bao bì gói bọc máy móc'],
    imageUrl: '/symbols/80.jpg'
  },
  {
    id: 'comp-81',
    code: 'C/PAP',
    number: '81',
    name: '81 PapPet / C/PAP (Paper & Plastic)',
    fullName: 'Vật liệu tổng hợp: Giấy & Nhựa (PE/PET)',
    category: 'composite',
    categoryName: 'Vật liệu tổng hợp',
    description: 'Giấy ép phủ màng nhựa chống thấm nước và dầu mỡ. Lớp nhựa bám chặt khiến giấy khó phân rã trong bể nghiền bột giấy thông thường.',
    recyclability: 'Khó tái chế',
    commonItems: ['Túi đựng thức ăn thú cưng', 'Hộp kem giấy tráng nhựa', 'Ly đĩa giấy tráng màng PE', 'Túi đựng bột chống ẩm'],
    imageUrl: '/symbols/81.jpg'
  },
  {
    id: 'comp-82',
    code: 'C/PAP',
    number: '82',
    name: '82 PapAl / C/PAP (Paper & Aluminium)',
    fullName: 'Vật liệu tổng hợp: Giấy bìa & Nhôm lá',
    category: 'composite',
    categoryName: 'Vật liệu tổng hợp',
    description: 'Bìa carton ép lá nhôm cản sáng và mùi vị. Phổ biến ở các ống snack khoai tây chiên (như Pringles), giấy bọc bơ và kẹo cao su.',
    recyclability: 'Khó tái chế',
    commonItems: ['Ống khoai tây chiên giòn', 'Giấy bạc bọc bơ thực vật', 'Vỏ bọc kẹo cao su', 'Lớp lót giấy bạc bao thuốc lá'],
    imageUrl: '/symbols/82.jpg'
  },
  {
    id: 'comp-83',
    code: 'C/PAP',
    number: '83',
    name: '83 C/PAP (Vật liệu tổng hợp)',
    fullName: 'Bao bì tổng hợp có ký hiệu C/PAP',
    category: 'composite',
    categoryName: 'Vật liệu tổng hợp',
    description: 'Ký hiệu C/PAP trong thư viện ứng dụng. Thành phần thực tế và luồng thu gom phụ thuộc cấu tạo bao bì; hãy kiểm tra hướng dẫn phân loại tại địa phương.',
    recyclability: 'Tùy địa phương',
    commonItems: ['Bao bì ghép nhiều lớp'],
    imageUrl: '/symbols/83.webp'
  },
  {
    id: 'comp-84',
    code: 'C/PAP',
    number: '84',
    name: '84 C/PAP (Cardboard / Plastic / Aluminium)',
    fullName: 'Hộp carton đa lớp (Giấy, Nhựa & Nhôm)',
    category: 'composite',
    categoryName: 'Vật liệu tổng hợp',
    description: 'Cấu trúc đa lớp tiệt trùng (75% bột giấy, 20% hạt nhựa PE, 5% nhôm siêu mỏng). Nhà máy chuyên dụng ngâm tách bột giấy làm thùng carton và ép nhôm nhựa thành tấm lợp sinh thái.',
    recyclability: 'Tùy địa phương',
    commonItems: ['Vỏ hộp sữa tươi tiệt trùng', 'Hộp nước ép hoa quả', 'Hộp sữa đậu nành Tetra Pak', 'Hộp súp tiệt trùng'],
    imageUrl: '/symbols/84-CPAP.jpg'
  },
  {
    id: 'comp-85',
    code: 'C/PAP',
    number: '85',
    name: '85 C/PAP',
    fullName: 'Giấy & bìa kết hợp nhựa, nhôm và thép mạ thiếc',
    category: 'composite',
    categoryName: 'Vật liệu tổng hợp',
    description: 'Số 85 trong Phụ lục VII của Quyết định 97/129/EC chỉ bao bì kết hợp giấy hoặc bìa với nhựa, nhôm và thép mạ thiếc. C/PAP cho biết giấy hoặc bìa là thành phần chính. Hãy kiểm tra hướng dẫn thu gom trên bao bì.',
    recyclability: 'Tùy địa phương',
    commonItems: ['Bao bì có in ký hiệu 85 C/PAP'],
    imageUrl: '/symbols/85-CPAP.jpg',
    sources: [euPackagingCodes]
  },
  {
    id: 'comp-87',
    code: 'CSL',
    number: '87',
    name: '87 CSL (Cardstock Laminate / Biodegradable)',
    fullName: 'Giấy bìa ép màng nhựa / Màng sinh học',
    category: 'composite',
    categoryName: 'Vật liệu tổng hợp',
    description: 'Giấy bìa cứng tráng phủ lớp màng nhựa bóng hoặc nhựa phân hủy sinh học để bảo vệ mực in và tăng độ bóng bẩy.',
    recyclability: 'Khó tái chế',
    commonItems: ['Thiệp chúc mừng cán màng', 'Tờ rơi quảng cáo ép màng', 'Bìa tạp chí cao cấp', 'Hộp quà mỹ phẩm cán bóng'],
    imageUrl: '/symbols/87-CSL.jpg'
  },
  {
    id: 'comp-90',
    code: 'C/LDPE',
    number: '90',
    name: '90 C/LDPE (Plastic & Aluminium)',
    fullName: 'Vật liệu tổng hợp: Nhựa LDPE & Nhôm lá',
    category: 'composite',
    categoryName: 'Vật liệu tổng hợp',
    description: 'Nhựa dẻo LDPE ép cùng lá nhôm giúp ngăn cách oxy và mùi tuyệt đối. Điển hình là tuýp kem đánh răng và túi cà phê hút chân không.',
    recyclability: 'Khó tái chế',
    commonItems: ['Tuýp kem đánh răng', 'Túi cà phê màng nhôm hút chân không', 'Túi hạt dinh dưỡng zip bạc', 'Gói sốt gia vị đa lớp'],
    imageUrl: '/symbols/90-CLDPE.jpg'
  },
  {
    id: 'comp-91',
    code: 'C/LDPE',
    number: '91',
    name: '91 C/LDPE',
    fullName: 'Nhựa LDPE kết hợp thép mạ thiếc',
    category: 'composite',
    categoryName: 'Vật liệu tổng hợp',
    description: 'Phụ lục VII của Quyết định 97/129/EC dùng số 91 cho bao bì kết hợp nhựa và thép mạ thiếc. C/LDPE cho biết LDPE là thành phần chính. Hãy kiểm tra hướng dẫn thu gom trên bao bì.',
    recyclability: 'Tùy địa phương',
    commonItems: ['Bao bì có in ký hiệu 91 C/LDPE'],
    imageUrl: '/symbols/91-CLDPE.jpg',
    sources: [euPackagingCodes]
  },
  {
    id: 'comp-92',
    code: 'C/PP',
    number: '92',
    name: '92 C/PP',
    fullName: 'Bao bì tổng hợp mang mã 92 C/PP',
    category: 'composite',
    categoryName: 'Vật liệu tổng hợp',
    description: 'Phụ lục VII của 97/129/EC dùng số 92 cho bao bì kết hợp nhựa và các kim loại khác nhau. C/PP chỉ polypropylene là thành phần chính. Hãy kiểm tra hướng dẫn thu gom bao bì nhiều lớp tại địa phương.',
    recyclability: 'Tùy địa phương',
    commonItems: ['Bao bì có in ký hiệu 92 C/PP'],
    sources: [euPackagingCodes]
  }
];

function collectionNumber(item: RecycleCodeItem) {
  if (item.id === 'pa') return 8;
  if (item.id === 'abs') return 9;
  return Number(item.number);
}

export const SORTED_RECYCLE_CODES = [...RECYCLE_CODES].sort((a, b) => collectionNumber(a) - collectionNumber(b));

export function getMaterialCodeList(materialType: RecycleCodeItem['category']): string {
  return SORTED_RECYCLE_CODES.filter((item) => item.category === materialType)
    .map((item) => {
      if (item.number === item.code) return `${String(collectionNumber(item)).padStart(2, '0')} ${item.code}`;
      return `${item.number} ${item.code}`;
    })
    .join(' · ');
}

export const MATERIAL_CATEGORIES: MaterialCategory[] = [
  {
    id: 'cat-plastic',
    title: 'Mã tái chế nhựa',
    materialType: 'plastic',
    color: '#166534',
    bgGradient: 'from-emerald-700 to-green-800',
    bannerImage: '/images/plastic.jpg',
    description: 'Nhựa là vật liệu nhân tạo cần hàng trăm năm để phân hủy. Việc phân loại chuẩn xác theo mã số từ 01 (PET) đến 07 (OTHER) cùng các dòng nhựa kỹ thuật như ABS, PA giúp bảo vệ chuỗi tái chế và giảm rác thải vi nhựa.',
    tips: 'Nên súc sạch cặn nước và dẫm bẹp chai trước khi bỏ vào thùng tái chế.',
    ecoStats: {
      energySaved: 'Tiết kiệm 66% năng lượng so với sản xuất nhựa nguyên sinh từ dầu mỏ',
      decomposeYears: '450 - 1.000 năm ngoài tự nhiên',
      co2Reduction: 'Giảm 1,5 kg CO2 cho mỗi kg hạt nhựa tái sinh thu hồi'
    },
    lifecycle: [
      { step: 1, title: 'Thu gom & Phân loại quang học', description: 'Chai nhựa được thu gom, máy quét quang học NIR tự động nhận diện mã phân loại theo từng loại polymer (PET, HDPE, PP).' },
      { step: 2, title: 'Rửa sạch & Bóc tách nhãn', description: 'Loại bỏ nắp chai, nhãn màng co bằng bồn lắng trọng lực, sau đó sấy khô và khử trùng.' },
      { step: 3, title: 'Nghiền vảy rPET & Đùn hạt', description: 'Nghiền thành mảnh vảy (flakes), nấu chảy ở 260°C và đùn thành hạt nhựa tái sinh chuẩn an toàn.' },
      { step: 4, title: 'Tạo sản phẩm vòng đời mới', description: 'Kéo sợi dệt áo khoác lông cừu (fleece), thảm nội thất ô tô hoặc thổi thành phôi chai nước mới.' }
    ],
    dos: [
      'Súc sạch cặn đồ uống, sữa hoặc hóa chất bên trong',
      'Dẫm hoặc vặn bẹp chai để tiết kiệm 70% không gian thùng chứa rác',
      'Giữ lại nắp chai nếu cùng loại nhựa hoặc tháo riêng theo quy định'
    ],
    donts: [
      'Không bỏ chai đựng thuốc trừ sâu hoặc hóa chất độc hại vào thùng tái chế thường',
      'Không để nguyên ống hút hoặc tàn thuốc bên trong chai'
    ],
    creativeUses: [
      '25 chai nhựa PET 500ml tái chế đủ dệt nên 1 chiếc áo khoác nỉ mùa đông ấm áp',
      'Nhựa HDPE tái chế được đúc thành ghế công viên bền bỉ và pallet chịu lực công nghiệp'
    ],
    quizzes: CATEGORY_QUIZ_MAP['cat-plastic'],
    badgeReward: CATEGORY_BADGES['cat-plastic'],
    quiz: {
      question: 'Loại nhựa nào phổ biến nhất dùng làm chai nước suối khoáng và có tỷ lệ tái chế cao nhất?',
      options: ['Nhựa 01 - PET', 'Nhựa 03 - PVC', 'Nhựa 06 - PS', 'Nhựa 07 - OTHER'],
      answerIndex: 0,
      explanation: 'Chính xác! PET (Polyethylene Terephthalate) mã số 01 là dòng nhựa trong suốt có thể tái sinh thành sợi may mặc và phôi chai nước mới nhiều lần.'
    }
  },
  {
    id: 'cat-metal',
    title: 'Mã tái chế kim loại',
    materialType: 'metal',
    color: '#0f766e',
    bgGradient: 'from-teal-700 to-emerald-900',
    bannerImage: '/images/metal.jpg',
    description: 'Kim loại (nhôm, thép, đồng) có tỷ lệ thu hồi và giá trị kinh tế tái sinh cao nhất. Một lon nhôm được tái chế có thể quay lại kệ hàng chỉ trong vòng 60 ngày.',
    tips: 'Ép dẹp vỏ lon để tiết kiệm không gian lưu chứa.',
    ecoStats: {
      energySaved: 'Tiết kiệm tới 95% năng lượng so với luyện nhôm từ quặng bauxite nguyên sinh',
      decomposeYears: '200 - 500 năm đối với lon nhôm',
      co2Reduction: 'Cứ 1 tấn nhôm tái chế giúp giảm tới 9 tấn khí thải nhà kính CO2'
    },
    lifecycle: [
      { step: 1, title: 'Tách từ tính & Phân luồng dòng xoáy', description: 'Nam châm điện cực mạnh hút kim loại chứa sắt (FE 40); dòng điện xoáy tách riêng lon nhôm (ALU 41).' },
      { step: 2, title: 'Băm nhỏ & Tẩy lớp sơn phủ', description: 'Lon được băm thành vụn nhỏ cỡ đồng xu và xử lý khí nóng để loại bỏ mực in sơn ngoài.' },
      { step: 3, title: 'Lò nấu chảy ở 700°C', description: 'Kim loại vụn được nung chảy trong lò phản ứng, rót vào khuôn đúc thành những thỏi nhôm nặng hàng tấn.' },
      { step: 4, title: 'Cán mỏng & Dập lon mới', description: 'Thỏi kim loại được cán nóng thành cuộn nhôm siêu mỏng, dập tạo hình thành vỏ lon mới trong vòng 60 ngày.' }
    ],
    dos: [
      'Dẫm bẹp lon nước ngọt để tối ưu diện tích lưu trữ',
      'Đổ hết chất lỏng thừa bên trong trước khi phân loại'
    ],
    donts: [
      'Không xịt thủng hoặc đập dẹp các bình xịt khí nén (aerosol) chưa xả hết ga vì có thể gây cháy nổ'
    ],
    creativeUses: [
      'Lon nhôm tái chế có thể biến thành khung xe đạp thể thao siêu nhẹ',
      'Thép từ đồ hộp tái sinh được dùng làm dầm thép xây dựng cầu đường và vỏ ô tô'
    ],
    quizzes: CATEGORY_QUIZ_MAP['cat-metal'],
    badgeReward: CATEGORY_BADGES['cat-metal'],
    quiz: {
      question: 'Vỏ lon nhôm nước ngọt sau khi tái chế mất khoảng bao lâu để quay trở lại kệ siêu thị dưới dạng lon mới?',
      options: ['Khoảng 60 ngày', 'Khoảng 6 tháng', 'Hơn 2 năm', 'Chỉ dùng làm thép xây dựng'],
      answerIndex: 0,
      explanation: 'Đúng vậy! Nhôm có chu trình tái chế khép kín thần tốc: chỉ mất khoảng 60 ngày từ khi bạn bỏ lon vào thùng tái chế tới khi lon mới chứa nước quay lại kệ hàng!'
    }
  },
  {
    id: 'cat-paper',
    title: 'Mã tái chế giấy & carton',
    materialType: 'paper',
    color: '#854d0e',
    bgGradient: 'from-amber-800 to-emerald-900',
    bannerImage: '/images/paper.jpg',
    description: 'Giấy và bao bì carton làm từ bột gỗ tự nhiên. Mỗi tấn giấy tái chế giúp cứu sống 17 cây xanh và tiết kiệm hơn 26.000 lít nước sạch.',
    tips: 'Giữ giấy khô ráo, không bị dính dầu mỡ thực phẩm trước khi tái chế.',
    ecoStats: {
      energySaved: 'Tiết kiệm 60% năng lượng và 70% lượng nước so với làm giấy từ bột gỗ mới',
      decomposeYears: '2 - 6 tháng (nếu khô ráo, không bọc màng)',
      co2Reduction: 'Cứu được 17 cây xanh trưởng thành cho mỗi tấn giấy thu hồi'
    },
    lifecycle: [
      { step: 1, title: 'Thu gom & Tháo băng dính', description: 'Gấp dẹp thùng carton, bóc bỏ băng dính nhựa và đinh bấm kim loại.' },
      { step: 2, title: 'Đánh bột trong nước nóng (Pulper)', description: 'Giấy vụn được trộn với nước ấm và khuấy đảo tạo thành huyền phù bùn bột sợi cellulose.' },
      { step: 3, title: 'Tẩy mực & Lọc tạp chất', description: 'Bong bóng khí cuốn các hạt mực in nổi lên trên màng lọc, làm sạch sợi bột giấy.' },
      { step: 4, title: 'Ép & Sấy thành cuộn giấy mới', description: 'Bột giấy được dàn mỏng qua lưới kim loại, ép trục nhiệt độ cao để tạo ra giấy bìa carton mới.' }
    ],
    dos: [
      'Gấp phẳng thùng carton giao hàng (Tiki, Shopee) để dễ buộc thành bó',
      'Tách riêng giấy vụn văn phòng trắng và carton nâu'
    ],
    donts: [
      'Không cho hộp bánh pizza bị dính đầy dầu mỡ phô mai vào thùng giấy (dầu làm hỏng cả mẻ bột giấy)',
      'Không tái chế khăn giấy ướt hoặc hóa đơn nhiệt phủ BPA'
    ],
    creativeUses: [
      'Bột giấy tái chế được ép thành khay đựng trứng và cốc bảo vệ đồ gốm sứ',
      'Giấy báo cũ tái sinh thành lõi giấy vệ sinh và bìa vở học sinh'
    ],
    quizzes: CATEGORY_QUIZ_MAP['cat-paper'],
    badgeReward: CATEGORY_BADGES['cat-paper'],
    quiz: {
      question: 'Tại sao hộp bánh pizza bị dính dầu mỡ không nên bỏ chung vào thùng tái chế giấy thông thường?',
      options: ['Dầu mỡ làm sợi giấy không thể liên kết với nước trong quá trình đánh bột', 'Vì hộp pizza làm từ kim loại', 'Vì giấy dính dầu sẽ tự bốc cháy', 'Hoàn toàn tái chế bình thường được'],
      answerIndex: 0,
      explanation: 'Chính xác! Dầu mỡ là chất kỵ nước, khi lọt vào máy đánh bột sẽ tạo màng nhờn ngăn các sợi cellulose kết dính, làm hỏng toàn bộ mẻ bột giấy tái chế!'
    }
  },
  {
    id: 'cat-fabric',
    title: 'Mã tái chế vải & dệt may',
    materialType: 'fabric',
    color: '#6b21a8',
    bgGradient: 'from-purple-800 to-emerald-950',
    bannerImage: '/images/sheet.webp',
    description: 'Ngành dệt may tạo ra lượng rác thải sợi khổng lồ. Phân loại vải sợi tự nhiên (cotton 60, sợi đay 61) giúp thu gom tái chế thành chỉ dệt mới hoặc tấm đệm cách âm.',
    tips: 'Vải tái chế cần được giặt sạch, sấy khô ráo, tháo bỏ cúc khóa kim loại nếu có.',
    ecoStats: {
      energySaved: 'Tiết kiệm 20.000 lít nước cần thiết để trồng 1 kg bông cotton mới',
      decomposeYears: 'Bông tự nhiên mất 5 - 12 tháng, sợi poly mất hàng trăm năm',
      co2Reduction: 'Giảm khí thải độc hại phát sinh từ thuốc nhuộm dệt công nghiệp'
    },
    lifecycle: [
      { step: 1, title: 'Thu gom & Phân màu', description: 'Phân loại quần áo theo thành phần sợi (100% cotton, pha len, sợi gai) và màu sắc để hạn chế nhuộm lại.' },
      { step: 2, title: 'Tháo dỡ phụ kiện', description: 'Cắt bỏ khóa kéo zipper kim loại, cúc nhựa và nhãn mác.' },
      { step: 3, title: 'Xé sợi công nghiệp (Garnetting)', description: 'Máy quay gắn răng thép xé nhỏ các tấm vải cũ thành các búi xơ tơi xốp nguyên thủy.' },
      { step: 4, title: 'Kéo sợi mới hoặc dập bông đệm', description: 'Kéo thành sợi dệt thoi mới hoặc ép nhiệt thành tấm xốp cách âm trong xe hơi và nệm lót.' }
    ],
    dos: [
      'Giặt sạch và phơi khô quần áo cũ trước khi quyên góp hoặc đưa vào thùng tái chế',
      'Tái sử dụng áo phông cũ rách làm giẻ lau lau bếp hoặc bọc đồ dễ vỡ'
    ],
    donts: [
      'Không vứt quần áo ẩm ướt vào bao kín vì sẽ sinh nấm mốc làm mục nát sợi vải'
    ],
    creativeUses: [
      'Vải cotton tái sinh được ép thành lớp cách âm trong vách xe ô tô cao cấp',
      'Vụn vải jean denim được xử lý thành bông bảo ôn chống cháy cho các tòa nhà xanh'
    ],
    quizzes: CATEGORY_QUIZ_MAP['cat-fabric'],
    badgeReward: CATEGORY_BADGES['cat-fabric'],
    quiz: {
      question: 'Mã số tái chế quốc tế của vải sợi bông tự nhiên (Cotton) là mã nào?',
      options: ['60 TEX', '01 PET', '40 FE', '84 C/PAP'],
      answerIndex: 0,
      explanation: 'Chính xác! Mã 60 TEX đại diện cho vải sợi bông tự nhiên (Cotton) trong hệ thống mã ký hiệu quốc tế.'
    }
  },
  {
    id: 'cat-glass',
    title: 'Mã tái chế thủy tinh',
    materialType: 'glass',
    color: '#1e40af',
    bgGradient: 'from-sky-800 to-emerald-950',
    bannerImage: '/images/glass.jpg',
    description: 'Thủy tinh làm từ cát thạch anh nóng chảy, có thể tái sinh vô hạn lần mà không suy hao cấu trúc. Phân loại theo màu (trong suốt 70, xanh lá 71, nâu hổ phách 72) giúp tối ưu nhiệt độ lò nấu.',
    tips: 'Tháo bỏ nắp kim loại và rửa sạch trước khi bỏ vào thùng.',
    ecoStats: {
      energySaved: 'Cứ 10% thủy tinh vụn thêm vào lò giúp giảm 3% điện năng nung chảy',
      decomposeYears: 'Lên tới hơn 1.000.000 năm (gần như không phân hủy sinh học)',
      co2Reduction: 'Tái chế 1 tấn thủy tinh giúp tránh khai thác 1,2 tấn nguyên liệu cát thạch anh'
    },
    lifecycle: [
      { step: 1, title: 'Thu gom & Tách màu sắc', description: 'Phân loại nghiêm ngặt chai thủy tinh theo 3 màu: Trắng trong suốt (70), Xanh lá (71) và Nâu hổ phách (72).' },
      { step: 2, title: 'Nghiền vụn (Cullet)', description: 'Đập vụn thành các mảnh nhỏ và rửa sạch cặn đường, men bia.' },
      { step: 3, title: 'Nung trong lò 1.500°C', description: 'Vụn thủy tinh tan chảy ở nhiệt độ thấp hơn cát thạch anh nguyên chất, tiết kiệm nhiều năng lượng.' },
      { step: 4, title: 'Thổi khuôn chai lọ mới', description: 'Dòng thủy tinh lỏng được rót vào khuôn và thổi khí nén định hình thành chai lọ tinh khiết 100%.' }
    ],
    dos: [
      'Rửa tráng sạch chai rượu vang, chai tương ớt',
      'Tháo nắp nhôm hoặc nắp bần để riêng trước khi phân loại'
    ],
    donts: [
      'Không bỏ gương soi, kính cửa sổ hoặc đĩa sứ chịu nhiệt vào thùng chai thủy tinh (vì độ nóng chảy khác nhau)'
    ],
    creativeUses: [
      'Vụn thủy tinh siêu mịn được trộn làm gạch lát vỉa hè chống trượt và vật liệu trang trí hồ bơi',
      'Thủy tinh bọt (Foam glass) siêu nhẹ dùng làm tấm cách nhiệt xây dựng'
    ],
    quizzes: CATEGORY_QUIZ_MAP['cat-glass'],
    badgeReward: CATEGORY_BADGES['cat-glass'],
    quiz: {
      question: 'Thủy tinh có thể được nung chảy và tái chế lại bao nhiêu lần?',
      options: ['Vô hạn lần mà không giảm chất lượng', 'Tối đa 5 lần', 'Chỉ 1 lần duy nhất', 'Khoảng 10 - 20 lần'],
      answerIndex: 0,
      explanation: 'Chính xác tuyệt đối! Thủy tinh là vật liệu thần kỳ có thể tái sinh vô hạn lần 100% mà không bị suy giảm độ trong suốt hay độ bền cơ học.'
    }
  },
  {
    id: 'cat-composite',
    title: 'Mã tái chế vật liệu tổng hợp (Composite)',
    materialType: 'composite',
    color: '#431407',
    bgGradient: 'from-stone-800 to-emerald-950',
    bannerImage: '/images/composite.jpg',
    description: 'Vật liệu tổng hợp kết hợp nhiều lớp (giấy, nhôm, nhựa) để tối ưu bảo quản thực phẩm (như vỏ hộp sữa tiệt trùng, tuýp kem đánh răng). Cần phân loại đúng để gửi đến các nhà máy có dây chuyền tách bóc chuyên dụng.',
    tips: 'Với vỏ hộp sữa/nước ép (84 C/PAP): Bóc 4 góc, dẫm dẹp, súc sạch bằng chút nước và để khô ráo trước khi đem đi thu gom.',
    ecoStats: {
      energySaved: 'Bảo quản vô trùng thực phẩm suốt 6 tháng mà không tốn năng lượng chạy tủ lạnh',
      decomposeYears: 'Hơn 50 năm do có nhiều lớp màng nhôm và nhựa bảo vệ',
      co2Reduction: 'Tách thu hồi được 75% bột giấy cao cấp và 25% hợp chất nhôm - nhựa (PolyAl)'
    },
    lifecycle: [
      { step: 1, title: 'Làm phẳng & Thu gom tập trung', description: 'Người tiêu dùng mở tai 4 góc, dẫm dẹp vỏ hộp sữa để giảm thể tích tối đa.' },
      { step: 2, title: 'Ngâm thủy lực tách bột giấy (Hydrapulper)', description: 'Máy khuấy thủy lực tốc độ cao hòa tan lớp giấy (75% khối lượng hộp) thành bột giấy tinh khiết.' },
      { step: 3, title: 'Tách hợp chất Nhôm - Nhựa (PolyAl)', description: 'Lớp màng nhôm và hạt nhựa chống thấm được vớt riêng ra khỏi bồn khuấy.' },
      { step: 4, title: 'Ép thành tấm lợp sinh thái', description: 'Hỗn hợp PolyAl được sấy và ép nhiệt áp suất cao thành tấm lợp nhà chống nóng hoặc làm bàn ghế học sinh.' }
    ],
    dos: [
      'Gấp bẹp vỏ hộp sữa tiệt trùng theo câu thần chú: "Bóc tai - Gập dẹp - Cắm ống hút vào trong"',
      'Tráng sơ bằng một ngụm nước để tránh thu hút kiến gián'
    ],
    donts: [
      'Không vứt vỏ hộp còn chứa sữa thừa vào thùng rác kín vì sẽ bốc mùi hôi chua lên men'
    ],
    creativeUses: [
      'Khoảng 8.000 vỏ hộp sữa giấy tái chế ép thành 1 tấm lợp sinh thái chống ồn và cách nhiệt',
      'Bột giấy thu hồi được sản xuất thành sổ tay bìa xi măng vintage và thùng carton cao cấp'
    ],
    quizzes: CATEGORY_QUIZ_MAP['cat-composite'],
    badgeReward: CATEGORY_BADGES['cat-composite'],
    quiz: {
      question: 'Cấu tạo vỏ hộp sữa tươi tiệt trùng Tetra Pak (84 C/PAP) gồm có những thành phần nào?',
      options: ['75% giấy bìa, 20% màng nhựa PE và 5% lá nhôm', '100% là nhựa nguyên khối', 'Chỉ gồm giấy bìa carton quét sáp nến', '100% kim loại nhôm'],
      answerIndex: 0,
      explanation: 'Chính xác! Vỏ hộp Tetra Pak có cấu trúc 6 lớp thông minh: 75% giấy tạo độ cứng cáp, 20% hạt nhựa polyethylene chống ẩm, và 5% lá nhôm siêu mỏng chắn ánh sáng và vi khuẩn.'
    }
  },
  {
    id: 'cat-wood',
    title: 'Mã tái chế gỗ & lâm sản tự nhiên',
    materialType: 'wood',
    color: '#78350f',
    bgGradient: 'from-amber-900 to-emerald-950',
    bannerImage: '/images/wood.webp',
    description: 'Gỗ tự nhiên và gỗ bần là tài nguyên sinh học tái tạo. Tái sử dụng pallet gỗ và nút bần giúp giảm khai thác rừng tự nhiên và tạo mùn sinh học hữu ích.',
    tips: 'Loại bỏ đinh sắt, ốc vít trước khi mang gỗ vụn đi tái chế hoặc nghiền mùn cưa.',
    ecoStats: {
      energySaved: 'Tái sinh gỗ vụn giúp lưu giữ carbon cố định trong đồ dùng gia đình nhiều thập kỷ',
      decomposeYears: '3 - 15 năm tùy độ ẩm và lớp sơn phủ bảo vệ',
      co2Reduction: 'Tránh đốt bỏ gỗ phế liệu phát sinh khói bụi mịn ô nhiễm'
    },
    lifecycle: [
      { step: 1, title: 'Thu gom pallet & Khử từ loại đinh', description: 'Thu gom các thanh pallet gỗ kho bãi, chạy qua bàn rà kim loại để nhổ sạch đinh ốc.' },
      { step: 2, title: 'Băm dăm gỗ (Wood chipping)', description: 'Máy băm quay tốc độ cao cắt gỗ thành từng mảnh dăm đồng đều kích thước.' },
      { step: 3, title: 'Trộn keo sinh học & Ép nhiệt', description: 'Trộn dăm gỗ với chất kết dính an toàn và ép tấm dưới máy thủy lực công nghiệp.' },
      { step: 4, title: 'Ván dăm MDF & Viên nén năng lượng', description: 'Sản xuất thành tấm ván ép nội thất hiện đại hoặc ép viên gỗ nén sinh học không khói.' }
    ],
    dos: [
      'Thu gom nút bần chai rượu vang để tái chế thành vật liệu lót ly hoặc đồ handmade',
      'Đóng kệ sách hoặc chậu cây ban công từ các nan pallet gỗ cũ'
    ],
    donts: [
      'Không đốt các loại gỗ đã qua xử lý hóa chất chống mối mọt công nghiệp trong lò sưởi gia đình'
    ],
    creativeUses: [
      'Nút bần chai rượu vang tái chế thành tấm thảm yoga sinh thái êm ái chống khuẩn',
      'Pallet cũ tái chế thành bàn cà phê phong cách mộc mạc và giàn treo hoa ngoài trời'
    ],
    quizzes: CATEGORY_QUIZ_MAP['cat-wood'],
    badgeReward: CATEGORY_BADGES['cat-wood'],
    quiz: {
      question: 'Vỏ cây sồi bần dùng làm nút chai rượu vang (mã 51 FOR) có điểm gì đặc biệt thân thiện môi trường?',
      options: ['Chỉ thu hoạch lớp vỏ ngoài mà không cần đốn hạ cây sồi', 'Phải chặt hạ cả cây đại thụ', 'Làm hoàn toàn từ nhựa tổng hợp', 'Không thể phân hủy sinh học'],
      answerIndex: 0,
      explanation: 'Chính xác! Người ta chỉ bóc lớp vỏ ngoài của cây sồi bần sau mỗi 9 năm. Cây vẫn tiếp tục sống khỏe mạnh tới hàng trăm năm và tiếp tục hấp thụ CO2 từ khí quyển!'
    }
  }
];

export const INITIAL_HISTORY_ITEMS: HistoryItem[] = [
  {
    id: 'hist-1',
    codeId: 'pet-01',
    title: 'Chai nước khoáng La Vie 500ml',
    code: '01 PET',
    categoryName: 'Nhựa PET',
    materialType: 'plastic',
    timestamp: 'Mẫu minh họa',
    status: 'Đạt chuẩn',
    thumbnailUrl: '/symbols/01-PET.png',
    confidence: 0.98
  },
  {
    id: 'hist-2',
    codeId: 'comp-84',
    title: 'Hộp sữa tươi tiệt trùng Vinamilk 1L',
    code: '84 C/PAP',
    categoryName: 'Hộp carton đa lớp (Tetra Pak)',
    materialType: 'composite',
    timestamp: 'Mẫu minh họa',
    status: 'Đạt chuẩn',
    thumbnailUrl: '/symbols/84-CPAP.jpg',
    confidence: 0.96
  },
  {
    id: 'hist-3',
    codeId: 'hdpe-02',
    title: 'Can dầu gội đầu Clear 450ml',
    code: '02 HDPE',
    categoryName: 'Nhựa HDPE',
    materialType: 'plastic',
    timestamp: 'Mẫu minh họa',
    status: 'Đạt chuẩn',
    thumbnailUrl: '/symbols/02-HDPE.jpg',
    confidence: 0.95
  },
  {
    id: 'hist-4',
    codeId: 'alu-41',
    title: 'Lon nước ngọt Coca-Cola 330ml',
    code: '41 ALU',
    categoryName: 'Nhôm (Aluminium)',
    materialType: 'metal',
    timestamp: 'Mẫu minh họa',
    status: 'Đạt chuẩn',
    thumbnailUrl: '/symbols/41-ALU.jpg',
    confidence: 0.99
  },
  {
    id: 'hist-5',
    codeId: 'pap-20',
    title: 'Thùng carton Tiki giao hàng',
    code: '20 PAP',
    categoryName: 'Carton sóng',
    materialType: 'paper',
    timestamp: 'Mẫu minh họa',
    status: 'Đạt chuẩn',
    thumbnailUrl: '/symbols/20-PAP.jpg',
    confidence: 0.94
  }
];
