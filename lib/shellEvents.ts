export const SHELL_DATA_CHANGED = "studygrove:data-changed";
export const OPEN_GROVE_MODAL = "studygrove:open-grove";

export function notifyShellDataChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SHELL_DATA_CHANGED));
  }
}

export function requestOpenGroveModal() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_GROVE_MODAL));
  }
}