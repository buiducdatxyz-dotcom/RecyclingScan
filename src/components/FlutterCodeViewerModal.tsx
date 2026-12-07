import { useState } from 'react';
import { X, Copy, Check, Code2, Download, FileCode, Layers } from 'lucide-react';

interface FlutterCodeViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FLUTTER_FILES: Record<string, { title: string; filename: string; code: string }> = {
  main: {
    title: 'main.dart & Scaffold',
    filename: 'lib/main.dart',
    code: `import 'package:flutter/material.dart';
import 'screens/home_screen.dart';
import 'screens/explore_screen.dart';
import 'screens/history_screen.dart';
import 'screens/settings_screen.dart';
import 'screens/camera_screen.dart';
import 'widgets/custom_bottom_nav_bar.dart';

void main() {
  runApp(const RecycleScanApp());
}

class RecycleScanApp extends StatelessWidget {
  const RecycleScanApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'RecycleScan',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        scaffoldBackgroundColor: const Color(0xFFE8F5E9), // Nền xanh lá cây nhạt (light pastel green)
        primaryColor: const Color(0xFF1B5E20), // Xanh lá cây đậm
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF1B5E20),
          primary: const Color(0xFF1B5E20),
          secondary: const Color(0xFF2E7D32),
          surface: Colors.white,
        ),
        cardTheme: const CardTheme(
          color: Colors.white,
          elevation: 2,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.all(Radius.circular(16)),
          ),
        ),
        useMaterial3: true,
      ),
      home: const MainScaffold(),
    );
  }
}

class MainScaffold extends StatefulWidget {
  const MainScaffold({super.key});

  @override
  State<MainScaffold> createState() => _MainScaffoldState();
}

class _MainScaffoldState extends State<MainScaffold> {
  int _currentIndex = 0;

  final List<Widget> _screens = const [
    HomeScreen(),
    ExploreScreen(),
    HistoryScreen(),
    SettingsScreen(),
  ];

  void _onTabSelected(int index) {
    setState(() {
      _currentIndex = index;
    });
  }

  void _openCameraScreen() {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (context) => const CameraScreen(),
        fullscreenDialog: true,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: _screens,
      ),
      // Custom Bottom Navigation Bar với FAB ở giữa
      bottomNavigationBar: CustomBottomNavBar(
        currentIndex: _currentIndex,
        onTabSelected: _onTabSelected,
        onScanPressed: _openCameraScreen,
      ),
    );
  }
}`
  },

