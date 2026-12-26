import 'package:flutter/material.dart';

// Only listen until this panel first enters the visible part of the list.
class ScrollEntrance extends StatefulWidget {
  const ScrollEntrance({super.key, required this.child});
  final Widget child;
  @override
  State<ScrollEntrance> createState() => _ScrollEntranceState();
}

class _ScrollEntranceState extends State<ScrollEntrance>
    with SingleTickerProviderStateMixin {
  late final AnimationController control = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 360),
    value: 1,
  );
  ScrollPosition? position;
  bool seen = false;
  bool scheduled = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      seen = true;
      detach();
      control.value = 1;
      return;
    }
    if (seen) return;
    detach();
    position = Scrollable.maybeOf(context)?.position;
    position?.addListener(check);
    check();
  }

  void detach() {
    position?.removeListener(check);
    position = null;
  }

  void check() {
    if (scheduled || seen) return;
    scheduled = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      scheduled = false;
      if (!mounted || seen) return;
      final viewport = Scrollable.maybeOf(context)?.context.findRenderObject();
      final box = context.findRenderObject();
      if (viewport is! RenderBox ||
          box is! RenderBox ||
          !box.attached ||
          !box.hasSize) {
        return;
      }
      final top = box.localToGlobal(Offset.zero, ancestor: viewport).dy;
      if (top >= viewport.size.height) {
        if (control.value != 0) control.value = 0;
        return;
      }
      final animate =
          position != null && position!.pixels > 0 && top + box.size.height > 0;
      seen = true;
      detach();
      if (animate) {
        control.forward(from: 0);
      } else {
        control.value = 1;
      }
    });
  }

  @override
  void dispose() {
    detach();
    control.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: control,
    child: widget.child,
    builder: (context, child) {
      final remaining = 1 - Curves.easeOutCubic.transform(control.value);
      return Transform.translate(
        offset: Offset(0, remaining * 16),
        child: Opacity(opacity: 1 - .4 * remaining, child: child),
      );
    },
  );
}

class RidgeBackdrop extends StatelessWidget {
  const RidgeBackdrop({super.key});
  @override
  Widget build(BuildContext context) {
    final scroll =
        MediaQuery.disableAnimationsOf(context)
            ? null
            : Scrollable.maybeOf(context)?.position;
    return IgnorePointer(child: CustomPaint(painter: _Landscape(scroll)));
  }
}

// Repaint only the artwork. The money and controls stay on their original plane.
class _Landscape extends CustomPainter {
  final ScrollPosition? scroll;
  _Landscape(this.scroll) : super(repaint: scroll);
  @override
  void paint(Canvas canvas, Size size) {
    final y =
        scroll == null || !scroll!.hasPixels
            ? 0.0
            : scroll!.pixels.clamp(0.0, size.height);
    final w = size.width, h = size.height;
    canvas.save();
    canvas.clipRRect(
      RRect.fromRectAndRadius(Offset.zero & size, const Radius.circular(16)),
    );
    final rect = Offset.zero & size;
    canvas.drawRect(
      rect,
      Paint()
        ..shader = const LinearGradient(
          colors: [Color(0xff342395), Color(0xff7566ec), Color(0xffc5acff)],
          begin: Alignment.topLeft,
          end: Alignment.centerRight,
        ).createShader(rect),
    );
    canvas.drawCircle(
      Offset(.91 * w, .26 * h + y * .24),
      h * .146,
      Paint()..color = const Color(0xffffeaca),
    );
    final birds =
        Paint()
          ..color = Colors.white70
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.5;
    for (final p in [Offset(.69, .22), Offset(.76, .16), Offset(.63, .27)]) {
      final x = p.dx * w, b = p.dy * h + y * .18;
      canvas.drawPath(
        Path()
          ..moveTo(x, b)
          ..quadraticBezierTo(x + 5, b, x + 8, b + 4)
          ..quadraticBezierTo(x + 12, b, x + 16, b),
        birds,
      );
    }
    void ridge(int color, double speed, List<double> points) {
      final path = Path()..moveTo(0, h);
      for (int i = 0; i < points.length; i += 2) {
        path.lineTo(points[i] * w, points[i + 1] * h + speed * y);
      }
      path.lineTo(w, h);
      path.close();
      canvas.drawPath(path, Paint()..color = Color(color));
    }

    ridge(0xff9382ef, .16, [0, .38, .33, .5, .72, .26, .95, .45, 1, .37]);
    ridge(0xff6e60d8, .12, [0, .48, .45, .56, .82, .36, 1, .46]);
    ridge(0xff5343ba, .07, [0, .57, .28, .38, .69, .63, 1, .37]);
    ridge(0xff3e30a1, .04, [0, .6, .27, .49, .65, .71, 1, .51]);
    ridge(0xff291e7e, .012, [0, .78, .54, .82, 1, .61]);
    canvas.drawRect(
      rect,
      Paint()
        ..shader = const LinearGradient(
          colors: [Color(0xff30258b), Color(0x9930258b), Color(0x0030258b)],
          stops: [0, .38, .78],
        ).createShader(rect),
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(_Landscape old) => old.scroll != scroll;
}
