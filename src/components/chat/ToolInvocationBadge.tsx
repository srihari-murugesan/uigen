"use client";

import { Loader2, CheckCircle, FileText, Pencil, Plus, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToolInvocationBadgeProps {
  toolName: string;
  state: "pending" | "result";
  toolInput?: {
    command?: string;
    path?: string;
    [key: string]: unknown;
  };
}

function getToolDescription(
  toolName: string,
  command?: string,
  path?: string
): string {
  if (toolName === "str_replace_editor") {
    const fileName = path ? path.split("/").pop() : "file";
    switch (command) {
      case "create":
        return `Creating ${fileName}`;
      case "str_replace":
        return `Editing ${fileName}`;
      case "insert":
        return `Adding to ${fileName}`;
      case "view":
        return `Viewing ${fileName}`;
      default:
        return "Editing files";
    }
  }

  if (toolName === "file_manager") {
    return "Managing files";
  }

  return toolName.replace(/_/g, " ");
}

function getCommandIcon(command?: string) {
  switch (command) {
    case "create":
      return FileText;
    case "str_replace":
      return Pencil;
    case "insert":
      return Plus;
    case "view":
      return Eye;
    default:
      return null;
  }
}

export function ToolInvocationBadge({
  toolName,
  state,
  toolInput,
}: ToolInvocationBadgeProps) {
  const command = toolInput?.command as string | undefined;
  const path = toolInput?.path as string | undefined;
  const description = getToolDescription(toolName, command, path);
  const IconComponent = getCommandIcon(command);

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 mt-2 px-3 py-1.5 rounded-lg text-xs font-medium border",
        state === "result"
          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
          : "bg-blue-50 border-blue-200 text-blue-700"
      )}
    >
      {state === "result" ? (
        <>
          <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{description}</span>
        </>
      ) : (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" />
          <span>{description}</span>
        </>
      )}
      {IconComponent && state === "result" && (
        <IconComponent className="w-3 h-3 ml-auto opacity-60" />
      )}
    </div>
  );
}
