// Source: lecture notes 5 and lecture slides "Coloring" (slides 13-36).

// A CONGEST algorithm: the only message is a color from {1, ..., 2*Delta}, which fits in O(log n) bits.
CATALOG.algorithms.push({
  id: 'd-color-2delta-congest',
  view: 'distributed',
  problem: 'd-coloring',
  row: 'd-congest',
  source: 'lecture',
  name: 'Randomized 2Δ-coloring',
  constraints: ['Las Vegas', 'with high probability'],
  complexity: String.raw`$O(\log n)$ rounds`,
  summary: String.raw`Every node without a final color picks a random color out of $2\Delta$ and sends it to its neighbors. If no neighbor has the same color, the node keeps it forever; otherwise it tries again in the next round. Every node knows $\Delta$, the maximum degree.`,
  pseudocode: [
    String.raw`\textbf{Initially: } \text{every node } v \text{ is active}`,
    String.raw`\textbf{in each round, every active node } v:`,
    String.raw`    c(v) \gets \text{a uniformly random color from } \{1, \dots, 2\Delta\}`,
    String.raw`    \text{send } c(v) \text{ to all neighbors}`,
    String.raw`    \textbf{if } c(v) \ne c(u) \text{ for every neighbor } u: \quad \triangleright\ c(u) = \text{the last color received from } u`,
    String.raw`        \varphi(v) \gets c(v) \quad \triangleright\ \text{the output of } v`,
    String.raw`        v \text{ becomes inactive}`
  ],
  notes: String.raw`<b>Las Vegas.</b> The output is always a legal coloring. Only the number of rounds is random. <b>Correctness.</b> Let $\{u, v\}$ be an edge. If both nodes stop in the same round, each of them checked that $c(u) \ne c(v)$. If $u$ stops first, its color never changes again, and $v$ stops only with a color different from it. <b>Claim 1.</b> In every round, an active node $v$ becomes inactive with probability at least $1/2$. Proof: the colors of its neighbors are at most $\deg(v) \le \Delta$ of the $2\Delta$ colors, and $v$ picks its color independently of them. So $$\Pr[v \text{ succeeds}] \ge \frac{2\Delta - \Delta}{2\Delta} = \frac{1}{2}.$$ <b>Claim 2.</b> After $4 \log_2 n$ rounds, a given node is still active with probability at most $1/n^4$. Proof: Claim 1 holds in every round, whatever happened before it. So $$\Pr[v \text{ is still active}] \le \left(\frac{1}{2}\right)^{4 \log_2 n} = \frac{1}{n^4}.$$ <b>Running time.</b> By a union bound over the $n$ nodes, $$\Pr[\text{some node is active}] \le \frac{n}{n^4} = \frac{1}{n^3}.$$ So with probability at least $1 - 1/n^3$ the algorithm ends within $4 \log_2 n = O(\log n)$ rounds.`
});

// A CONGEST algorithm: the only message is a color from {1, ..., c}, and c is polynomial in n.
CATALOG.algorithms.push({
  id: 'd-color-reduction-congest',
  view: 'distributed',
  problem: 'd-coloring',
  row: 'd-congest',
  source: 'lecture',
  name: 'Color reduction (Δ+1)-coloring',
  constraints: ['deterministic', 'input: a c-coloring'],
  complexity: String.raw`$O(c - \Delta)$ rounds`,
  summary: String.raw`<b>Input.</b> A legal coloring $\varphi$ of $G$ with $c > \Delta + 1$ colors. Every node $v$ knows its own color $\varphi(v) \in \{1, \dots, c\}$, and the numbers $c$ and $\Delta$. <b>Output.</b> A legal coloring of $G$ with $\Delta + 1$ colors: every node $v$ outputs $\varphi(v) \in \{1, \dots, \Delta + 1\}$. <b>Idea.</b> Remove one color in every round, from the largest down. All the nodes that have the removed color move, in the same round, to the smallest color that is free among their neighbors.`,
  pseudocode: [
    String.raw`\textbf{Input: } \text{a legal } c\text{-coloring } \varphi`,
    String.raw`\textbf{Output: } \text{a legal } (\Delta + 1)\text{-coloring } \varphi`,
    '',
    String.raw`\text{send } \varphi(v) \text{ to all neighbors}`,
    String.raw`\textbf{for } i = c,\ c - 1,\ \dots,\ \Delta + 2: \quad \triangleright\ \text{one round for each color } i`,
    String.raw`    \textbf{if } \varphi(v) = i:`,
    String.raw`        \varphi(v) \gets \min\{x \ge 1 : \varphi(u) \ne x \text{ for every neighbor } u\}`,
    String.raw`        \text{send } \varphi(v) \text{ to all neighbors}`,
    String.raw`\textbf{return } \varphi(v)`
  ],
  notes: String.raw`<b>The new color is at most Δ + 1.</b> A node has at most $\Delta$ neighbors, so they use at most $\Delta$ of the colors $1, \dots, \Delta + 1$, and one of these colors is free. <b>The coloring stays legal.</b> In the round of color $i$, only nodes with color $i$ change. The coloring was legal before the round, so no two of them are neighbors. So when $v$ picks a color that is free among its neighbors, none of these neighbors changes its color in the same round. <b>Running time.</b> The loop has $c - \Delta - 1$ rounds, and one more round is needed at the start to learn the colors of the neighbors. Together $$(c - \Delta - 1) + 1 = c - \Delta \text{ rounds}.$$ <b>Where the input comes from.</b> If the IDs are $1, \dots, n$, they are a legal coloring with $c = n$ colors, because all IDs are different. This gives a $(\Delta + 1)$-coloring in $O(n - \Delta)$ rounds.`
});

