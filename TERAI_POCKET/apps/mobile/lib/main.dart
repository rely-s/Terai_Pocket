import 'package:flutter/gestures.dart' show PointerDeviceKind;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'core/demo.dart';
import 'features/pocket.dart';
import 'shared/widgets.dart';

void main() => runApp(const ProviderScope(child: Terai()));
final router = GoRouter(
  routes: [
    GoRoute(path: '/', builder: (_, state) => const Start()),
    GoRoute(path: '/demo', builder: (_, state) => const Pocket()),
  ],
);

class Terai extends StatelessWidget {
  const Terai({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp.router(
    routerConfig: router,
    scrollBehavior: const MaterialScrollBehavior().copyWith(
      dragDevices: {...PointerDeviceKind.values},
    ),
    debugShowCheckedModeBanner: false,
    theme: ThemeData(
      fontFamily: 'Inter',
      visualDensity: VisualDensity.standard,
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        enabledBorder: OutlineInputBorder(
          borderSide: const BorderSide(color: Color(0xff8991a7)),
          borderRadius: BorderRadius.circular(10),
        ),
        focusedBorder: OutlineInputBorder(
          borderSide: const BorderSide(color: accent, width: 2),
          borderRadius: BorderRadius.circular(10),
        ),
      ),
      colorScheme: ColorScheme.fromSeed(
        seedColor: brand,
        primary: brand,
        error: bad,
      ),
      scaffoldBackgroundColor: canvas,
      appBarTheme: const AppBarTheme(backgroundColor: canvas),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(10),
          ),
          minimumSize: const Size(48, 46),
        ),
      ),
    ),
  );
}

class Start extends ConsumerStatefulWidget {
  const Start({super.key});
  @override
  ConsumerState<Start> createState() => _Start();
}

class _Start extends ConsumerState<Start> {
  String step = '';
  @override
  Widget build(BuildContext context) => Scaffold(
    body: SafeArea(
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              panel([
                const Icon(
                  Icons.account_balance_wallet_outlined,
                  color: Colors.white,
                  size: 48,
                ),
                gap,
                const Text(
                  'TERAI Pocket',
                  style: TextStyle(fontSize: 26, fontWeight: FontWeight.bold),
                ),
                const Text('Your money, understood.'),
              ], hero: true),
              const Text('Demo · Data sintetis · 18+', style: title),
              gap,
              ref
                  .watch(repository)
                  .when(
                    loading: () => const LinearProgressIndicator(),
                    error:
                        (_, s) => TextButton(
                          onPressed: () => ref.invalidate(repository),
                          child: const Text('Gagal memuat. Coba lagi'),
                        ),
                    data:
                        (d) => Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            if (step.isEmpty) ...[
                              const Text(
                                'Catat pengeluaran dan lihat batas belanja sampai pemasukan berikutnya. Tanpa akun asli.',
                              ),
                              gap,
                              for (final text in ['Masuk', 'Daftar'])
                                OutlinedButton(
                                  onPressed: () => setState(() => step = text),
                                  child: Text(text),
                                ),
                            ] else ...[
                              Text(
                                '$step sebagai Rely · Tiga pocket virtual. Jangan masukkan informasi pribadi.',
                              ),
                              TextButton(
                                onPressed: () async {
                                  final day = await showDatePicker(
                                    context: context,
                                    firstDate: DateTime(2026, 12, 26),
                                    lastDate: DateTime(2027, 12, 31),
                                  );
                                  if (day != null && mounted) {
                                    setState(() => d.next = day);
                                  }
                                },
                                child: Text(
                                  'Pemasukan: ${d.next.toString().split(" ").first}',
                                ),
                              ),
                            ],
                            FilledButton(
                              onPressed: () => context.go('/demo'),
                              child: const Text('Mulai demo'),
                            ),
                          ],
                        ),
                  ),
            ],
          ),
        ),
      ),
    ),
  );
}
