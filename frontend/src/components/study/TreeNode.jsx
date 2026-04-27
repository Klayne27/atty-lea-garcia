import { AnimatePresence, motion } from "framer-motion";
import NodeRow from "./NodeRow";
import { useStudyStore } from "../../store/studyStore";

/**
 * TreeNode
 *
 * Renders one node (via NodeRow) and, if expanded, its children recursively.
 * Expansion state lives in Zustand so it survives page refreshes.
 *
 * @param {object} node          — hydrated node with .children array
 * @param {string} subjectSlug
 * @param {string} subjectColor  — hex color for this subject
 */
export default function TreeNode({ node, subjectSlug, subjectColor }) {
  const { expandedNodeIds, toggleExpanded } = useStudyStore();

  const nodeId = node._id.toString();
  const hasChildren = node.children?.length > 0;
  const expanded = expandedNodeIds.includes(nodeId);

  return (
    <div>
      <NodeRow
        node={node}
        expanded={expanded}
        onToggleExpand={() => toggleExpanded(nodeId)}
        hasChildren={hasChildren}
        subjectSlug={subjectSlug}
        subjectColor={subjectColor}
      />

      <AnimatePresence initial={false}>
        {expanded && hasChildren && (
          <motion.div
            key="children"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div>
              {node.children.map((child) => (
                <TreeNode
                  key={child._id}
                  node={child}
                  subjectSlug={subjectSlug}
                  subjectColor={subjectColor}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
