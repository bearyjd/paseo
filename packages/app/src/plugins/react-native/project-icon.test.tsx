// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useProjectIcons } from "@/projects/icons";
import { useSessionStore } from "@/stores/session-store";
import { ProjectIcon } from "./project-icon";

vi.mock("@/projects/icons", () => ({ useProjectIcons: vi.fn() }));

it("uses the referenced host, reacts to art revisions, and falls back to the project initial", () => {
  const project = { kind: "project", hostId: "host-b", id: "repo", key: "b/repo" } as const;
  const store = useSessionStore.getState();
  const descriptor = {
    projectId: "repo",
    projectKey: "shared",
    projectKind: "git",
    projectDisplayName: "org/repo",
    projectCustomName: null,
    projectRootPath: "/repo",
    projectIconRevision: "r1",
  } as const;
  store.initializeSession("host-b", null);
  store.setProjects("host-b", [descriptor]);
  vi.mocked(useProjectIcons).mockReturnValue(new Map([["shared", "data:image/png;base64,AQ=="]]));
  const { result, unmount } = renderHook(() => ProjectIcon({ project, size: 16 }));
  try {
    expect(result.current?.props).toMatchObject({
      iconDataUri: "data:image/png;base64,AQ==",
      size: 16,
    });
    expect(useProjectIcons).toHaveBeenLastCalledWith({
      projects: [
        expect.objectContaining({
          serverId: "host-b",
          projectId: "repo",
          iconRevision: "r1",
        }),
      ],
    });
    vi.mocked(useProjectIcons).mockReturnValue(new Map());
    act(() => store.upsertProject("host-b", { ...descriptor, projectIconRevision: "r2" }));
    expect(useProjectIcons).toHaveBeenLastCalledWith({
      projects: [expect.objectContaining({ iconRevision: "r2" })],
    });
    expect(result.current?.props).toMatchObject({ initial: "R", iconDataUri: null });
    act(() => store.setProjects("host-b", []));
    expect(result.current).toBeNull();
  } finally {
    unmount();
    store.clearSession("host-b");
  }
});
