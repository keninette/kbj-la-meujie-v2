import { useState, type ReactNode } from "react";
import Fieldset, {
  FieldsetChips,
  FieldsetRow,
} from "@/app/_components/_basics/form/fieldset/Fieldset";
import AutocompleteInput from "@/app/_components/_basics/form/autocomplete-input/AutocompleteInput";
import TextInput from "@/app/_components/_basics/form/text-input/TextInput";
import ButtonWithIcon from "@/app/_components/_basics/button-with-icon/ButtonWithIcon";
import { ButtonVariant } from "@/app/_lib/enums/button-variant.enum";
import { FaIconStyleEnum } from "@/app/_lib/enums/fa-icon.style.enum";
import { translate } from "@/app/_dictionaries/dictionnary";
import {
  addCustomFeature,
  draftFromFeature,
  EMPTY_FEATURE_DRAFT,
  featureFromDraft,
  isSameFeature,
} from "@/app/combat-tracker/_lib/feature.helper";
import {
  Feature,
  FeatureDraft,
  FeatureKind,
} from "@/app/combat-tracker/_lib/feature.type";
import {
  loadCustomFeatures,
  saveCustomFeatures,
} from "@/app/combat-tracker/_lib/local-storage";
import WikiImportDialog from "@/app/combat-tracker/_components/_subcomponents/wiki-import-dialog/WikiImportDialog";
import AddItemButton from "../add-item-button/AddItemButton";
import ExistingFeatureDialog from "./_components/existing-feature-dialog/ExistingFeatureDialog";
import { useNewItem } from "../../_hooks/use-new-item.hook";
import styles from "./features-fieldset.module.scss";

type FeaturesFieldsetProps<T extends Feature> = {
  kind: FeatureKind<T>;
  features: T[];
  onChange: (features: T[]) => void;
  /** The chip of a feature, with a remove button when onRemove is given */
  renderChip: (feature: T, onRemove?: () => void) => ReactNode;
  /** The kind's own fields for a feature being added, e.g. an action's costs */
  renderDetailFields?: (
    details: Partial<T>,
    onChange: (details: Partial<T>) => void,
  ) => ReactNode;
  titleIcon: string;
  isHighlighted?: boolean;
};

/**
 * The listed features (ours, then the ones added by hand or from the wiki),
 * in french and searched in english too, shown like the character's own:
 * a chip with its tooltip
 */
