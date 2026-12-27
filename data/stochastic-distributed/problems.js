// Stochastic Distributed tab: columns. `definition` is HTML with LaTeX in $...$.
CATALOG.problems.push({
  id: 'sd-vertex-cover', view: 'stochastic-distributed', name: 'Vertex Cover',
  definition: String.raw`
<p><b>Minimum Vertex Cover of the realized graph</b></p>
<p><b>Input.</b> A base graph $G = (V, E)$ and probabilities $(p_e)_{e \in E}$, known to every node. The realized graph $G^* = (V, E^*)$ has every edge $e$ independently with probability $p_e$. A node sees only its own edges of $G^*$.</p>
<p><b>Output.</b> A set $C \subseteq V$ that covers every edge of $G^*$: for every $\{u, v\} \in E^*$, $u \in C$ or $v \in C$. Every node outputs whether it is in $C$.</p>
<p><b>Goal.</b> Make $\mathbb{E}|C|$ small compared to $\mathbb{E}|\mathrm{MVC}(G^*)|$, where $\mathrm{MVC}(G^*)$ is a minimum vertex cover of $G^*$.</p>
<p><b>Note.</b> $C$ must be a vertex cover for every $G^*$. Only its size is measured in expectation.</p>
`
});
