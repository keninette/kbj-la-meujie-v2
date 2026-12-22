import { useState, type ReactNode } from "react";
import { SizeEnum } from "@/app/_lib/enums/size.enum";
import IconButton from "@/app/_components/_basics/icon-button/IconButton";
import LinkWithIcon from "@/app/_components/_basics/link-with-icon/LinkWithIcon";
import { translate } from "@/app/_dictionaries/dictionnary";
import { ButtonVariant } from "@/app/_lib/enums/button-variant.enum";
import { FaIconStyleEnum } from "@/app/_lib/enums/fa-icon.style.enum";
import type { TextLanguage } from "@/app/_lib/types/text-language.type";
import { isDisplayableImageUrl } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-wiki.images";
import CharacterPortrait from "@/app/combat-tracker/_components/_shared/character-portrait/CharacterPortrait";
import type { Route } from "next";
import styles from "./translated-tooltip.module.scss";

type TranslatedTooltipProps = {
  /** In french when translated */
  name: string;
  /** Under the name when it's another one, e.g. the english name of an action
   * and its item */
  originalName?: string;
  iconUrl?: string;
  /** Its details, e.g. the costs and damages of an action, the duration of a
   * condition */
  details?: ReactNode;
  descriptions?: Record<TextLanguage, string>;
  /** What casting a spell with a higher slot adds, under the description */
  higherLevels?: Record<TextLanguage, string>;
  wikiLink?: string;
};

/**
 * Something from the game (a passive, a condition, an action): its icon, its
 * name in french and its original one, then its description, in french or in
 * english with the switch in the corner (only when it's translated), and its
 * wiki link
 */
const TranslatedTooltip = ({
  name,
  originalName,
  iconUrl,
  details,
  descriptions,
  higherLevels,
  wikiLink,
}: TranslatedTooltipProps) => {
  const [language, setLanguage] = useState<TextLanguage>("fr");
  const isTranslated =
    (!!descriptions && descriptions.fr !== descriptions.en) ||
    (!!higherLevels && higherLevels.fr !== higherLevels.en);

  return (
    <span className={styles["translated-tooltip"]}>
      <span className={styles["translated-tooltip__header"]}>
        {isDisplayableImageUrl(iconUrl) && (
          <span className={styles["translated-tooltip__icon"]}>
            <CharacterPortrait
              src={iconUrl}
              alt=""
              width={48}
              height={48}
              data-testid="tooltip-icon"
            />
          </span>
        )}
        <span className={styles["translated-tooltip__names"]}>
          <strong>{name}</strong>
          {originalName && originalName !== name && (
            <span
              className={styles["translated-tooltip__original-name"]}
              data-testid="tooltip-original-name"
            >
              {originalName}
            </span>
          )}
        </span>
        {isTranslated && (
          <IconButton
            variant={ButtonVariant.TERTIARY}
            faIcon="right-left"
            faIconStyle={FaIconStyleEnum.SOLID}
            size={SizeEnum.S}
            tooltip={translate(
              language === "fr"
                ? "stats.showEnglishDescription"
                : "stats.showFrenchDescription",
              "combatTracker",
            )}
            showTooltip={false}
            onClick={() => setLanguage(language === "fr" ? "en" : "fr")}
            className={styles["translated-tooltip__switch"]}
            data-testid="language-switch"
          />
        )}
      </span>
      {details && (
        <span className={styles["translated-tooltip__details"]}>{details}</span>
      )}
      {descriptions?.[language]}
      {higherLevels?.[language] && (
        <span
          className={styles["translated-tooltip__higher-levels"]}
          data-testid="tooltip-higher-levels"
        >
          <strong>{translate("stats.higherLevels", "combatTracker")}</strong>{" "}
          {higherLevels[language]}
        </span>
      )}
      {wikiLink && (
        <LinkWithIcon
          href={wikiLink as Route}
          label={translate("stats.wikiLink", "combatTracker")}
          faIcon="arrow-up-right-from-square"
          iconPosition="right"
          faIconStyle={FaIconStyleEnum.SOLID}
          openInNewTab
          className={styles["translated-tooltip__wiki-link"]}
          data-testid="wiki-link"
        />
      )}
    </span>
  );
};

export default TranslatedTooltip;
