import 'package:flutter/material.dart';
import '../shared/widgets.dart';
import '../core/demo.dart';

const lavender = Color(0xffefedff);
const headline = TextStyle(
  fontSize: 24,
  fontWeight: FontWeight.w700,
  letterSpacing: -.9,
);
const caption = TextStyle(fontSize: 12, color: muted);
const strong = TextStyle(fontWeight: FontWeight.w700, fontSize: 14);
Widget dashboardHeader(VoidCallback settings) => Material(
  color: Colors.white,
  child: Padding(
    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
    child: Row(
      children: [
        const Icon(Icons.calendar_month_outlined, size: 18, color: muted),
        const SizedBox(width: 5),
        const Expanded(
          child: FittedBox(
            fit: BoxFit.scaleDown,
            alignment: Alignment.centerLeft,
            child: Text('25 Des 2026 · WIB', style: caption),
          ),
        ),
        Flexible(
          child: FittedBox(
            fit: BoxFit.scaleDown,
            child: Container(
              padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 9),
              decoration: BoxDecoration(
                color: lavender,
                borderRadius: BorderRadius.circular(40),
              ),
              child: const Text(
                'Demo · Data sintetis',
                style: TextStyle(
                  fontSize: 11,
                  color: brand,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ),
        ),
        IconButton(
          tooltip: 'Pengaturan',
          onPressed: settings,
          icon: const CircleAvatar(
            backgroundColor: Color(0xffded9ff),
            child: Text(
              'RA',
              style: TextStyle(
                color: brand,
                fontWeight: FontWeight.bold,
                fontSize: 14,
              ),
            ),
          ),
        ),
      ],
    ),
  ),
);

Widget homeIntro(VoidCallback manual, VoidCallback ai) => Column(
  crossAxisAlignment: CrossAxisAlignment.start,
  children: [
    const Text('Halo, Rely', style: headline),
    const SizedBox(height: 3),
    const Text(
      'Ini ringkasan keuanganmu bulan Desember.',
      style: TextStyle(color: muted),
    ),
    const SizedBox(height: 8),
    Wrap(
      spacing: 8,
      runSpacing: 6,
      children: [
        TextButton.icon(
          onPressed: ai,
          icon: const Icon(Icons.auto_awesome_outlined, size: 19),
          label: const Text('Terai AI'),
        ),
        FilledButton.icon(
          onPressed: manual,
          icon: const Icon(Icons.add),
          label: const Text('Catat transaksi'),
        ),
      ],
    ),
    const SizedBox(height: 16),
  ],
);

Widget balanceCard(
  Demo d,
  String Function(int?) money,
  bool masked,
  VoidCallback toggle,
  VoidCallback pockets,
) {
  Widget flow(String label, int amount) => Expanded(
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(fontSize: 13)),
        const SizedBox(height: 4),
        FittedBox(
          fit: BoxFit.scaleDown,
          child: Text(money(amount), style: strong),
        ),
      ],
    ),
  );
  return panel([
    Row(
      children: [
        const Text('Total saldo'),
        IconButton(
          tooltip: masked ? 'Tampilkan saldo' : 'Sembunyikan saldo',
          onPressed: toggle,
          icon: Icon(
            masked ? Icons.visibility_off_outlined : Icons.visibility_outlined,
            size: 19,
            color: Colors.white,
          ),
        ),
      ],
    ),
    AnimatedSwitcher(
      duration: const Duration(milliseconds: 180),
      child: FittedBox(
        key: ValueKey(masked),
        fit: BoxFit.scaleDown,
        child: Text(
          money(d.total),
          style: const TextStyle(
            fontSize: 30,
            fontWeight: FontWeight.w700,
            letterSpacing: -1,
          ),
        ),
      ),
    ),
    TextButton.icon(
      onPressed: pockets,
      style: TextButton.styleFrom(
        foregroundColor: Colors.white,
        padding: EdgeInsets.zero,
      ),
      label: const Icon(Icons.north_east, size: 17),
      icon: Text('${d.opening.length} pocket', style: strong),
    ),
    const SizedBox(height: 18),
    const Divider(color: Colors.white30),
    gap,
    Row(
      children: [
        flow('Pemasukan', d.sum(true)),
        const SizedBox(width: 8),
        flow('Pengeluaran', d.sum(false)),
      ],
    ),
  ], hero: true);
}

class DailyCard extends StatefulWidget {
  final Demo data;
  final String Function(int?) money;
  final VoidCallback? simulate;
  const DailyCard(this.data, this.money, {this.simulate, super.key});
  @override
  State<DailyCard> createState() => _DailyCardState();
}

