const ITEM_REF_RE = /^I-([1-9][0-9]*)$/i;

/** Resolve an Acahti work item id from a dispatch row (API field or `I-N` ref). */
export function acahtiItemIdFromDispatch(dispatch: {
  item_id: number | null;
  ref: string;
}): number | null {
  if (typeof dispatch.item_id === "number" && dispatch.item_id > 0) {
    return dispatch.item_id;
  }
  return acahtiItemIdFromRef(dispatch.ref);
}

export function acahtiItemIdFromRef(ref: string): number | null {
  const match = ref.match(ITEM_REF_RE);
  return match ? Number.parseInt(match[1], 10) : null;
}