  navBar: {
    title: 'Custom Bottom Bar & FAB',
    filename: 'lib/widgets/custom_bottom_nav_bar.dart',
    code: `import 'package:flutter/material.dart';

class CustomBottomNavBar extends StatelessWidget {
  final int currentIndex;
  final ValueChanged<int> onTabSelected;
  final VoidCallback onScanPressed;

  const CustomBottomNavBar({
    super.key,
    required this.currentIndex,
    required this.onTabSelected,
    required this.onScanPressed,
  });

  @override
  Widget build(BuildContext context) {
    const activeColor = Color(0xFF1B5E20); // Xanh lá cây đậm
    final inactiveColor = const Color(0xFF1B5E20).withOpacity(0.5);

    return Stack(
      alignment: Alignment.topCenter,
      clipBehavior: Clip.none,
      children: [
        // Thanh điều hướng trắng phía dưới
        Container(
          height: 68,
          decoration: BoxDecoration(
            color: Colors.white,
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.06),
                blurRadius: 16,
                offset: const Offset(0, -4),
              ),
            ],
            border: Border(
              top: BorderSide(color: Colors.green.shade100, width: 1),
            ),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              // Nút 1: Nhà
              _buildNavItem(
                index: 0,
                icon: Icons.home_rounded,
                label: 'Nhà',
                activeColor: activeColor,
                inactiveColor: inactiveColor,
              ),
              // Nút 2: Khám phá
              _buildNavItem(
                index: 1,
                icon: Icons.explore_rounded,
                label: 'Khám phá',
                activeColor: activeColor,
                inactiveColor: inactiveColor,
              ),

              // Khoảng trống ở giữa dành cho nút FAB Quét mã
              const SizedBox(width: 56),

              // Nút 3: Lịch sử
              _buildNavItem(
                index: 2,
                icon: Icons.history_rounded,
                label: 'Lịch sử',
                activeColor: activeColor,
                inactiveColor: inactiveColor,
              ),
              // Nút 4: Cài đặt
              _buildNavItem(
                index: 3,
                icon: Icons.settings_rounded,
                label: 'Cài đặt',
                activeColor: activeColor,
                inactiveColor: inactiveColor,
              ),
            ],
          ),
        ),

        // Nút Quét mã trung tâm (FAB tròn, đè lên thanh điều hướng)
        Positioned(
          top: -26,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              GestureDetector(
                onTap: onScanPressed,
                child: Container(
                  width: 62,
                  height: 62,
                  decoration: BoxDecoration(
                    color: activeColor,
                    shape: BoxShape.circle,
                    border: Border.all(color: const Color(0xFFE8F5E9), width: 4),
                    boxShadow: [
                      BoxShadow(
                        color: activeColor.withOpacity(0.35),
                        blurRadius: 12,
                        offset: const Offset(0, 6),
                      ),
                    ],
                  ),
                  child: const Center(
                    child: Icon(
                      Icons.recycling_rounded, // Icon tái chế bên trong
                      color: Colors.white,
                      size: 32,
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 2),
              const Text(
                'Quét mã',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.bold,
                  color: Color(0xFF1B5E20),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildNavItem({
    required int index,
    required IconData icon,
    required String label,
    required Color activeColor,
    required Color inactiveColor,
  }) {
    final isSelected = currentIndex == index;
    return InkWell(
      onTap: () => onTabSelected(index),
      borderRadius: BorderRadius.circular(12),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              color: isSelected ? activeColor : inactiveColor,
              size: 24,
            ),
            const SizedBox(height: 2),
            Text(
              label,
              style: TextStyle(
                fontSize: 11,
                fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                color: isSelected ? activeColor : inactiveColor,
              ),
            ),
          ],
        ),
      ),
    );
  }
}`
  },

