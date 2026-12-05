import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import ActCard from "@/app/adventures/_components/act-card/ActCard";
import { ActDto } from "@lib/act/dtos/act.dto";

jest.mock("../../app/_dictionaries/dictionnary", () => ({
  translate: (key: string) => key,
}));

const buildAct = (description: string | null): ActDto => ({
  id: 1,
  name: "Acte 1",
  description,
  chapters: [],
});

describe("ActCard", () => {
  it.each([
    [
      "shows the description when the act has one",
      "Un têtard dans le crâne.",
      true,
    ],
    ["shows no description when the act has none", null, false],
  ])("%s", (_name, description, isShown) => {
    render(
      <ul>
        <ActCard act={buildAct(description)} number={1} />
      </ul>,
    );

    if (isShown) {
      expect(screen.getByTestId("act-card-description")).toHaveTextContent(
        "Un têtard dans le crâne.",
      );
    } else {
      expect(
        screen.queryByTestId("act-card-description"),
      ).not.toBeInTheDocument();
    }
  });
});
