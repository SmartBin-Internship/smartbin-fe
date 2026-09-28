import type { FaqType } from "../../../types/cms";

export interface FaqTopic {
  type: FaqType;
  label: string;
}

/** Display order and labels for each `FaqType` the CMS can return. */
export const FAQ_TOPICS: FaqTopic[] = [
  { type: "general", label: "General" },
  { type: "products", label: "Products" },
  { type: "installation", label: "Installation" },
  { type: "monitoring", label: "Monitoring" },
  { type: "collection", label: "Collection" },
  { type: "support", label: "Support" },
];

export function isFaqType(value: string | null): value is FaqType {
  return FAQ_TOPICS.some((topic) => topic.type === value);
}

export function getFaqTopic(type: FaqType): FaqTopic {
  return FAQ_TOPICS.find((topic) => topic.type === type) ?? FAQ_TOPICS[0];
}