  homeScreen: {
    title: 'Màn hình 1 - Nhà',
    filename: 'lib/screens/home_screen.dart',
    code: `import 'package:flutter/material.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  final List<Map<String, String>> recycleCodes = const [
    {'code': 'PET', 'number': '01', 'name': 'Nhựa PET', 'desc': 'Chai nước khoáng, nước có ga'},
    {'code': 'HDPE', 'number': '02', 'name': 'Nhựa HDPE', 'desc': 'Bình sữa chua, chai dầu gội'},
    {'code': 'PVC', 'number': '03', 'name': 'Nhựa PVC', 'desc': 'Ống dẫn nước, màng bọc cáp'},
    {'code': 'LDPE', 'number': '04', 'name': 'Nhựa LDPE', 'desc': 'Túi nilon siêu thị, màng bọc'},
    {'code': 'PP', 'number': '05', 'name': 'Nhựa PP', 'desc': 'Hộp cơm vi sóng, nắp chai'},
    {'code': 'PS', 'number': '06', 'name': 'Nhựa PS', 'desc': 'Hộp xốp, muỗng nĩa 1 lần'},
    {'code': 'OTHER', 'number': '07', 'name': 'Nhựa khác', 'desc': 'Bình nước thể thao, kính'},
    {'code': 'ALU', 'number': '41', 'name': 'Kim loại nhôm', 'desc': 'Vỏ lon nước ngọt, bia'},
  ];

  @override
  Widget build(BuildContext context) {
    return CustomScrollView(
      slivers: [
        // Header: Chứa hình nền thiên nhiên (placeholder), dòng chữ "Chung tay bảo vệ môi trường"
        SliverAppBar(
          expandedHeight: 200.0,
          floating: false,
          pinned: true,
          backgroundColor: const Color(0xFF1B5E20),
          leading: IconButton(
            icon: const Icon(Icons.menu_rounded, color: Colors.white),
            onPressed: () {
              // Mở Drawer
            },
          ),
          actions: [
            IconButton(
              icon: const Icon(Icons.eco_rounded, color: Color(0xFFA5D6A7)),
              onPressed: () {},
            ),
          ],
          flexibleSpace: FlexibleSpaceBar(
            titlePadding: const EdgeInsets.only(left: 16, bottom: 16),
            title: const Text(
              'Chung tay bảo vệ môi trường',
              style: TextStyle(
                color: Colors.white,
                fontWeight: FontWeight.bold,
                fontSize: 16,
              ),
            ),
            background: Stack(
              fit: StackFit.expand,
              children: [
                Image.network(
                  'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80',
                  fit: BoxFit.cover,
                ),
                Container(
                  color: Colors.black.withOpacity(0.4),
                ),
              ],
            ),
          ),
        ),

        // Body: Tiêu đề "Bộ sưu tập"
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 20, 16, 8),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Bộ sưu tập',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: Color(0xFF1B5E20),
                  ),
                ),
                Text(
                  '\${recycleCodes.length} mã tái chế',
                  style: TextStyle(fontSize: 12, color: Colors.green.shade800),
                ),
              ],
            ),
          ),
        ),

        // GridView (2 cột) hiển thị các thẻ (Card) trắng
        SliverPadding(
          padding: const EdgeInsets.all(16),
          sliver: SliverGrid(
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              crossAxisSpacing: 14,
              mainAxisSpacing: 14,
              childAspectRatio: 0.92,
            ),
            delegate: SliverChildBuilderDelegate(
              (context, index) {
                final item = recycleCodes[index];
                return Card(
                  color: Colors.white,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        // Icon mã tái chế đen trắng (PET 01, HDPE 02...)
                        Container(
                          width: 60,
                          height: 60,
                          decoration: BoxDecoration(
                            border: Border.all(color: Colors.black, width: 2),
                            shape: BoxShape.circle,
                          ),
                          child: Center(
                            child: Text(
                              '\${item['number']}\\n\${item['code']}',
                              textAlign: TextAlign.center,
                              style: const TextStyle(
                                fontWeight: FontWeight.w900,
                                fontSize: 13,
                                color: Colors.black,
                                height: 1.1,
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(height: 10),
                        // Dòng chữ chú thích bên dưới
                        Text(
                          item['name']!,
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 13,
                            color: Colors.black800,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          item['desc']!,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontSize: 11,
                            color: Colors.grey.shade600,
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
              childCount: recycleCodes.length,
            ),
          ),
        ),
      ],
    );
  }
}`
  },

  exploreScreen: {
    title: 'Màn hình 2 - Khám phá',
    filename: 'lib/screens/explore_screen.dart',
    code: `import 'package:flutter/material.dart';

class ExploreScreen extends StatelessWidget {
  const ExploreScreen({super.key});

  final List<Map<String, dynamic>> categories = const [
    {
      'title': 'Mã tái chế nhựa',
      'image': 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
      'desc': 'Mã từ 01 (PET) đến 07 (OTHER) dùng cho chai lọ, bao bì thực phẩm.',
    },
    {
      'title': 'Mã tái chế kim loại',
      'image': 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80',
      'desc': 'Mã 40 FE (sắt) và 41 ALU (nhôm) tái chế vô hạn lần tiết kiệm năng lượng.',
    },
    {
      'title': 'Mã tái chế giấy & carton',
      'image': 'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&w=800&q=80',
      'desc': 'Mã 20 PAP thùng carton và 22 PAP giấy in bảo tồn rừng nguyên sinh.',
    },
    {
      'title': 'Mã tái chế thủy tinh',
      'image': 'https://images.unsplash.com/photo-1516996087931-5ae4038988d4?auto=format&fit=crop&w=800&q=80',
      'desc': 'Mã 70 GL không màu và 71 GL xanh lá, tái chế 100% không hao hụt.',
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFE8F5E9),
      // Header: Tiêu đề "Khám phá" ở giữa, icon menu và chiếc lá 2 bên
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 1,
        centerTitle: true,
        leading: IconButton(
          icon: const Icon(Icons.menu_rounded, color: Color(0xFF1B5E20)),
          onPressed: () {},
        ),
        title: const Text(
          'Khám phá',
          style: TextStyle(
            color: Color(0xFF1B5E20),
            fontWeight: FontWeight.bold,
            fontSize: 18,
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.eco_rounded, color: Color(0xFF1B5E20)),
            onPressed: () {},
          ),
        ],
      ),

      // Body: Một ListView cuộn dọc gồm các nhóm tiêu đề + Card lớn chứa banner ngang
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: categories.length,
        itemBuilder: (context, index) {
          final group = categories[index];
          return Padding(
            padding: const EdgeInsets.only(bottom: 20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Nhóm tiêu đề (VD: "Mã tái chế nhựa")
                Padding(
                  padding: const EdgeInsets.only(bottom: 8, left: 4),
                  child: Text(
                    group['title'],
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF1B5E20),
                    ),
                  ),
                ),

                // Thẻ (Card) lớn chứa hình ảnh banner nằm ngang
                Card(
                  clipBehavior: Clip.antiAlias,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Banner hình ảnh nằm ngang
                      SizedBox(
                        height: 150,
                        width: double.infinity,
                        child: Image.network(
                          group['image'],
                          fit: BoxFit.cover,
                        ),
                      ),
                      Padding(
                        padding: const EdgeInsets.all(14),
                        child: Text(
                          group['desc'],
                          style: TextStyle(
                            fontSize: 13,
                            color: Colors.grey.shade800,
                            height: 1.4,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}`
  },

