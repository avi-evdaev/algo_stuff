"""Figures for the "Algo Stuff" site, drawn with ManimGL (static final frames).

Render one with:  manimgl scenes.py ClassesFig -w -s --hd -c "#FFFFFF"   (see render.sh)
White background and dark text, to match the site (css/site.css): the manim color names used below are
redefined with darker values, because the default palette is made for a dark background.
Thick strokes, translucent fills, Tex (Computer Modern) for all labels.
"""
import math
import re
from pathlib import Path

import numpy as np
from manimlib import *

SITE = Path(__file__).resolve().parent.parent

# Light theme (the white background itself is the -c flag in render.sh). These replace the names imported from manimlib, in this file only.
WHITE = "#111111"     # the "ink" color: manim's name for its default text color
GREY_A = "#3D3D3D"
GREY_B = "#666666"
GREY_D = "#DCDCDC"    # grid lines
BLUE_C = "#1558A8"
TEAL_C = "#0B6E6E"
GREEN_C = "#2B7A3D"
YELLOW_D = "#B36B00"
GOLD_C = "#8A5A00"
RED_C = "#C0341D"
MAROON_C = "#A8325A"
PURPLE_B = "#6B3FA0"
PURPLE_C = "#6B3FA0"


# ---------------------------------------------------------------- helpers
def T(text, size=36, color=WHITE):
    """Plain text label typeset with LaTeX (\\text), so it matches the math font."""
    text = text.replace("&", r"\&").replace("%", r"\%").replace("#", r"\#")
    m = Tex(r"\text{" + text + "}", font_size=size)
    m.set_color(color)
    return m


def M(tex, size=36, color=WHITE):
    m = Tex(tex, font_size=size)
    m.set_color(color)
    return m


def region(shape, color, opacity=0.18, width=6):
    shape.set_stroke(color, width)
    shape.set_fill(color, opacity)
    return shape


def box(w, h, color, opacity=0.18, radius=0.25, width=5):
    return region(RoundedRectangle(width=w, height=h, corner_radius=radius), color, opacity, width)


def arrow(a, b, color=WHITE, thickness=5):
    return Arrow(a, b, buff=0, thickness=thickness, fill_color=color, color=color)


def stack(*mobs, gap=0.18, align=ORIGIN):
    return VGroup(*mobs).arrange(DOWN, buff=gap)


def load_problems():
    """Read name / complexityClass from data/problems/*.js (classic model)."""
    out = []
    for f in sorted((SITE / "data" / "problems").glob("*.js")):
        src = f.read_text()
        name = re.search(r"^\s*name:\s*'((?:[^'\\]|\\.)*)'", src, re.M)
        cls = re.search(r"^\s*complexityClass:\s*'([^']*)'", src, re.M)
        view = re.search(r"^\s*view:\s*'([^']*)'", src, re.M)
        if name and cls and (view is None or view.group(1) == "classic"):
            out.append((name.group(1).replace("\\'", "'"), cls.group(1)))
    return out


