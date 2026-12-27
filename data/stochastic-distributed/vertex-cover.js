// Source: K. Censor-Hillel, A. Dudeja, G. Giakkoupis, "Distributed Stochastic Graph Algorithms", arXiv 2605.21248v1,
// Section 2 (Theorem 1) and Section 3 (Theorem 2), following my study notes on these sections.
CATALOG.algorithms.push({
  id: 'sd-vc-constant',
  view: 'stochastic-distributed',
  problem: 'sd-vertex-cover',
  row: 'sd-congest',
  name: 'Constant approximation',
  constraints: ['3.44-approximation', 'deterministic', 'no communication'],
  complexity: String.raw`$0$ rounds`,
  summary: String.raw`Before $G^*$ is drawn, make one endpoint of every edge responsible for it: the endpoint with the larger expected weight in an optimal fractional vertex cover, given that the edge exists. After $G^*$ is drawn, a node joins the cover if at least one edge it is responsible for exists.`,
  pseudocode: [
    String.raw`\textbf{Preprocessing, on } G \text{ and } (p_e)`,
    String.raw`F \gets \text{a minimum fractional vertex cover of the random graph } G^* \quad \triangleright\ F_v \in [0,1],\ F_u + F_v \ge 1 \text{ on every edge}`,
    String.raw`\textbf{for each edge } vu \in E:`,
    String.raw`    f_{vu} \gets \mathbb{E}[F_v \mid vu \in E^*]`,
    String.raw`    f_{uv} \gets \mathbb{E}[F_u \mid vu \in E^*]`,
    String.raw`\textbf{for each node } v:`,
    String.raw`    E_v \gets \{\, vu \in E : f_{vu} \ge f_{uv} \,\} \quad \triangleright\ \text{the edges } v \text{ is responsible for}`,
    '',
    String.raw`\textbf{After } G^* \text{ is drawn, } 0 \text{ rounds}`,
    String.raw`\textbf{each node } v \text{ joins } C \textbf{ if } E_v \cap E^* \ne \emptyset`
  ],
  notes: String.raw`<b>Why 0 rounds.</b> $E_v$ is computed in advance, and $v$ sees its own edges of $G^*$. So $v$ decides alone. <b>Correctness.</b> Every edge $vu$ is in $E_v$ or in $E_u$. If it exists, the responsible endpoint joins $C$, so $C$ covers $G^*$. <b>The key property.</b> If $vu$ exists then $F_v + F_u \ge 1$, so $f_{vu} + f_{uv} \ge 1$. The responsible endpoint has the larger value, so $f_{vu} \ge 1/2$ for every $vu \in E_v$. <b>Approximation.</b> The main lemma is $\Pr[v \in C] \le 3.44 \cdot \mathbb{E}[F_v]$ for every $v$. Summing over $v$ gives $\mathbb{E}|C| \le 3.44 \cdot \mathbb{E}\big[\sum_v F_v\big] \le 3.44 \cdot \mathbb{E}|\mathrm{MVC}(G^*)|$, because a minimum fractional cover is never larger than a minimum vertex cover. <b>Where 3.44 comes from.</b> For the analysis only, every edge of $E_v$ gets a Poisson variable that is nonzero exactly when the edge exists. Their sum is also Poisson, and the worst case over its mean gives the constant. This uses $\ln\frac{1}{1-p_e}$, so the proof assumes $p_e < 1$.`
});

