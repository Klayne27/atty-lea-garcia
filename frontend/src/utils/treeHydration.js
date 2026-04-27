/**
 * treeHydration.js
 *
 * Pure functions. No React, no side-effects.
 */

// ─── hydrateTree ──────────────────────────────────────────────────────────────
/**
 * Converts a flat, sorted node array into a nested tree.
 * Uses a Map for O(n) performance — safe for 600+ node sets.
 *
 * @param {Array} nodes — flat array sorted by `order`
 * @returns {Array} root nodes, each with a `children` array
 */
export function hydrateTree(nodes) {
  const map = new Map();
  const roots = [];

  // First pass: index all nodes
  for (const node of nodes) {
    map.set(node._id.toString(), { ...node, children: [] });
  }

  // Second pass: wire up parent-child relationships
  for (const node of nodes) {
    const hydrated = map.get(node._id.toString());
    const parentId = node.parentId?.toString();

    if (parentId && map.has(parentId)) {
      map.get(parentId).children.push(hydrated);
    } else {
      roots.push(hydrated);
    }
  }

  return roots;
}

// ─── getSectionStats ──────────────────────────────────────────────────────────
/**
 * Derives bar-chart data from a flat node list.
 * Returns one entry per depth-0 node (Roman numeral sections).
 *
 * @param {Array} nodes — flat node array
 * @returns {Array<{ label, title, completed, pending, total, percent }>}
 */
export function getSectionStats(nodes) {
  // Build a Set of depth-0 node IDs
  const sectionNodes = nodes.filter((n) => n.depth === 0);

  return sectionNodes.map((section) => {
    const sectionId = section._id.toString();

    // All nodes that have this section in their path (descendants)
    const descendants = nodes.filter((n) =>
      (n.path ?? []).some((p) => p.toString() === sectionId),
    );

    // Include the section node itself
    const family = [section, ...descendants];
    const total = family.length;
    const completed = family.filter((n) => n.completed).length;
    const pending = total - completed;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      _id: sectionId,
      label: section.label || section.title.slice(0, 20),
      title: section.title,
      completed,
      pending,
      total,
      percent,
    };
  });
}

// ─── computeSubtreeStats ──────────────────────────────────────────────────────
/**
 * For a given node ID, counts total + completed across the node and all
 * descendants. Used to show inline completion counts in the tree.
 *
 * @param {string} nodeId
 * @param {Array} flatNodes
 * @returns {{ total: number, completed: number }}
 */
export function computeSubtreeStats(nodeId, flatNodes) {
  const id = nodeId.toString();
  let total = 0;
  let completed = 0;

  for (const node of flatNodes) {
    const pathIds = (node.path ?? []).map((p) => p.toString());
    if (node._id.toString() === id || pathIds.includes(id)) {
      total++;
      if (node.completed) completed++;
    }
  }

  return { total, completed };
}

// ─── filterTree ───────────────────────────────────────────────────────────────
/**
 * Filters a flat node list by a search query (client-side).
 * Returns matching nodes + all their ancestors (for breadcrumb context).
 *
 * @param {Array} nodes — flat node array
 * @param {string} query
 * @returns {Array} filtered flat node array
 */
export function filterTree(nodes, query) {
  if (!query || query.trim().length < 1) return nodes;

  const q = query.trim().toLowerCase();

  // Find matching nodes
  const matchingIds = new Set(
    nodes
      .filter(
        (n) => n.title.toLowerCase().includes(q) || n.label.toLowerCase().includes(q),
      )
      .map((n) => n._id.toString()),
  );

  // Collect all ancestor IDs of matching nodes
  const ancestorIds = new Set();
  for (const node of nodes) {
    if (matchingIds.has(node._id.toString())) {
      (node.path ?? []).forEach((p) => ancestorIds.add(p.toString()));
    }
  }

  return nodes.filter(
    (n) => matchingIds.has(n._id.toString()) || ancestorIds.has(n._id.toString()),
  );
}