# ------------------------------------------------------- 1. complexity classes
class ClassesFig(Scene):
    def construct(self):
        probs = load_problems()
        zone = {}
        for name, cls in probs:
            if cls != "none":
                zone.setdefault(cls, []).append(name)

        def lines(names, size, skip="0.55em"):
            """One Tex block, one problem per line, consistent baseline spacing, left aligned."""
            body = (r"\\[" + skip + "]").join(r"\text{" + n.replace("&", r"\&") + "}" for n in names)
            return M(r"\begin{array}{l}" + body + r"\end{array}", size)

        cy = 0.35
        np_c, nph_c = LEFT * 1.3 + UP * cy, RIGHT * 3.75 + UP * cy
        np_e = region(Ellipse(width=11.4, height=6.8), BLUE_C, 0.16).move_to(np_c)
        nph_e = region(Ellipse(width=6.2, height=6.8), RED_C, 0.16).move_to(nph_c)
        p_c = LEFT * 3.25 + UP * 0.75
        p_e = region(Ellipse(width=6.8, height=4.5), GREEN_C, 0.26).move_to(p_c)
        self.add(np_e, nph_e, p_e)

        # class names
        self.add(T("NP", 48, BLUE_C).move_to(LEFT * 1.3 + UP * 3.0))
        self.add(T("NP-hard", 42, RED_C).move_to(RIGHT * 5.62 + UP * 0.35))
        self.add(T("P", 52, GREEN_C).move_to(p_c + UP * 1.8))
        self.add(T("NP-complete", 38, PURPLE_B).move_to(RIGHT * 2.55 + UP * 1.25))
        ni = T("NP-intermediate", 36, GOLD_C).move_to(LEFT * 3.0 + DOWN * 2.35)
        self.add(ni)

        # problems of the site, in their zone (names read from data/problems/*.js)
        pn = zone.get("P", [])
        half = (len(pn) + 1) // 2
        cols = VGroup(lines(pn[:half], 29, "0.42em"), lines(pn[half:], 29, "0.42em")).arrange(RIGHT, buff=0.45, aligned_edge=UP)
        cols.move_to(p_c + RIGHT * 0.0 + UP * 0.05)
        self.add(cols)

        self.add(lines(zone.get("NP-complete", []), 36).move_to(RIGHT * 2.55 + UP * 0.2))
        if zone.get("NP-hard"):
            self.add(lines(zone["NP-hard"], 32).move_to(RIGHT * 5.55 + UP * 0.8))
        if zone.get("NP-intermediate"):
            self.add(lines(zone["NP-intermediate"], 32).next_to(ni, DOWN, buff=0.15))

        note = T("Decision version of each problem, assuming ", 32, GREY_B)
        note2 = M(r"P \neq NP", 36, GREY_B)
        VGroup(note, note2).arrange(RIGHT, buff=0.12, aligned_edge=DOWN).move_to(DOWN * 3.65)
        self.add(note, note2)


# ------------------------------------------------------------- 2. running time
class RunningTimeFig(Scene):
    def construct(self):
        # Nested regions of running-time bounds: strong inside weak inside "polynomial in the
        # values". The part of the outer region outside "weak" is the exponential-in-L part.
        wc = LEFT * 2.2  # x center of the nested boxes
        outer = box(13.4, 6.3, GOLD_C, 0.12, 0.45).move_to(UP * 0.55)
        weak = box(8.3, 4.95, BLUE_C, 0.16, 0.4).move_to(wc + UP * 0.35)
        strong = box(6.2, 2.5, GREEN_C, 0.24, 0.35).move_to(wc + UP * 0.45)
        self.add(outer, weak, strong)

        # region titles
        t_out = VGroup(T("Pseudo-polynomial", 40, GOLD_C),
                       T("polynomial in the numeric values", 30, GREY_A)).arrange(RIGHT, buff=0.35, aligned_edge=DOWN)
        t_out.move_to(outer.get_top() + DOWN * 0.45).align_to(outer, LEFT).shift(RIGHT * 0.4)
        t_weak = VGroup(T("Weakly polynomial", 40, BLUE_C),
                        VGroup(T("polynomial in the bit length ", 30, GREY_A), M(r"L", 32, GREY_A)
                               ).arrange(RIGHT, buff=0.08, aligned_edge=DOWN)
                        ).arrange(DOWN, buff=0.1, aligned_edge=LEFT)
        t_weak.move_to(weak.get_corner(UL) + RIGHT * 0.35 + DOWN * 0.2, aligned_edge=UL)
        self.add(t_out, t_weak)

        # strongly polynomial: title + examples
        t_str = T("Strongly polynomial", 38, GREEN_C)
        r1 = VGroup(T("Edmonds-Karp", 30), M(r"O(nm^2)", 32)).arrange(RIGHT, buff=0.25)
        r2 = T("Dijkstra, Kruskal", 30)
        r3 = VGroup(T("Karp's min mean cycle", 30), M(r"O(nm)", 32)).arrange(RIGHT, buff=0.25)
        g = VGroup(t_str, r1, r2, r3).arrange(DOWN, buff=0.17)
        g.move_to(strong)
        self.add(g)

        # weakly polynomial, not strongly
        w1 = T("Min mean cycle by binary search", 30)
        w2 = M(r"O(nm\log(nM))", 32)
        gw = VGroup(w1, w2).arrange(DOWN, buff=0.12)
        gw.move_to(wc + DOWN * 1.6)
        self.add(gw)

        # polynomial in the values, exponential in L
        head = VGroup(T("polynomial in value,", 30, GREY_A),
                      VGroup(T("exponential in ", 30, GREY_A), M(r"L", 32, GREY_A)
                             ).arrange(RIGHT, buff=0.08, aligned_edge=DOWN)
                      ).arrange(DOWN, buff=0.1)
        ff = VGroup(T("Ford-Fulkerson", 32), M(r"O(m\,|f^*|)", 34)).arrange(DOWN, buff=0.12)
        ks = VGroup(T("Knapsack", 32), M(r"O(nW)", 34)).arrange(DOWN, buff=0.12)
        right = VGroup(head, ff, ks).arrange(DOWN, buff=0.5)
        right.move_to(RIGHT * 4.35 + UP * 0.2)
        self.add(right)

        # footer
        note = VGroup(T("Strongly polynomial", 32, GREEN_C), M(r"\Rightarrow", 34),
                      T("weakly polynomial", 32, BLUE_C)).arrange(RIGHT, buff=0.25)
        note2 = VGroup(T("Pseudo-polynomial is polynomial time only when the numbers are bounded by a polynomial in ", 27, GREY_A),
                       M(r"L", 29, GREY_A)).arrange(RIGHT, buff=0.08, aligned_edge=DOWN)
        VGroup(note, note2).arrange(DOWN, buff=0.14).move_to(DOWN * 3.5)
        self.add(note, note2)