class _DailyCardState extends State<DailyCard> {
  bool details = false;
  @override
  Widget build(BuildContext context) {
    final d = widget.data, money = widget.money;
    final speed =
        MediaQuery.disableAnimationsOf(context)
            ? Duration.zero
            : const Duration(milliseconds: 260);
    return panel([
      const Row(
        children: [
          Icon(Icons.calendar_today_outlined, color: accent, size: 19),
          SizedBox(width: 10),
          Expanded(child: Text('Batas belanja harian', style: title)),
        ],
      ),
      gap,
      Wrap(
        crossAxisAlignment: WrapCrossAlignment.center,
        children: [
          Text(money(d.daily()), style: headline),
          const Text(' / hari', style: TextStyle(color: muted)),
        ],
      ),
      Text(
        '${d.days} hari menuju pemasukan berikutnya',
        style: const TextStyle(color: muted),
      ),
      TextButton.icon(
        style: TextButton.styleFrom(padding: EdgeInsets.zero),
        onPressed: () => setState(() => details = !details),
        icon: AnimatedRotation(
          turns: details ? .25 : 0,
          duration: speed,
          child: const Icon(Icons.arrow_right),
        ),
        label: const Text('Rincian perhitungan'),
      ),
      AnimatedSize(
        alignment: Alignment.topCenter,
        duration: speed,
        curve: Curves.easeOutCubic,
        child:
            details
                ? Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Text(
                    'Saldo dikurangi kos ${money(d.rent)}, target ${money(d.reserve)} dan cadangan ${money(d.data["buffer"])}. Estimasi demo.',
                  ),
                )
                : const SizedBox(width: double.infinity),
      ),
      if (d.free < 0) Text('Defisit ${money(-d.free)}'),
      if (widget.simulate != null)
        SizedBox(
          width: double.infinity,
          child: FilledButton.tonal(
            onPressed: widget.simulate,
            style: FilledButton.styleFrom(
              backgroundColor: lavender,
              foregroundColor: brand,
              padding: const EdgeInsets.symmetric(horizontal: 8),
            ),
            child: const Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Flexible(child: Text('Coba simulasi')),
                SizedBox(width: 8),
                Icon(Icons.arrow_forward, size: 19),
              ],
            ),
          ),
        ),
    ]);
  }
}

Widget activityTile(Entry r, String amount, VoidCallback show) {
  final (icon, color) = switch (r.category) {
    'Makanan' => (Icons.restaurant, good),
    'Transportasi' => (Icons.directions_car_outlined, Color(0xff925a15)),
    'Pendapatan' => (Icons.south_west, good),
    'Transfer' => (Icons.swap_horiz, brand),
    _ => (Icons.shopping_bag_outlined, accent),
  };
  return Material(
    color: Colors.transparent,
    child: InkWell(
      onTap: show,
      borderRadius: BorderRadius.circular(10),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 13),
        child: Row(
          children: [
            if (amount.length < 14) ...[
              Container(
                width: 34,
                height: 36,
                decoration: BoxDecoration(
                  color: color.withAlpha(26),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Icon(icon, color: color, size: 18),
              ),
              const SizedBox(width: 8),
            ],
            Expanded(
              flex: 3,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(r.name, style: strong),
                  Text(
                    '${r.day} Des · ${r.wallet} · ${r.category}',
                    style: caption,
                  ),
                ],
              ),
            ),
            const SizedBox(width: 6),
            Flexible(
              flex: 2,
              child: FittedBox(
                fit: BoxFit.scaleDown,
                child: Text(
                  '${r.income
                      ? "+"
                      : r.transfer
                      ? ""
                      : "−"}$amount',
                  style: strong.copyWith(color: r.income ? good : ink),
                ),
              ),
            ),
          ],
        ),
      ),
    ),
  );
}

class PocketNav extends StatelessWidget {
  final int index;
  final ValueChanged<int> select;
  const PocketNav(this.index, this.select, {super.key});
  static const labels = ['Home', 'Riwayat', 'Terai AI', 'Pocket', 'Rencana'];
  static const icons = [
    Icons.dashboard_outlined,
    Icons.swap_horiz,
    Icons.auto_awesome_outlined,
    Icons.account_balance_wallet_outlined,
    Icons.layers_outlined,
  ];
  @override
  Widget build(BuildContext context) {
    final speed =
        MediaQuery.disableAnimationsOf(context)
            ? Duration.zero
            : const Duration(milliseconds: 240);
    return Material(
      color: Colors.white,
      elevation: 6,
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 4),
        child: Row(
          children: [
            for (int i = 0; i < labels.length; i++)
              Expanded(
                child: Semantics(
                  selected: index == i,
                  button: true,
                  child: InkWell(
                    onTap: () => select(i),
                    borderRadius: BorderRadius.circular(10),
                    child: AnimatedContainer(
                      duration: speed,
                      curve: Curves.easeOutCubic,
                      margin: const EdgeInsets.symmetric(horizontal: 1),
                      padding: const EdgeInsets.symmetric(vertical: 7),
                      decoration: BoxDecoration(
                        color:
                            i == 2
                                ? brand
                                : index == i
                                ? lavender
                                : Colors.white,
                        borderRadius: BorderRadius.circular(10),
                        border: Border(
                          bottom: BorderSide(
                            color: index == i ? accent : Colors.transparent,
                            width: 3,
                          ),
                        ),
                      ),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          AnimatedScale(
                            scale: index == i ? 1.1 : 1,
                            duration: speed,
                            child: Icon(
                              icons[i],
                              color: i == 2 ? Colors.white : brand,
                              size: 20,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            labels[i],
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: i == 2 ? Colors.white : brand,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