  historyScreen: {
    title: 'Màn hình 3 - Lịch sử quét',
    filename: 'lib/screens/history_screen.dart',
    code: `import 'package:flutter/material.dart';

class HistoryScreen extends StatefulWidget {
  const HistoryScreen({super.key});

  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  final List<Map<String, String>> historyList = [
    {
      'title': 'Mã tái chế nhựa số 01 - PET',
      'code': 'PET 01',
      'time': 'Hôm nay, 14:25',
      'thumb': 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=200&q=80',
    },
    {
      'title': 'Mã tái chế kim loại nhôm số 41 - ALU',
      'code': 'ALU 41',
      'time': 'Hôm nay, 11:10',
      'thumb': 'https://images.unsplash.com/photo-1584473457406-6240486418e9?auto=format&fit=crop&w=200&q=80',
    },
    {
      'title': 'Mã tái chế nhựa số 02 - HDPE',
      'code': 'HDPE 02',
      'time': 'Hôm qua, 18:40',
      'thumb': 'https://images.unsplash.com/photo-1585842378054-ee2e52f94ba2?auto=format&fit=crop&w=200&q=80',
    },
    {
      'title': 'Mã tái chế giấy số 20 - PAP',
      'code': 'PAP 20',
      'time': 'Hôm qua, 09:15',
      'thumb': 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=200&q=80',
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFE8F5E9),
      // Header: Tiêu đề "Lịch sử quét"
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        title: const Text(
          'Lịch sử quét',
          style: TextStyle(
            color: Color(0xFF1B5E20),
            fontWeight: FontWeight.bold,
          ),
        ),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(52),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Row(
              children: [
                // 2 nút chức năng nhỏ: "Sắp xếp: Mới nhất" (có icon đồng hồ)
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () {},
                    icon: const Icon(Icons.access_time_rounded, size: 16, color: Color(0xFF1B5E20)),
                    label: const Text('Sắp xếp: Mới nhất', style: TextStyle(fontSize: 12, color: Color(0xFF1B5E20))),
                    style: OutlinedButton.styleFrom(
                      backgroundColor: Colors.white,
                      side: BorderSide(color: Colors.green.shade200),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                // Nút "Lọc theo" (có icon phễu)
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () {},
                    icon: const Icon(Icons.filter_alt_rounded, size: 16, color: Color(0xFF1B5E20)),
                    label: const Text('Lọc theo', style: TextStyle(fontSize: 12, color: Color(0xFF1B5E20))),
                    style: OutlinedButton.styleFrom(
                      backgroundColor: Colors.white,
                      side: BorderSide(color: Colors.green.shade200),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),

      // Body: ListView chứa các kết quả đã quét
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: historyList.length,
        itemBuilder: (context, index) {
          final item = historyList[index];
          // Mỗi phần tử là một Card nằm ngang: thumbnail bo góc trái + text tên mã tái chế bên phải
          return Card(
            margin: const EdgeInsets.only(bottom: 12),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(12),
                    child: Image.network(
                      item['thumb']!,
                      width: 64,
                      height: 64,
                      fit: BoxFit.cover,
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          item['title']!,
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.bold,
                            color: Colors.black87,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          item['time']!,
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.grey.shade600,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}`
  },

