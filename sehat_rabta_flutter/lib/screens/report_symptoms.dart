import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../theme/styles.dart';
import '../theme/google_fonts_fallback.dart';

class ReportSymptomsScreen extends StatefulWidget {
  const ReportSymptomsScreen({super.key});

  @override
  State<ReportSymptomsScreen> createState() => _ReportSymptomsScreenState();
}

class _ReportSymptomsScreenState extends State<ReportSymptomsScreen> {
  final List<String> _allSymptoms = [
    'Diarrhea', 'Vomiting', 'Fever', 'Cough', 'Body aches', 'Skin rash', 'Headache', 'Abdominal pain'
  ];
  final List<String> _selectedSymptoms = [];

  final List<String> _sectors = [
    'Soan Gardens', 'Bahria Town', 'DHA Phase 2', 'G-11', 'F-10', 'I-8', 'Bani Gala'
  ];
  String? _selectedSector;

  final _descriptionController = TextEditingController();
  bool _isSubmitting = false;

  Future<void> _handleSubmit() async {
    if (_selectedSymptoms.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select at least one symptom.')),
      );
      return;
    }
    if (_selectedSector == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select your sector.')),
      );
      return;
    }

    setState(() => _isSubmitting = true);

    try {
      await ApiService.createReport(
        symptoms: _selectedSymptoms,
        sector: _selectedSector!,
        description: _descriptionController.text.trim(),
      );
      if (!mounted) return;
      
      // Navigate to confirmation screen
      Navigator.pushReplacementNamed(context, '/patient/report-submitted');
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Failed to submit report: $e')),
      );
      setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Report Symptoms',
          style: getAppFont(fontSize: 18, fontWeight: FontWeight.bold, color: AppTheme.primary),
        ),
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: AppTheme.primary),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Instructions
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppTheme.primary.withOpacity(0.05),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppTheme.primary.withOpacity(0.1)),
              ),
              child: Row(
                children: [
                  const Icon(Icons.info_outline, color: AppTheme.primary),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      'Please select all matching symptoms and choose your sector to notify regional epidemiologists.',
                      style: getAppFont(fontSize: 12, color: AppTheme.textMuted),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Symptoms Checklist
            Text(
              'Select Symptoms',
              style: getAppFont(fontSize: 14, fontWeight: FontWeight.bold, color: AppTheme.primary),
            ),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: _allSymptoms.map((symptom) {
                final isSelected = _selectedSymptoms.contains(symptom);
                return FilterChip(
                  label: Text(symptom),
                  selected: isSelected,
                  onSelected: (selected) {
                    setState(() {
                      if (selected) {
                        _selectedSymptoms.add(symptom);
                      } else {
                        _selectedSymptoms.remove(symptom);
                      }
                    });
                  },
                  selectedColor: AppTheme.primary.withOpacity(0.2),
                  checkmarkColor: AppTheme.primary,
                  backgroundColor: AppTheme.cardBg,
                  labelStyle: getAppFont(
                    fontSize: 12,
                    fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                    color: AppTheme.primary,
                  ),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(20),
                    side: BorderSide(color: AppTheme.primary.withOpacity(0.12)),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 24),

            // Sector Selection
            Text(
              'Select Sector / Location',
              style: getAppFont(fontSize: 14, fontWeight: FontWeight.bold, color: AppTheme.primary),
            ),
            const SizedBox(height: 10),
            Container(
              decoration: BoxDecoration(
                color: AppTheme.cardBg,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: AppTheme.primary.withOpacity(0.2)),
              ),
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: DropdownButtonHideUnderline(
                child: DropdownButton<String>(
                  value: _selectedSector,
                  hint: Text('Choose your sector', style: getAppFont(fontSize: 14, color: AppTheme.textMuted)),
                  isExpanded: true,
                  icon: const Icon(Icons.arrow_drop_down, color: AppTheme.primary),
                  items: _sectors.map((String sector) {
                    return DropdownMenuItem<String>(
                      value: sector,
                      child: Text(sector, style: getAppFont(fontSize: 14)),
                    );
                  }).toList(),
                  onChanged: (newValue) {
                    setState(() {
                      _selectedSector = newValue;
                    });
                  },
                ),
              ),
            ),
            const SizedBox(height: 24),

            // Description field
            Text(
              'Symptom Details / Duration',
              style: getAppFont(fontSize: 14, fontWeight: FontWeight.bold, color: AppTheme.primary),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: _descriptionController,
              maxLines: 4,
              decoration: InputDecoration(
                hintText: 'e.g. Diarrhea started yesterday, having stomach cramps...',
                hintStyle: getAppFont(fontSize: 14, color: AppTheme.textMuted.withOpacity(0.5)),
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                fillColor: AppTheme.cardBg,
                filled: true,
              ),
            ),
            const SizedBox(height: 32),

            // Submit Button
            ElevatedButton(
              onPressed: _isSubmitting ? null : _handleSubmit,
              style: ElevatedButton.styleFrom(
                backgroundColor: AppTheme.primary,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
              ),
              child: _isSubmitting
                  ? const SizedBox(
                      width: 20,
                      height: 20,
                      child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                    )
                  : Text('Submit Report', style: getAppFont(fontSize: 14, fontWeight: FontWeight.bold)),
            ),
          ],
        ),
      ),
    );
  }
}
