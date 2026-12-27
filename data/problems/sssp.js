CATALOG.problems.push({
  id: 'sssp',
  complexityClass: 'P',
  name: 'SSSP',
  definition: String.raw`
<p><b>Single-Source Shortest Paths</b></p>
<p><b>Input.</b> A directed graph $G = (V, E)$ with $n = |V|$, $m = |E|$, a weight function $w : E \to \mathbb{R}$ (negative weights allowed), and a source $s \in V$.</p>
<p><b>Path weight.</b> For a path $p = \langle v_0, v_1, \dots, v_k \rangle$ with $(v_{i-1}, v_i) \in E$: $w(p) = \sum_{i=1}^{k} w(v_{i-1}, v_i)$.</p>
<p><b>Distance.</b> Over all paths $p$ from $s$ to $v$:</p>
$$dist(s,v) = \begin{cases}
\min_p w(p) & \text{if there is a shortest path} \\
\infty & \text{if there is no path} \\
-\infty & \text{if paths exist but no shortest path}
\end{cases}$$
<p><b>Output.</b> $dist(s,v)$ for every $v \in V$ (algorithms usually also output a shortest-paths tree via $parent(v)$).</p>
<p><b>Notes.</b></p>
<ul>
  <li>$dist(s,v) = -\infty$ happens exactly when some negative cycle is reachable from $s$ and can reach $v$.</li>
  <li>An undirected graph is modeled by replacing each edge $\{u,v\}$ with the two arcs $(u,v)$, $(v,u)$ of equal weight. An undirected edge of negative weight therefore creates a negative cycle.</li>
</ul>
`
});
