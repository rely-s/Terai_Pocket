import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../shared/widgets.dart';
import '../core/demo.dart';

typedef Turn = ({String text, bool mine});

class Chat extends StatefulWidget {
  final List<Turn> turns;
  final void Function(String) send;
  final bool drafting;
  const Chat({
    super.key,
    required this.turns,
    required this.send,
    required this.drafting,
  });
  @override
  State<Chat> createState() => _Chat();
}

class _Chat extends State<Chat> {
  static const channel = MethodChannel('terai/dictation');
  final input = TextEditingController();
  final scroll = ScrollController();
  bool listening = false;
  String status = '';
  @override
  void dispose() {
    if (listening) channel.invokeMethod<void>('cancel');
    input.dispose();
    scroll.dispose();
    super.dispose();
  }

  Future<void> dictate() async {
    if (listening) {
      await channel.invokeMethod<void>('stop');
      return;
    }
    setState(() {
      listening = true;
      status = 'Mendengarkan… Ketuk berhenti jika selesai.';
    });
    try {
      final text = await channel.invokeMethod<String>('listen');
      if (!mounted) return;
      if (text != null) {
        final next = '${input.text} $text'.trim();
        input.value = TextEditingValue(
          text: next,
          selection: TextSelection.collapsed(offset: next.length),
        );
        status = 'Periksa transkrip sebelum mengirim.';
      } else {
        status = 'Dikte dibatalkan.';
      }
    } on PlatformException catch (e) {
      status = switch (e.code) {
        'permission' =>
          'Izin mikrofon ditolak. Izinkan lewat pengaturan atau ketik pesan.',
        'unsupported' || 'language' =>
          'Dikte lokal Bahasa Indonesia belum tersedia. Silakan ketik pesan.',
        _ => 'Suara belum terbaca. Coba lagi atau ketik pesan.',
      };
    } finally {
      if (mounted) setState(() => listening = false);
    }
  }

  void submit(String text) {
    if (listening || text.trim().isEmpty) return;
    widget.send(text.trim());
    input.clear();
    setState(() => status = '');
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && scroll.hasClients) {
        scroll.jumpTo(scroll.position.maxScrollExtent);
      }
    });
  }

  @override
  Widget build(BuildContext context) => panel([
    const Text('Percakapan', style: title),
    const Text(
      'Demo lokal · Gunakan contoh fiktif saja.',
      style: TextStyle(color: muted),
    ),
    gap,
    ConstrainedBox(
      constraints: BoxConstraints(
        maxHeight: MediaQuery.sizeOf(context).height * .31,
      ),
      child: SingleChildScrollView(
        controller: scroll,
        child: Column(
          children: [
            for (final turn in <Turn>[
              (
                mine: false,
                text:
                    'Halo, Rely! Mau cek saldo, lihat pengeluaran, atau catat transaksi?',
              ),
              ...widget.turns,
            ])
              Align(
                alignment:
                    turn.mine ? Alignment.centerRight : Alignment.centerLeft,
                child: FractionallySizedBox(
                  widthFactor: .92,
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    margin: const EdgeInsets.only(bottom: 8),
                    decoration: BoxDecoration(
                      color: turn.mine ? brand : canvas,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Text(
                      turn.text,
                      style: TextStyle(color: turn.mine ? Colors.white : ink),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    ),
    if (!widget.drafting) ...[
      Wrap(
        spacing: 8,
        children: [
          ActionChip(
            label: const Text('Cek saldo'),
            onPressed: listening ? null : () => submit('Berapa saldo saya?'),
          ),
          ActionChip(
            label: const Text('Pengeluaran'),
            onPressed:
                listening
                    ? null
                    : () => submit('Berapa pengeluaran bulan ini?'),
          ),
          ActionChip(
            label: const Text('Contoh transaksi'),
            onPressed: listening ? null : () => submit(sample),
          ),
        ],
      ),
      gap,
      TextField(
        controller: input,
        readOnly: listening,
        minLines: 1,
        maxLines: 4,
        decoration: const InputDecoration(
          labelText: 'Pesan untuk Terai',
          hintText: 'Makan 25 ribu tunai',
          border: OutlineInputBorder(),
        ),
      ),
      Row(
        children: [
          if (!kIsWeb)
            IconButton(
              tooltip: listening ? 'Berhenti' : 'Dikte Bahasa Indonesia',
              onPressed: dictate,
              icon: Icon(
                listening ? Icons.stop_circle : Icons.mic_none,
                color: listening ? bad : brand,
              ),
            ),
          const Spacer(),
          FilledButton(
            onPressed: listening ? null : () => submit(input.text),
            child: const Text('Kirim'),
          ),
        ],
      ),
      Semantics(
        liveRegion: true,
        child: Text(
          status.isEmpty
              ? kIsWeb
                  ? 'Demo browser memakai teks. Dikte tersedia di Android yang mendukung.'
                  : 'Mikrofon memakai pengenalan suara di perangkat.'
              : status,
          style: const TextStyle(color: muted, fontSize: 12),
        ),
      ),
    ],
  ]);
}