// Awerbuch, Goldberg, Luby, Plotkin. A CONGEST algorithm: the only message is a color from {1, ..., Delta + 1}.
// `old` follows the lecture notes ("if the previous color of v is i"): every node changes at most once per iteration.
CATALOG.algorithms.push({
  id: 'd-color-iterative-congest',
  view: 'distributed',
  problem: 'd-coloring',
  row: 'd-congest',
  source: 'lecture',
  name: 'Iterative (Δ+1)-coloring',
  constraints: ['deterministic', 'log N = number of bits in an ID'],
  complexity: String.raw`$O(\Delta \log N)$ rounds`,
  summary: String.raw`<b>Input.</b> Only the IDs: every node $v$ has a unique $ID_v$ of $\log N$ bits, and knows $\log N$ and $\Delta$. No coloring is given. <b>Output.</b> A legal coloring of $G$ with $\Delta + 1$ colors: every node $v$ outputs $\varphi(v) \in \{1, \dots, \Delta + 1\}$. <b>Idea.</b> Start with color $1$ everywhere, and go over the bits of the IDs. In every iteration, two groups of nodes that are already legally colored are merged into one: the group with bit $0$ keeps its colors, and the group with bit $1$ picks new colors.`,
  pseudocode: [
    String.raw`\textbf{Input: } \text{a unique } ID_v \text{ of } \log N \text{ bits}`,
    String.raw`\textbf{Output: } \text{a legal } (\Delta + 1)\text{-coloring } \varphi`,
    '',
    String.raw`\varphi(v) \gets 1`,
    String.raw`\textbf{for } x = 1, \dots, \log N: \quad \triangleright\ \text{one iteration for each bit, from the left}`,
    String.raw`    \textbf{if } \text{bit } x \text{ of } ID_v \text{ is } 1:`,
    String.raw`        \mathit{old} \gets \varphi(v)`,
    String.raw`        \textbf{for } i = 1, \dots, \Delta + 1: \quad \triangleright\ \text{one round for each color } i`,
    String.raw`            \textbf{if } \mathit{old} = i:`,
    String.raw`                \varphi(v) \gets \min\{y \ge 1 : \varphi(u) \ne y \text{ for every neighbor } u\}`,
    String.raw`                \text{send } \varphi(v) \text{ to all neighbors}`,
    String.raw`    \textbf{else}:`,
    String.raw`        \text{wait } \Delta + 1 \text{ rounds} \quad \triangleright\ \text{keep } \varphi(v) \text{, only receive the neighbors' new colors}`,
    String.raw`\textbf{return } \varphi(v)`
  ],
  notes: String.raw`<b>At most Δ + 1 colors.</b> A node has at most $\Delta$ neighbors, so one of the colors $1, \dots, \Delta + 1$ is always free. <b>Claim.</b> For a bit string $s$, let $U_s$ be the set of nodes whose ID ends with $s$. After iteration $x$, the coloring is legal inside $U_s$, for every $s$ of length $\log N - x$. <b>Base.</b> For $x = 0$, $s$ is a complete ID, so $U_s$ has at most one node, and there is nothing to check. <b>Step.</b> Let $s$ have length $\log N - x$. Bit $x$ is the bit just before $s$, so $U_s = U_{0s} \cup U_{1s}$. By the induction hypothesis, both sets are legally colored before iteration $x$. Let $\{u, v\}$ be an edge inside $U_s$. <b>Both in $U_{0s}$.</b> They do not change, so the edge stays legal. <b>One in each.</b> Only the node in $U_{1s}$ changes, and it picks a color different from its neighbor's. <b>Both in $U_{1s}$.</b> Their old colors are different, so they change in different rounds. The one that changes second picks a color different from the new color of the first. <b>End.</b> After $x = \log N$ iterations, $s$ is the empty string and $U_s = V$, so the whole graph is legally colored. <b>Running time.</b> There are $\log N$ iterations of $\Delta + 1$ rounds each: $$\log N \cdot (\Delta + 1) = O(\Delta \log N) \text{ rounds}.$$ <b>N and n.</b> $N$ is the number of possible IDs. If $N = n$, or if $N$ is polynomial in $n$, then $\log N = O(\log n)$, and this is $O(\Delta \log n)$ rounds.`
});

// Linial. Source: lecture notes 6 and slides 37-54. A CONGEST algorithm: the only message is an ID, O(log n) bits.
// "First in a fixed order" and "min" are there so that all nodes get the same sets, and the output is deterministic.
CATALOG.algorithms.push({
  id: 'd-color-linial-congest',
  view: 'distributed',
  problem: 'd-coloring',
  row: 'd-congest',
  source: 'lecture',
  name: 'Linial: 1-round O(Δ² log n)-coloring',
  constraints: ['deterministic'],
  complexity: String.raw`$1$ round`,
  summary: String.raw`<b>Input.</b> Only the IDs: every node has a unique ID from $\{1, \dots, n\}$, and knows $n$ and $\Delta \ge 2$. No coloring is given. <b>Output.</b> A legal coloring of $G$ with $c = O(\Delta^2 \log n)$ colors: the node with ID $i$ outputs $x_i \in \{1, \dots, c\}$. <b>Idea.</b> Every ID $i$ has a set of colors $A_i$, and all nodes know all the sets. After one round a node knows the IDs of its neighbors, so it knows their sets, and picks a color of its own set that is in none of them.`,
  pseudocode: [
    String.raw`\textbf{Input: } \text{a unique ID } i \in \{1, \dots, n\}`,
    String.raw`\textbf{Output: } \text{a legal } c\text{-coloring}, \quad c = O(\Delta^2 \log n)`,
    '',
    String.raw`\textbf{Part 1: preprocessing} \quad \triangleright\ \text{every node alone, } 0 \text{ rounds}`,
    String.raw`    c \gets \text{the smallest } c \text{ that has a } (\Delta + 1)\text{-cover-free family of } n \text{ sets}`,
    String.raw`    A_1, \dots, A_n \gets \text{the first such family, in a fixed order} \quad \triangleright\ \text{the same in all nodes}`,
    '',
    String.raw`\textbf{Part 2: distributed} \quad \triangleright\ 1 \text{ round}`,
    String.raw`    \text{send the ID } i \text{ to all neighbors}`,
    String.raw`    x_i \gets \min \big( A_i \setminus \bigcup_{j \in N(i)} A_j \big) \quad \triangleright\ N(i) = \text{the IDs received}`,
    String.raw`    \textbf{return } x_i`
  ],
  notes: String.raw`<b>World.</b> The set of all colors, $U = \{1, \dots, c\}$. <b>Family.</b> A collection of $n$ subsets of the world, one for each ID: $$F = \{A_1, \dots, A_n\}, \qquad A_i \subseteq U.$$ <b>d-cover-free family.</b> A family in which no set is covered by $d - 1$ others: for every $d$ different indices $i_0, \dots, i_{d-1}$, $$A_{i_0} \not\subseteq A_{i_1} \cup \dots \cup A_{i_{d-1}}.$$ Here $d = \Delta + 1$: one set for the node, and $\Delta$ sets for its neighbors. <b>Theorem 1.</b> If there is a $(\Delta + 1)$-cover-free family of $n$ subsets of $\{1, \dots, c\}$, then there is a $1$-round algorithm that finds a legal $c$-coloring of every graph with $n$ nodes, IDs $1, \dots, n$ and maximum degree $\Delta$. <b>Proof of Theorem 1.</b> The algorithm is Part 2. Node $i$ has at most $\Delta$ neighbors, so their sets do not cover $A_i$, and there is a color $x_i$ to pick. Let $\{i, j\}$ be an edge. Then $x_j \in A_j$, but $x_i \notin A_j$, so $x_i \ne x_j$. <b>Theorem 2.</b> For every $\Delta \ge 2$ and $n \ge \Delta + 1$, there is a $(\Delta + 1)$-cover-free family of $n$ subsets of $\{1, \dots, c\}$, with $c = O(\Delta^2 \log n)$. <b>Proof of Theorem 2.</b> Build the sets at random: every color $x$ enters every set $A_i$ with probability $1/\Delta$, independently. We show that the family is cover-free with probability larger than $0$, so such a family exists. Fix $\Delta + 1$ of the sets, and call them $B_0, \dots, B_\Delta$. Let $p$ be the probability that one color $x$ is in $B_0$ and in none of the other sets: $$p = \frac{1}{\Delta} \left(1 - \frac{1}{\Delta}\right)^{\Delta} \ge \frac{1}{4\Delta}.$$ The set $B_0$ is covered only if this fails for all the $c$ colors, and the colors are independent: $$\Pr[B_0 \text{ is covered}] = (1 - p)^c \le e^{-pc}$$ $$\le e^{-c/(4\Delta)}.$$ There are $\binom{n}{\Delta + 1}$ ways to choose the sets, and $\Delta + 1$ ways to choose which one is $B_0$. By a union bound, $$\Pr[F \text{ is not cover-free}]$$ $$\le \binom{n}{\Delta + 1} (\Delta + 1)\, e^{-c/(4\Delta)}$$ $$\le e^{(\Delta + 1) \ln n + \ln(\Delta + 1) - c/(4\Delta)}.$$ This is smaller than $1$ when $$c > 4\Delta \big( (\Delta + 1) \ln n + \ln(\Delta + 1) \big),$$ so $c = O(\Delta^2 \log n)$ is enough. <b>Why Part 1 is deterministic.</b> The random sets are only used in the proof, to show that a good family exists. The algorithm itself goes over all families in a fixed order, so all nodes stop at the same one. This can take a long time, but it is local computation, which costs no rounds. <b>N and n.</b> If the IDs are from $\{1, \dots, N\}$, the same proof with $N$ sets gives $O(\Delta^2 \log N)$ colors.`
});

