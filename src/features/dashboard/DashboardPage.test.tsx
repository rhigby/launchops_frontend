import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { store } from "../../app/store";
import DashboardPage from "./DashboardPage";

test("renders dashboard headings", () => {
  render(
    <Provider store={store}>
      <DashboardPage />
    </Provider>
  );

  expect(screen.getByText("Open Incidents")).toBeInTheDocument();
  expect(screen.getByText("Checklist Completion")).toBeInTheDocument();
});
