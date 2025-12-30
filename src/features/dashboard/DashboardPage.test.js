import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { store } from "../../app/store";
import DashboardPage from "./DashboardPage";
test("renders dashboard headings", () => {
    render(_jsx(Provider, { store: store, children: _jsx(DashboardPage, {}) }));
    expect(screen.getByText("Open Incidents")).toBeInTheDocument();
    expect(screen.getByText("Checklist Completion")).toBeInTheDocument();
});
