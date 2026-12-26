import 'package:terai_pocket/shared/scroll_motion.dart';
import 'package:terai_pocket/core/conversation.dart';
import 'package:flutter/services.dart';
import 'package:terai_pocket/features/chat.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:terai_pocket/main.dart';
import 'package:terai_pocket/core/demo.dart';
import 'dart:convert';
import 'dart:io';

Demo seed() => Demo(jsonDecode(File('demo.json').readAsStringSync()));
void main() {
  testWidgets('Panel enters on scroll and respects reduced motion', (
    tester,
  ) async {
    for (final reduced in [false, true]) {
      final controller = ScrollController();
      await tester.pumpWidget(
        MaterialApp(
          home: MediaQuery(
            data: MediaQueryData(disableAnimations: reduced),
            child: Scaffold(
              body: SizedBox(
                height: 300,
                child: ListView(
                  key: ValueKey(reduced),
                  controller: controller,
                  children: const [
                    SizedBox(height: 360),
                    ScrollEntrance(
                      child: SizedBox(height: 160, child: Text('Anggaran')),
                    ),
                    SizedBox(height: 400),
                  ],
                ),
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();
      controller.jumpTo(180);
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 80));
      final opacity = find.descendant(
        of: find.byType(ScrollEntrance),
        matching: find.byType(Opacity),
      );
      expect(
        tester.widget<Opacity>(opacity).opacity,
        reduced ? equals(1.0) : lessThan(1.0),
      );
      await tester.pumpAndSettle();
      expect(tester.widget<Opacity>(opacity).opacity, 1.0);
      await tester.pumpWidget(const SizedBox());
      controller.dispose();
    }
  });
  test('Questions without digits, clarification and cancellation', () {
    final d = seed(), chat = Conversation(), drafts = <Entry>[];
    String ask(String text) => chat.respond(text, d, drafts, (n) => rp(n!));
    expect(ask('Halo Terai!'), contains('Halo, Rani!'));
    expect(ask('Berapa sisa uang saya sekarang?'), contains('Rp1.800.000'));
    expect(ask('Berapa pengeluaran makanan bulan ini?'), contains('Rp275.000'));
    expect(ask('Berapa pemasukan saya?'), contains('Rp2.000.000'));
    expect(ask('Hari ini boleh belanja berapa?'), contains('Rp80.000'));
    expect(ask('Tadi beli kopi'), contains('Berapa nominalnya'));
    expect(drafts, isEmpty);
    ask('batal');
    expect(chat.pending, isEmpty);
    ask('beli kopi');
    ask('lima belas ribu tunai');
    expect(drafts.single.amount, 15000);
    expect(drafts.single.category, 'Makanan');
    expect(d.total, 1800000);
  });
  testWidgets('Dictation fills composer and waits for explicit send', (
    tester,
  ) async {
    const channel = MethodChannel('terai/dictation');
    final messenger =
        TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger;
    messenger.setMockMethodCallHandler(
      channel,
      (call) async => 'Makan Rp25.000 tunai',
    );
    addTearDown(() => messenger.setMockMethodCallHandler(channel, null));
    final sent = <String>[];
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: ListView(
            children: [Chat(turns: const [], send: sent.add, drafting: false)],
          ),
        ),
      ),
    );
    await tester.tap(find.byTooltip('Dikte Bahasa Indonesia'));
    await tester.pumpAndSettle();
    expect(find.text('Makan Rp25.000 tunai'), findsOneWidget);
    expect(sent, isEmpty);
    await tester.tap(find.text('Kirim'));
    await tester.pumpAndSettle();
    expect(
      seed().parse('makan dua puluh lima ribu tunai').single.amount,
      25000,
    );
    expect(sent.single, 'Makan Rp25.000 tunai');
    expect(seed().parse(sent.single).single.amount, 25000);
  });
  test('Demo totals, simulation and batch', () {
    final d = seed();
    expect(d.daily(), 80000);
    expect(d.daily(250000), 55000);
    expect(d.total, 1800000);
    expect(d.sum(false), 1250000);
    final drafts = d.parse(sample);
    expect(drafts.length, 2);
    expect(d.total, 1800000);
    drafts.first.amount = 20000;
    d.post(drafts);
    expect(d.total, 1750000);
    d.post([Entry('Transfer', 100000, 'Transfer', 'BCA', 25, 'DANA')]);
    expect(d.total, 1750000);
    d.next = null;
    expect(d.daily(), isNull);
  });
  test('Fixture stays aligned with web and handles missing dates', () {
    expect(
      jsonDecode(File('../../packages/domain/demo.json').readAsStringSync()),
      seed().data,
    );
    final d = seed();
    expect(d.runway, 53);
    expect(d.daily(900000), 0);
    d.next = DateTime(2026, 12, 25);
    expect(d.daily(), isNull);
    expect(d.parse('makan 50'), isEmpty);
    expect(
      () => d.post([Entry('bad', 0, 'Makanan', 'Tunai', 25)]),
      throwsArgumentError,
    );
    expect(d.total, 1800000);
  });
  testWidgets('Narrow layout, draft cancel and confirm', (tester) async {
    tester.view.physicalSize = const Size(320, 800);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    final d = seed();
    await tester.pumpWidget(
      ProviderScope(
        overrides: [repository.overrideWith((ref) async => d)],
        child: const Terai(),
      ),
    );
    await tester.pumpAndSettle();
    Future<void> tap(String s) async {
      await tester.ensureVisible(find.text(s).last);
      await tester.pumpAndSettle();
      await tester.tap(find.text(s).last);
      await tester.pumpAndSettle();
    }

    await tap('Mulai demo');
    expect(find.text('Rp1.800.000'), findsOneWidget);
    await tap('Rincian perhitungan');
    expect(find.textContaining('Saldo dikurangi'), findsOneWidget);
    await tap('Rincian perhitungan');
    expect(find.textContaining('Saldo dikurangi'), findsNothing);
    for (final s in [
      'Pocket',
      'Rencana',
      'Riwayat',
      'Terai AI',
      'Contoh transaksi',
      'Batal',
      'Contoh transaksi',
      'Konfirmasi',
    ]) {
      await tap(s);
    }
    expect(d.total, 1745000);
    tester.view.physicalSize = const Size(390, 844);
    await tester.pumpAndSettle();
    await tap('Rencana');
    expect(find.textContaining('Rp49.500'), findsOneWidget);
    await tap('100 rb');
    expect(find.textContaining('Rp64.500'), findsOneWidget);
    expect(d.total, 1745000);
    await tester.drag(find.byType(ListView), const Offset(0, -1400));
    await tester.pumpAndSettle();
    expect(find.text('Pengeluaran Desember'), findsOneWidget);
  });
}