// Source: slide 58 states only the Omega(n) bound. The algorithm and the proofs here are the standard ones, not from the slides.
// A CONGEST algorithm: a message is an ID and a distance, O(log n) bits. The lower bound holds already in LOCAL.
CATALOG.algorithms.push({
  id: 'd-color-even-ring-congest',
  view: 'distributed',
  problem: 'd-coloring',
  row: 'd-congest',
  source: 'lecture',
  name: '2-coloring of an even ring',
  constraints: ['ring of even length', 'deterministic', 'optimal'],
  complexity: String.raw`$\Theta(n)$ rounds`,
  summary: String.raw`<b>Input.</b> A ring with $n$ nodes, where $n$ is even. Every node $v$ has a unique $ID_v$ and knows $n$. <b>Output.</b> A legal coloring of the ring with $2$ colors: every node $v$ outputs $\varphi(v) \in \{1, 2\}$. <b>Idea.</b> The node with the smallest ID is the leader. Every node finds its distance from the leader, and its color is the parity of this distance.`,
  pseudocode: [
    String.raw`\textbf{Input: } \text{a ring of even length } n \text{, a unique } ID_v`,
    String.raw`\textbf{Output: } \text{a legal } 2\text{-coloring } \varphi`,
    '',
    String.raw`(\ell, d) \gets (ID_v, 0) \quad \triangleright\ \text{the smallest ID seen, and the distance to it}`,
    String.raw`\textbf{for } n/2 \text{ rounds}:`,
    String.raw`    \text{send } (\ell, d) \text{ to both neighbors}`,
    String.raw`    \textbf{for each } \text{received } (\ell', d'):`,
    String.raw`        \textbf{if } \ell' < \ell:`,
    String.raw`            (\ell, d) \gets (\ell', d' + 1)`,
    String.raw`\varphi(v) \gets 1 + (d \bmod 2)`,
    String.raw`\textbf{return } \varphi(v)`
  ],
  notes: String.raw`<b>Every node finds its distance.</b> The smallest ID moves one step in each direction in every round, and nothing stops it. So it reaches a node at distance $d$ from the leader after exactly $d$ rounds, and the node stores this $d$. The largest distance in the ring is $n/2$, so $n/2$ rounds are enough for all nodes. <b>The coloring is legal.</b> Number the nodes $0, 1, \dots, n - 1$ around the ring, where $0$ is the leader. The distance of node $p$ from the leader is $p$ or $n - p$. Since $n$ is even, both have the same parity, so the color of $p$ is the parity of $p$. The neighbors $p$ and $p + 1$ have different parities, and so do the neighbors $n - 1$ and $0$. <b>Running time.</b> There are $n/2 = O(n)$ rounds. <b>Lower bound.</b> Every deterministic algorithm for this problem needs $\Omega(n)$ rounds, even in LOCAL. <b>Proof of the lower bound.</b> A legal $2$-coloring of a ring alternates, so two nodes have the same color exactly when the distance between them is even. Assume that an algorithm takes $t$ rounds, and that $4t + 2 < n$. By the Local Claim, the output of a node depends only on the $2t + 1$ IDs at distance at most $t$ from it. Take two nodes $u$ and $v$, and give each of them its own $2t + 1$ IDs. This uses $4t + 2$ IDs, so at least one more node $w$ is left. Build two rings with the same $n$ nodes. <b>Ring 1.</b> The part of $v$ comes right after the part of $u$, and all other nodes come after them. The distance between $u$ and $v$ along this side is $2t + 1$, which is odd, so their colors are different. <b>Ring 2.</b> The same, but $w$ is moved between the two parts. Now the distance along this side is $2t + 2$, which is even, so their colors are the same. <b>Contradiction.</b> Both $u$ and $v$ see the same IDs in the two rings, so each of them outputs the same color in both. So $4t + 2 \ge n$, that is $$t \ge \frac{n - 2}{4} = \Omega(n).$$ <b>Why the ring must be even.</b> A ring of odd length has no legal $2$-coloring. It needs $3$ colors.`
});