const getFeatureOptions = <T extends Feature>(
  kind: FeatureKind<T>,
  listedFeatures: T[],
  renderChip: (feature: T) => ReactNode,
) =>
  listedFeatures
    .map((feature) => ({
      value: kind.getKey(feature),
      label: kind.getName(feature),
      keywords: feature.name,
      display: renderChip(feature),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "fr"));

/**
 * The passives or actions of a character. One of the list is added as soon as
 * it's picked. Another one is typed (name and description), or filled by an
 * import from the wiki, then added with the button: it then joins the list.
 */
const FeaturesFieldset = <T extends Feature>({
  kind,
  features,
  onChange,
  renderChip,
  renderDetailFields,
  titleIcon,
  isHighlighted,
}: FeaturesFieldsetProps<T>) => {
  const [isWikiDialogOpened, setIsWikiDialogOpened] = useState(false);
  // A feature already in the list (imported again) or on the character
  const [existingFeature, setExistingFeature] = useState<T | null>(null);
  const [customFeatures, setCustomFeatures] = useState(() =>
    loadCustomFeatures(kind),
  );
  const listedFeatures = [...kind.builtIn, ...customFeatures];
  const findOwnFeature = (feature: T) =>
    features.find((own) => isSameFeature(kind, own, feature));

  // Added to the character, and to the list to be picked next time. One the
  // character already has isn't: the dialog says so. False when not added.
  const addFeature = (feature: T): boolean => {
    const ownFeature = findOwnFeature(feature);
    if (ownFeature) {
      setExistingFeature(ownFeature);
      return false;
    }
    onChange([...features, feature]);
    const updatedCustomFeatures = addCustomFeature(
      kind,
      customFeatures,
      feature,
    );
    setCustomFeatures(updatedCustomFeatures);
    saveCustomFeatures(kind, updatedCustomFeatures);
    return true;
  };

  const { draft, setDraft, submit, submitOnEnter } = useNewItem<
    FeatureDraft<T>
  >(EMPTY_FEATURE_DRAFT, (newDraft) => {
    const feature = featureFromDraft(kind, newDraft);
    return !!feature && addFeature(feature);
  });

  // A feature of the list has nothing to check: it's added right away
  const selectListedFeature = (value: string | null) => {
    const feature = listedFeatures.find(
      (listed) => kind.getKey(listed) === value,
    );
    if (feature) {
      addFeature(feature);
    }
  };

  const setField =
    (field: "name" | "description") =>
    (event: React.ChangeEvent<HTMLInputElement>) =>
      setDraft({ ...draft, [field]: event.target.value });

  // A new feature fills the fields, to be checked before adding it
  const importFromUrl = async (url: string) => {
    const result = await kind.importFromWiki(url);
    if (result.error) {
      return result.error;
    }
    const listed = listedFeatures.find((feature) =>
      isSameFeature(kind, feature, result.feature),
    );
    if (listed) {
      setExistingFeature(listed);
    } else {
      setDraft(draftFromFeature(result.feature));
    }
  };

  const getText = (key: string) =>
    translate(`feature.${kind.id}.${key}`, "combatTracker");

  return (
    <Fieldset
      title={getText("title")}
      titleIcon={titleIcon}
      isHighlighted={isHighlighted}
      data-testid={`${kind.id}s-fieldset`}
    >
      <FieldsetChips>
        {features.map((feature, index) => (
          <li key={`${feature.name}-${index}`}>
            {renderChip(feature, () =>
              onChange(features.filter((_, i) => i !== index)),
            )}
          </li>
        ))}
      </FieldsetChips>
      <FieldsetRow>
        <AutocompleteInput
          id={`${kind.id}Search`}
          label={getText("search")}
          options={getFeatureOptions(kind, listedFeatures, renderChip)}
          value={null}
          onChange={selectListedFeature}
          isClearedOnSelect
          data-testid={`${kind.id}Search`}
        />
        <span className={styles["features-fieldset__or"]}>
          {translate("form.or", "combatTracker")}
        </span>
        <TextInput
          id={`${kind.id}Name`}
          name={`${kind.id}Name`}
          label={getText("name")}
          value={draft.name}
          onChange={setField("name")}
          onKeyDown={submitOnEnter}
          data-testid={`${kind.id}Name`}
        />
      </FieldsetRow>
      {renderDetailFields && (
        <FieldsetRow>
          {renderDetailFields(draft.details, (details) =>
            setDraft({ ...draft, details }),
          )}
        </FieldsetRow>
      )}
      <FieldsetRow>
        <TextInput
          id={`${kind.id}Description`}
          name={`${kind.id}Description`}
          label={translate("feature.description", "combatTracker")}
          value={draft.description}
          onChange={setField("description")}
          onKeyDown={submitOnEnter}
          data-testid={`${kind.id}Description`}
        />
        <AddItemButton
          onClick={submit}
          data-testid={`${kind.id}Name-add-button`}
        />
      </FieldsetRow>
      <FieldsetRow>
        <ButtonWithIcon
          label={getText("importFromWiki")}
          onClick={() => setIsWikiDialogOpened(true)}
          faIcon="book-open"
          faIconStyle={FaIconStyleEnum.SOLID}
          iconPosition="left"
          variant={ButtonVariant.SECONDARY}
          data-testid={`import-${kind.id}-from-wiki`}
        />
      </FieldsetRow>
      {existingFeature && (
        <ExistingFeatureDialog
          kindId={kind.id}
          chip={renderChip(existingFeature)}
          isOnCharacter={!!findOwnFeature(existingFeature)}
          onAdd={() => {
            addFeature(existingFeature);
            setExistingFeature(null);
          }}
          onClose={() => setExistingFeature(null)}
        />
      )}
      {isWikiDialogOpened && (
        <WikiImportDialog
          onClose={() => setIsWikiDialogOpened(false)}
          placeholder={kind.wikiUrlExample}
          importFromUrl={importFromUrl}
        />
      )}
    </Fieldset>
  );
};

export default FeaturesFieldset;
