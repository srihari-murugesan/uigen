import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ToolInvocationBadge } from "../ToolInvocationBadge";

// Mock the utils
vi.mock("@/lib/utils", () => ({
  cn: (...args: unknown[]) => args.filter(Boolean).join(" "),
}));

describe("ToolInvocationBadge", () => {
  describe("str_replace_editor tool", () => {
    it("displays 'Creating' message when creating a file", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="result"
          toolInput={{ command: "create", path: "src/components/Button.tsx" }}
        />
      );
      expect(screen.getByText("Creating Button.tsx")).toBeDefined();
    });

    it("displays 'Editing' message when replacing in a file", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="result"
          toolInput={{ command: "str_replace", path: "App.jsx" }}
        />
      );
      expect(screen.getByText("Editing App.jsx")).toBeDefined();
    });

    it("displays 'Adding to' message when inserting in a file", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="result"
          toolInput={{ command: "insert", path: "styles.css" }}
        />
      );
      expect(screen.getByText("Adding to styles.css")).toBeDefined();
    });

    it("displays 'Viewing' message when viewing a file", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="result"
          toolInput={{ command: "view", path: "config.json" }}
        />
      );
      expect(screen.getByText("Viewing config.json")).toBeDefined();
    });

    it("extracts filename from full path", () => {
      const { container } = render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="result"
          toolInput={{
            command: "create",
            path: "src/components/ui/Button.tsx",
          }}
        />
      );
      expect(container.textContent).toContain("Creating Button.tsx");
    });

    it("handles missing path gracefully", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="result"
          toolInput={{ command: "create" }}
        />
      );
      expect(screen.getByText("Creating file")).toBeDefined();
    });

    it("displays generic message when command is not recognized", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="result"
          toolInput={{ command: "undo_edit", path: "file.txt" }}
        />
      );
      expect(screen.getByText("Editing files")).toBeDefined();
    });
  });

  describe("file_manager tool", () => {
    it("displays 'Managing files' message", () => {
      render(
        <ToolInvocationBadge
          toolName="file_manager"
          state="result"
          toolInput={{}}
        />
      );
      expect(screen.getByText("Managing files")).toBeDefined();
    });
  });

  describe("generic tools", () => {
    it("replaces underscores with spaces in tool names", () => {
      render(
        <ToolInvocationBadge
          toolName="some_tool_name"
          state="result"
          toolInput={{}}
        />
      );
      expect(screen.getByText("some tool name")).toBeDefined();
    });
  });

  describe("visual states", () => {
    it("shows spinner and blue styling in pending state", () => {
      const { container } = render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="pending"
          toolInput={{ command: "create", path: "Button.tsx" }}
        />
      );

      const badge = container.querySelector(".inline-flex");
      expect(badge?.className).toContain("bg-blue-50");
      expect(badge?.className).toContain("border-blue-200");
      expect(badge?.className).toContain("text-blue-700");

      const spinner = container.querySelector(".animate-spin");
      expect(spinner).toBeDefined();
    });

    it("shows checkmark and green styling in result state", () => {
      const { container } = render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="result"
          toolInput={{ command: "create", path: "Button.tsx" }}
        />
      );

      const badge = container.querySelector(".inline-flex");
      expect(badge?.className).toContain("bg-emerald-50");
      expect(badge?.className).toContain("border-emerald-200");
      expect(badge?.className).toContain("text-emerald-700");

      const checkmark = container.querySelector("svg");
      expect(checkmark).toBeDefined();
    });

    it("displays loading spinner in pending state", () => {
      const { container } = render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="pending"
          toolInput={{ command: "create", path: "Button.tsx" }}
        />
      );

      expect(container.querySelector(".animate-spin")).toBeDefined();
    });
  });

  describe("icon display", () => {
    it("shows icon for create command in result state", () => {
      const { container } = render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="result"
          toolInput={{ command: "create", path: "Button.tsx" }}
        />
      );

      const svg = container.querySelectorAll("svg");
      expect(svg.length).toBeGreaterThanOrEqual(2);
    });

    it("shows icon for str_replace command in result state", () => {
      const { container } = render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="result"
          toolInput={{ command: "str_replace", path: "App.tsx" }}
        />
      );

      const svg = container.querySelectorAll("svg");
      expect(svg.length).toBeGreaterThanOrEqual(2);
    });

    it("shows icon for insert command in result state", () => {
      const { container } = render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="result"
          toolInput={{ command: "insert", path: "style.css" }}
        />
      );

      const svg = container.querySelectorAll("svg");
      expect(svg.length).toBeGreaterThanOrEqual(2);
    });

    it("shows icon for view command in result state", () => {
      const { container } = render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="result"
          toolInput={{ command: "view", path: "config.json" }}
        />
      );

      const svg = container.querySelectorAll("svg");
      expect(svg.length).toBeGreaterThanOrEqual(2);
    });

    it("does not show trailing icon in pending state", () => {
      const { container } = render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          state="pending"
          toolInput={{ command: "create", path: "Button.tsx" }}
        />
      );

      const badge = container.querySelector(".inline-flex");
      const svgs = badge?.querySelectorAll("svg");
      expect(svgs?.length).toBe(1);
    });
  });
});
