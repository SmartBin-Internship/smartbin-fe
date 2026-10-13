import type { FaqType } from "../../../types/cms";

export interface FaqTopic {
  type: FaqType;
  /** i18n key of the topic's display label. */
  labelKey: string;
}

/** Display order and label keys for each `FaqType` the CMS can return. */
export const FAQ_TOPICS: FaqTopic[] = [
  { type: "general", labelKey: "public.faqs.topics.general" },
  { type: "products", labelKey: "public.faqs.topics.products" },
  { type: "installation", labelKey: "public.faqs.topics.installation" },
  { type: "monitoring", labelKey: "public.faqs.topics.monitoring" },
  { type: "collection", labelKey: "public.faqs.topics.collection" },
  { type: "support", labelKey: "public.faqs.topics.support" },
];

export function isFaqType(value: string | null): value is FaqType {
  return FAQ_TOPICS.some((topic) => topic.type === value);
}

export function getFaqTopic(type: FaqType): FaqTopic {
  return FAQ_TOPICS.find((topic) => topic.type === type) ?? FAQ_TOPICS[0];
}