  settingsScreen: {
    title: 'Màn hình 4 - Cài đặt',
    filename: 'lib/screens/settings_screen.dart',
    code: `import 'package:flutter/material.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  bool _vibration = true;
  bool _sound = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFE8F5E9),
      // Header: Tiêu đề "Cài đặt"
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        title: const Text(
          'Cài đặt',
          style: TextStyle(
            color: Color(0xFF1B5E20),
            fontWeight: FontWeight.bold,
          ),
        ),
      ),

      // Body: 2 nhóm "Hệ thống" và "Hỗ trợ"
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // ================= NHÓM 1: HỆ THỐNG =================
          const Padding(
            padding: EdgeInsets.only(left: 4, bottom: 8),
            child: Text(
              'HỆ THỐNG',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.bold,
                color: Color(0xFF1B5E20),
                letterSpacing: 1.1,
              ),
            ),
          ),
          Card(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            child: Column(
              children: [
                // ListTile: Rung (Switch)
                SwitchListTile(
                  secondary: const Icon(Icons.vibration_rounded, color: Color(0xFF1B5E20)),
                  title: const Text('Rung', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                  subtitle: const Text('Rung phản hồi khi quét mã thành công', style: TextStyle(fontSize: 12)),
                  activeColor: const Color(0xFF1B5E20),
                  value: _vibration,
                  onChanged: (bool val) {
                    setState(() => _vibration = val);
                  },
                ),
                const Divider(height: 1),
                // ListTile: Âm thanh (Switch)
                SwitchListTile(
                  secondary: const Icon(Icons.volume_up_rounded, color: Color(0xFF1B5E20)),
                  title: const Text('Âm thanh', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                  subtitle: const Text('Phát âm thanh khi nhận diện vật liệu', style: TextStyle(fontSize: 12)),
                  activeColor: const Color(0xFF1B5E20),
                  value: _sound,
                  onChanged: (bool val) {
                    setState(() => _sound = val);
                  },
                ),
              ],
            ),
          ),

          const SizedBox(height: 24),

          // ================= NHÓM 2: HỖ TRỢ =================
          const Padding(
            padding: EdgeInsets.only(left: 4, bottom: 8),
            child: Text(
              'HỖ TRỢ',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.bold,
                color: Color(0xFF1B5E20),
                letterSpacing: 1.1,
              ),
            ),
          ),
          Card(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            clipBehavior: Clip.antiAlias,
            child: Column(
              children: [
                // ExpansionTile: Trung tâm trợ giúp
                const ExpansionTile(
                  leading: Icon(Icons.help_outline_rounded, color: Color(0xFF1B5E20)),
                  title: Text('Trung tâm trợ giúp', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                  children: [
                    Padding(
                      padding: EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                      child: Text(
                        'Hướng dẫn: Hãy hướng khung ngắm camera vào ký hiệu tam giác tái chế trên bao bì nhựa, kim loại hoặc giấy để hệ thống tự động nhận diện.',
                        style: TextStyle(fontSize: 12, color: Colors.black87),
                      ),
                    ),
                  ],
                ),
                const Divider(height: 1),
                // ExpansionTile: Về chúng tôi
                const ExpansionTile(
                  leading: Icon(Icons.info_outline_rounded, color: Color(0xFF1B5E20)),
                  title: Text('Về chúng tôi', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                  children: [
                    Padding(
                      padding: EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                      child: Text(
                        'RecycleScan phiên bản 1.0.0. Ứng dụng hỗ trợ cộng đồng phân loại rác nguồn chuẩn xác bảo vệ hệ sinh thái.',
                        style: TextStyle(fontSize: 12, color: Colors.black87),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}`
  },

