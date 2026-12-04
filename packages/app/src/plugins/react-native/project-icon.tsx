import { useMemo } from "react";
import type { ProjectIconProps } from "@getpaseo/plugin/client/ui";
import { ProjectIconView } from "@/components/project-icon-view";
import { useProjectIcons } from "@/projects/icons";
import { createProjectViewKey } from "@/projects/workspace-structure";
import { useSessionStore } from "@/stores/session-store";
import { selectProject } from "@/stores/session-store-hooks/selectors";
import { projectIconPlaceholderLabelFromDisplayName } from "@/utils/project-display-name";

export function ProjectIcon({ project, size = 20 }: ProjectIconProps) {
  const { hostId, id } = project;
  const descriptor = useSessionStore((state) => selectProject(state, hostId, id));
  const viewKey =
    descriptor?.projectKey ??
    createProjectViewKey({
      kind: "placement",
      serverId: hostId,
      projectId: id,
    });
  const projects = useMemo(
    () =>
      descriptor
        ? [
            {
              serverId: hostId,
              projectId: id,
              projectViewKey: viewKey,
              iconWorkingDir: descriptor.projectRootPath,
              customIconRevision: descriptor.projectCustomIconRevision,
              iconRevision: descriptor.projectIconRevision,
            },
          ]
        : [],
    [descriptor, hostId, id, viewKey],
  );
  const icons = useProjectIcons({ projects });
  if (!descriptor) return null;
  const name = descriptor.projectCustomName ?? descriptor.projectDisplayName;
  return (
    <ProjectIconView
      projectViewKey={viewKey}
      iconDataUri={icons.get(viewKey) ?? null}
      initial={projectIconPlaceholderLabelFromDisplayName(name).charAt(0).toUpperCase()}
      size={size}
      textStyle={{ fontSize: Math.round(size * 0.65) }}
    />
  );
}
