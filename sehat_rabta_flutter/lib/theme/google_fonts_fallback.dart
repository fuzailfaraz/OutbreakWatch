import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

TextStyle getAppFont({
  required double fontSize,
  FontWeight fontWeight = FontWeight.normal,
  Color? color,
  double? letterSpacing,
}) {
  return GoogleFonts.inter(
    fontSize: fontSize,
    fontWeight: fontWeight,
    color: color,
    letterSpacing: letterSpacing,
  );
}
