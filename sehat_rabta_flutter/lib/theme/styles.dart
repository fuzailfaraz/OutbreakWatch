import 'package:flutter/material.dart';
import 'google_fonts_fallback.dart'; // fallback if google fonts package is loading

class AppTheme {
  static const Color primary = Color(0xFF1B3A2E); // Pine Green
  static const Color secondary = Color(0xFFECC246); // Gold Accent
  static const Color background = Color(0xFFEDE8DC); // Warm Cream
  static const Color cardBg = Color(0xFFF7F4EC); // Lighter Paper Surface
  static const Color textDark = Color(0xFF191C1A);
  static const Color textMuted = Color(0xFF414844);
  
  static const Color riskGreen = Color(0xFF4C8C6B);
  static const Color riskYellow = Color(0xFFD99B33);
  static const Color riskRed = Color(0xFFA0392E);

  static ThemeData get themeData {
    return ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(
        seedColor: primary,
        primary: primary,
        secondary: secondary,
        background: background,
        surface: cardBg,
        error: riskRed,
      ),
      scaffoldBackgroundColor: background,
      cardTheme: CardTheme(
        color: cardBg,
        elevation: 1,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: BorderSide(color: primary.withOpacity(0.08), width: 1),
        ),
      ),
      textTheme: const TextTheme(
        headlineLarge: TextStyle(fontFamily: 'Inter', fontSize: 24, fontWeight: FontWeight.bold, color: primary),
        headlineMedium: TextStyle(fontFamily: 'Inter', fontSize: 20, fontWeight: FontWeight.bold, color: primary),
        bodyLarge: TextStyle(fontFamily: 'Inter', fontSize: 16, color: textDark),
        bodyMedium: TextStyle(fontFamily: 'Inter', fontSize: 14, color: textDark),
        labelLarge: TextStyle(fontFamily: 'Inter', fontSize: 12, fontWeight: FontWeight.w600, letterSpacing: 0.5, color: textMuted),
      ),
    );
  }
}