# ----------------------------------------------------------- 3. amplification curves
class AmpCurvesFig(Scene):
    def construct(self):
        c = 1e-6
        # verified numbers
        t_geo = math.ceil(math.log(1 / c, 2))
        t_chernoff = math.ceil(72 * math.log(1 / c))
        t_cheb = math.ceil(9 / c)
        assert (t_geo, t_chernoff, t_cheb) == (20, 995, 9_000_000)
        assert 0.5 ** t_geo <= c < 0.5 ** (t_geo - 1)
        assert math.exp(-t_chernoff / 72) <= c < math.exp(-(t_chernoff - 1) / 72)

        XMAX, YMIN = 7.4, -7.0
        axes = Axes(
            x_range=[0, XMAX, 1], y_range=[YMIN, 0, 1],
            width=7.2, height=5.5,
            axis_config=dict(stroke_color=GREY_B, stroke_width=4, include_tip=False,
                             include_ticks=False),
        )
        axes.move_to(LEFT * 1.95 + UP * 0.2)
        self.add(axes)

        # grid and tick labels 10^k
        for k in range(0, 8):
            x = axes.c2p(k, 0)[0]
            self.add(Line(axes.c2p(k, 0), axes.c2p(k, YMIN), stroke_color=GREY_D, stroke_width=1.5))
            self.add(Line(axes.c2p(k, YMIN), axes.c2p(k, YMIN) + DOWN * 0.12, stroke_color=GREY_B, stroke_width=4))
            lab = M(r"10^{%d}" % k, 30, GREY_A).next_to(axes.c2p(k, YMIN), DOWN, buff=0.18)
            self.add(lab)
        for k in range(0, 8):
            self.add(Line(axes.c2p(0, -k), axes.c2p(XMAX, -k), stroke_color=GREY_D, stroke_width=1.5))
            self.add(Line(axes.c2p(0, -k), axes.c2p(0, -k) + LEFT * 0.12, stroke_color=GREY_B, stroke_width=4))
            lab = M(r"10^{-%d}" % k if k else r"1", 30, GREY_A).next_to(axes.c2p(0, -k), LEFT, buff=0.2)
            self.add(lab)
        xl = VGroup(T("number of runs ", 34, GREY_A), M(r"t", 36, GREY_A)).arrange(RIGHT, buff=0.1)
        xl.next_to(axes, DOWN, buff=0.78)
        yl = VGroup(T("failure probability", 34, GREY_A)).rotate(PI / 2)
        yl.next_to(axes, LEFT, buff=0.95)
        self.add(xl, yl)

        GEO, CHE, CHB = GREEN_C, BLUE_C, YELLOW_D

        def curve(f_logy, x0, x1, color):
            # f_logy: log10(t) -> log10(failure)
            return axes.get_graph(f_logy, x_range=[x0, x1, 0.01]).set_stroke(color, 7)

        def geo(x):
            return -(10 ** x) * math.log10(2)

        def che(x):
            return -(10 ** x) / (72 * math.log(10))

        def chb(x):
            return min(0.0, math.log10(9) - x)

        def end_at(f, ymin, lo, hi):
            for _ in range(60):  # bisection: where f(x) = ymin
                mid = (lo + hi) / 2
                if f(mid) > ymin:
                    lo = mid
                else:
                    hi = mid
            return hi

        x_geo_end = end_at(geo, YMIN, 0, 3)
        x_che_end = end_at(che, YMIN, 0, 4)
        g1 = curve(geo, 0, x_geo_end, GEO)
        g2 = curve(che, 0, x_che_end, CHE)
        g3 = curve(chb, 0, XMAX, CHB)
        # draw Chebyshev first so the faster curves sit on top
        self.add(g3, g2, g1)

        # target line c = 1e-6
        tl = DashedLine(axes.c2p(0, -6), axes.c2p(XMAX, -6), stroke_color=RED_C, stroke_width=5, dash_length=0.18)
        self.add(tl)
        tlab = M(r"c = 10^{-6}", 32, RED_C)
        tlab.move_to(axes.c2p(4.7, -6) + UP * 0.32)
        self.add(tlab)

        # crossings: dot on the dashed line + the t value next to it
        for t, color in [(t_geo, GEO), (t_chernoff, CHE), (t_cheb, CHB)]:
            p = axes.c2p(math.log10(t), -6)
            self.add(Dot(p, radius=0.11, fill_color=color, stroke_color=WHITE, stroke_width=2.5))
        self.add(M(r"t = 20", 32, GEO).move_to(axes.c2p(math.log10(20), -6) + DOWN * 0.42 + RIGHT * 0.62),
                 M(r"t = 995", 32, CHE).move_to(axes.c2p(math.log10(995), -6) + DOWN * 0.42 + RIGHT * 0.7),
                 M(r"t = 9{,}000{,}000", 32, CHB).move_to(axes.c2p(math.log10(9e6), -6) + DOWN * 0.45 + LEFT * 1.25))

        # legend on the right
        def entry(color, title, formula, sub):
            sw = Line(LEFT * 0.35, RIGHT * 0.35, stroke_color=color, stroke_width=8)
            col = VGroup(T(title, 30), M(formula, 34, color), M(sub, 28, GREY_B)
                         ).arrange(DOWN, buff=0.1, aligned_edge=LEFT)
            return VGroup(sw, col).arrange(RIGHT, buff=0.25, aligned_edge=UP)

        legend = VGroup(
            entry(GEO, "Geometric, one-sided", r"(1/2)^t", r"p = 1/2"),
            entry(CHE, "Majority vote, Chernoff", r"e^{-t/72} = e^{-\varepsilon^2 t/2}",
                  r"p = 2/3,\ \varepsilon = 1/6"),
            entry(CHB, "Majority vote, Chebyshev", r"\frac{9}{t} = \frac{1}{4\varepsilon^2 t}",
                  r"p = 2/3,\ \varepsilon = 1/6"),
        ).arrange(DOWN, buff=0.55, aligned_edge=LEFT)
        legend.move_to(RIGHT * 4.6 + UP * 0.3)
        self.add(legend)