// The notes call the final accuracy eta and the internal parameter epsilon. Here epsilon is the final accuracy
// (as in the name of the algorithm) and delta is the internal parameter.
CATALOG.algorithms.push({
  id: 'sd-vc-2eps',
  view: 'stochastic-distributed',
  problem: 'sd-vertex-cover',
  row: 'sd-congest',
  name: '(2 + ε)-approximation',
  constraints: ['deterministic', 'single-bit messages'],
  complexity: String.raw`$\mathrm{poly}(1/\varepsilon)$ rounds`,
  summary: String.raw`Water-filling: raise edge weights together until nodes fill up (total weight $1$), and take the full nodes as the cover. Most of it is done in advance on $G$, where computation is free. What is left on $G^*$ has small degree, so it finishes in $O(1/\varepsilon^4)$ rounds, independent of $n$ and of the $p_e$. <b>Constants.</b> For $0 < \varepsilon \le 1$ let $\delta = \varepsilon / 22$, and $\varepsilon_1 = \delta^3$, $\varepsilon_2 = \delta + \delta^3$, $\varepsilon_3 = \delta - \delta^3$, $\xi = (1 + \varepsilon_2)/\varepsilon_1$. <b>Notation.</b> For edge weights $x_e$, the load of a node is $x_v = \sum_{e \ni v} x_e$.`,
  pseudocode: [
    String.raw`\textbf{Preprocessing: water-filling on } G`,
    String.raw`\phi_e \gets 0 \text{ for every } e \in E`,
    String.raw`\text{an edge is active if both its endpoints have } \phi_v < 1`,
    String.raw`\textbf{while } \text{some edge is active} \textbf{ and } \phi_e < \varepsilon_1 p_e \text{ for all } e:`,
    String.raw`    \text{raise } \phi_e \text{ by } s \cdot p_e \text{ on all active edges} \quad \triangleright\ \text{smallest } s \text{ that fills a node or brings an edge to } \varepsilon_1 p_e`,
    String.raw`F \gets \{ v : \phi_v = 1 \} \quad \triangleright\ \text{full nodes}`,
    '',
    String.raw`\textbf{After } G^* \text{ is drawn}`,
    String.raw`\chi_e \gets \phi_e / p_e \text{ if } e \in E^*, \text{ else } 0`,
    String.raw`B \gets \{ v : \chi_v \ge \phi_v + \varepsilon_2 \} \quad \triangleright\ \text{bad nodes: far above the expected load}`,
    String.raw`Q^* \gets \text{the edges of } E^* \text{ with no endpoint in } F \cup B`,
    String.raw`\psi_e \gets 0 \text{ for every } e`,
    String.raw`\text{an edge of } Q^* \text{ is active if both its endpoints have } \phi_v + \psi_v < 1`,
    String.raw`\textbf{while } \text{some edge of } Q^* \text{ is active}: \quad \triangleright\ \text{one round per iteration}`,
    String.raw`    \text{raise } \psi_e \text{ by } \varepsilon_3 / \xi \text{ on all active edges}`,
    String.raw`    \text{a node that became full tells its neighbors} \quad \triangleright\ \text{one bit}`,
    String.raw`\textbf{return } C = F \cup B \cup \{ v : \phi_v + \psi_v \ge 1 \}`
  ],
  notes: String.raw`<b>Correctness.</b> An edge of $G^*$ that touches $F \cup B$ is covered. Any other edge is in $Q^*$, and the loop stops only when one of its endpoints is full, so that endpoint is in $C$. <b>Rounds.</b> An active edge gains $\varepsilon_3/\xi$ in every round and its weight stays below $1$, so there are at most $\xi/\varepsilon_3 + 1 = O(1/\varepsilon^4)$ rounds. One more round of single bits tells every node which neighbors are in $B$. <b>Why raise by $s \cdot p_e$.</b> After preprocessing, every edge that does not touch $F$ has $\phi_e = \varepsilon_1 p_e$. So if it exists, $\chi_e = \varepsilon_1$, whatever $p_e$ is. <b>Small degree.</b> A node outside $F \cup B$ has $\chi_v < 1 + \varepsilon_2$, and each of its edges in $Q^*$ contributes $\varepsilon_1$. So its degree in $Q^*$ is less than $\xi = O(1/\varepsilon^3)$. This keeps the last raise from overfilling a node by more than $\varepsilon_3$. <b>Approximation.</b> Up to scaling, $\chi + \psi$ on the edges that do not touch $B$ is a fractional matching of $G^*$, so its expected total weight is at most $\mathbb{E}|\mathrm{MVC}(G^*)|$. Every full node has load about $1$ and every edge has two endpoints, so $C$ is at most about twice that weight. Bad nodes are rare by Chebyshev. Together, $\mathbb{E}|C| \le (2 + \varepsilon) \cdot \mathbb{E}|\mathrm{MVC}(G^*)|$.`
});