// Cole, Vishkin. Source: lecture notes 6 and slides 58-76. A CONGEST algorithm: a message is a color of at most log N bits.
// The slide sends at the end of an iteration. Here the send comes first, because v needs its parent's color already in iteration 1.
CATALOG.algorithms.push({
  id: 'd-color-ring6-congest',
  view: 'distributed',
  problem: 'd-coloring',
  row: 'd-congest',
  source: 'lecture',
  name: 'Cole-Vishkin: 6-coloring of a ring',
  constraints: ['oriented ring', 'deterministic', 'optimal'],
  complexity: String.raw`$\Theta(\log^* n)$ rounds`,
  summary: String.raw`<b>Input.</b> An oriented ring: every node $v$ knows which of its two neighbors is $\mathrm{parent}(v)$. Every node has a unique $ID_v$ of $\log N$ bits, and knows $N$. No coloring is given. <b>Output.</b> A legal coloring of the ring with $6$ colors: every node $v$ outputs a color from $\{1, \dots, 6\}$. <b>Idea.</b> Start with the ID as the color. In every round, replace the color by a much shorter one: one place where it differs from the parent's color, and the bit in this place.`,
  pseudocode: [
    String.raw`\textbf{Input: } \text{an oriented ring, a unique } ID_v \text{ of } \log N \text{ bits}`,
    String.raw`\textbf{Output: } \text{a legal } 6\text{-coloring}`,
    '',
    String.raw`\varphi(v) \gets ID_v \quad \triangleright\ \text{a string of bits, } \varphi(v)[k] \text{ is the bit in place } k = 0, 1, \dots`,
    String.raw`\textbf{for } \log^* N \text{ rounds}:`,
    String.raw`    \text{send } \varphi(v) \text{ to all neighbors}`,
    String.raw`    i \gets \min\{k : \varphi(v)[k] \ne \varphi(\mathrm{parent}(v))[k]\} \quad \triangleright\ \text{the first place where they differ}`,
    String.raw`    \varphi(v) \gets \langle i, \varphi(v)[i] \rangle \quad \triangleright\ i \text{ in binary, and then one bit}`,
    String.raw`\textbf{return } 1 + \varphi(v) \quad \triangleright\ \varphi(v) \text{ as a number from } 0 \text{ to } 5`
  ],
  notes: String.raw`<b>What is going on.</b> A color is a string of bits. At the start it is the ID: long, but different from the parent's. In every round we want a shorter string that is still different from the parent's. <b>First try, one bit.</b> The colors of $v$ and its parent differ in some place $i$, so $v$ could keep only its bit in place $i$. This fails: the parent compares itself with its own parent, so it may keep a bit from another place, and the two bits can be equal. <b>The fix, the place and the bit.</b> The new color of $v$ is a sentence about $v$: in place $i$ there is the bit $b$. This sentence is true for $v$ and false for its parent. The new color of the parent is a sentence that is true for the parent. So the two sentences are different, whatever place the parent chose. <b>Example.</b> Let $\varphi(v) = 00001000$ and $\varphi(\mathrm{parent}(v)) = 00001001$. The first place where they differ is $7$, in binary $111$, and there $v$ has the bit $0$. The new color of $v$ is $1110$: $4$ bits instead of $8$. <b>Why it is so fast.</b> To write a place in a string of $b$ bits, $\log b$ bits are enough. So $b$ bits become $\lceil \log b \rceil + 1$ bits in one round. The length does not go down by a constant, it goes down to its logarithm. <b>What is log*.</b> $\log^* n$ is how many times we apply $\log$ to $n$ until the result is at most $1$. It grows extremely slowly: $\log^* 2^{65536} = 5$. <b>Why it stops at 6 colors.</b> With $3$ bits, the place is $0$, $1$ or $2$, which takes $2$ bits, and one more bit for the value. This is $3$ bits again, so the strings cannot get shorter. But only $3$ places and $2$ values are possible, so there are only $3 \cdot 2 = 6$ colors. The place $11$ never occurs. <b>Why the ring is oriented.</b> The proof needs that in every edge, one of the two nodes compares itself with the other. In an oriented ring this always holds: in the edge between $v$ and $\mathrm{parent}(v)$, it is $v$. Without an orientation, every node would choose by itself which neighbor to compare with. Then there can be an edge $\{u, v\}$ where $u$ and $v$ both look at their other neighbor, and nothing prevents them from getting the same new color. <b>Removing the assumption.</b> Every node compares itself with both neighbors, and its new color is two pairs $\langle i, b \rangle$ instead of one. Now every edge is checked, and the colors still become constant size after $O(\log^* n)$ rounds. <b>Claim 1.</b> After every iteration the coloring is legal. Proof: by induction. At the start the IDs are different. For the step, let $w = \mathrm{parent}(v)$, and let $i_v, i_w$ be the places they choose. If $i_v \ne i_w$, the new colors differ in the place. If $i_v = i_w = i$, then $\varphi(v)[i] \ne \varphi(w)[i]$, because this is how $v$ chose $i$, so the new colors differ in the bit. <b>Claim 2.</b> After $\log^* N$ iterations there are at most $6$ colors. Proof: assume that the IDs have $b \ge 3$ bits (add zeros if needed), and let $L_j$ be the result after $j$ times of applying $\log$, starting from $b$. By induction, after $j$ iterations the colors have at most $\lceil L_j \rceil + 2$ bits, as long as $L_{j-1} > 1$. The step holds because for $L > 1$, $$\lceil L \rceil + 2 \le 2 \lceil L \rceil \le 2 \cdot 2^{\lceil \log L \rceil},$$ and so $$\lceil \log(\lceil L \rceil + 2) \rceil + 1 \le \lceil \log L \rceil + 2.$$ Since $b = \log N$, after $\log^* N - 1$ iterations we have $L_j \le 1$, which gives $3$ bits. One more iteration gives $6$ colors. <b>Running time.</b> Every iteration is one round, so there are $\log^* N$ rounds. If $N$ is polynomial in $n$, this is $O(\log^* n)$. <b>Lower bound.</b> $3$-coloring a ring needs $\Omega(\log^* n)$ rounds, even in LOCAL (Linial). A $6$-coloring in $t$ rounds gives a $3$-coloring in $t + 4$ rounds, by color reduction. So $t + 4 = \Omega(\log^* n)$, and the bound for $6$ colors is also $\Theta(\log^* n)$. <b>Beyond rings, (Δ+1)-coloring.</b> The same idea works in every graph. A node compares itself with all its neighbors, and its new color is a sequence of $\Delta$ pairs $\langle i, b \rangle$. So $b$ bits become $\Delta (\lceil \log b \rceil + 1)$ bits. After $O(\log^* n)$ rounds the number of bits depends only on $\Delta$. Then color reduction gives $\Delta + 1$ colors, in a number of rounds that is exponential in $\Delta$. This is a constant if $\Delta$ is a constant. <b>Beyond rings, rooted trees.</b> The algorithm also works in a rooted tree where every node knows its parent, because every edge is between a node and its parent. The root has no parent, so it always chooses the place $i = 0$.`
});

