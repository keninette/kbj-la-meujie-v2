import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import CustomDrawer from "@/app/_components/_basics/custom-drawer/CustomDrawer";

// dictionnary.ts uses top-level await, unsupported by Jest's CJS environment.
jest.mock("../../app/_dictionaries/dictionnary", () => ({
  translate: (key: string) => key,
}));

describe("CustomDrawer", () => {
  // A form in it starts empty at each opening, without a key to remount it
  it("removes its content once closed", async () => {
    const renderDrawer = (isOpened: boolean) => (
      <CustomDrawer isOpened={isOpened} onClose={jest.fn()} title="Personnage">
        <input aria-label="Nom" />
      </CustomDrawer>
    );
    const { rerender } = render(renderDrawer(true));
    fireEvent.change(screen.getByLabelText("Nom"), {
      target: { value: "Gimli" },
    });

    rerender(renderDrawer(false));
    await waitFor(() =>
      expect(screen.queryByLabelText("Nom")).not.toBeInTheDocument(),
    );
    rerender(renderDrawer(true));

    expect(screen.getByLabelText("Nom")).toHaveValue("");
  });

  it("starts its content anew when it reopens before it's done closing", () => {
    const renderDrawer = (isOpened: boolean) => (
      <CustomDrawer isOpened={isOpened} onClose={jest.fn()} title="Personnage">
        <input aria-label="Nom" />
      </CustomDrawer>
    );
    const { rerender } = render(renderDrawer(true));
    fireEvent.change(screen.getByLabelText("Nom"), {
      target: { value: "Gimli" },
    });

    rerender(renderDrawer(false));
    rerender(renderDrawer(true));

    expect(screen.getByLabelText("Nom")).toHaveValue("");
  });

  it("closes with its close button", () => {
    const onClose = jest.fn();
    render(
      <CustomDrawer isOpened onClose={onClose} title="Historique">
        <p>Contenu</p>
      </CustomDrawer>,
    );

    fireEvent.click(screen.getByTestId("custom-drawer-close"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
