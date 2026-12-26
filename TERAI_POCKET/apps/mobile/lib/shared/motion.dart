import 'package:flutter/material.dart';

class LightCard extends StatefulWidget {
  final Widget child;
  final bool hero;
  const LightCard({super.key, required this.child, required this.hero});
  @override
  State<LightCard> createState() => _LightCard();
}

class _LightCard extends State<LightCard> {
  Alignment? light;
  void track(PointerEvent e) {
    final size = context.size;
    if (size == null || size.isEmpty) return;
    setState(
      () =>
          light = Alignment(
            2 * e.localPosition.dx / size.width - 1,
            2 * e.localPosition.dy / size.height - 1,
          ),
    );
  }

  void reset(PointerEvent e) {
    if (light != null) setState(() => light = null);
  }

  @override
  Widget build(BuildContext context) {
    final reduced = MediaQuery.disableAnimationsOf(context);
    final point = light ?? Alignment.center;
    final angle =
        reduced
            ? 0.0
            : widget.hero
            ? .035
            : .014;
    return MouseRegion(
      onExit: reset,
      child: Listener(
        onPointerHover: track,
        onPointerDown: track,
        onPointerCancel: reset,
        onPointerUp: reset,
        child: AnimatedContainer(
          duration: Duration(
            milliseconds:
                reduced
                    ? 0
                    : light == null
                    ? 270
                    : 125,
          ),
          curve: Curves.easeOutCubic,
          transformAlignment: Alignment.center,
          transform:
              Matrix4.identity()
                ..setEntry(3, 2, .00075)
                ..rotateX(-point.y * angle)
                ..rotateY(point.x * angle),
          child: Stack(
            children: [
              widget.child,
              Positioned.fill(
                child: IgnorePointer(
                  child: AnimatedOpacity(
                    duration: Duration(milliseconds: reduced ? 0 : 180),
                    opacity: light == null ? 0 : 1,
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(16),
                        gradient: RadialGradient(
                          center: point,
                          radius: .86,
                          colors:
                              widget.hero
                                  ? const [Color(0x30ffffff), Color(0x00ffffff)]
                                  : const [
                                    Color(0x186757de),
                                    Color(0x006757de),
                                  ],
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class FeatureEntrance extends StatelessWidget {
  final Widget child;
  const FeatureEntrance({super.key, required this.child});
  @override
  Widget build(BuildContext context) {
    if (MediaQuery.disableAnimationsOf(context)) return child;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: const Duration(milliseconds: 330),
      curve: Curves.easeOutCubic,
      child: child,
      builder:
          (context, t, body) => ClipRect(
            child: Stack(
              children: [
                Transform.translate(
                  offset: Offset(20 * (1 - t), 5 * (1 - t)),
                  child: Opacity(opacity: .36 + .64 * t, child: body),
                ),
                if (t < 1)
                  Positioned.fill(
                    child: IgnorePointer(
                      child: Opacity(
                        opacity: 1 - t,
                        child: DecoratedBox(
                          decoration: BoxDecoration(
                            gradient: RadialGradient(
                              center: Alignment(-.6 + t, .5 - t),
                              radius: 1.3,
                              colors: const [
                                Color(0x556757de),
                                Color(0x20f7f8fc),
                              ],
                            ),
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
