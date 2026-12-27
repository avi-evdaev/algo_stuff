// Stochastic Distributed tab: rows are the computation models.
// Source: K. Censor-Hillel, A. Dudeja, G. Giakkoupis, "Distributed Stochastic Graph Algorithms", arXiv 2605.21248v1.
CATALOG.rows.push({
  id: 'sd-congest', view: 'stochastic-distributed', alwaysShow: true,
  label: 'CONGEST', name: 'CONGEST, stochastic',
  definition: String.raw`
<p><b>The Stochastic Distributed model</b>, with CONGEST-size messages.</p>
<p><b>Base graph.</b> A graph $G = (V, E)$ with $n = |V|$, and a probability $p_e$ for every edge $e \in E$. Every node knows all of $G$ and all the $p_e$ in advance.</p>
<p><b>Realized graph.</b> $G^* = (V, E^*)$ is random: every edge $e$ is in $E^*$ independently with probability $p_e$. After $G^*$ is drawn, a node knows only which of its own edges are in $E^*$.</p>
<p><b>Goal.</b> Solve the problem on $G^*$, not on $G$.</p>
<p><b>Preprocessing.</b> Before $G^*$ is drawn, every node can compute anything from $G$ and the $p_e$. This is free.</p>
<p><b>A round.</b> Synchronous, as in CONGEST: every node sends $O(\log n)$ bits to each neighbor. Messages travel only over edges of $G^*$.</p>
<p><b>Complexity measure:</b> the number of rounds after $G^*$ is drawn. Local computation is free.</p>
<p><b>Approximation.</b> For a minimization problem, an $\alpha$-approximation means</p>
$$\mathbb{E}\big[|\mathrm{ALG}(G^*)|\big] \le \alpha \cdot \mathbb{E}\big[|\mathrm{OPT}(G^*)|\big].$$
<p>It is a ratio of expectations over the random $G^*$, not a guarantee for every $G^*$.</p>
`
});
