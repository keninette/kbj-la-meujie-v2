import { Bg3WikiErrorEnum } from "./bg3-wiki/bg3-wiki.parser";

/**
 * What passives and actions share: on the wiki, both are "features"
 * ({{Feature page}}, {{Passive feature page}})
 */
export type Feature = {
  name: string;
  description?: string;
  iconUrl?: string;
  wikiLink?: string;
};

export type FeatureWikiImportResult<T extends Feature> =
  | { feature: T; error?: never }
  | { feature?: never; error: Bg3WikiErrorEnum };

/** A kind of feature (passive, action), for FeaturesFieldset */
export type FeatureKind<T extends Feature> = {
  /** Names its texts ("feature.<id>.*"), test ids and stored list */
  id: string;
  /** Our Baldur's Gate 3 ones, always offered */
  builtIn: T[];
  /** What tells two apart (see getDefaultFeatureKey) */
  getKey: (feature: T) => string;
  /** Its name, in french when translated */
  getName: (feature: T) => string;
  /** A feature typed by hand */
  create: (name: string) => T;
  /** Whether a stored value is one */
  isValid: (value: unknown) => value is T;
  importFromWiki: (url: string) => Promise<FeatureWikiImportResult<T>>;
  /** Shown in the URL field of the import dialog */
  wikiUrlExample: string;
};

/**
 * A feature being typed in the fieldset. One of the list is added as soon as
 * it's picked: it never goes through a draft.
 */
export type FeatureDraft<T extends Feature> = {
  name: string;
  description: string;
  /** Its other data (icon, link, costs…): from a wiki import, kept even when
   * the name or description is edited, or typed in the kind's own fields */
  details: Partial<T>;
};
