import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import CustomDrawer from "@/app/_components/_basics/custom-drawer/CustomDrawer";

// dictionnary.ts uses top-level await, unsupported by Jest's CJS environment.
jest.mock("../../app/_dictionaries/dictionnary", () => ({
  translate: (key: string) => key,
}));

describe("CustomDrawer", () => {
  // Outside of the scrolling content: always visible, however long it is
  it("keeps the actions out of the content, after it", () => {
    render(
      <CustomDrawer
        isOpened
        onClose={jest.fn()}
        title="Personnage"
        actions={<button type="button">Enregistrer</button>}
      >
        <p>Contenu</p>
      </CustomDrawer>,
    );

    const actions = screen.getByTestId("custom-drawer-actions");
    expect(actions).toContainElement(
      screen.getByRole("button", { name: "Enregistrer" }),
    );
    expect(actions).not.toContainElement(screen.getByText("Contenu"));
    expect(
      screen.getByText("Contenu").compareDocumentPosition(actions) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("submits a form of the content from an action button", () => {
    const onSubmit = jest.fn((event: React.FormEvent) =>
      event.preventDefault(),
    );
    render(
      <CustomDrawer
        isOpened
        onClose={jest.fn()}
        title="Personnage"
        actions={
          <button type="submit" form="drawer-form">
            Enregistrer
          </button>
        }
      >
        <form id="drawer-form" onSubmit={onSubmit} />
      </CustomDrawer>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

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
