import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../theme/styles.dart';
import '../theme/google_fonts_fallback.dart';

class DoctorDashboard extends StatefulWidget {
  const DoctorDashboard({super.key});

  @override
  State<DoctorDashboard> createState() => _DoctorDashboardState();
}

class _DoctorDashboardState extends State<DoctorDashboard> {
  int _currentIndex = 0;
  List<dynamic> _cases = [];
  bool _isLoading = true;
  int _totalCount = 0;
  int _pendingCount = 0;
  int _flaggedCount = 0;

  @override
  void initState() {
    super.initState();
    _loadDashboardData();
  }

  Future<void> _loadDashboardData() async {
    setState(() => _isLoading = true);
    try {
      // Load reports
      final reports = await ApiService.fetchReports();
      // Load dashboard summary stats
      final stats = await ApiService.fetchDashboard();

      setState(() {
        _cases = reports;
        _totalCount = reports.length;
        _pendingCount = reports.where((r) => r['status'] == 'new').length;
        _flaggedCount = (stats['flagged_clusters'] as List?)?.length ?? 0;
      });
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Failed to load dashboard: $e')),
      );
    } finally {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _handleLogout() async {
    await ApiService.logout();
    if (!mounted) return;
    Navigator.pushReplacementNamed(context, '/login');
  }

  Widget _buildStatCard(String label, String value, IconData icon, Color color) {
    return Card(
      color: Colors.white,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 20),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: color.withOpacity(0.1),
                shape: BoxShape.circle,
              ),
              child: Icon(icon, color: color, size: 24),
            ),
            const SizedBox(width: 16),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  value,
                  style: getAppFont(fontSize: 20, fontWeight: FontWeight.bold, color: AppTheme.primary),
                ),
                Text(
                  label,
                  style: getAppFont(fontSize: 12, color: AppTheme.textMuted),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Sehat Rabta Portal',
          style: getAppFont(fontSize: 20, fontWeight: FontWeight.bold, color: AppTheme.primary),
        ),
        actions: [
          IconButton(
            onPressed: _handleLogout,
            icon: const Icon(Icons.logout, color: AppTheme.primary),
            tooltip: 'Logout',
          )
        ],
        backgroundColor: Colors.transparent,
        elevation: 0,
      ),
      body: RefreshIndicator(
        onRefresh: _loadDashboardData,
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            // Stats Panel
            Row(
              children: [
                Expanded(
                  child: _buildStatCard(
                    'Pending', 
                    '$_pendingCount', 
                    Icons.pending_actions, 
                    AppTheme.riskYellow
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _buildStatCard(
                    'Flagged', 
                    '$_flaggedCount', 
                    Icons.warning_amber_rounded, 
                    AppTheme.riskRed
                  ),
                ),
              ],
            ),
            const SizedBox(height: 20),
            
            // Cases Queue Header
            Row(
              mainAxisAlignment: MainAxisAlignment.between,
              children: [
                Text(
                  'Case Triage Queue',
                  style: getAppFont(fontSize: 18, fontWeight: FontWeight.bold, color: AppTheme.primary),
                ),
                Text(
                  '$_totalCount TOTAL',
                  style: getAppFont(fontSize: 10, fontWeight: FontWeight.bold, color: AppTheme.textMuted),
                ),
              ],
            ),
            const SizedBox(height: 12),

            // Queue List Content
            if (_isLoading)
              const Center(
                child: Padding(
                  padding: EdgeInsets.symmetric(vertical: 40),
                  child: CircularProgressIndicator(),
                ),
              )
            else if (_cases.isEmpty)
              Container(
                padding: const EdgeInsets.symmetric(vertical: 40),
                alignment: Alignment.center,
                child: Text(
                  'No patient reports found.',
                  style: getAppFont(fontSize: 12, color: AppTheme.textMuted),
                ),
              )
            else
              ListView.separated(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: _cases.length,
                separatorBuilder: (context, index) => const SizedBox(height: 12),
                itemBuilder: (context, index) {
                  final report = _cases[index] as Map<String, dynamic>;
                  final List symptomsList = report['symptoms'] ?? [];
                  final symptoms = symptomsList.join(', ');
                  final sector = report['sector'] ?? 'Unknown';
                  final date = DateTime.parse(report['reported_date'] ?? DateTime.now().toIso8601String());
                  final formattedDate = "${date.day} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.month - 1]}";
                  final isNew = report['status'] == 'new';

                  return GestureDetector(
                    onTap: () async {
                      final result = await Navigator.pushNamed(
                        context, 
                        '/doctor/case-review', 
                        arguments: report['id']
                      );
                      if (result == true) {
                        _loadDashboardData();
                      }
                    },
                    child: Container(
                      decoration: BoxDecoration(
                        color: AppTheme.cardBg,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: isNew 
                              ? AppTheme.secondary.withOpacity(0.5) 
                              : AppTheme.primary.withOpacity(0.08),
                          width: isNew ? 1.5 : 1.0,
                        ),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withOpacity(0.02),
                            blurRadius: 4,
                            offset: const Offset(0, 2),
                          )
                        ],
                      ),
                      padding: const EdgeInsets.all(16),
                      child: Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: isNew 
                                  ? AppTheme.secondary.withOpacity(0.15) 
                                  : AppTheme.primary.withOpacity(0.06),
                              shape: BoxShape.circle,
                            ),
                            child: Icon(
                              Icons.person_pin, 
                              color: isNew ? AppTheme.primary : AppTheme.primary.withOpacity(0.6), 
                              size: 20
                            ),
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  report['patient_name'] ?? 'Anonymous',
                                  style: getAppFont(fontSize: 15, fontWeight: FontWeight.bold, color: AppTheme.textDark),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  '$symptoms • $sector',
                                  style: getAppFont(fontSize: 12, color: AppTheme.textMuted),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  'Reported $formattedDate',
                                  style: getAppFont(fontSize: 10, color: AppTheme.textMuted.withOpacity(0.7)),
                                ),
                              ],
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, py: 4),
                            decoration: BoxDecoration(
                              color: isNew 
                                  ? AppTheme.secondary.withOpacity(0.2) 
                                  : AppTheme.riskGreen.withOpacity(0.1),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              isNew ? 'PENDING' : 'DIAGNOSED',
                              style: getAppFont(
                                fontSize: 8, 
                                fontWeight: FontWeight.bold, 
                                color: isNew ? AppTheme.primary : AppTheme.riskGreen
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
          ],
        ),
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        selectedItemColor: AppTheme.primary,
        unselectedItemColor: AppTheme.textMuted.withOpacity(0.5),
        backgroundColor: Colors.white,
        type: BottomNavigationBarType.fixed,
        items: const [
          BottomNavigationBarItem(
            icon: Icon(Icons.home),
            label: 'Home',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.map_outlined),
            label: 'Monitor',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.analytics_outlined),
            label: 'Analysis',
          ),
        ],
        onTap: (index) {
          if (index == 0) return;
          setState(() {
            _currentIndex = index;
          });
          if (index == 1) {
            Navigator.pushNamed(context, '/doctor/risk-map').then((_) => setState(() => _currentIndex = 0));
          } else if (index == 2) {
            Navigator.pushNamed(context, '/doctor/impact-analysis').then((_) => setState(() => _currentIndex = 0));
          }
        },
      ),
    );
  }
}