// Source: lecture notes 6 and slides 60-61, lower bound from slide 78. Uses the two algorithms above as they are, so the number of rounds is their sum.
CATALOG.algorithms.push({
  id: 'd-color-ring3-congest',
  view: 'distributed',
  problem: 'd-coloring',
  row: 'd-congest',
  source: 'lecture',
  name: '3-coloring of a ring',
  constraints: ['oriented ring', 'deterministic', 'optimal'],
  complexity: String.raw`$\Theta(\log^* n)$ rounds`,
  summary: String.raw`<b>Input.</b> An oriented ring: every node $v$ knows which of its two neighbors is $\mathrm{parent}(v)$. Every node has a unique $ID_v$ of $\log N$ bits, and knows $N$. No coloring is given. <b>Output.</b> A legal coloring of the ring with $3$ colors: every node $v$ outputs $\varphi(v) \in \{1, 2, 3\}$. <b>Idea.</b> Run two algorithms from this column, one after the other: Cole-Vishkin gives $6$ colors, and color reduction takes them down to $\Delta + 1 = 3$.`,
  pseudocode: [
    String.raw`\textbf{Input: } \text{an oriented ring, a unique } ID_v \text{ of } \log N \text{ bits}`,
    String.raw`\textbf{Output: } \text{a legal } 3\text{-coloring } \varphi`,
    '',
    String.raw`\varphi \gets \text{Cole-Vishkin} \quad \triangleright\ 6 \text{ colors, } \log^* N \text{ rounds}`,
    String.raw`\varphi \gets \text{Color reduction}(\varphi) \text{ with } c = 6,\ \Delta = 2 \quad \triangleright\ 3 \text{ colors, } 4 \text{ rounds}`,
    String.raw`\textbf{return } \varphi(v)`
  ],
  notes: String.raw`<b>Correctness.</b> Cole-Vishkin outputs a legal coloring with $6$ colors, which is exactly the input that color reduction needs. In a ring $\Delta = 2$, so color reduction outputs a legal coloring with $\Delta + 1 = 3$ colors. <b>The 4 rounds.</b> Color reduction takes $c - \Delta = 6 - 2 = 4$ rounds. In the first one every node sends its color to its neighbors. In the other three, the colors $6$, $5$ and $4$ are removed one after the other: a node with the removed color moves to a color from $\{1, 2, 3\}$ that its two neighbors do not use. <b>Running time.</b> Together $$\log^* N + 4 = O(\log^* n) \text{ rounds},$$ if $N$ is polynomial in $n$. <b>Lower bound.</b> Every deterministic algorithm that $3$-colors a ring needs $\Omega(\log^* n)$ rounds, even in LOCAL (Linial). So the bound is tight: $\Theta(\log^* n)$. <b>Why not color reduction alone.</b> Starting from the IDs as colors, it removes one color per round, so it needs $O(n)$ rounds. Cole-Vishkin first brings the number of colors down to a constant, and then the slow color reduction is cheap.`
});

// Source: recitation 5-6, section 2.2 ("Color Reduction 1"). In LOCAL: a message is a color, log C bits, and nothing bounds C.
// The last line renames the colors, so that the output is again a coloring with 1, ..., C/2 and the algorithm can be repeated.
CATALOG.algorithms.push({
  id: 'd-color-parallel-reduction-local',
  view: 'distributed',
  problem: 'd-coloring',
  row: 'd-local',
  source: 'tutorial',
  name: 'Parallel color reduction (C/2)-coloring',
  constraints: ['deterministic', 'input: a C-coloring', 'messages of log C bits'],
  complexity: String.raw`$\Delta + 1$ rounds`,
  summary: String.raw`<b>Input.</b> A legal coloring $\varphi$ of $G$ with $C \ge 2(\Delta + 1)$ colors. Every node $v$ knows its own color $\varphi(v) \in \{1, \dots, C\}$, and the numbers $C$ and $\Delta$. <b>Output.</b> A legal coloring of $G$ with $C/2$ colors: every node $v$ outputs a color from $\{1, \dots, C/2\}$. <b>Idea.</b> Split the colors into palettes of $2(\Delta + 1)$ colors, and run color reduction in all the palettes at the same time. Every round removes one color from every palette, until half of each palette is left.`,
  pseudocode: [
    String.raw`\textbf{Input: } \text{a legal } C\text{-coloring } \varphi, \quad C \ge 2(\Delta + 1)`,
    String.raw`\textbf{Output: } \text{a legal } (C/2)\text{-coloring}`,
    '',
    String.raw`s \gets 2(\Delta + 1) \quad \triangleright\ \text{the size of a palette}`,
    String.raw`i \gets \lceil \varphi(v) / s \rceil \quad \triangleright\ \text{the palette of } v: \ P_i = \{(i - 1) \cdot s + 1, \dots, i \cdot s\}`,
    String.raw`\textbf{for } t = 0, 1, \dots, \Delta: \quad \triangleright\ \text{one round for each } t`,
    String.raw`    \text{send } \varphi(v) \text{ to all neighbors}`,
    String.raw`    \textbf{if } \varphi(v) = i \cdot s - t: \quad \triangleright\ \text{the largest color left in } P_i`,
    String.raw`        \varphi(v) \gets \min\{x \in P_i : \varphi(u) \ne x \text{ for every neighbor } u\}`,
    String.raw`\textbf{return } \varphi(v) - (i - 1)(\Delta + 1) \quad \triangleright\ \text{rename the colors to } 1, \dots, C/2`
  ],
  notes: String.raw`<b>Message size.</b> A message is one color out of $C$, so it has $\log C$ bits. Nothing is assumed about $C$, so this can be more than the $O(\log n)$ bits that CONGEST allows. If $C$ is polynomial in $n$, then $\log C = O(\log n)$, and the algorithm works in CONGEST too. <b>There is always a free color.</b> A node has at most $\Delta$ neighbors, so one of the first $\Delta + 1$ colors of its palette is free. So a node that moves, moves to the lower half of its palette. <b>The coloring stays legal.</b> Look at two neighbors in the same round. If they are in different palettes, their colors are always different, because a node never leaves its palette. If they are in the same palette, they cannot both move: only nodes with the color $i \cdot s - t$ move, and two neighbors do not have the same color. So when $v$ picks a free color, no neighbor in its palette changes at the same time. <b>The number of colors.</b> There are $k = C / (2(\Delta + 1))$ palettes. In every palette, the $\Delta + 1$ largest colors are removed, and $\Delta + 1$ colors are left. Together $$k (\Delta + 1) = \frac{C}{2}.$$ <b>If C is not divisible by 2(Δ + 1).</b> The last palette is smaller, and the number of colors is at most $$(\Delta + 1) \left\lceil \frac{C}{2(\Delta + 1)} \right\rceil.$$ <b>Compared to color reduction.</b> Color reduction removes one color in every round. Here every round removes $k$ colors, one from each palette. <b>Repeating it.</b> Every repetition takes $\Delta + 1$ rounds and halves the number of colors. So we get from $C$ colors to $\Delta + 1$ colors in $$O\!\left(\Delta \log \frac{C}{\Delta}\right) \text{ rounds},$$ instead of $C - \Delta$.`
});

