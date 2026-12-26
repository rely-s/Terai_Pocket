import 'dashboard.dart';
import '../core/conversation.dart';
import '../shared/motion.dart';
import 'chat.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:fl_chart/fl_chart.dart';
import '../core/demo.dart';
import '../shared/widgets.dart';

class Pocket extends ConsumerStatefulWidget {
  const Pocket({super.key});
  @override
  ConsumerState<Pocket> createState() => _Pocket();
}

class _Pocket extends ConsumerState<Pocket> {
  final priceController = TextEditingController(text: '250000');
  @override
  void dispose() {
    priceController.dispose();
    super.dispose();
  }

  void adjustPrice(int value) {
    priceController.text = value.toString();
    setState(() => buy = value);
  }

  int tab = 0, buy = 250000;
  bool mask = false;
  final conversation = Conversation();
  final turns = <Turn>[];
  String query = '',
      mode = 'Normal',
      wallet = '',
      initial = '',
      limit = '',
      goal = '',
      reserve = '';
  final drafts = <Entry>[];
  void refresh() => setState(() {});
  void alert(String text) =>
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(text)));
  String money(int? n) =>
      mask
          ? '••••••'
          : n == null
          ? 'Belum tersedia'
          : rp(n);
  @override
  Widget build(BuildContext context) {
    final d = ref.watch(repository).valueOrNull;
    if (d == null) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }
    final wallets = d.opening.keys.toList();
    final offline = mode == 'Offline';
    final active =
        tab == 2 &&
        drafts.isNotEmpty &&
        !['Memuat', 'Error', 'Kosong'].contains(mode);
    void manual() => setState(() {
      conversation.pending = '';
      drafts.add(Entry('', 0, 'Lainnya', wallets.first, 25));
      tab = 2;
    });
    Widget row(Entry r) => activityTile(
      r,
      money(r.amount),
      () => showModalBottomSheet(
        context: context,
        builder:
            (_) => SafeArea(
              child: panel([
                Text(r.name, style: title),
                Text('${r.category} · ${r.day} Des 2026'),
                Text(r.wallet + (r.transfer ? ' → ${r.to}' : '')),
                Text(money(r.amount), style: title),
              ]),
            ),
      ),
    );
    final daily = DailyCard(
      d,
      money,
      simulate: tab == 0 ? () => setState(() => tab = 4) : null,
    );
    final results = d.rows.where(
      (r) => r.name.toLowerCase().contains(query.toLowerCase()),
    );
    final spending = d.sum(false), food = d.sum(false, 'Makanan');
    final width = MediaQuery.sizeOf(context).width;
    final inset = width > 680 ? (width - 640) / 2 : 16.0;
    return Scaffold(
      appBar: PreferredSize(
        preferredSize: const Size.fromHeight(64),
        child: SafeArea(
          bottom: false,
          child: dashboardHeader(() => setState(() => tab = 5)),
        ),
      ),
      bottomNavigationBar: SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (active)
              Wrap(
                children: [
                  TextButton(
                    onPressed:
                        () => setState(() {
                          drafts.clear();
                          turns.add((text: "Draf dibatalkan.", mine: false));
                        }),
                    child: const Text('Batal'),
                  ),
                  FilledButton(
                    onPressed:
                        () => setState(() {
                          if (offline) {
                            alert('Offline. Pulihkan koneksi untuk menyimpan.');
                            return;
                          }
                          if (drafts.any((r) => !r.valid)) {
                            alert('Periksa nama, nominal, tanggal dan pocket.');
                            return;
                          }
                          d.post(drafts);
                          drafts.clear();
                          query = '';
                          turns.add((
                            mine: false,
                            text: "Transaksi demo tersimpan. Mau catat lagi?",
                          ));
                          alert('Transaksi demo tersimpan');
                        }),
                    child: const Text('Konfirmasi'),
                  ),
                ],
              ),
            if (MediaQuery.viewInsetsOf(context).bottom == 0)
              PocketNav(tab, (i) => setState(() => tab = i)),
          ],
        ),
      ),
      body: SafeArea(
        child: FeatureEntrance(
          key: ValueKey(tab),
          child: ListView(
            physics: const BouncingScrollPhysics(
              parent: AlwaysScrollableScrollPhysics(),
            ),
            keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
            padding: EdgeInsets.symmetric(horizontal: inset, vertical: 16),
            children: [
              if (tab != 0) ...[
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        const [
                          'Ringkasan',
                          'Transaksi',
                          'Terai AI',
                          'Pocket',
                          'Rencana',
                          'Pengaturan',
                        ][tab],
                        style: headline,
                      ),
                    ),
                    IconButton(
                      tooltip: mask ? 'Tampilkan saldo' : 'Sembunyikan saldo',
                      onPressed: () => setState(() => mask = !mask),
                      icon: Icon(
                        mask
                            ? Icons.visibility_off_outlined
                            : Icons.visibility_outlined,
                        color: brand,
                      ),
                    ),
                  ],
                ),
                gap,
              ],
              if (mode != 'Normal')
                TextButton(
                  onPressed: () => setState(() => mode = 'Normal'),
                  child: Text('$mode · Pulihkan'),
                ),
              if (tab == 5)
                panel([
                  const Text('Rely · Privasi', style: title),
                  gap,
                  const Text(
                    'Hanya di memori. Tanpa layanan AI eksternal. Jangan gunakan data asli.',
                  ),
                  gap,
                  pick('Kondisi demo', mode, [
                    'Normal',
                    'Memuat',
                    'Kosong',
                    'Error',
                    'Offline',
                    'Kuota AI habis',
                  ], (s) => setState(() => mode = s)),
                  TextButton(
                    onPressed: () async {
                      final yes = await showDialog<bool>(
                        context: context,
                        builder:
                            (ctx) => AlertDialog(
                              title: const Text('Hapus perubahan demo?'),
                              actions: [
                                TextButton(
                                  onPressed: () => Navigator.pop(ctx, false),
                                  child: const Text('Batal'),
                                ),
                                TextButton(
                                  onPressed: () => Navigator.pop(ctx, true),
                                  child: const Text('Hapus'),
                                ),
                              ],
                            ),
                      );
                      if (yes == true && context.mounted) {
                        ref.invalidate(repository);
                        context.go('/');
                      }
                    },
                    child: const Text('Keluar dan reset'),
                  ),
                ])
              else if (mode == 'Memuat')
                const LinearProgressIndicator()
              else if (mode == 'Error')
                const Text('Gagal memuat data. Coba pulihkan.')
              else if (mode == 'Kosong')
                const Text('Belum ada pocket. Pulihkan untuk memuat contoh.')
              else if (tab == 0) ...[
                homeIntro(manual, () => setState(() => tab = 2)),
                balanceCard(
                  d,
                  money,
                  mask,
                  () => setState(() => mask = !mask),
                  () => setState(() => tab = 3),
                ),
                daily,
                panel([
                  Row(
                    children: [
                      const Expanded(
                        child: Text('Transaksi terbaru', style: title),
                      ),
                      TextButton(
                        onPressed:
                            () => setState(() {
                              query = '';
                              tab = 1;
                            }),
                        child: const Text('Lihat semua →'),
                      ),
                    ],
                  ),
                  for (final r in d.rows.take(5)) ...[
                    row(r),
                    const Divider(height: 1, color: line),
                  ],
                ]),
                panel([
                  const Text('Pocket', style: title),
                  gap,
                  for (final w in wallets)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 6),
                      child: Row(
                        children: [
                          Expanded(child: Text(w)),
                          Text(money(d.balance(w)), style: strong),
                        ],
                      ),
                    ),
                  const Divider(color: line),
                  Text('Laptop · ${money(d.reserve)} dari ${money(d.goal)}'),
                ]),
              ] else if (tab == 1) ...[
                field(
                  'Cari transaksi',
                  query,
                  (s) => setState(() => query = s),
                ),
                if (results.isEmpty)
                  const Text('Tidak ada transaksi yang cocok.'),
                if (results.isNotEmpty)
                  panel([
                    for (final item in results) ...[
                      row(item),
                      const Divider(height: 1, color: line),
                    ],
                  ]),
              ] else if (tab == 2) ...[
                Chat(
                  turns:
                      mask
                          ? [
                            (
                              mine: false,
                              text:
                                  'Riwayat disembunyikan. Tampilkan saldo untuk membaca pesan.',
                            ),
                          ]
                          : turns,
                  drafting: active,
                  send:
                      (text) => setState(() {
                        turns.add((mine: true, text: text));
                        final answer = conversation.respond(
                          text,
                          d,
                          drafts,
                          money,
                        );
                        turns.add((mine: false, text: answer));
                      }),
                ),
                for (final r in drafts)
                  draft(
                    r,
                    wallets,
                    refresh,
                    () => setState(() => drafts.remove(r)),
                  ),
                OutlinedButton(
                  onPressed: manual,
                  child: const Text('Catat manual'),
                ),
              ] else if (tab == 3) ...[
                for (final w in wallets)
                  panel([Text(w, style: title), Text(money(d.balance(w)))]),
                OutlinedButton(
                  onPressed: manual,
                  child: const Text('Catat atau transfer'),
                ),
                gap,
                panel([
                  field('Nama pocket', wallet, (s) => wallet = s.trim()),
                  field(
                    'Saldo awal',
                    initial,
                    (s) => initial = s,
                    numeric: true,
                  ),
                  FilledButton(
                    onPressed:
                        offline
                            ? null
                            : () => setState(() {
                              final n = int.tryParse(initial);
                              if (wallet.isEmpty ||
                                  wallets.contains(wallet) ||
                                  n == null ||
                                  n < 0 ||
                                  n > 1e12) {
                                alert('Periksa nama dan saldo');
                                return;
                              }
                              d.opening[wallet] = n;
                            }),
                    child: const Text('Tambah pocket'),
                  ),
                ]),
              ] else ...[
                panel([
                  const Text('Simulasi hari ini', style: title),
                  gap,
                  TextField(
                    controller: priceController,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(
                      labelText: 'Harga (Rp)',
                      border: OutlineInputBorder(),
                    ),
                    onChanged:
                        (s) => setState(() => buy = int.tryParse(s) ?? 0),
                  ),
                  Slider(
                    min: 10000,
                    max: 1000000,
                    divisions: 99,
                    value: buy.clamp(10000, 1000000).toDouble(),
                    semanticFormatterCallback: (v) => rp(v.round()),
                    onChanged: (v) => adjustPrice(v.round()),
                  ),
                  Wrap(
                    spacing: 8,
                    children: [
                      for (final n in [100000, 250000, 500000])
                        ChoiceChip(
                          showCheckmark: false,
                          label: Text('${n ~/ 1000} rb'),
                          selected: buy == n,
                          onSelected: (_) => adjustPrice(n),
                        ),
                    ],
                  ),
                  gap,
                  if (buy > 0 && buy <= 1e12) ...[
                    Semantics(
                      liveRegion: true,
                      child: Text(
                        '${money(d.daily())} → ${money(d.daily(buy))} / hari',
                        style: const TextStyle(
                          color: brand,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                    if (buy > d.free) Text('Defisit ${money(buy - d.free)}'),
                  ] else
                    const Text('Periksa harga.'),
                  const Text('Estimasi tanpa mengubah saldo.'),
                ]),
                daily,
                panel([
                  const Text('Anggaran makanan', style: title),
                  gap,
                  LinearProgressIndicator(value: (food / d.limit).clamp(0, 1)),
                  Text(
                    '${money(food)} / ${money(d.limit)} · ${food * 100 ~/ d.limit}%',
                  ),
                  if (food > d.limit) const Text('Melebihi batas'),
                  gap,
                  field(
                    'Batas Desember',
                    '${d.limit}',
                    (s) => limit = s,
                    numeric: true,
                  ),
                  FilledButton(
                    onPressed:
                        offline
                            ? null
                            : () => setState(() {
                              final n = int.tryParse(limit) ?? 0;
                              if (n > 0 && n <= 1e12) {
                                d.limit = n;
                              } else {
                                alert('Periksa batas');
                              }
                            }),
                    child: const Text('Simpan batas'),
                  ),
                ]),
                panel([
                  const Text('Laptop · 1 Juni 2027', style: title),
                  gap,
                  LinearProgressIndicator(
                    value: (d.reserve / d.goal).clamp(0, 1),
                  ),
                  gap,
                  field('Target', '${d.goal}', (s) => goal = s, numeric: true),
                  field(
                    'Disisihkan',
                    '${d.reserve}',
                    (s) => reserve = s,
                    numeric: true,
                  ),
                  FilledButton(
                    onPressed:
                        offline
                            ? null
                            : () => setState(() {
                              final n =
                                      goal.isEmpty
                                          ? d.goal
                                          : int.tryParse(goal) ?? 0,
                                  r =
                                      reserve.isEmpty
                                          ? d.reserve
                                          : int.tryParse(reserve) ?? -1;
                              if (n > 0 &&
                                  n <= 1e12 &&
                                  r >= 0 &&
                                  r <= d.total) {
                                d.goal = n;
                                d.reserve = r;
                                alert('Target diperbarui');
                              } else {
                                alert('Periksa nominal dan saldo');
                              }
                            }),
                    child: const Text('Simpan target'),
                  ),
                ]),
                panel([
                  const Text('Pengeluaran Desember', style: title),
                  SizedBox(
                    height: 150,
                    child: PieChart(
                      PieChartData(
                        sections: [
                          PieChartSectionData(
                            value: food.toDouble(),
                            color: brand,
                            showTitle: false,
                          ),
                          PieChartSectionData(
                            value: (spending - food).toDouble(),
                            color: accent,
                            showTitle: false,
                          ),
                        ],
                      ),
                    ),
                  ),
                  Text(
                    'Makanan ${money(food)} · lainnya ${money(spending - food)}',
                  ),
                  gap,
                  Text(
                    'Daya tahan bruto: ${mask ? "—" : d.runway} hari berdasarkan 14 hari lengkap sebelum hari ini.',
                  ),
                ]),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