  cameraScreen: {
    title: 'Màn hình 5 - Quét mã (Camera)',
    filename: 'lib/screens/camera_screen.dart',
    code: `import 'package:flutter/material.dart';

class CameraScreen extends StatefulWidget {
  const CameraScreen({super.key});

  @override
  State<CameraScreen> createState() => _CameraScreenState();
}

class _CameraScreenState extends State<CameraScreen> {
  bool _isFlashOn = false;
  bool _isProcessing = false;

  // =========================================================================
  // PLACEHOLDER API CALL CHO SENIOR DEVELOPER
  // Tích hợp logic upload ảnh và gọi AI model nhận diện mã tại đây
  // =========================================================================
  Future<void> recognizeRecycleCodeAPI(dynamic imageSource) async {
    setState(() => _isProcessing = true);

    try {
      // TODO: Thay thế bằng HTTP POST đến endpoint AI của bạn:
      // final response = await http.post(
      //   Uri.parse('https://your-ai-api.com/v1/detect'),
      //   body: {'image': base64Image},
      // );
      await Future.delayed(const Duration(milliseconds: 1500)); // Giả lập mạng

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Nhận diện thành công: Nhựa PET 01 (Polyethylene Terephthalate)'),
          backgroundColor: Color(0xFF1B5E20),
        ),
      );
    } catch (e) {
      debugPrint('Lỗi nhận diện: \$e');
    } finally {
      if (mounted) setState(() => _isProcessing = false);
    }
  }

  // Placeholder: Chụp từ camera
  void _onCaptureImage() {
    recognizeRecycleCodeAPI('captured_frame_bytes');
  }

  // Placeholder: Chọn ảnh từ Gallery
  void _onSelectImageFromGallery() {
    recognizeRecycleCodeAPI('gallery_picked_file');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      // Container màu xám làm placeholder cho full-screen camera
      backgroundColor: Colors.grey.shade800,
      body: Stack(
        children: [
          // 1. Góc trên trái: Icon dấu "X" lớn để đóng
          Positioned(
            top: 48,
            left: 16,
            child: IconButton(
              icon: const Icon(Icons.close_rounded, color: Colors.white, size: 36),
              onPressed: () => Navigator.of(context).pop(),
            ),
          ),

          // 2. Góc trên phải: Icon tia chớp (Flash)
          Positioned(
            top: 48,
            right: 16,
            child: IconButton(
              icon: Icon(
                _isFlashOn ? Icons.flash_on_rounded : Icons.flash_off_rounded,
                color: _isFlashOn ? Colors.amber : Colors.white,
                size: 32,
              ),
              onPressed: () {
                setState(() => _isFlashOn = !_isFlashOn);
              },
            ),
          ),

          // 3. Giữa màn hình: Khung ngắm (Viewfinder) hình vuông
          Center(
            child: Container(
              width: 260,
              height: 260,
              decoration: BoxDecoration(
                border: Border.all(color: Colors.transparent),
              ),
              child: Stack(
                children: [
                  // Đường viền định vị ở 4 góc
                  // Góc trên trái
                  Align(
                    alignment: Alignment.topLeft,
                    child: Container(
                      width: 32,
                      height: 32,
                      decoration: const BoxDecoration(
                        border: Border(
                          top: BorderSide(color: Colors.greenAccent, width: 4),
                          left: BorderSide(color: Colors.greenAccent, width: 4),
                        ),
                      ),
                    ),
                  ),
                  // Góc trên phải
                  Align(
                    alignment: Alignment.topRight,
                    child: Container(
                      width: 32,
                      height: 32,
                      decoration: const BoxDecoration(
                        border: Border(
                          top: BorderSide(color: Colors.greenAccent, width: 4),
                          right: BorderSide(color: Colors.greenAccent, width: 4),
                        ),
                      ),
                    ),
                  ),
                  // Góc dưới trái
                  Align(
                    alignment: Alignment.bottomLeft,
                    child: Container(
                      width: 32,
                      height: 32,
                      decoration: const BoxDecoration(
                        border: Border(
                          bottom: BorderSide(color: Colors.greenAccent, width: 4),
                          left: BorderSide(color: Colors.greenAccent, width: 4),
                        ),
                      ),
                    ),
                  ),
                  // Góc dưới phải
                  Align(
                    alignment: Alignment.bottomRight,
                    child: Container(
                      width: 32,
                      height: 32,
                      decoration: const BoxDecoration(
                        border: Border(
                          bottom: BorderSide(color: Colors.greenAccent, width: 4),
                          right: BorderSide(color: Colors.greenAccent, width: 4),
                        ),
                      ),
                    ),
                  ),

                  // Dấu cộng lớn ở giữa tâm
                  const Center(
                    child: Icon(
                      Icons.add_rounded,
                      color: Colors.greenAccent,
                      size: 48,
                    ),
                  ),

                  if (_isProcessing)
                    const Center(
                      child: CircularProgressIndicator(color: Colors.greenAccent),
                    ),
                ],
              ),
            ),
          ),

          // 4. Dưới cùng: Nút chụp và nút dài hình chữ nhật có nền nhạt viền đen
          Positioned(
            bottom: 40,
            left: 20,
            right: 20,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                // Nút chụp camera tròn
                GestureDetector(
                  onTap: _onCaptureImage,
                  child: Container(
                    width: 70,
                    height: 70,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(color: Colors.white, width: 4),
                      color: Colors.greenAccent.shade400,
                    ),
                  ),
                ),
                const SizedBox(height: 20),

                // Nút bấm dài hình chữ nhật: nền nhạt, viền đen, icon hình ảnh + text
                SizedBox(
                  width: double.infinity,
                  height: 52,
                  child: ElevatedButton.icon(
                    onPressed: _onSelectImageFromGallery,
                    icon: const Icon(Icons.image_outlined, color: Colors.black),
                    label: const Text(
                      'Sử dụng hình ảnh có sẵn',
                      style: TextStyle(
                        color: Colors.black,
                        fontWeight: FontWeight.bold,
                        fontSize: 14,
                      ),
                    ),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFFF5F5F5), // Nền nhạt
                      side: const BorderSide(color: Colors.black, width: 1.8), // Viền đen
                      elevation: 2,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}`
  }
};

