import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../theme/styles.dart';
import '../theme/google_fonts_fallback.dart';

class PatientDashboard extends StatefulWidget {
  const PatientDashboard({super.key});

  @override
  State<PatientDashboard> createState() => _PatientDashboardState();
}

class _PatientDashboardState extends State<PatientDashboard> {
  List<dynamic> _reports = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadReports();
  }

  Future<void> _loadReports() async {
    setState(() => _isLoading = true);
    try {
      final user = ApiService.user;
      if (user != null) {
        final data = await ApiService.fetchReports(patientId: user['id']);
        setState(() {
          _reports = data;
        });
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Failed to load reports: $e')),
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

  Widget _buildStatusBadge(Map<String, dynamic> report) {
    final status = report['status'];
    final hasAiQuestions = report['ai_questions'] != null;
    final hasAiAnswers = report['ai_answers'] != null && (report['ai_answers'] as List).isNotEmpty;

    if (status == 'diagnosed') {
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, py: 4),
        decoration: BoxDecoration(
          color: AppTheme.riskGreen,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Text(
          'DIAGNOSED',
          style: getAppFont(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.white),
        ),
      );
    }

    if (hasAiQuestions && !hasAiAnswers) {
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, py: 4),
        decoration: BoxDecoration(
          color: AppTheme.riskYellow,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Text(
          'NEEDS ACTION',
          style: getAppFont(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.white),
        ),
      );
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, py: 4),
      decoration: BoxDecoration(
        color: AppTheme.textMuted.withOpacity(0.4),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Text(
        'PENDING REVIEW',
        style: getAppFont(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.white),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final user = ApiService.user;
    final todayStr = "${DateTime.now().day} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][DateTime.now().month - 1]}, ${DateTime.now().year}";

    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Sehat Rabta',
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
        onRefresh: _loadReports,
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            // Greeting Card
            Container(
              decoration: BoxDecoration(
                color: AppTheme.primary,
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: AppTheme.primary.withOpacity(0.15),
                    blurRadius: 10,
                    offset: const Offset(0, 5),
                  )
                ],
              ),
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'TODAY • ${todayStr.toUpperCase()}',
                    style: getAppFont(fontSize: 10, fontWeight: FontWeight.bold, color: AppTheme.secondary),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Assalam-o-Alaikum,\n${user?['name'] ?? 'User'}',
                    style: getAppFont(fontSize: 24, fontWeight: FontWeight.bold, color: Colors.white),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Your sector is currently monitoring low activity. Stay vigilant.',
                    style: getAppFont(fontSize: 12, color: Colors.white70),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // CTA Button to report symptoms
            GestureDetector(
              onTap: () async {
                final result = await Navigator.pushNamed(context, '/patient/report');
                if (result == true) {
                  _loadReports();
                }
              },
              child: Container(
                decoration: BoxDecoration(
                  color: AppTheme.cardBg,
                  borderRadius: BorderRadius.circular(16),
                  border: const Border(
                    left: BorderSide(color: AppTheme.secondary, width: 4),
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.04),
                      blurRadius: 8,
                      offset: const Offset(0, 4),
                    )
                  ],
                ),
                padding: const EdgeInsets.all(24),
                child: Column(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: const BoxDecoration(
                        color: AppTheme.secondary,
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.add, color: AppTheme.primary, size: 28),
                    ),
                    const SizedBox(height: 12),
                    Text(
                      'Report Symptoms',
                      style: getAppFont(fontSize: 18, fontWeight: FontWeight.bold, color: AppTheme.primary),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Help the AI track anomalies in your area.',
                      style: getAppFont(fontSize: 12, color: AppTheme.textMuted),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 28),

            // Active Reports List Header
            Row(
              mainAxisAlignment: MainAxisAlignment.between,
              children: [
                Text(
                  'My Reports',
                  style: getAppFont(fontSize: 18, fontWeight: FontWeight.bold, color: AppTheme.primary),
                ),
                Text(
                  'ACTIVE SESSIONS',
                  style: getAppFont(fontSize: 10, fontWeight: FontWeight.bold, color: AppTheme.textMuted),
                ),
              ],
            ),
            const SizedBox(height: 12),

            // Reports Content
            if (_isLoading)
              const Center(
                child: Padding(
                  padding: EdgeInsets.symmetric(vertical: 40),
                  child: CircularProgressIndicator(),
                ),
              )
            else if (_reports.isEmpty)
              Container(
                padding: const EdgeInsets.symmetric(vertical: 40),
                decoration: BoxDecoration(
                  color: AppTheme.cardBg.withOpacity(0.5),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppTheme.primary.withOpacity(0.1), style: BorderStyle.solid),
                ),
                child: Column(
                  children: [
                    Icon(Icons.description_outlined, size: 40, color: AppTheme.primary.withOpacity(0.3)),
                    const SizedBox(height: 8),
                    Text(
                      'You have not submitted any reports yet.',
                      style: getAppFont(fontSize: 12, color: AppTheme.textMuted),
                    ),
                  ],
                ),
              )
            else
              ListView.separated(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: _reports.length,
                separatorBuilder: (context, index) => const SizedBox(height: 12),
                itemBuilder: (context, index) {
                  final report = _reports[index] as Map<String, dynamic>;
                  final List symptomsList = report['symptoms'] ?? [];
                  final symptoms = symptomsList.join(', ');
                  final sector = report['sector'] ?? 'Unknown';
                  final date = DateTime.parse(report['reported_date'] ?? DateTime.now().toIso8601String());
                  final formattedDate = "${date.day} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.month - 1]}";

                  final hasAiQuestions = report['ai_questions'] != null;
                  final hasAiAnswers = report['ai_answers'] != null && (report['ai_answers'] as List).isNotEmpty;
                  final isDiagnosed = report['status'] == 'diagnosed';

                  final canClick = isDiagnosed || (hasAiQuestions && !hasAiAnswers);

                  return GestureDetector(
                    onTap: () async {
                      if (isDiagnosed) {
                        Navigator.pushNamed(context, '/patient/diagnosis-advice', arguments: report['id']);
                      } else if (hasAiQuestions && !hasAiAnswers) {
                        final result = await Navigator.pushNamed(context, '/patient/followup-chat', arguments: report['id']);
                        if (result == true) {
                          _loadReports();
                        }
                      }
                    },
                    child: Container(
                      decoration: BoxDecoration(
                        color: AppTheme.cardBg,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: AppTheme.primary.withOpacity(0.08)),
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
                              color: AppTheme.primary.withOpacity(0.06),
                              shape: BoxShape.circle,
                            ),
                            child: const Icon(Icons.description, color: AppTheme.primary, size: 20),
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  symptoms,
                                  style: getAppFont(fontSize: 15, fontWeight: FontWeight.bold, color: AppTheme.textDark),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  'Submitted in $sector on $formattedDate',
                                  style: getAppFont(fontSize: 12, color: AppTheme.textMuted),
                                ),
                                if (report['disease'] != null) ...[
                                  const SizedBox(height: 4),
                                  Text(
                                    'Diagnosis: ${report['disease']}',
                                    style: getAppFont(fontSize: 12, fontWeight: FontWeight.bold, color: AppTheme.primary),
                                  ),
                                ]
                              ],
                            ),
                          ),
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.end,
                            children: [
                              _buildStatusBadge(report),
                              if (canClick) ...[
                                const SizedBox(height: 4),
                                Icon(Icons.arrow_forward_ios, size: 10, color: AppTheme.primary.withOpacity(0.5)),
                              ]
                            ],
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
    );
  }
}