// Source: recitation 5-6, section 3. A CONGEST algorithm: the only message is a color smaller than q < 8*Delta (the input color is never sent).
// Colors start from 0 here, because the algorithm computes modulo q.
CATALOG.algorithms.push({
  id: 'd-color-polynomial-congest',
  view: 'distributed',
  problem: 'd-coloring',
  row: 'd-congest',
  source: 'tutorial',
  name: 'Polynomial color reduction O(Δ)-coloring',
  constraints: ['deterministic', 'input: a 16Δ²-coloring'],
  complexity: String.raw`$O(\Delta)$ rounds`,
  summary: String.raw`<b>Input.</b> A legal coloring $\psi$ of $G$ with $16\Delta^2$ colors. Every node $v$ knows its own color $\psi(v) \in \{0, \dots, 16\Delta^2 - 1\}$, and $\Delta$. <b>Output.</b> A legal coloring of $G$ with $q < 8\Delta$ colors: every node $v$ outputs $\varphi(v) \in \{0, \dots, q - 1\}$. <b>Idea.</b> Every input color $i$ has its own fixed polynomial $p_i$ of degree $1$. In round $x$, a node with input color $i$ tries the color $p_i(x) \bmod q$, where $q$ is a prime, and keeps it if no neighbor has the same color. Two different polynomials of degree $1$ are equal in at most one point, so every neighbor can disturb a node only a few times.`,
  pseudocode: [
    String.raw`\textbf{Input: } \text{a legal } 16\Delta^2\text{-coloring } \psi`,
    String.raw`\textbf{Output: } \text{a legal } q\text{-coloring } \varphi, \quad q < 8\Delta`,
    '',
    String.raw`\textbf{Definitions} \quad \triangleright\ \text{the same in all nodes, } 0 \text{ rounds}`,
    String.raw`    q = \text{the smallest prime larger than } 4\Delta`,
    String.raw`    \text{for every color } i \in \{0, \dots, 16\Delta^2 - 1\}:`,
    String.raw`        a_i, b_i \in \{0, \dots, 4\Delta - 1\} \text{ are the unique numbers with } i = a_i \cdot 4\Delta + b_i`,
    String.raw`        p_i(x) = (a_i + 1)\, x + b_i \quad \triangleright\ \text{a polynomial of degree } 1`,
    '',
    String.raw`\textbf{Algorithm} \quad \triangleright\ q \text{ rounds}`,
    String.raw`    v \text{ is active}`,
    String.raw`    \textbf{for } x = 0, 1, \dots, q - 1: \quad \triangleright\ \text{one round for each } x`,
    String.raw`        \textbf{if } v \text{ is active}:`,
    String.raw`            c(v) \gets \big( (a_{\psi(v)} + 1)\, x + b_{\psi(v)} \big) \bmod q \quad \triangleright\ p_{\psi(v)}(x) \bmod q`,
    String.raw`        \text{send } c(v) \text{ to all neighbors}`,
    String.raw`        \textbf{if } v \text{ is active and } c(v) \ne c(u) \text{ for every neighbor } u:`,
    String.raw`            \varphi(v) \gets c(v)`,
    String.raw`            v \text{ becomes inactive} \quad \triangleright\ c(v) \text{ never changes again}`,
    String.raw`    \textbf{return } \varphi(v)`
  ],
  notes: String.raw`<b>What is going on.</b> This is like the randomized $2\Delta$-coloring: try a color, and keep it if no neighbor has it. But the tries are not random. They are the values of a polynomial, and the polynomials are chosen so that two neighbors rarely try the same color. <b>The numbers a and b.</b> $a_i$ and $b_i$ are the quotient and the remainder when we divide $i$ by $4\Delta$. They depend only on $i$ and $\Delta$, so there is nothing random here, and all nodes know all the polynomials without communication. <b>Different colors have different polynomials.</b> If $i \ne j$, then $(a_i, b_i) \ne (a_j, b_j)$. All these numbers are smaller than $q$, so $p_i$ and $p_j$ are different also modulo $q$. The slope $a_i + 1$ is between $1$ and $4\Delta < q$, so it is never $0$ modulo $q$. <b>Fact.</b> Two different polynomials of degree at most $1$ modulo a prime $q$ are equal in at most one point $x \in \{0, \dots, q - 1\}$. Proof: let them be $sx + b$ and $s'x + b'$. They are equal when $(s - s') x = b' - b$ modulo $q$. If $s \ne s'$, we can divide by $s - s'$ because $q$ is prime, so there is exactly one such $x$. If $s = s'$, then $b \ne b'$, and there is none. <b>The coloring is legal.</b> Let $\{u, v\}$ be an edge. If both become inactive in the same round, each of them checked that $c(u) \ne c(v)$. If $u$ becomes inactive first, it keeps sending its color, so $v$ can only take a different one. <b>Every node finishes.</b> An active node $v$ fails in round $x$ only if some neighbor $u$ sends the same color. There are two cases. <b>Case 1, u is active.</b> Then $p_{\psi(u)}(x) = p_{\psi(v)}(x)$ modulo $q$. The input coloring is legal, so $\psi(u) \ne \psi(v)$, and the two polynomials are different. By the fact, this happens at most once for each neighbor. <b>Case 2, u is inactive.</b> Then $p_{\psi(v)}(x) = \varphi(u)$ modulo $q$, and $\varphi(u)$ is a constant, that is, a polynomial with slope $0$. The slope of $p_{\psi(v)}$ is not $0$, so the two are different, and again this happens at most once for each neighbor. <b>Running time.</b> There are at most $\Delta$ neighbors, so $v$ fails at most $2\Delta$ times, and it succeeds within $$2\Delta + 1 \le 4\Delta < q \text{ rounds}.$$ So $q$ rounds are enough for all nodes, and $q < 8\Delta$. <b>Why such a prime exists.</b> By Bertrand's postulate, for every integer $r > 1$ there is a prime between $r$ and $2r$. Take $r = 4\Delta$. <b>Message size.</b> A message is a number smaller than $q < 8\Delta$, which is $O(\log \Delta)$ bits. The input color $\psi(v)$ is never sent. <b>Another number of input colors.</b> The constant $16$ is not important. For an input with $C$ colors, replace $4\Delta$ by $\max(4\Delta, \lceil \sqrt{C} \rceil)$. If $C = O(\Delta^2)$, there are still $O(\Delta)$ colors and $O(\Delta)$ rounds.`
});

