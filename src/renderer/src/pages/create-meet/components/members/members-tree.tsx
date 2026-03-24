import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronRight, ChevronDown, Building2, User, Users } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import type { ITreeOrgAndUser } from "@/apis/meeting";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TreeNode extends ITreeOrgAndUser {
  children: TreeNode[];
}

type RoleKey = "isChuTri" | "isThuKy" | "isThanhVien" | "isParticipateInVoting";

interface RoleField {
  key: RoleKey;
  label: string;
  userOnly: boolean;
}

type NodeSelections = Partial<Record<RoleKey, boolean>>;
export type Selections = Record<string, NodeSelections | undefined>;

type CheckState = boolean | "indeterminate";

const ROLE_FIELDS: RoleField[] = [
  { key: "isChuTri", label: "Chủ trì", userOnly: true },
  { key: "isThuKy", label: "Thư ký", userOnly: true },
  { key: "isThanhVien", label: "Thành viên", userOnly: false },
  { key: "isParticipateInVoting", label: "Bỏ phiếu", userOnly: false },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildTree(data?: ITreeOrgAndUser[]): TreeNode[] {
  if (!data) return [];

  const map: Record<string, TreeNode | undefined> = {};
  const roots: TreeNode[] = [];

  data.forEach((item) => {
    map[item.id] = { ...item, children: [] };
  });

  data.forEach((item) => {
    if (item.pId && item.pId !== "ORG" && map[item.pId]) {
      map[item.pId]?.children.push(map[item.id]!);
    } else if (item.pId === "ORG" || !item.pId) {
      roots.push(map[item.id]!);
    }
  });

  return roots;
}

function collectDescendantIds(node: TreeNode): string[] {
  const ids: string[] = [node.id];
  node.children.forEach((child) => ids.push(...collectDescendantIds(child)));
  return ids;
}

function getNodeCheckState(
  node: TreeNode,
  selections: Selections,
  field: RoleKey
): CheckState {
  const ids = collectDescendantIds(node);
  const checkedCount = ids.filter((id) => selections[id]?.[field]).length;
  if (checkedCount === 0) return false;
  if (checkedCount === ids.length) return true;
  return "indeterminate";
}

// ─── TreeNodeComponent ────────────────────────────────────────────────────────

interface TreeNodeProps {
  node: TreeNode;
  selections: Selections;
  onToggle: (node: TreeNode, field: RoleKey, checked: boolean) => void;
  onSingleSelect: (nodeId: string, field: RoleKey, checked: boolean) => void;
  depth?: number;
}

function TreeNodeComponent({
  node,
  selections,
  onToggle,
  onSingleSelect,
  depth = 0,
}: TreeNodeProps) {
  const [expanded, setExpanded] = useState<boolean>(true);
  const hasChildren = node.children.length > 0;
  const isUser = node.typeBuildTree === "USER";

  const renderCheckbox = (key: RoleKey, userOnly: boolean) => {
    // ── isChuTri / isThuKy: chỉ user, yêu cầu isThanhVien ──
    if (userOnly) {
      if (!isUser) return <span className="w-4 h-4" />;

      const isThanhVien = !!selections[node.id]?.isThanhVien;
      const isDisabled = !isThanhVien;

      return (
        <Checkbox
          checked={!!selections[node.id]?.[key]}
          disabled={isDisabled}
          onCheckedChange={(checked) => onSingleSelect(node.id, key, !!checked)}
          onClick={(e) => e.stopPropagation()}
          className={isDisabled ? "opacity-30 cursor-not-allowed" : ""}
        />
      );
    }

    // ── isParticipateInVoting: yêu cầu isThanhVien ──
    if (key === "isParticipateInVoting") {
      if (isUser) {
        const isThanhVien = !!selections[node.id]?.isThanhVien;
        const isDisabled = !isThanhVien;

        return (
          <Checkbox
            checked={!!selections[node.id]?.[key]}
            disabled={isDisabled}
            onCheckedChange={(checked) => onToggle(node, key, !!checked)}
            onClick={(e) => e.stopPropagation()}
            className={isDisabled ? "opacity-30 cursor-not-allowed" : ""}
          />
        );
      }

      // Org node: indeterminate state bình thường
      const state = getNodeCheckState(node, selections, key);
      return (
        <Checkbox
          checked={state === true}
          className={state === "indeterminate" ? "opacity-50" : ""}
          onCheckedChange={(checked) => onToggle(node, key, !!checked)}
          onClick={(e) => e.stopPropagation()}
        />
      );
    }

    // ── isThanhVien: không ràng buộc ──
    const state = getNodeCheckState(node, selections, key);
    return (
      <Checkbox
        checked={state === true}
        className={state === "indeterminate" ? "opacity-50" : ""}
        onCheckedChange={(checked) => onToggle(node, key, !!checked)}
        onClick={(e) => e.stopPropagation()}
      />
    );
  };

  return (
    <div className="select-none">
      <div
        className="flex items-center gap-1 py-1.5 rounded-lg transition-colors hover:bg-white/30"
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
      >
        {/* Expand/Collapse */}
        <button
          type="button"
          onClick={() => hasChildren && setExpanded((v) => !v)}
          className={`w-5 h-5 flex items-center justify-center rounded shrink-0 transition-colors
            ${hasChildren
              ? "text-slate-400 hover:text-slate-700 hover:bg-white/30"
              : "opacity-0 cursor-default"
            }`}
        >
          {hasChildren &&
            (expanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />)}
        </button>

        {/* Icon */}
        <span className={`shrink-0 ${isUser ? "text-text/70" : "text-slate-400"}`}>
          {isUser ? (
            <User size={14} />
          ) : hasChildren ? (
            <Building2 size={14} />
          ) : (
            <Users size={14} />
          )}
        </span>

        {/* Name */}
        <span
          className={`flex-1 text-sm min-w-0 truncate ml-1
          ${isUser
              ? "text-text/70 font-medium"
              : depth <= 1
                ? "text-text font-semibold"
                : "text-text/80"
            }`}
        >
          {node.fullName || node.id}
        </span>

        {/* Checkboxes */}
        <div className="flex items-center gap-5 shrink-0 pr-3">
          {ROLE_FIELDS.map(({ key, userOnly }) => (
            <div key={key} className="w-24 flex justify-center">
              {renderCheckbox(key, userOnly)}
            </div>
          ))}
        </div>
      </div>

      {/* Children */}
      {hasChildren && expanded && (
        <div
          className={`relative ${depth > 0 ? "ml-5 border-l border-slate-100" : "ml-2"
            }`}
        >
          {node.children.map((child) => (
            <TreeNodeComponent
              key={child.id}
              node={child}
              selections={selections}
              onToggle={onToggle}
              onSingleSelect={onSingleSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

interface IMembersTree {
  rawData?: ITreeOrgAndUser[];
  onChange?: (selections: Selections) => void;
}

export default function MembersTree(props: IMembersTree) {
  const { onChange, rawData } = props;

  const [selections, setSelections] = useState<Selections>({});

  // Ref để tránh stale closure trong emitChange
  const rawDataRef = useRef(rawData);
  useEffect(() => {
    rawDataRef.current = rawData;
  }, [rawData]);

  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const emitChange = useCallback((next: Selections) => {
    if (!rawDataRef.current) return;
    const userIds = new Set(
      rawDataRef.current
        .filter((item) => item.typeBuildTree === "USER")
        .map((item) => item.id)
    );
    const userSelections: Selections = Object.fromEntries(
      Object.entries(next)
        .filter(([id]) => userIds.has(id))
        .filter(([, nodeSel]) =>
          // Chỉ giữ node có ít nhất 1 role được chọn là true
          Object.values(nodeSel ?? {}).some(Boolean)
        )
    );
    onChangeRef.current?.(userSelections);
  }, []);

  const tree = buildTree(rawData);

  const handleToggle = (node: TreeNode, field: RoleKey, checked: boolean): void => {
    const ids = collectDescendantIds(node);
    setSelections((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[id] = { ...(next[id] ?? {}), [field]: checked };

        // Bỏ Thành viên → tự động bỏ Chủ trì, Thư ký và Bỏ phiếu
        if (field === "isThanhVien" && !checked) {
          next[id] = {
            ...next[id],
            isChuTri: false,
            isThuKy: false,
            isParticipateInVoting: false,
          };
        }

        // Bỏ phiếu chỉ được set nếu node đó đã là Thành viên
        if (field === "isParticipateInVoting" && checked) {
          if (!next[id]?.isThanhVien) {
            next[id] = { ...next[id], isParticipateInVoting: false };
          }
        }
      });
      emitChange(next);
      return next;
    });
  };

  const handleSingleSelect = (
    nodeId: string,
    field: RoleKey,
    checked: boolean
  ): void => {
    setSelections((prev) => {
      const next = { ...prev };

      // isChuTri / isThuKy chỉ 1 người toàn cây → bỏ chọn tất cả trước
      Object.keys(next).forEach((id) => {
        if (next[id]?.[field]) {
          next[id] = { ...next[id], [field]: false };
        }
      });

      if (checked) {
        // Mutual exclusion: Chủ trì ↔ Thư ký
        const mutualExclude: Partial<Record<RoleKey, RoleKey>> = {
          isChuTri: "isThuKy",
          isThuKy: "isChuTri",
        };
        const opposite = mutualExclude[field];
        next[nodeId] = {
          ...(next[nodeId] ?? {}),
          [field]: true,
          ...(opposite ? { [opposite]: false } : {}),
        };
      }

      emitChange(next);
      return next;
    });
  };

  return (
    <div className="">
      {/* Header */}
      <div className="flex items-center px-3 bg-background rounded-t-xl border-b border-slate-200">
        <div className="flex-1 text-sm font-semibold tracking-wider pl-2">
          Đơn vị / Thành viên
        </div>
        <div className="flex items-center gap-5 shrink-0 pr-3">
          {ROLE_FIELDS.map(({ key, label }) => (
            <div key={key} className="w-24 text-center">
              <span className="text-sm font-semibold tracking-wider leading-tight">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Tree */}
      <ScrollArea className="h-[calc(100vh-270px)]">
        {tree.map((root) => (
          <TreeNodeComponent
            key={root.id}
            node={root}
            selections={selections}
            onToggle={handleToggle}
            onSingleSelect={handleSingleSelect}
            depth={0}
          />
        ))}
      </ScrollArea>
    </div>
  );
}