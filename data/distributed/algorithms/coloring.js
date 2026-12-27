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
  name: 'Color reduction',
  constraints: ['deterministic', 'input: a c-coloring', 'output: a (Δ+1)-coloring'],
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
  name: 'Iterative coloring',
  constraints: ['deterministic', 'log N = number of bits in an ID', 'output: a (Δ+1)-coloring'],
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
