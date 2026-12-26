import 'demo.dart';

final _cancel = RegExp(
  r'\b(?:^(batal|batalkan|lupakan|tidak jadi|nggak jadi)$)\b',
);
final _greeting = RegExp(
  r'\b(?:^(hai|halo|hello|hi|hey|hei|pagi|siang|sore|malam|selamat (pagi|siang|sore|malam)|apa kabar)( terai( ai)?)?$)\b',
);
final _thanks = RegExp(
  r'\b(?:^(terima kasih|makasih|thanks)( ya)?( terai)?$)\b',
);
final _help = RegExp(
  r'\b(?:bantuan|bisa apa|apa saja yang|apa yang bisa|cara (pakai|menggunakan|mencatat|catat)|tolong bantu|help|siapa kamu)\b',
);
final _daily = RegExp(
  r'\b(?:batas (belanja|pengeluaran)|anggaran harian|budget harian|boleh (belanja|jajan)|aman (untuk )?(belanja|dibelanjakan)|bisa (belanja|jajan)|per hari)\b',
);
final _balance = RegExp(
  r'\b(?:saldo(ku|nya)?|sisa (uang|dana|duit)(ku)?|(uang|duit)(ku)? (saya |aku )?(tersisa|tinggal|masih|sisa|berapa))\b',
);
final _expense = RegExp(
  r'\b(?:pengeluaran(ku|nya)?|uang keluar|total belanja|habis berapa|keluar berapa|menghabiskan|dihabiskan|biaya makan)\b',
);
final _income = RegExp(
  r'\b(?:pemasukan(ku|nya)?|pendapatan(ku|nya)?|uang masuk)\b',
);
final _summary = RegExp(
  r'\b(?:ringkasan|kondisi keuangan|keuangan(ku)? (saya |aku )?(gimana|bagaimana)|laporan)\b',
);
final _question = RegExp(
  r'\b(?:berapa|apakah|gimana|bagaimana|kenapa|kapan|siapa|apa|cek|lihat|tampilkan|kasih tahu)\b',
);
final _activity = RegExp(
  r'\b(?:beli|bayar|makan|kopi|bensin|ojek|gaji|honor|belanja|jajan|catat)\b',
);
final _past = RegExp(
  r'\b(?:bulan lalu|minggu lalu|minggu ini|tahun ini|besok)\b',
);

class Conversation {
  String pending = '';
  String respond(
    String text,
    Demo d,
    List<Entry> drafts,
    String Function(int?) money,
  ) {
    final q = text
        .toLowerCase()
        .replaceAll(RegExp('[?!.,;:]+'), ' ')
        .trim()
        .replaceAll(RegExp(r'\s+'), ' ');
    const help =
        'Aku bisa cek saldo, pemasukan, pengeluaran, dan batas belanja harian. Untuk mencatat, coba “beli kopi lima belas ribu tunai”.';
    if (_cancel.hasMatch(q)) {
      pending = '';
      return 'Baik, dibatalkan. Saldo tidak berubah.';
    }
    if (_greeting.hasMatch(q)) return 'Halo, Rani! $help';
    if (_thanks.hasMatch(q)) return 'Sama-sama, Rani!';
    if (_help.hasMatch(q)) return help;
    final asking = _question.hasMatch(q) || text.contains('?');
    final wallet =
        d.opening.keys
            .where((w) => q.split(' ').contains(w.toLowerCase()))
            .firstOrNull;
    if (_past.hasMatch(q)) {
      pending = '';
      return 'Data demo hanya mencakup 1–25 Desember 2026.';
    }
    if (_daily.hasMatch(q)) {
      pending = '';
      return d.daily() == null
          ? 'Atur tanggal pemasukan berikutnya dahulu.'
          : 'Estimasi batas belanja harianmu ${money(d.daily())}.';
    }
    if (_balance.hasMatch(q) && !_expense.hasMatch(q)) {
      pending = '';
      return wallet == null
          ? 'Saldo saat ditanya ${money(d.total)}.'
          : 'Saldo $wallet saat ini ${money(d.balance(wallet))}.';
    }
    final expense = _expense.hasMatch(q), income = _income.hasMatch(q);
    if ((asking || !_activity.hasMatch(q)) &&
        (expense || income || _summary.hasMatch(q))) {
      pending = '';
      final day =
          q.contains('hari ini')
              ? 25
              : q.contains('kemarin')
              ? 24
              : null;
      final cat =
          RegExp('makan|kopi').hasMatch(q)
              ? 'Makanan'
              : RegExp('transportasi|bensin|ojek').hasMatch(q)
              ? 'Transportasi'
              : RegExp('hunian|kos').hasMatch(q)
              ? 'Hunian'
              : q.contains('tagihan')
              ? 'Tagihan'
              : q.contains('belanja') && !q.contains('total belanja')
              ? 'Belanja'
              : null;
      final period =
          '${day ?? "1–25"} Desember${wallet == null ? "" : " · $wallet"}';
      int sum(bool incoming) => d.rows
          .where(
            (r) =>
                !r.transfer &&
                r.income == incoming &&
                (day == null || day == r.day) &&
                (wallet == null || wallet == r.wallet) &&
                (incoming || cat == null || cat == r.category),
          )
          .fold<int>(0, (n, r) => n + r.amount);
      if (_summary.hasMatch(q) || expense && income) {
        return '$period · Masuk ${money(sum(true))}, keluar ${money(sum(false))}.';
      }
      return '${income ? "Pemasukan" : "Pengeluaran ${cat ?? ""}"} $period sebesar ${money(sum(income))}.';
    }
    if (asking) return help;
    final source =
        pending.isNotEmpty && !_activity.hasMatch(q) ? '$pending $text' : text;
    drafts.addAll(d.parse(source));
    if (drafts.isNotEmpty) {
      pending = '';
      return 'Ada ${drafts.length} draf. Periksa nominal dan pocket sebelum konfirmasi.';
    }
    if (!RegExp(
          r'\d|ribu|juta|rupiah|kemarin|transfer|top up|\bdan\b',
        ).hasMatch(source.toLowerCase()) &&
        _activity.hasMatch(q)) {
      pending = text;
      return 'Berapa nominalnya? Balas misalnya “lima belas ribu tunai”, atau ketik “batal”.';
    }
    return pending.isNotEmpty
        ? 'Sebutkan nominal beserta satuannya, misalnya “dua puluh ribu tunai”.'
        : 'Aku belum memahami pesan itu. $help';
  }
}