export const FlutterCodeViewerModal = ({
  isOpen,
  onClose
}: FlutterCodeViewerModalProps) => {
  const [activeKey, setActiveKey] = useState<string>('main');
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const currentFile = FLUTTER_FILES[activeKey];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2 sm:p-6 backdrop-blur-xs animate-in fade-in duration-200"
      id="modal-flutter-source-code"
    >
      <div className="bg-neutral-900 text-neutral-100 w-full max-w-4xl h-[90vh] rounded-3xl shadow-2xl flex flex-col border border-emerald-500/30 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-neutral-950 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-900/60 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm sm:text-base text-white">
                  Mã Nguồn Flutter (Dart UI)
                </h3>
                <span className="text-[10px] font-bold bg-emerald-900 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  Chuẩn Senior Flutter
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Toàn bộ Scaffold, Custom Bottom Bar, 5 màn hình và placeholder API
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng xem code"
            className="w-9 h-9 rounded-full bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700 flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab selector for files */}
        <div className="bg-neutral-950/80 px-4 pt-2 border-b border-neutral-800 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {Object.entries(FLUTTER_FILES).map(([key, file]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveKey(key)}
              className={`px-3 py-2 text-xs font-bold rounded-t-xl transition flex items-center gap-1.5 whitespace-nowrap border-b-2 ${
                activeKey === key
                  ? 'bg-neutral-900 text-emerald-400 border-emerald-500'
                  : 'text-neutral-400 border-transparent hover:text-neutral-200 hover:bg-neutral-900/50'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>{file.title}</span>
            </button>
          ))}
        </div>

        {/* Action bar (filename + copy button) */}
        <div className="px-5 py-2.5 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between text-xs">
          <span className="font-mono text-emerald-400 font-medium">
            {currentFile.filename}
          </span>

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs transition"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                <span>Đã sao chép!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Sao chép mã file này</span>
              </>
            )}
          </button>
        </div>

        {/* Code Content Box */}
        <div className="flex-1 p-4 overflow-auto bg-neutral-950 font-mono text-xs text-emerald-100/90 leading-relaxed selection:bg-emerald-800 selection:text-white">
          <pre className="whitespace-pre">
            <code>{currentFile.code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