# ------------------------------------------------------------- 4. which case
class AmpCasesFig(Scene):
    def construct(self):
        C1, C2, C3, C4 = GREEN_C, TEAL_C, BLUE_C, PURPLE_C
        qx = -4.1
        rows = [2.75, 0.92, -0.92, -2.75]

        def question(txt, y):
            t = T(txt, 33)
            b = box(5.45, 1.2, GREY_B, 0.14, 0.3, 5)
            g = VGroup(b, t)
            g.move_to([qx, y, 0])
            return g

        q1 = question("Efficient checker for one run?", rows[0])
        q2 = question("Decision problem (True / False)?", rows[1])
        q3 = question("One-sided or two-sided error?", rows[2])

        def case(title, l1, l2, color, y):
            a = T(title, 38, color)
            b = l1 if isinstance(l1, Mobject) else T(l1, 30)
            c = l2 if isinstance(l2, Mobject) else T(l2, 30)
            col = VGroup(a, b, c).arrange(DOWN, buff=0.12, aligned_edge=LEFT)
            bx = box(5.6, 1.65, color, 0.22, 0.25, 6)
            col.move_to(bx).align_to(bx, LEFT).shift(RIGHT * 0.3)
            g = VGroup(bx, col)
            g.move_to([4.0, y, 0])
            return g

        fail = lambda: VGroup(T("failure ", 30), M(r"(1-p)^t", 32)).arrange(RIGHT, buff=0.1)
        c1 = case("Case 1", "repeat until the checker accepts", fail(), C1, rows[0])
        c4 = case("Case 4", "plurality / median vote, as Case 3", "otherwise: no general method", C4, rows[1])
        c2 = case("Case 2", "up to $t$ runs, first False wins", fail(), C2, rows[2])
        c3 = case("Case 3", "majority vote of $t$ runs",
                  VGroup(M(r"e^{-\varepsilon^2 t/2}", 32), T(" or ", 28), M(r"1/(4\varepsilon^2 t)", 32)
                         ).arrange(RIGHT, buff=0.15), C3, rows[3])
        self.add(q1, q2, q3, c1, c2, c3, c4)

        def lab(txt, pos, color=GREY_A):
            m = T(txt, 30, color)
            m.move_to(pos)
            return m

        def right_arrow(q, c, txt, color):
            a = arrow(q.get_right() + RIGHT * 0.1, c.get_left() + LEFT * 0.1, color)
            self.add(a)
            self.add(lab(txt, a.get_center() + UP * 0.33, color))

        def down_arrow(qa, qb, txt):
            a = arrow(qa.get_bottom() + DOWN * 0.08, qb.get_top() + UP * 0.08, GREY_A)
            self.add(a)
            self.add(lab(txt, a.get_center() + RIGHT * 0.45))

        right_arrow(q1, c1, "yes", C1)
        down_arrow(q1, q2, "no")
        right_arrow(q2, c4, "no", C4)
        down_arrow(q2, q3, "yes")
        right_arrow(q3, c2, "one-sided", C2)

        # two-sided: down from Q3, then right into Case 3
        p0 = q3.get_bottom() + DOWN * 0.08
        corner = np.array([qx, rows[3], 0])
        self.add(Line(p0, corner, stroke_color=C3, stroke_width=6))
        self.add(arrow(corner, c3.get_left() + LEFT * 0.1, C3))
        self.add(lab("two-sided", np.array([qx + 2.6, rows[3] + 0.33, 0]), C3))