// Source: recitation 5-6, section 4. The recitation says LOCAL, but a message is a color out of Delta^3, O(log n) bits, so it is a CONGEST algorithm.
// Colors start from 0 here, because the algorithm computes modulo q. "min" only makes the choice deterministic.
CATALOG.algorithms.push({
  id: 'd-color-cubic-congest',
  view: 'distributed',
  problem: 'd-coloring',
  row: 'd-congest',
  source: 'tutorial',
  name: '1-round polynomial color reduction O(Δ²)-coloring',
  constraints: ['deterministic', 'input: a Δ³-coloring'],
  complexity: String.raw`$1$ round`,
  summary: String.raw`<b>Input.</b> A legal coloring $\psi$ of $G$ with $\Delta^3$ colors, $\Delta \ge 2$. Every node $v$ knows its own color $\psi(v) \in \{0, \dots, \Delta^3 - 1\}$, and $\Delta$. <b>Output.</b> A legal coloring of $G$ with $q^2 < 64\Delta^2$ colors: every node $v$ outputs $\varphi(v) \in \{0, \dots, q^2 - 1\}$. <b>Idea.</b> Every input color $i$ has its own fixed polynomial $p_i$ of degree at most $2$, and the set $S_i$ of all its points $(x, p_i(x))$. A new color is a point. Every node picks a point of its own set that is in none of the sets of its neighbors. Two different polynomials share at most $2$ points, so the neighbors cannot cover the whole set.`,
  pseudocode: [
    String.raw`\textbf{Input: } \text{a legal } \Delta^3\text{-coloring } \psi`,
    String.raw`\textbf{Output: } \text{a legal } q^2\text{-coloring } \varphi, \quad q^2 < 64\Delta^2`,
    '',
    String.raw`\textbf{Definitions} \quad \triangleright\ \text{the same in all nodes, } 0 \text{ rounds}`,
    String.raw`    q = \text{the smallest prime larger than } 4\Delta`,
    String.raw`    \text{for every color } i \in \{0, \dots, \Delta^3 - 1\}:`,
    String.raw`        a_i, b_i, c_i \in \{0, \dots, \Delta - 1\} \text{ are the unique numbers with } i = a_i \Delta^2 + b_i \Delta + c_i`,
    String.raw`        p_i(x) = (a_i x^2 + b_i x + c_i) \bmod q \quad \triangleright\ \text{a polynomial of degree at most } 2`,
    String.raw`        S_i = \{(x, p_i(x)) : x = 0, \dots, q - 1\} \quad \triangleright\ q \text{ points}`,
    '',
    String.raw`\textbf{Algorithm} \quad \triangleright\ 1 \text{ round}`,
    String.raw`    \text{send } \psi(v) \text{ to all neighbors}`,
    String.raw`    A_v \gets S_{\psi(v)} \setminus \bigcup_{u \in N(v)} S_{\psi(u)}`,
    String.raw`    (x, y) \gets \min A_v \quad \triangleright\ \text{the point with the smallest } x`,
    String.raw`    \textbf{return } \varphi(v) = x \cdot q + y \quad \triangleright\ \text{the point as one number}`
  ],
  notes: String.raw`<b>What is going on.</b> This is Linial's 1-round algorithm, with one difference. There, a cover-free family exists by a probabilistic proof. Here we write one down explicitly: the sets $S_i$. The world is all the points $\{0, \dots, q - 1\}^2$, so there are $q^2$ colors. <b>Different colors have different polynomials.</b> $a_i, b_i, c_i$ are the digits of $i$ in base $\Delta$, so they depend only on $i$ and $\Delta$. If $i \ne j$, some digit is different. All the digits are smaller than $q$, so $p_i$ and $p_j$ are different also modulo $q$. <b>Fact.</b> A polynomial of degree at most $d$ that is not zero modulo a prime $q$ has at most $d$ roots modulo $q$. <b>Claim 1.</b> If $i \ne j$, then $|S_i \cap S_j| \le 2$. Proof: a point $(x, y)$ is in both sets exactly when $y = p_i(x) = p_j(x)$, so $x$ is a root of $p_i - p_j$ modulo $q$. This polynomial is not zero and has degree at most $2$, so by the fact there are at most $2$ such $x$. <b>Claim 2.</b> $A_v$ is never empty. Proof: the input coloring is legal, so every neighbor has a color different from $\psi(v)$. By Claim 1, each of the at most $\Delta$ neighbors removes at most $2$ points from $S_{\psi(v)}$. This set has $q > 4\Delta$ points, so $$|A_v| \ge q - 2\Delta > 2\Delta > 0.$$ <b>The coloring is legal.</b> Let $\{u, v\}$ be an edge. The point of $v$ is not in $S_{\psi(u)}$, and the point of $u$ is in $S_{\psi(u)}$. So the points are different, and $x \cdot q + y$ gives different points different numbers. <b>The number of colors.</b> By Bertrand's postulate there is a prime between $4\Delta$ and $8\Delta$, so $q < 8\Delta$, and $$q^2 < 64\Delta^2 = O(\Delta^2).$$ <b>Running time.</b> The only communication is one message with the input color, so it is $1$ round. <b>Message size.</b> A message is one color out of $\Delta^3$, so it has $3 \log \Delta$ bits. Since $\Delta < n$, this is $O(\log n)$, which CONGEST allows.`
});

