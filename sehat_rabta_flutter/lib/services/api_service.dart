import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class ApiService {
  // 10.0.2.2 points to host machine from Android Emulator.
  // Replace with local IP if testing on real hardware (e.g. http://192.168.1.100:4000/api)
  static const String baseUrl = 'http://10.0.2.2:4000/api';

  static String? _token;
  static Map<String, dynamic>? _user;

  static String? get token => _token;
  static Map<String, dynamic>? get user => _user;

  static Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString('token');
    final userJson = prefs.getString('user');
    if (userJson != null) {
      _user = jsonDecode(userJson);
    }
  }

  static Future<Map<String, String>> _headers() async {
    final headers = {
      'Content-Type': 'application/json',
    };
    if (_token != null) {
      headers['Authorization'] = 'Bearer $_token';
    }
    return headers;
  }

  static Future<dynamic> _handleResponse(http.Response response) async {
    final body = jsonDecode(response.body);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return body;
    } else {
      throw Exception(body['error'] ?? 'HTTP Error ${response.statusCode}');
    }
  }

  static Future<Map<String, dynamic>> login(String email) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/login'),
      headers: await _headers(),
      body: jsonEncode({'email': email}),
    );
    final data = await _handleResponse(response);
    
    _token = data['token'];
    _user = data['user'];

    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('token', _token!);
    await prefs.setString('user', jsonEncode(_user));

    return data;
  }

  static Future<void> logout() async {
    _token = null;
    _user = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');
    await prefs.remove('user');
  }

  static Future<List<dynamic>> fetchReports({String? patientId, String? status, String? sector}) async {
    final queryParams = <String, String>{};
    if (patientId != null) queryParams['patientId'] = patientId;
    if (status != null) queryParams['status'] = status;
    if (sector != null) queryParams['sector'] = sector;

    final uri = Uri.parse('$baseUrl/reports').replace(queryParameters: queryParams);
    final response = await http.get(uri, headers: await _headers());
    return await _handleResponse(response) as List<dynamic>;
  }

  static Future<Map<String, dynamic>> fetchReportById(String id) async {
    final response = await http.get(
      Uri.parse('$baseUrl/reports/$id'),
      headers: await _headers(),
    );
    return await _handleResponse(response) as Map<String, dynamic>;
  }

  static Future<Map<String, dynamic>> createReport({
    required List<String> symptoms,
    required String sector,
    required String description,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/reports'),
      headers: await _headers(),
      body: jsonEncode({
        'symptoms': symptoms,
        'sector': sector,
        'description': description,
        'reported_date': DateTime.now().toIso8601String(),
      }),
    );
    return await _handleResponse(response) as Map<String, dynamic>;
  }

  static Future<List<dynamic>> generateAIQuestions(String reportId) async {
    final response = await http.post(
      Uri.parse('$baseUrl/reports/$reportId/ai-questions'),
      headers: await _headers(),
    );
    final data = await _handleResponse(response);
    return data['questions'] as List<dynamic>;
  }

  static Future<Map<String, dynamic>> submitAIAnswers(String reportId, List<String> answers) async {
    final response = await http.post(
      Uri.parse('$baseUrl/reports/$reportId/ai-answers'),
      headers: await _headers(),
      body: jsonEncode({'answers': answers}),
    );
    return await _handleResponse(response) as Map<String, dynamic>;
  }

  static Future<Map<String, dynamic>> diagnoseReport(String reportId, String disease, String advice) async {
    final response = await http.patch(
      Uri.parse('$baseUrl/reports/$reportId'),
      headers: await _headers(),
      body: jsonEncode({
        'disease': disease,
        'advice': advice,
      }),
    );
    return await _handleResponse(response) as Map<String, dynamic>;
  }

  static Future<Map<String, dynamic>> fetchDashboard() async {
    final response = await http.get(
      Uri.parse('$baseUrl/dashboard'),
      headers: await _headers(),
    );
    return await _handleResponse(response) as Map<String, dynamic>;
  }

  static Future<Map<String, dynamic>> fetchAnalysis() async {
    final response = await http.get(
      Uri.parse('$baseUrl/analysis'),
      headers: await _headers(),
    );
    return await _handleResponse(response) as Map<String, dynamic>;
  }

  static Future<Map<String, dynamic>> fetchClusters() async {
    final response = await http.get(
      Uri.parse('$baseUrl/clusters'),
      headers: await _headers(),
    );
    return await _handleResponse(response) as Map<String, dynamic>;
  }

  static Future<Map<String, dynamic>> escalateCluster(String clusterId) async {
    final response = await http.post(
      Uri.parse('$baseUrl/escalations'),
      headers: await _headers(),
      body: jsonEncode({'cluster_id': clusterId}),
    );
    final data = await _handleResponse(response);
    return data['escalation'] as Map<String, dynamic>;
  }

  static Future<Map<String, dynamic>> sendEscalationEmail(String escalationId, String toEmail) async {
    final response = await http.post(
      Uri.parse('$baseUrl/escalations/$escalationId/send-email'),
      headers: await _headers(),
      body: jsonEncode({'to': toEmail}),
    );
    return await _handleResponse(response) as Map<String, dynamic>;
  }

  static Future<List<dynamic>> fetchEscalations() async {
    final response = await http.get(
      Uri.parse('$baseUrl/escalations'),
      headers: await _headers(),
    );
    return await _handleResponse(response) as List<dynamic>;
  }
}