# ------------------------------------------------------------- 5. Las Vegas <-> Monte Carlo
class LvMcFig(Scene):
    def construct(self):
        LV, MC = BLUE_C, MAROON_C
        bw, bh, bx = 3.9, 3.2, 4.85

        def algo_box(title, l1, l2, color, x):
            t = T(title, 42, color)
            a, b = l1, l2
            col = VGroup(t, a, b).arrange(DOWN, buff=0.2)
            bg = box(bw, bh, color, 0.2, 0.3, 6)
            col.move_to(bg)
            return VGroup(bg, col).move_to([x, 0.0, 0])

        lv = algo_box("Las Vegas", T("always correct", 32), T("random running time", 32), LV, -bx)
        mc = algo_box("Monte Carlo", T("fixed running time", 32), T("may answer wrong", 32), MC, bx)
        self.add(lv, mc)

        gx0, gx1 = -bx + bw / 2 + 0.15, bx - bw / 2 - 0.15  # gap between the boxes (x range)
        cx = 0.0

        # top arrow: Las Vegas -> Monte Carlo
        y1 = 1.3
        self.add(arrow([gx0, y1, 0], [gx1, y1, 0], LV))
        top = VGroup(
            M(r"\text{run } A\text{, stop after } 2T \text{ steps}", 34),
            Tex(r"\text{Markov: } \Pr[R \ge 2T] \le \tfrac12", font_size=32).set_color(GREY_A),
            Tex(r"\Rightarrow\ \text{error} \le \tfrac12", font_size=34).set_color(LV),
        ).arrange(DOWN, buff=0.2)
        top.move_to([cx, y1 + 0.4 + top.get_height() / 2, 0])
        self.add(top)

        # bottom arrow: Monte Carlo -> Las Vegas
        y2 = -1.3
        self.add(arrow([gx1, y2, 0], [gx0, y2, 0], MC))
        bot = VGroup(
            M(r"\text{repeat: run } A\text{, check the answer,}", 34),
            T("until the checker accepts", 34),
            Tex(r"\text{always correct, } \mathbb{E}[\text{time}] \le (T+V)/p", font_size=32).set_color(GREY_A),
        ).arrange(DOWN, buff=0.2)
        bot.move_to([cx, y2 - 0.4 - bot.get_height() / 2, 0])
        self.add(bot)
        self.add(T("needs a checker", 32, MC).move_to([cx, y2 + 0.4, 0]))