// Source: recitation 5-6, section 5 (Theorem 5). The recitation says LOCAL, but a message is an ID or a color, O(log n) bits, so it is a CONGEST algorithm.
// Calls the entry d-color-linial-congest, with the current colors in the role of the IDs.
CATALOG.algorithms.push({
  id: 'd-color-linial-repeated-congest',
  view: 'distributed',
  problem: 'd-coloring',
  row: 'd-congest',
  source: 'tutorial',
  name: 'Repeated Linial O(Δ² log Δ)-coloring',
  constraints: ['deterministic'],
  complexity: String.raw`$O(\log^* n)$ rounds`,
  summary: String.raw`<b>Input.</b> Only the IDs: every node $v$ has a unique $ID_v \in \{1, \dots, N\}$, and knows $N$ and $\Delta \ge 2$. No coloring is given. <b>Output.</b> A legal coloring of $G$ with $C = O(\Delta^2 \log \Delta)$ colors: every node $v$ outputs $\varphi(v) \in \{1, \dots, C\}$. <b>Idea.</b> Run Linial's 1-round algorithm again and again. Every time, the colors from the previous run are used in place of the IDs. One run turns $C$ colors into $O(\Delta^2 \log C)$ colors, so the dependence on $N$ disappears after $\log^* N$ runs.`,
  pseudocode: [
    String.raw`\textbf{Input: } \text{a unique } ID_v \in \{1, \dots, N\}`,
    String.raw`\textbf{Output: } \text{a legal } C\text{-coloring } \varphi, \quad C = O(\Delta^2 \log \Delta)`,
    '',
    String.raw`\varphi(v) \gets ID_v, \quad C \gets N \quad \triangleright\ \text{the IDs are a legal } N\text{-coloring}`,
    String.raw`\textbf{for } \log^* N \text{ iterations}: \quad \triangleright\ 1 \text{ round each}`,
    String.raw`    \varphi \gets \text{Linial}(\varphi, C) \quad \triangleright\ \varphi(v) \text{ is the ID of } v \text{, and } C \text{ is the number of IDs}`,
    String.raw`    C \gets \text{the new number of colors} \quad \triangleright\ O(\Delta^2 \log C) \text{, the same in all nodes}`,
    String.raw`\textbf{return } \varphi(v)`
  ],
  notes: String.raw`<b>Why more than one run.</b> One run gives $O(\Delta^2 \log N)$ colors. This still depends on the size of the graph, even if $N = n$. After $\log^* N$ runs the number of colors depends only on $\Delta$. For example, if $\Delta$ is a constant, one run gives $O(\log n)$ colors, and $\log^* N$ runs give $O(1)$ colors. If $\Delta$ is large, say $\Delta = \sqrt{n}$, then $\log \Delta$ and $\log n$ are the same up to a constant, and one run is enough. <b>Colors instead of IDs.</b> Linial's algorithm asks for unique IDs, but its proof uses only that neighbors have different IDs. In a legal coloring this holds. If the color of $v$ is $i$, then its neighbors have at most $\Delta$ different colors, all different from $i$, so their sets do not cover $A_i$. So one run turns a legal coloring with $C$ colors into a legal coloring with $O(\Delta^2 \log C)$ colors. <b>All nodes know C.</b> The new number of colors depends only on the old one and on $\Delta$, so every node computes it alone. <b>How fast it shrinks.</b> Let $k_t$ be the number of colors after $t$ iterations. Then $$k_0 = N,$$ $$k_1 = O(\Delta^2 \log N),$$ $$k_2 = O(\Delta^2 \log k_1)$$ $$= O(\Delta^2 (\log \Delta + \log \log N)).$$ Every iteration puts one more $\log$ on $N$, and the $\log \Delta$ stays. <b>Claim.</b> Let $\log^{(t)} N$ be the result after $t$ times of applying $\log$, starting from $N$. There is a constant $B$ such that for every $t \le \log^* N$, $$k_t \le B \Delta^2 (\log \Delta + \log^{(t)} N).$$ <b>Proof of the claim.</b> By induction. For $t = 0$ it is clear, because $k_0 = N$. For the step, let $L = \log^{(t)} N > 1$, and let $K$ be the constant of Linial's algorithm. Then $$k_{t+1} \le K \Delta^2 \log k_t$$ $$\le K \Delta^2 \log \big( B \Delta^2 (\log \Delta + L) \big)$$ $$= K \Delta^2 \big( \log B + 2 \log \Delta$$ $$\qquad + \log(\log \Delta + L) \big).$$ Since $\log \Delta \ge 1$ and $L > 1$, $$\log(\log \Delta + L) \le 1 + \log \Delta + \log L.$$ So $k_{t+1} \le K \Delta^2 \big( (\log B + 4) \log \Delta + \log L \big)$. This is at most $B \Delta^2 (\log \Delta + \log L)$ if we choose $B \ge K (\log B + 4)$, which holds for a large enough constant $B$. <b>The number of colors.</b> After $t = \log^* N$ iterations, $\log^{(t)} N \le 1$, so $$k_t \le B \Delta^2 (\log \Delta + 1) = O(\Delta^2 \log \Delta).$$ <b>Running time.</b> Every iteration is one round, so there are $\log^* N$ rounds. If $N$ is polynomial in $n$, this is $O(\log^* n)$. <b>Why it stops there.</b> With $C = \Delta^2 \log \Delta$ colors, $\log C$ is still about $2 \log \Delta$. So another run gives $O(\Delta^2 \log \Delta)$ colors again. <b>Message size.</b> A message is an ID or a color, at most $\log N$ bits. $N$ is polynomial in $n$, so this is $O(\log n)$, which CONGEST allows.`
});
