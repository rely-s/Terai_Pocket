import 'scroll_motion.dart';
import 'motion.dart';
import 'package:flutter/material.dart';
import '../core/demo.dart';

const brand = Color(0xff30258b),
    accent = Color(0xff6757de),
    canvas = Color(0xfff7f8fc),
    ink = Color(0xff171b2d),
    muted = Color(0xff5d6476),
    line = Color(0xffe2e5ee),
    good = Color(0xff167653),
    bad = Color(0xffb4233a);
const gap = SizedBox(height: 12);
const title = TextStyle(fontSize: 18, fontWeight: FontWeight.w700);
Widget panel(List<Widget> children, {bool hero = false, Key? key}) =>
    ScrollEntrance(
      key: key,
      child: Padding(
        padding: const EdgeInsets.only(bottom: 16),
        child: LightCard(
          hero: hero,
          child: Container(
            width: double.infinity,

            decoration: BoxDecoration(
              color: Colors.white,
              border: Border.all(color: line),
              borderRadius: BorderRadius.circular(16),
              gradient:
                  hero
                      ? const LinearGradient(colors: [brand, Color(0xff5142bd)])
                      : null,
            ),
            child: Stack(
              children: [
                if (hero) const Positioned.fill(child: RidgeBackdrop()),
                Padding(
                  padding: const EdgeInsets.all(18),
                  child: DefaultTextStyle.merge(
                    style: TextStyle(color: hero ? Colors.white : ink),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: children,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
Widget field(
  String label,
  String value,
  ValueChanged<String> change, {
  bool numeric = false,
}) => Padding(
  padding: const EdgeInsets.only(bottom: 14),
  child: TextFormField(
    initialValue: value,
    onChanged: change,
    keyboardType: numeric ? TextInputType.number : TextInputType.text,
    decoration: InputDecoration(
      labelText: label,
      border: const OutlineInputBorder(),
    ),
  ),
);
Widget pick(
  String label,
  String value,
  List<String> values,
  ValueChanged<String> change,
) => Padding(
  padding: const EdgeInsets.only(bottom: 14),
  child: DropdownButtonFormField<String>(
    isExpanded: true,
    value: values.contains(value) ? value : null,
    decoration: InputDecoration(
      labelText: label,
      border: const OutlineInputBorder(),
    ),
    items: [for (final v in values) DropdownMenuItem(value: v, child: Text(v))],
    onChanged: (v) => change(v!),
  ),
);
Widget draft(
  Entry r,
  List<String> wallets,
  VoidCallback refresh,
  VoidCallback remove,
) => panel([
  const Text('Periksa draf', style: title),
  gap,
  field('Nama', r.name, (s) => r.name = s),
  field(
    'Nominal (Rp)',
    r.amount == 0 ? '' : '${r.amount}',
    (s) => r.amount = int.tryParse(s) ?? 0,
    numeric: true,
  ),
  pick('Jenis / kategori', r.category, categories, (s) {
    r.category = s;
    refresh();
  }),
  pick('Pocket', r.wallet, wallets, (s) {
    r.wallet = s;
    r.to = '';
    refresh();
  }),
  if (r.transfer)
    pick(
      'Tujuan',
      r.to,
      wallets.where((w) => w != r.wallet).toList(),
      (s) => r.to = s,
    ),
  field(
    'Tanggal Desember (1–25)',
    '${r.day}',
    (s) => r.day = int.tryParse(s) ?? 0,
    numeric: true,
  ),
  TextButton(onPressed: remove, child: const Text('Hapus draf')),
], key: ObjectKey(r));
