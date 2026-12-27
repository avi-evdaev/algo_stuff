// Source: lecture notes 5 and lecture slides "Coloring" (slides 13-25).

// The same algorithm works in LOCAL and in CONGEST: the only message is a color from {1, ..., 2*Delta},
// which fits in O(log n) bits.
['local', 'congest'].forEach(function (model) {
  CATALOG.algorithms.push({
    id: 'd-color-2delta-' + model,
    view: 'distributed',
    problem: 'd-coloring',
    row: 'd-' + model,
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
});

// Also the same in both models: the only message is a color from {1, ..., c}, and c is polynomial in n.
['local', 'congest'].forEach(function (model) {
  CATALOG.algorithms.push({
    id: 'd-color-reduction-' + model,
    view: 'distributed',
    problem: 'd-coloring',
    row: 'd-' + model,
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
});
