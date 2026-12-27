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

// Symbols as in the paper, where epsilon is an internal parameter and the final accuracy is O(epsilon).
CATALOG.algorithms.push({
  id: 'sd-vc-2eps',
  view: 'stochastic-distributed',
  problem: 'sd-vertex-cover',
  row: 'sd-congest',
  name: '(2 + ε)-approximation',
  constraints: ['deterministic', 'single-bit messages'],
  complexity: String.raw`$\mathrm{poly}(1/\varepsilon)$ rounds`,
  summary: String.raw`Water-filling: raise edge weights together until nodes fill up (total weight $1$), and take the full nodes as the cover. Algorithm 1 does most of it in advance on $G$, where computation is free. Algorithm 2 finishes on what is left of $G^*$. That part has small degree, so it takes $O(1/\varepsilon^4)$ rounds, independent of $n$ and of the $p_e$. <b>Notation.</b> For edge weights $x_e$, the load of a node is $x_v = \sum_{e \ni v} x_e$. The weights are a fractional matching if $x_e \ge 0$ and every load is at most $1$. <b>Constants.</b> For $0 < \varepsilon \le 1/4$: $\varepsilon_1 = \varepsilon^3$, $\varepsilon_2 = \varepsilon + \varepsilon^3$, $\varepsilon_3 = \varepsilon - \varepsilon^3$, $\xi = (1 + \varepsilon_2)/\varepsilon_1$.`,
  pseudocode: [
    {
      title: String.raw`Algorithm 1: WaterFilling$(H)$`,
      about: String.raw`Input: a graph $H = (V_H, E_H)$ with a probability $p_e$ for every edge. Output: a fractional matching $\phi$ of $H$. No communication.`,
      lines: [
        String.raw`\phi_e \gets 0 \text{ for every } e \in E_H`,
        String.raw`\text{a node } v \text{ is inactive if } \phi_v = 1, \text{ and active otherwise}`,
        String.raw`\text{an edge is active if both its endpoints are active}`,
        String.raw`\textbf{while } \text{some edge is active} \textbf{ and } \phi_e < \varepsilon_1 p_e \text{ for every } e:`,
        String.raw`    \delta \gets \text{the smallest value for which the next line makes a new node inactive, or makes } \phi_e = \varepsilon_1 p_e \text{ for some } e`,
        String.raw`    \phi_e \gets \phi_e + \delta p_e \text{ for every active } e`,
        String.raw`\textbf{return } \phi`
      ]
    },
    {
      title: String.raw`Algorithm 2: DistributedWaterFilling$(H, b)$`,
      about: String.raw`Input: a graph $H = (V_H, E_H)$ and a number $b_v$ for every node, the load that $v$ already has. Output: edge weights $\psi$. Runs on the network.`,
      lines: [
        String.raw`\psi_e \gets 0 \text{ for every } e \in E_H`,
        String.raw`\text{a node } v \text{ is inactive if } \psi_v \ge 1 - b_v, \text{ and active otherwise}`,
        String.raw`\text{an edge is active if both its endpoints are active}`,
        String.raw`\textbf{while } \text{some edge is active}: \quad \triangleright\ \text{one round per iteration}`,
        String.raw`    \psi_e \gets \psi_e + \varepsilon_3 / \xi \text{ for every active } e`,
        String.raw`    \text{a node that became inactive tells its neighbors} \quad \triangleright\ \text{one bit}`,
        String.raw`\textbf{return } \psi`
      ]
    },
    {
      title: 'The full algorithm',
      about: String.raw`Input: $G = (V, E)$ and $(p_e)$ in advance, then $G^* = (V, E^*)$. Output: a vertex cover $C$ of $G^*$.`,
      lines: [
        String.raw`\textbf{Preprocessing, on } G`,
        String.raw`\phi \gets \mathrm{WaterFilling}(G) \quad \triangleright\ \text{Algorithm 1}`,
        String.raw`F \gets \{ v \in V : \phi_v = 1 \} \quad \triangleright\ \text{full nodes}`,
        '',
        String.raw`\textbf{Distributed phase, after } G^* \text{ is drawn}`,
        String.raw`\chi_e \gets \phi_e / p_e \text{ if } e \in E^*, \text{ and } 0 \text{ otherwise}`,
        String.raw`B \gets \{ v \in V : \chi_v \ge \phi_v + \varepsilon_2 \} \quad \triangleright\ \text{bad nodes: far above the expected load}`,
        String.raw`Q \gets \{ e \in E : e \text{ has no endpoint in } F \cup B \}`,
        String.raw`Q^* \gets Q \cap E^*`,
        String.raw`\psi \gets \mathrm{DistributedWaterFilling}((V, Q^*), \phi) \quad \triangleright\ \text{Algorithm 2, with } b_v = \phi_v`,
        String.raw`\psi_e \gets 0 \text{ for every } e \in E \setminus Q^*`,
        String.raw`\textbf{return } C = F \cup B \cup \{ v \in V : \phi_v + \psi_v \ge 1 \}`
      ]
    }
  ],
  notes: String.raw`<b>Correctness.</b> An edge of $G^*$ that touches $F \cup B$ is covered. Any other edge is in $Q^*$, and Algorithm 2 stops only when one of its endpoints is inactive. That endpoint has $\phi_v + \psi_v \ge 1$, so it is in $C$. <b>Rounds.</b> In Algorithm 2 an active edge gains $\varepsilon_3/\xi$ in every round and its weight stays below $1$, so there are at most $\xi/\varepsilon_3 + 1 = O(1/\varepsilon^4)$ rounds. One more round of single bits tells every node which neighbors are in $B$. <b>Why raise by $\delta p_e$.</b> After Algorithm 1, every edge that does not touch $F$ has $\phi_e = \varepsilon_1 p_e$. So if it exists, $\chi_e = \varepsilon_1$, whatever $p_e$ is. <b>Small degree.</b> A node outside $F \cup B$ has $\chi_v < 1 + \varepsilon_2$, and each of its edges in $Q^*$ contributes $\varepsilon_1$. So its degree in $Q^*$ is less than $\xi = O(1/\varepsilon^3)$. This keeps the last raise of Algorithm 2 from overfilling a node by more than $\varepsilon_3$. <b>Approximation.</b> Up to scaling, $\chi + \psi$ on the edges that do not touch $B$ is a fractional matching of $G^*$, so its expected total weight is at most $\mathbb{E}|\mathrm{MVC}(G^*)|$. Every full node has load about $1$ and every edge has two endpoints, so $C$ is at most about twice that weight. Bad nodes are rare by Chebyshev. <b>The exact factor.</b> With these constants the factor is at most $2 + 22\varepsilon$, so for a $(2 + \varepsilon)$-approximation run it with $\varepsilon/22$. The number of rounds stays $O(1/\varepsilon^4)$. The paper states $2 + 10\varepsilon$; the $22$ is from my notes, where the bound on the number of bad nodes is twice the paper's.`
});
