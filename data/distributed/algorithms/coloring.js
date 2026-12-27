// Source: lecture notes 5 and lecture slides "Coloring" (slides 13-20).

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
