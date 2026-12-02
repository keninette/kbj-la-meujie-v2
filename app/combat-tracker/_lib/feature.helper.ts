import { Feature, FeatureDraft, FeatureKind } from "./feature.type";

/** Its wiki page, else its name (case ignored) */
export const getDefaultFeatureKey = (feature: Feature): string =>
  feature.wikiLink ?? `name:${feature.name.trim().toLowerCase()}`;

export const isSameFeature = <T extends Feature>(
  kind: FeatureKind<T>,
  a: T,
  b: T,
): boolean => kind.getKey(a) === kind.getKey(b);

export const EMPTY_FEATURE_DRAFT: FeatureDraft<never> = {
  name: "",
  description: "",
};

/** The draft filled by a feature imported from the wiki, to check before adding it */
export const draftFromFeature = <T extends Feature>(
  feature: T,
): FeatureDraft<T> => ({
  name: feature.name,
  description: feature.description ?? "",
  imported: feature,
});

/** The typed feature, trimmed. Null when it has no name. */
export const featureFromDraft = <T extends Feature>(
  kind: FeatureKind<T>,
  draft: FeatureDraft<T>,
): T | null => {
  const name = draft.name.trim();
  if (!name) {
    return null;
  }

  const feature = { ...(draft.imported ?? kind.create(name)), name };
  const description = draft.description.trim();
  if (description) {
    feature.description = description;
  } else {
    delete feature.description;
  }
  return feature;
};

/**
 * The list of features added by hand or from the wiki, with this one: it
 * replaces the same one, if any. One of our list is already offered: it's
 * left out.
 */
export const addCustomFeature = <T extends Feature>(
  kind: FeatureKind<T>,
  customFeatures: T[],
  feature: T,
): T[] =>
  kind.builtIn.some((builtIn) => isSameFeature(kind, builtIn, feature))
    ? customFeatures
    : [
        ...customFeatures.filter(
          (custom) => !isSameFeature(kind, custom, feature),
        ),
        feature,
      ];
