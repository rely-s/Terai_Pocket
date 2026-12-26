import 'dart:convert';
import 'dart:math';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';

final repository = FutureProvider(
  (ref) async => Demo(jsonDecode(await rootBundle.loadString('demo.json'))),
);
const categories = [
  'Makanan',
  'Transportasi',
  'Belanja',
  'Hunian',
  'Tagihan',
  'Lainnya',
  'Pendapatan',
  'Transfer',
];
const sample = 'Tadi beli makan 25 ribu dan bensin 30 ribu pakai tunai.';
String rp(int n) => 'Rp${NumberFormat.decimalPattern('id_ID').format(n)}';

class Entry {
  String name, category, wallet, to;
  int amount, day;
  Entry(
    this.name,
    this.amount,
    this.category,
    this.wallet,
    this.day, [
    this.to = '',
  ]);
  bool get income => category == 'Pendapatan';
  bool get transfer => category == 'Transfer';
  bool get expense => !income && !transfer;
  bool get valid =>
      name.trim().isNotEmpty &&
      amount > 0 &&
      amount <= 1e12 &&
      day >= 1 &&
      day <= 25 &&
      wallet.isNotEmpty &&
      (!transfer || (to.isNotEmpty && wallet != to));
}

class Demo {
  final Map data;
  late final Map<String, int> opening = Map.from(data['opening']);
  late final List<Entry> rows = [
    for (final v in data['rows']) Entry(v[0], v[1], v[2], v[3], v[4]),
  ];
  late int reserve = data['reserve'], goal = data['goal'];
  late DateTime? next = DateTime.parse(data['incomeDate']);
  int limit = 500000;
  Demo(this.data);
  int balance(String w) => rows.fold<int>(
    opening[w]!,
    (sum, r) =>
        sum +
        (r.wallet == w
            ? (r.income ? r.amount : -r.amount)
            : r.transfer && r.to == w
            ? r.amount
            : 0),
  );
  int get total => opening.keys.map(balance).reduce((a, b) => a + b);
  int sum(bool income, [String? cat]) => rows
      .where(
        (r) =>
            !r.transfer &&
            r.income == income &&
            (cat == null || cat == r.category),
      )
      .fold<int>(0, (s, r) => s + r.amount);
  int get days => next?.difference(DateTime.parse(data['today'])).inDays ?? 0;
  int get rent => days >= 3 ? data['rent'] as int : 0;
  int get free => total - reserve - (data['buffer'] as int) - rent;
  int? daily([int buy = 0]) => days <= 0 ? null : max(0, (free - buy) ~/ days);
  int? get runway {
    final burn = rows
        .where((r) => r.expense && r.day >= 11 && r.day < 25)
        .fold<int>(0, (s, r) => s + r.amount);
    return burn > 0 ? max(0, total) * 14 ~/ burn : null;
  }

  void post(List<Entry> batch) {
    if (batch.any(
      (r) =>
          !r.valid ||
          !opening.containsKey(r.wallet) ||
          (r.transfer && !opening.containsKey(r.to)),
    )) {
      throw ArgumentError();
    }
    rows.insertAll(0, batch);
    rows.sort((a, b) => b.day.compareTo(a.day));
  }

  List<Entry> parse(String text) {
    final t = normalizeWords(text).toLowerCase().replaceAllMapped(
      RegExp(r'\b(?:rp\s*)?(\d{1,3}(?:\.\d{3})+)\b(?:\s*rupiah)?'),
      (m) => "${m[1]!.replaceAll('.', '')} rupiah",
    );
    final wallet =
        opening.keys.where((w) => t.contains(w.toLowerCase())).firstOrNull ??
        '';
    final list = <Entry>[];
    for (final part in t.split(' dan ')) {
      final m = RegExp(
        r'^([^\d]+?)\s*(\d+)\s*(rb|ribu|juta|rupiah)\b[^\d]*$',
      ).firstMatch(part);
      if (m == null || RegExp('kemarin|besok|transfer|top up').hasMatch(t)) {
        return [];
      }
      final n = int.tryParse(m[2]!);
      if (n == null || n > 1000000000) return [];
      list.add(
        Entry(
          m[1]!.replaceFirst(RegExp(r'^(tadi |beli )+'), ''),
          n *
              (m[3] == 'rupiah'
                  ? 1
                  : m[3] == 'juta'
                  ? 1000000
                  : 1000),
          RegExp('bensin|ojek').hasMatch(part)
              ? 'Transportasi'
              : RegExp('makan|kopi').hasMatch(part)
              ? 'Makanan'
              : RegExp('gaji|honor').hasMatch(part)
              ? 'Pendapatan'
              : 'Lainnya',
          wallet,
          25,
        ),
      );
    }
    return list;
  }
}

const _units = [
  '',
  'satu',
  'dua',
  'tiga',
  'empat',
  'lima',
  'enam',
  'tujuh',
  'delapan',
  'sembilan',
  'sepuluh',
  'sebelas',
];
String _spell(int n) {
  if (n < 12) return _units[n];
  if (n < 20) return '${_units[n - 10]} belas';
  final scale = n < 100 ? 10 : 100;
  final prefix =
      n < 100
          ? '${_units[n ~/ 10]} puluh'
          : n < 200
          ? 'seratus'
          : '${_units[n ~/ 100]} ratus';
  return '$prefix ${_spell(n % scale)}'.trim();
}

final _numbers = {for (int i = 1; i < 1000; i++) _spell(i): i};
String normalizeWords(String text) => text
    .toLowerCase()
    .replaceAll(RegExp(r'\s+'), ' ')
    .replaceAll(RegExp(r'\bseribu\b'), '1 ribu')
    .replaceAllMapped(
      RegExp(
        r'\b((?:(?:satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|seratus|puluh|belas|ratus) )+)(?=ribu\b|juta\b|rupiah\b)',
      ),
      (m) => '${_numbers[m[0]!.trim()] ?? m[0]!.trim()} ',
    );
