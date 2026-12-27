// Source: lecture notes 5 and lecture slides "Coloring" (slides 13-36).

// A CONGEST algorithm: the only message is a color from {1, ..., 2*Delta}, which fits in O(log n) bits.
CATALOG.algorithms.push({
  id: 'd-color-2delta-congest',
  view: 'distributed',
  problem: 'd-coloring',
  row: 'd-congest',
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
